import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeMedicalImage = async (file: File, location: string): Promise<AnalysisResult> => {
  const imagePart = await fileToGenerativePart(file);
  const locationContext = location ? `The user is located in ${location}.` : "The user has not specified a location.";

  const prompt = `
    You are a medical-image analysis assistant.
    Your task is to analyze the uploaded medical image (X-ray / CT / MRI / skin lesion photo) and identify if there are ANY visual patterns that may indicate cancer or abnormal tissue growth.
    
    Important rules:
    - DO NOT give a medical diagnosis.
    - DO NOT claim certainty.
    - Only describe visual findings.
    - Always recommend professional medical evaluation.
    - If the image is NOT a medical image (e.g. a cat, a landscape), state that in the "observed_indicators" and set prediction to "Uncertain".
    
    ${locationContext}
    Based on the analysis, suggest the specific type of medical specialist the user should see (e.g., Oncologist, Dermatologist, Orthopedist).
    If a location is provided, list 3 reputable hospitals or medical centers in that region that specialize in this area. If no location is provided, list 3 world-renowned institutions or general advice on finding a clinic.
    Also, provide a nutritional dietary plan (3-5 items) that generally supports health for this potential condition (e.g., calcium for bones, antioxidants for general health).

    Analyze the attached image and return a JSON response.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        imagePart,
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prediction: {
            type: Type.STRING,
            description: "Cancer detected / No signs of cancer / Uncertain",
          },
          confidence_score: {
            type: Type.STRING,
            description: "0–100%",
          },
          observed_indicators: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List visible patterns, anomalies, mass, shapes, spots",
          },
          medical_reasoning: {
            type: Type.STRING,
            description: "Short, simple explanation of how you reached the result",
          },
          next_steps: {
            type: Type.STRING,
            description: "What the user should do (e.g., consult doctor, get tests)",
          },
          recommended_specialist: {
            type: Type.STRING,
            description: "The type of specialist doctor to consult",
          },
          local_medical_centers: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of recommended hospitals or clinics in the user's region",
          },
          dietary_plan: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of recommended foods or dietary habits",
          },
        },
        required: ["prediction", "confidence_score", "observed_indicators", "medical_reasoning", "next_steps", "recommended_specialist", "local_medical_centers", "dietary_plan"],
      },
      systemInstruction: "You are an expert medical imaging AI assistant designed to screen images for potential abnormalities. You are cautious, professional, and always prioritize patient safety by recommending real doctors.",
    },
  });

  if (!response.text) {
    throw new Error("No response from Gemini API");
  }

  try {
    return JSON.parse(response.text) as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse JSON", response.text);
    throw new Error("Invalid response format from AI");
  }
};

export const generateMedicalImage = async (type: string, condition: string): Promise<string> => {
  const prompt = `Generate a realistic medical image of a ${type} showing ${condition}. The image should be high quality, detailed, and photorealistic suitable for medical analysis. Do not include text or labels on the image.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("Failed to generate image");
};