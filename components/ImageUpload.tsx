import React, { useState, useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon, ScanLine } from 'lucide-react';

interface ImageUploadProps {
  onImageSelected: (file: File | null) => void;
  selectedImage: File | null;
  isAnalyzing: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, selectedImage, isAnalyzing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    
    // Create preview
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    onImageSelected(file);
  };

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onImageSelected(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*"
      />

      {!selectedImage ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative group cursor-pointer
            border-3 border-dashed rounded-3xl p-12
            flex flex-col items-center justify-center text-center
            transition-all duration-300 ease-in-out
            ${isDragging 
              ? 'border-rose-500 bg-rose-50 scale-[1.01] shadow-xl shadow-rose-100' 
              : 'border-slate-200 hover:border-rose-400 hover:bg-rose-50/50 bg-white shadow-sm hover:shadow-xl hover:shadow-rose-100/40 hover:scale-[1.02]'}
          `}
        >
          <div className={`
            p-5 rounded-2xl mb-5 transition-transform duration-300 group-hover:scale-110
            ${isDragging ? 'bg-rose-100 text-rose-600' : 'bg-rose-50 text-rose-300 group-hover:bg-rose-100 group-hover:text-rose-500'}
          `}>
            <UploadCloud size={48} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2 font-brand">
            Upload Scan
          </h3>
          <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6 leading-relaxed">
            Drag & drop an <span className="text-rose-500 font-medium">X-ray, CT Scan, MRI</span>, or skin photo here.
          </p>
          <div className="flex gap-2 text-xs text-slate-400 font-bold uppercase tracking-wide">
             <span className="bg-slate-100 px-3 py-1.5 rounded-lg">JPG</span>
             <span className="bg-slate-100 px-3 py-1.5 rounded-lg">PNG</span>
             <span className="bg-slate-100 px-3 py-1.5 rounded-lg">WEBP</span>
          </div>
        </div>
      ) : (
        <div className="relative rounded-3xl overflow-hidden border-2 border-slate-100 bg-white shadow-lg shadow-slate-200/50">
            <div className="bg-white px-5 py-4 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center space-x-3 text-slate-700">
                    <div className="bg-rose-100 p-1.5 rounded-lg">
                        <ImageIcon size={18} className="text-rose-500" />
                    </div>
                    <span className="text-sm font-bold truncate max-w-[200px]">{selectedImage.name}</span>
                </div>
                {!isAnalyzing && (
                    <button 
                        onClick={clearImage}
                        className="text-slate-400 hover:text-rose-500 transition-colors p-2 rounded-full hover:bg-rose-50"
                        title="Remove image"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>
            <div className="relative aspect-video bg-slate-900 flex items-center justify-center overflow-hidden">
                {previewUrl && (
                    <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="max-h-[400px] w-auto mx-auto object-contain" 
                    />
                )}
                {isAnalyzing && (
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                        <div className="relative">
                            <div className="absolute inset-0 bg-rose-500/30 blur-xl rounded-full"></div>
                            <ScanLine size={64} className="text-rose-400 animate-pulse relative z-10" />
                        </div>
                        <p className="font-bold text-xl mt-6 font-brand animate-pulse">MedicEx is thinking...</p>
                        <p className="text-sm text-slate-300 mt-2">Analyzing patterns & anomalies</p>
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};