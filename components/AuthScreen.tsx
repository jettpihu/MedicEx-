import React, { useState, useEffect } from 'react';
import { HeartPulse, Mail, Lock, Phone, ArrowRight, UserPlus, LogIn, Sparkles, User } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (user: any) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState(''); // Email or Phone
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if a registered account exists on this device
    const savedAccountStr = localStorage.getItem('medicex_account');
    if (savedAccountStr) {
        try {
            const savedAccount = JSON.parse(savedAccountStr);
            if (savedAccount && savedAccount.identifier) {
                setIdentifier(savedAccount.identifier);
                setIsRegistering(false); // Default to login screen
            }
        } catch (e) {
            console.error("Failed to parse saved account", e);
        }
    } else {
        setIsRegistering(true); // Default to register screen if no account found
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegistering && !fullName) {
      setError('Please enter your full name');
      return;
    }

    if (!identifier || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (isRegistering) {
      // Register Logic (Mock)
      const newUser = { fullName, identifier, password };
      
      // Save permanently as the device's registered account
      localStorage.setItem('medicex_account', JSON.stringify(newUser));
      
      // Save as active session
      localStorage.setItem('medicex_session', JSON.stringify(newUser));
      
      onLogin(newUser);
    } else {
      // Login Logic (Mock)
      const storedAccountStr = localStorage.getItem('medicex_account');
      
      if (storedAccountStr) {
        const storedAccount = JSON.parse(storedAccountStr);
        if (storedAccount.identifier === identifier && storedAccount.password === password) {
          // Create active session
          localStorage.setItem('medicex_session', storedAccountStr);
          onLogin(storedAccount);
        } else {
          setError('Invalid credentials');
        }
      } else {
        setError('User not found. Please register first.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-rose-50/50 flex items-center justify-center p-4">
      <div className="bg-white max-w-4xl w-full rounded-[2rem] shadow-2xl shadow-rose-100 overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        
        {/* Cartoon/Illustration Side */}
        <div className="md:w-1/2 bg-gradient-to-br from-rose-500 to-red-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-6">
                <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                    <HeartPulse size={24} />
                </div>
                <h1 className="text-2xl font-extrabold font-brand">MedicEx</h1>
            </div>
            <h2 className="text-4xl font-extrabold mb-4 leading-tight">
              {isRegistering ? "Join the Health Revolution" : "Welcome Back!"}
            </h2>
            <p className="text-rose-100 text-lg opacity-90">
              Your AI-powered medical assistant is ready to help you analyze patterns and save lives.
            </p>
          </div>

          {/* Animated Background Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <Sparkles className="absolute top-20 right-10 text-rose-300 w-12 h-12 animate-bounce opacity-50" />
          <div className="absolute bottom-10 right-10 z-10">
             {/* Cartoon Character Representation */}
             <div className="relative">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg animate-[bounce_3s_infinite]">
                    <HeartPulse className="text-rose-500 w-12 h-12" />
                </div>
                <div className="absolute -bottom-2 w-24 h-4 bg-black/20 rounded-[100%] blur-sm animate-[pulse_3s_infinite]"></div>
             </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="md:w-1/2 p-10 md:p-14 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
                {isRegistering ? "Create Patient Account" : "Sign In"}
            </h3>
            <p className="text-slate-500 mb-8">
                {isRegistering ? "Enter your details to get started" : "Enter your credentials to access your home"}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
                {isRegistering && (
                  <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
                      <label className="text-sm font-bold text-slate-700 ml-1">Patient Full Name</label>
                      <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                            <User size={18} />
                          </div>
                          <input 
                              type="text" 
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="John Doe"
                              className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all font-medium text-slate-700"
                          />
                      </div>
                  </div>
                )}

                <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700 ml-1">Email or Phone</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                           {identifier.match(/^[0-9]+$/) ? <Phone size={18} /> : <Mail size={18} />}
                        </div>
                        <input 
                            type="text" 
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="patient@example.com or 555-0123"
                            className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all font-medium text-slate-700"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                           <Lock size={18} />
                        </div>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all font-medium text-slate-700"
                        />
                    </div>
                </div>

                {error && (
                    <div className="text-red-500 text-sm font-medium bg-red-50 p-3 rounded-lg flex items-center">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></span>
                        {error}
                    </div>
                )}

                <button 
                    type="submit"
                    className="w-full bg-rose-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-rose-200 hover:bg-rose-700 hover:shadow-xl hover:shadow-rose-300/50 hover:-translate-y-1 transition-all flex items-center justify-center group"
                >
                    {isRegistering ? (
                        <>
                            <UserPlus className="mr-2" size={20} />
                            Register Now
                        </>
                    ) : (
                        <>
                            <LogIn className="mr-2" size={20} />
                            Enter Home
                        </>
                    )}
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
                </button>
            </form>

            <div className="mt-8 text-center">
                <p className="text-slate-500">
                    {isRegistering ? "Already have an account?" : "Don't have an account?"}
                    <button 
                        onClick={() => {
                            setIsRegistering(!isRegistering);
                            setError('');
                        }}
                        className="ml-2 font-bold text-rose-600 hover:text-rose-700 hover:underline"
                    >
                        {isRegistering ? "Login" : "Register"}
                    </button>
                </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};