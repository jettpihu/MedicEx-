import React from 'react';
import { AnalysisResult } from '../types';
import { Utensils, Apple, Info, Leaf, Coffee } from 'lucide-react';

interface Props {
  result: AnalysisResult;
}

export const DietPlanView: React.FC<Props> = ({ result }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-xl shadow-emerald-200">
        <div className="flex items-start justify-between">
            <div>
                <h2 className="text-3xl font-extrabold font-brand mb-2">Nutritional & Dietary Plan</h2>
                <p className="text-emerald-50 text-lg">
                    Personalized dietary suggestions to support your specific health condition.
                </p>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <Leaf size={32} />
            </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start">
        <Info className="text-amber-600 mt-0.5 mr-3 flex-shrink-0" size={20} />
        <p className="text-sm text-amber-800 leading-relaxed">
            These suggestions are general recommendations supporting recovery and immunity. Please consult with a certified nutritionist or your doctor before making drastic changes to your diet.
        </p>
      </div>

      <div>
         <h3 className="text-xl font-bold text-slate-800 flex items-center mb-6">
            <Utensils className="mr-2 text-emerald-500" />
            Recommended Foods & Habits
         </h3>
         
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.dietary_plan.map((item, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-start space-x-4">
                    <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl flex-shrink-0">
                        {idx % 2 === 0 ? <Apple size={24} /> : <Coffee size={24} />}
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800 mb-1">Recommendation #{idx + 1}</h4>
                        <p className="text-slate-600 text-sm leading-relaxed">{item}</p>
                    </div>
                </div>
            ))}
         </div>
      </div>
    </div>
  );
};