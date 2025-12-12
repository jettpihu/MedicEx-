import React, { useState } from 'react';
import { MessageSquare, Star, ThumbsUp } from 'lucide-react';

export const FeedbackView: React.FC = () => {
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
     return (
        <div className="animate-in fade-in zoom-in duration-500 h-full flex flex-col items-center justify-center py-20 text-center">
           <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm animate-bounce">
              <ThumbsUp size={48} className="text-green-600" />
           </div>
           <h2 className="text-4xl font-extrabold text-slate-800 mb-4 font-brand">Thank You!</h2>
           <p className="text-slate-500 text-xl max-w-md mx-auto leading-relaxed">
              Your feedback is incredibly valuable to us. We will use it to make MedicEx better for everyone.
           </p>
           <button 
             onClick={() => { setSubmitted(false); setRating(0); }}
             className="mt-10 px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all hover:-translate-y-1 shadow-lg"
           >
              Send more feedback
           </button>
        </div>
     );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-8 text-white shadow-xl shadow-orange-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12">
            <MessageSquare size={140} />
        </div>
        <h2 className="text-3xl font-extrabold font-brand mb-2 relative z-10">Give Feedback</h2>
        <p className="text-orange-100 text-lg relative z-10">
          Tell us about your experience. We love hearing from you!
        </p>
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 shadow-xl shadow-slate-200/50">
          <div className="text-center mb-10">
             <h3 className="text-xl font-bold text-slate-800 mb-4 uppercase tracking-wide">Rate your experience</h3>
             <div className="flex justify-center gap-3">
                {[1, 2, 3, 4, 5].map((star) => (
                   <button
                     key={star}
                     onClick={() => setRating(star)}
                     className={`transition-all duration-300 hover:scale-125 p-1 ${rating >= star ? 'text-amber-400 drop-shadow-md' : 'text-slate-200 hover:text-amber-200'}`}
                   >
                      <Star size={44} fill={rating >= star ? "currentColor" : "none"} strokeWidth={1.5} />
                   </button>
                ))}
             </div>
             <p className="text-sm font-medium text-slate-400 mt-2">
                {rating === 0 ? 'Select a rating' : rating === 5 ? 'Excellent!' : rating >= 3 ? 'Good' : 'We can do better'}
             </p>
          </div>

          <div className="space-y-6">
             <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">What did you like the most?</label>
                <textarea className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-400 outline-none transition-all min-h-[100px] bg-slate-50 focus:bg-white resize-none" placeholder="The analysis was fast..."></textarea>
             </div>
             
             <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">How can we improve?</label>
                <textarea className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-400 outline-none transition-all min-h-[100px] bg-slate-50 focus:bg-white resize-none" placeholder="I would like to see..."></textarea>
             </div>

             <button 
                onClick={() => setSubmitted(true)}
                disabled={rating === 0}
                className={`w-full py-4 text-white font-bold rounded-xl transition-all shadow-lg ${rating > 0 ? 'bg-slate-900 hover:bg-slate-800 hover:-translate-y-1 cursor-pointer' : 'bg-slate-300 cursor-not-allowed'}`}
             >
                Submit Feedback
             </button>
          </div>
      </div>
    </div>
  );
};