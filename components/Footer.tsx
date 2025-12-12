import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-rose-100 text-slate-500 py-10 mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex flex-col items-center justify-center space-y-6">
            <div className="flex items-center space-x-2 bg-rose-50 px-4 py-2 rounded-full">
                <ShieldCheck size={20} className="text-rose-500" />
                <span className="text-sm font-bold text-rose-800 font-brand">Safety First</span>
            </div>
            <div className="max-w-2xl bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <p className="font-bold text-slate-800 mb-2 font-brand">Medical Disclaimer</p>
                <p className="text-sm leading-relaxed text-slate-600">
                    MedicEx is an AI prototype for educational purposes only. 
                    It is <strong>NOT</strong> a medical device and does <strong>NOT</strong> provide diagnoses. 
                    Always consult a qualified doctor for health concerns.
                </p>
            </div>
            <p className="text-xs text-rose-300 font-medium">
                Made with ❤️ by MedicEx AI • Powered by Gemini
            </p>
        </div>
      </div>
    </footer>
  );
};