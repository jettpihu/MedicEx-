import React from 'react';
import { AnalysisResult } from '../types';
import { Stethoscope, Building2, MapPin, Phone, Calendar, Star } from 'lucide-react';

interface Props {
  result: AnalysisResult;
  userLocation: string;
}

export const DoctorsView: React.FC<Props> = ({ result, userLocation }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-200">
        <div className="flex items-start justify-between">
            <div>
                <h2 className="text-3xl font-extrabold font-brand mb-2">Medical Assistance</h2>
                <p className="text-blue-100 text-lg">
                    Based on the analysis, we have identified the appropriate specialists for you.
                </p>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <Stethoscope size={32} />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 md:col-span-3">
              <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Recommended Specialist</h3>
                  <div className="flex items-center space-x-3">
                      <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                        <Stethoscope size={24} />
                      </div>
                      <span className="text-2xl font-bold text-slate-800">{result.recommended_specialist}</span>
                  </div>
              </div>
          </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800 flex items-center">
                <Building2 className="mr-2 text-indigo-500" />
                Top Medical Centers {userLocation ? `in ${userLocation}` : 'Nearby'}
            </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.local_medical_centers && result.local_medical_centers.length > 0 ? (
                result.local_medical_centers.map((center, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all group">
                        <div className="flex justify-between items-start mb-3">
                             <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                <Building2 size={20} />
                             </div>
                             <div className="flex text-amber-400">
                                <Star size={14} fill="currentColor" />
                                <Star size={14} fill="currentColor" />
                                <Star size={14} fill="currentColor" />
                                <Star size={14} fill="currentColor" />
                                <Star size={14} fill="currentColor" />
                             </div>
                        </div>
                        <h4 className="font-bold text-lg text-slate-800 mb-2">{center}</h4>
                        <div className="space-y-2 text-sm text-slate-500">
                            <div className="flex items-center">
                                <MapPin size={14} className="mr-2" />
                                <span>{userLocation || 'International Medical Center'}</span>
                            </div>
                            <div className="flex items-center">
                                <Phone size={14} className="mr-2" />
                                <span>+1 (555) 123-4567</span>
                            </div>
                        </div>
                        <button className="w-full mt-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors flex items-center justify-center">
                            <Calendar size={16} className="mr-2" />
                            Book Appointment
                        </button>
                    </div>
                ))
            ) : (
                <p className="text-slate-500">No specific medical centers found.</p>
            )}
        </div>
      </div>
    </div>
  );
};