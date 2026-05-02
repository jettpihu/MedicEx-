import os
import json
import requests
from datetime import datetime, timezone
from uuid import uuid4

from uagents import Agent, Context, Protocol
from uagents.setup import fund_agent_if_low
from uagents_core.contrib.protocols.chat import (
    ChatAcknowledgement,
    ChatMessage,
    StartSessionContent,
    EndSessionContent,
    TextContent,
    chat_protocol_spec,
)
from uagents_core.contrib.protocols.payment import (
    Funds,
    RequestPayment,
    RejectPayment,
    CommitPayment,
    CancelPayment,
    CompletePayment,
    payment_protocol_spec,
)


"""
MedicEx-: uAgents-based chat + payment-enabled agent with ASI:One LLM integration.
- Chat Protocol: structured messaging for ASI:One/agent interactions
- Payment Protocol (seller role): requests/validates FET payments before LLM work
- LLM: ASI:One via OpenAI-compatible endpoint https://api.asi1.ai/v1
Environment variables:
- AGENT_NAME (default: MedicExAgent)
- AGENT_PORT (default: 8000)
- AGENT_ENDPOINT (default: http://127.0.0.1:8000/submit)
- AGENT_SEED (default: deterministic dev seed)
- ASI_ONE_API_KEY (required for ASI:One calls)
- ASI_ONE_MODEL (default: asi1-mini)
- FIXED_FET_AMOUNT (default: 0.1)
- FET_USE_TESTNET (default: true)
"""

# -------------------------------
# Utilities
# -------------------------------

def create_text_chat(text: str, end_session: bool = False) -> ChatMessage:
    """Build a ChatMessage with a single TextContent item."""
    content = [TextContent(type="text", text=text)]
    if end_session:
        content.append(EndSessionContent(type="end"))
    return ChatMessage(
        timestamp=datetime.now(timezone.utc),
        msg_id=uuid4(),
        content=content,
    )


def _storage_key(sender: str, session_id: str, suffix: str) -> str:
    return f"{sender}:{session_id}:{suffix}"


# -------------------------------
# ASI:One (OpenAI-compatible) client
# -------------------------------

ASI_ONE_API_BASE = os.getenv("ASI_ONE_API_BASE", "https://api.asi1.ai/v1")
ASI_ONE_MODEL = os.getenv("ASI_ONE_MODEL", "asi1-mini")


def call_asi_one_chat(prompt: str, system: str | None = None, temperature: float = 0.2) -> str:
    """Call ASI:One Chat Completions endpoint and return text content.

    Requires ASI_ONE_API_KEY in environment.
    """
    api_key = os.getenv("ASI_ONE_API_KEY")
    if not api_key:
        return "Configuration error: ASI_ONE_API_KEY is not set."

    url = f"{ASI_ONE_API_BASE.rstrip('/')}/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    payload = {
        "model": ASI_ONE_MODEL,
        "messages": messages,
        "temperature": temperature,
    }

    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=60)
        resp.raise_for_status()
        data = resp.json()
        return (
            data.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "No content returned from ASI:One.")
        )
    except requests.exceptions.RequestException as e:
        return f"ASI:One request error: {e}"
    except json.JSONDecodeError:
        return "ASI:One error: invalid JSON response."


# -------------------------------
# Agent setup
# -------------------------------

AGENT_NAME = os.getenv("AGENT_NAME", "MedicExAgent")
AGENT_PORT = int(os.getenv("AGENT_PORT", "8000"))
AGENT_ENDPOINT = os.getenv("AGENT_ENDPOINT", "http://127.0.0.1:8000/submit")
AGENT_SEED = os.getenv("AGENT_SEED", "medicex demo development seed phrase")

agent = Agent(
    name=AGENT_NAME,
    port=AGENT_PORT,
    endpoint=[AGENT_ENDPOINT],
    seed=AGENT_SEED,
)

# Keep a reference to the provider's wallet for payment metadata / verification
_PROVIDER_WALLET = None


# -------------------------------
# Chat Protocol (standard spec)
# -------------------------------

chat_proto = Protocol(spec=chat_protocol_spec)


@chat_proto.on_message(ChatMessage)
async def on_chat_message(ctx: Context, sender: str, msg: ChatMessage):
    # Always acknowledge incoming chat messages
    await ctx.send(
        sender,
        ChatAcknowledgement(
            timestamp=datetime.now(timezone.utc), acknowledged_msg_id=msg.msg_id
        ),
    )

    session_id = str(ctx.session)
    for item in msg.content:
        if isinstance(item, StartSessionContent):
            ctx.logger.info(f"[chat] start session with {sender} session={session_id}")
            # Reset session flags
            ctx.storage.remove(_storage_key(sender, session_id, "verified_payment"))
            ctx.storage.remove(_storage_key(sender, session_id, "awaiting_prompt"))
            ctx.storage.remove(_storage_key(sender, session_id, "retry_count"))

        elif isinstance(item, TextContent):
            text = item.text.strip() if item.text else ""
            if not text:
                await ctx.send(sender, create_text_chat("I received an empty message."))
                continue

            verified = bool(
                ctx.storage.get(_storage_key(sender, session_id, "verified_payment"))
            )

            if not verified:
                # Store the prompt and request payment before processing
                ctx.storage.set(_storage_key(sender, session_id, "current_prompt"), text)
                await request_payment_from_user(ctx, sender, description="LLM processing")
                await ctx.send(
                    sender,
                    create_text_chat(
                        "Please complete the payment to proceed. I will process your request right after verification."
                    ),
                )
                continue

            # Already verified: call ASI:One and reply
            system = (
                "You are a concise, medically-aware assistant. Provide safe, educational information "
                "and do not give medical diagnoses. Encourage consulting licensed professionals."
            )
            reply = call_asi_one_chat(text, system=system)
            await ctx.send(sender, create_text_chat(reply))

        elif isinstance(item, EndSessionContent):
            ctx.logger.info(f"[chat] end session with {sender} session={session_id}")
            # Optional: clean up session state
            ctx.storage.remove(_storage_key(sender, session_id, "current_prompt"))
            ctx.storage.remove(_storage_key(sender, session_id, "awaiting_prompt"))

        else:
            ctx.logger.info(f"[chat] unexpected content from {sender}: {type(item)}")


# -------------------------------
# Payment Protocol (seller role)
# -------------------------------

payment_proto = Protocol(spec=payment_protocol_spec, role="seller")


async def request_payment_from_user(
    ctx: Context, user_address: str, description: str | None = None
):
    session_id = str(ctx.session)

    accepted_funds: list[Funds] = []
    fet_amount = os.getenv("FIXED_FET_AMOUNT", "0.1")
    accepted_funds.append(Funds(currency="FET", amount=str(fet_amount), payment_method="fet_direct"))

    metadata: dict[str, str] = {
        "agent": AGENT_NAME,
        "service": "llm_processing",
    }

    use_testnet = os.getenv("FET_USE_TESTNET", "true").lower() == "true"
    metadata["fet_network"] = "stable-testnet" if use_testnet else "mainnet"
    metadata["mainnet"] = "false" if use_testnet else "true"

    if _PROVIDER_WALLET is not None:
        metadata["provider_agent_wallet"] = str(_PROVIDER_WALLET.address())

    recipient_addr = (
        str(_PROVIDER_WALLET.address()) if _PROVIDER_WALLET is not None else str(ctx.agent.address)
    )

    payment_request = RequestPayment(
        accepted_funds=accepted_funds,
        recipient=recipient_addr,
        deadline_seconds=300,
        reference=session_id,
        description=description or "Payment required to proceed with ASI:One processing.",
        metadata=metadata,
    )

    await ctx.send(user_address, payment_request)
    ctx.logger.info(
        f"[payment] RequestPayment sent to {user_address} session={session_id} recipient={recipient_addr}"
    )


@payment_proto.on_message(CommitPayment)
async def on_commit_payment(ctx: Context, sender: str, msg: CommitPayment):
    ctx.logger.info(f"[payment] CommitPayment from {sender} tx={msg.transaction_id}")

    # Default to not verified; attempt FET on-chain verification if possible
    payment_verified = False

    try:
        if msg.funds.payment_method == "fet_direct" and msg.funds.currency == "FET":
            buyer_fet_wallet = None
            if isinstance(msg.metadata, dict):
                buyer_fet_wallet = (
                    msg.metadata.get("buyer_fet_wallet") or msg.metadata.get("buyer_fet_address")
                )
            if not buyer_fet_wallet:
                ctx.logger.error("[payment] missing buyer_fet_wallet in CommitPayment.metadata")
            else:
                payment_verified = _verify_fet_payment_on_chain(
                    transaction_id=msg.transaction_id,
                    expected_amount_fet=str(msg.funds.amount),
                    sender_fet_address=buyer_fet_wallet,
                    use_mainnet=os.getenv("FET_USE_TESTNET", "true").lower() != "true",
                    logger=ctx,
                )
        else:
            ctx.logger.error(
                f"[payment] unsupported method={msg.funds.payment_method} currency={msg.funds.currency}"
            )
    except Exception as e:
        ctx.logger.error(f"[payment] verification error: {e}")

    session_id = str(ctx.session)
    if payment_verified:
        ctx.storage.set(_storage_key(sender, session_id, "verified_payment"), True)
        await ctx.send(sender, CompletePayment(transaction_id=msg.transaction_id))

        # Process pending prompt if present
        pending = ctx.storage.get(_storage_key(sender, session_id, "current_prompt"))
        if pending:
            system = (
                "You are a concise, medically-aware assistant. Provide safe, educational information "
                "and do not give medical diagnoses. Encourage consulting licensed professionals."
            )
            reply = call_asi_one_chat(pending, system=system)
            await ctx.send(sender, create_text_chat(reply))
        else:
            await ctx.send(
                sender,
                create_text_chat("Payment verified. Please send your request to proceed."),
            )
    else:
        await ctx.send(
            sender,
            CancelPayment(transaction_id=msg.transaction_id, reason="Payment verification failed"),
        )
        # Clear flags to allow a fresh attempt
        ctx.storage.remove(_storage_key(sender, session_id, "verified_payment"))


@payment_proto.on_message(RejectPayment)
async def on_reject_payment(ctx: Context, sender: str, msg: RejectPayment):
    ctx.logger.info(f"[payment] rejected by {sender}: {msg.reason}")
    session_id = str(ctx.session)
    ctx.storage.remove(_storage_key(sender, session_id, "verified_payment"))
    await ctx.send(
        sender,
        create_text_chat(
            "You rejected the payment. Reply again and I'll send a new payment request."
        ),
    )


@payment_proto.on_message(CancelPayment)
async def on_cancel_payment(ctx: Context, sender: str, msg: CancelPayment):
    ctx.logger.info(f"[payment] canceled by {sender}: {msg.reason}")
    session_id = str(ctx.session)
    ctx.storage.remove(_storage_key(sender, session_id, "verified_payment"))
    await ctx.send(sender, create_text_chat("Payment canceled. You can try again any time."))


# -------------------------------
# Optional: On-chain verification helper (FET)
# -------------------------------

def _verify_fet_payment_on_chain(
    transaction_id: str,
    expected_amount_fet: str,
    sender_fet_address: str,
    use_mainnet: bool,
    logger: Context,
) -> bool:
    """Verify FET transfer by querying the Fetch.ai blockchain via CosmPy.

    Gracefully degrades to False on failure; logs details for observability.
    """
    try:
        from cosmpy.aerial.client import LedgerClient, NetworkConfig
    except Exception as e:
        logger.logger.error(f"[payment] CosmPy not available for verification: {e}")
        return False

    try:
        network_config = (
            NetworkConfig.fetchai_mainnet() if use_mainnet else NetworkConfig.fetchai_stable_testnet()
        )
        ledger = LedgerClient(network_config)
        expected_amount_micro = int(float(expected_amount_fet) * (10 ** 18))

        if _PROVIDER_WALLET is None:
            logger.logger.error("[payment] provider wallet not set")
            return False

        expected_recipient = str(_PROVIDER_WALLET.address())
        denom = "afet" if use_mainnet else "atestfet"

        tx_response = ledger.query_tx(transaction_id)
        if not tx_response.is_successful():
            logger.logger.error(f"[payment] tx not successful: {transaction_id}")
            return False

        recipient_found = False
        amount_found = False
        sender_found = False

        for event_type, event_attrs in tx_response.events.items():
            if event_type == "transfer":
                if event_attrs.get("recipient") == expected_recipient:
                    recipient_found = True
                if event_attrs.get("sender") == sender_fet_address:
                    sender_found = True
                amount_str = event_attrs.get("amount", "")
                if amount_str and amount_str.endswith(denom):
                    try:
                        amount_value = int(amount_str.replace(denom, ""))
                        if amount_value >= expected_amount_micro:
                            amount_found = True
                    except Exception:
                        pass

        ok = recipient_found and amount_found and sender_found
        logger.logger.info(
            f"[payment] verify result={ok} recipient={recipient_found} amount={amount_found} sender={sender_found}"
        )
        return ok
    except Exception as e:
        logger.logger.error(f"[payment] verification exception: {e}")
        return False


# -------------------------------
# Include protocols and run
# -------------------------------

agent.include(chat_proto, publish_manifest=True)
agent.include(payment_proto, publish_manifest=True)


if __name__ == "__main__":
    # Fund the agent on testnet if balance is low (no-op on mainnet)
    try:
        fund_agent_if_low(agent.wallet.address())
    except Exception as e:
        agent.logger.warning(f"fund_agent_if_low skipped: {e}")

    # Expose wallet for payment protocol metadata/verification
    _PROVIDER_WALLET = agent.wallet

    agent.logger.info(
        f"Starting {AGENT_NAME} at {AGENT_ENDPOINT} address={agent.address} model={ASI_ONE_MODEL}"
    )
    agent.run()
