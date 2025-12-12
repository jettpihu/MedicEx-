import React from 'react';
import { HeartPulse, Activity, User, LogOut } from 'lucide-react';

interface HeaderProps {
  userIdentifier?: string;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ userIdentifier, onLogout }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-rose-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between py-3">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-rose-500 to-red-600 p-2.5 rounded-2xl text-white shadow-lg shadow-rose-200 transform transition-transform hover:scale-105 duration-200">
            <HeartPulse size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight font-brand">Medic<span className="text-rose-500">Ex</span></h1>
            <p className="text-xs text-rose-400 font-bold tracking-wide uppercase">Your Health Companion</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center bg-rose-50 px-3 py-1.5 rounded-full border border-rose-100">
                <Activity size={16} className="mr-2 text-rose-500 animate-pulse" />
                <span className="text-xs font-bold text-rose-700">AI Active</span>
            </div>

            {userIdentifier && (
              <div className="flex items-center border-l border-slate-200 pl-4 ml-2 space-x-3">
                 <div className="flex items-center space-x-2 text-slate-600">
                    <div className="bg-slate-100 p-2 rounded-full">
                       <User size={18} />
                    </div>
                    <span className="text-sm font-bold hidden md:inline-block max-w-[150px] truncate">
                        {userIdentifier}
                    </span>
                 </div>
                 {onLogout && (
                   <button 
                     onClick={onLogout}
                     className="text-slate-400 hover:text-red-500 transition-colors p-1"
                     title="Logout"
                   >
                     <LogOut size={20} />
                   </button>
                 )}
              </div>
            )}
        </div>
      </div>
    </header>
  );
};