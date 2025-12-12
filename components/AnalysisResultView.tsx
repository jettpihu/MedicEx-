import React from 'react';
import { AnalysisResult } from '../types';
import { AlertTriangle, CheckCircle2, HelpCircle, FileText, ArrowRight, Activity } from 'lucide-react';

interface Props {
  result: AnalysisResult;
}

export const AnalysisResultView: React.FC<Props> = ({ result }) => {
  const getStatusColor = (prediction: string) => {
    const p = prediction.toLowerCase();
    if (p.includes('no signs') || p.includes('normal') || p.includes('benign')) return 'green';
    if (p.includes('cancer') || p.includes('detected') || p.includes('abnormal')) return 'red';
    return 'amber'; // Uncertain
  };

  const color = getStatusColor(result.prediction);

  const StatusIcon = () => {
    if (color === 'green') return <CheckCircle2 className="w-8 h-8 text-emerald-500" />;
    if (color === 'red') return <AlertTriangle className="w-8 h-8 text-rose-500" />;
    return <HelpCircle className="w-8 h-8 text-amber-500" />;
  };

  const borderColor = {
    green: 'border-emerald-200',
    red: 'border-rose-200',
    amber: 'border-amber-200',
  }[color];

  const bgColor = {
    green: 'bg-emerald-50',
    red: 'bg-rose-50',
    amber: 'bg-amber-50',
  }[color];

  const textColor = {
    green: 'text-emerald-800',
    red: 'text-rose-800',
    amber: 'text-amber-800',
  }[color];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Primary Result Card */}
      <div className={`rounded-2xl border ${borderColor} ${bgColor} p-6 shadow-sm`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className={`text-sm font-semibold uppercase tracking-wider ${textColor} opacity-80 mb-1`}>
              AI Prediction
            </p>
            <h2 className={`text-3xl font-bold ${textColor}`}>
              {result.prediction}
            </h2>
          </div>
          <StatusIcon />
        </div>

        <div className="mb-4">
            <div className="flex justify-between items-end mb-1">
                <span className={`text-sm font-medium ${textColor}`}>Confidence Score</span>
                <span className={`text-lg font-bold ${textColor}`}>{result.confidence_score}</span>
            </div>
            <div className="w-full bg-white/50 rounded-full h-2.5 overflow-hidden">
                <div 
                    className={`h-2.5 rounded-full ${color === 'red' ? 'bg-rose-500' : color === 'green' ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                    style={{ width: result.confidence_score.includes('%') ? result.confidence_score : '50%' }}
                ></div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Indicators */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center space-x-2 mb-4 text-slate-800">
                <Activity size={20} className="text-blue-600" />
                <h3 className="font-semibold text-lg">Observed Indicators</h3>
            </div>
            {result.observed_indicators.length > 0 ? (
                <ul className="space-y-2">
                    {result.observed_indicators.map((indicator, idx) => (
                        <li key={idx} className="flex items-start text-slate-600">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-blue-400 rounded-full flex-shrink-0"></span>
                            <span>{indicator}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-slate-400 italic">No specific anomaly patterns listed.</p>
            )}
        </div>

        {/* Reasoning */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center space-x-2 mb-4 text-slate-800">
                <FileText size={20} className="text-purple-600" />
                <h3 className="font-semibold text-lg">Medical Reasoning</h3>
            </div>
            <p className="text-slate-600 leading-relaxed">
                {result.medical_reasoning}
            </p>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-6 shadow-md border border-slate-800">
         <div className="flex items-center space-x-2 mb-3 text-blue-400">
            <ArrowRight size={20} />
            <h3 className="font-semibold text-lg uppercase tracking-wide">Recommended Next Steps</h3>
         </div>
         <p className="text-lg font-medium leading-relaxed">
            {result.next_steps}
         </p>
      </div>
    </div>
  );
};