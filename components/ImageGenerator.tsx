import React, { useState } from 'react';
import { Wand2, Sparkles, Loader2, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import { generateMedicalImage } from '../services/gemini';

interface Props {
  onImageGenerated: (file: File) => void;
}

export const ImageGenerator: React.FC<Props> = ({ onImageGenerated }) => {
  const [modality, setModality] = useState('X-Ray');
  const [bodyPart, setBodyPart] = useState('Chest');
  const [condition, setCondition] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!condition) return;
    
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);
    setIsImageLoaded(false);

    // Combine modality and body part for the prompt
    // e.g. "Chest X-Ray", "Brain MRI Scan"
    const imageType = `${bodyPart} ${modality}`;

    try {
      const imageUrl = await generateMedicalImage(imageType, condition);
      setGeneratedImage(imageUrl);
    } catch (err) {
      console.error(err);
      setError("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseImage = async () => {
    if (!generatedImage) return;

    try {
      const res = await fetch(generatedImage);
      const blob = await res.blob();
      const fileName = `generated-${bodyPart.toLowerCase()}-${modality.toLowerCase().replace(/\s/g, '-')}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });
      onImageGenerated(file);
    } catch (e) {
      console.error("Error converting image", e);
      setError("Could not process generated image.");
    }
  };

  const modalities = [
    "X-Ray",
    "CT Scan",
    "MRI Scan",
    "Ultrasound",
    "Skin Photo"
  ];

  const bodyParts = [
    "Chest",
    "Skull/Brain",
    "Abdomen",
    "Spine",
    "Shoulder",
    "Knee",
    "Hand/Wrist",
    "Foot/Ankle",
    "Pelvis"
  ];

  const predefinedConditions = [
    "Healthy/Normal",
    "Displaced Fracture", 
    "Lobar Pneumonia",
    "Glioblastoma (Tumor)", 
    "Scoliosis",
    "Pleural Effusion",
    "Melanoma (Skin)",
    "Kidney Stone"
  ];

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-100 shadow-xl shadow-rose-100/20 overflow-hidden">
      <div className="bg-gradient-to-r from-rose-50 to-white px-6 py-4 border-b border-rose-100 flex items-center justify-between">
         <div className="flex items-center space-x-2">
            <div className="bg-rose-100 p-2 rounded-xl text-rose-600">
               <Wand2 size={20} />
            </div>
            <h3 className="font-bold text-slate-800 font-brand">AI Scan Generator</h3>
         </div>
         <div className="flex items-center text-xs font-bold text-rose-400 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100">
            <Sparkles size={12} className="mr-1" />
            BETA
         </div>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {!generatedImage ? (
            <>
                <p className="text-slate-500 text-sm leading-relaxed">
                    Don't have a scan? Generate a <span className="font-bold text-rose-500">synthetic medical image</span> to test the AI's analysis capabilities.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 font-brand">Modality</label>
                        <select 
                            value={modality}
                            onChange={(e) => setModality(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
                        >
                            {modalities.map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 font-brand">Body Part</label>
                        <select 
                            value={bodyPart}
                            onChange={(e) => setBodyPart(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
                        >
                             {bodyParts.map(bp => (
                                <option key={bp} value={bp}>{bp}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 font-brand">Condition to Depict</label>
                    <div className="relative">
                        <input
                            type="text"
                            value={condition}
                            onChange={(e) => setCondition(e.target.value)}
                            placeholder="e.g. Spiral fracture, Pneumothorax..."
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all pl-4 pr-12"
                        />
                        <div className="absolute right-3 top-3 text-slate-400">
                            <Sparkles size={18} />
                        </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {predefinedConditions.map(c => (
                            <button 
                                key={c}
                                onClick={() => setCondition(c)}
                                className="text-xs font-semibold bg-white border border-slate-200 text-slate-500 px-3 py-1.5 rounded-lg hover:border-rose-300 hover:text-rose-600 transition-colors"
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-center font-medium">
                        <AlertCircle size={16} className="mr-2 flex-shrink-0" />
                        {error}
                    </div>
                )}

                <button
                    onClick={handleGenerate}
                    disabled={!condition || isGenerating}
                    className={`
                        w-full py-4 rounded-xl font-bold font-brand text-lg flex items-center justify-center transition-all duration-300
                        ${!condition || isGenerating 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                            : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg hover:shadow-xl hover:-translate-y-0.5'}
                    `}
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="animate-spin mr-2" />
                            Generating Scan...
                        </>
                    ) : (
                        <>
                            <Wand2 className="mr-2" />
                            Generate Image
                        </>
                    )}
                </button>
            </>
        ) : (
            <div className="animate-in fade-in zoom-in duration-300">
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-inner mb-6 group min-h-[300px] flex items-center justify-center">
                    <img 
                        src={generatedImage} 
                        alt="Generated Medical Scan" 
                        onLoad={() => setIsImageLoaded(true)}
                        className={`w-full h-auto max-h-[400px] object-contain mx-auto transition-opacity duration-700 ease-out ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`} 
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md text-white p-3 rounded-xl text-sm border border-white/10">
                        <span className="opacity-70 text-xs uppercase tracking-wider block mb-0.5">Prompt</span>
                        <p className="font-medium truncate">{bodyPart} {modality} - {condition}</p>
                    </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={() => setGeneratedImage(null)}
                        className="flex-1 py-3 px-4 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center justify-center"
                    >
                        <RefreshCw size={18} className="mr-2" />
                        Try Again
                    </button>
                    <button
                        onClick={handleUseImage}
                        className="flex-1 py-3 px-4 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 shadow-lg shadow-rose-200 transition-all flex items-center justify-center hover:-translate-y-0.5"
                    >
                        Analyze This Scan
                        <ArrowRight size={18} className="ml-2" />
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};