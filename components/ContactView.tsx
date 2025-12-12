import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export const ContactView: React.FC = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl shadow-purple-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
           <Mail size={120} />
        </div>
        <h2 className="text-3xl font-extrabold font-brand mb-2 relative z-10">Contact Us</h2>
        <p className="text-purple-100 text-lg relative z-10">
          We're here to help! Reach out to us for any queries or support.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center space-x-4 mb-2">
                 <div className="bg-purple-50 p-4 rounded-full text-purple-600 group-hover:scale-110 transition-transform">
                    <Mail size={24} />
                 </div>
                 <div>
                    <h3 className="font-bold text-slate-800 text-lg">Email Us</h3>
                    <p className="text-slate-500">support@medicex.ai</p>
                 </div>
              </div>
           </div>
           
           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center space-x-4 mb-2">
                 <div className="bg-purple-50 p-4 rounded-full text-purple-600 group-hover:scale-110 transition-transform">
                    <Phone size={24} />
                 </div>
                 <div>
                    <h3 className="font-bold text-slate-800 text-lg">Call Us</h3>
                    <p className="text-slate-500">+1 (555) 000-HELP</p>
                 </div>
              </div>
           </div>

           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center space-x-4 mb-2">
                 <div className="bg-purple-50 p-4 rounded-full text-purple-600 group-hover:scale-110 transition-transform">
                    <MapPin size={24} />
                 </div>
                 <div>
                    <h3 className="font-bold text-slate-800 text-lg">Visit Us</h3>
                    <p className="text-slate-500">123 AI Boulevard, Tech City</p>
                 </div>
              </div>
           </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-lg">
           <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
              <Send size={20} className="mr-2 text-purple-600" />
              Send a Message
           </h3>
           <form className="space-y-4">
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1.5">Subject</label>
                 <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-slate-50 focus:bg-white" placeholder="How can we help?" />
              </div>
              <div>
                 <label className="block text-sm font-bold text-slate-700 mb-1.5">Message</label>
                 <textarea className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all min-h-[140px] bg-slate-50 focus:bg-white resize-none" placeholder="Type your message here..."></textarea>
              </div>
              <button type="button" className="w-full py-3.5 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all transform active:scale-95 flex items-center justify-center shadow-lg shadow-purple-200">
                 Send Message
              </button>
           </form>
        </div>
      </div>
    </div>
  );
};