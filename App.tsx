import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ImageUpload } from './components/ImageUpload';
import { ImageGenerator } from './components/ImageGenerator';
import { AnalysisResultView } from './components/AnalysisResultView';
import { DoctorsView } from './components/DoctorsView';
import { DietPlanView } from './components/DietPlanView';
import { ContactView } from './components/ContactView';
import { FeedbackView } from './components/FeedbackView';
import { AuthScreen } from './components/AuthScreen';
import { AnalysisResult, AnalysisStatus } from './types';
import { analyzeMedicalImage } from './services/gemini';
import { Microscope, AlertCircle, Sparkles, MapPin, FileText, Stethoscope, Utensils, ChevronRight, Plus, Bot, Heart, Activity, LogOut, Home as HomeIcon, MessageSquare, Mail, Zap, Shield, Search } from 'lucide-react';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<any>(null);
  
  // App State
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState('');
  
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'analysis' | 'doctors' | 'diet' | 'contact' | 'feedback'>('home');

  useEffect(() => {
    // Check for existing session
    const storedSession = localStorage.getItem('medicex_session');
    if (storedSession) {
      setUser(JSON.parse(storedSession));
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
  };

  const handleLogout = () => {
    // Only remove the active session, keep the account data ('medicex_account')
    localStorage.removeItem('medicex_session');
    setUser(null);
    setResult(null);
    setSelectedImage(null);
    setActiveTab('home');
  };

  const handleImageSelect = (file: File | null) => {
    setSelectedImage(file);
    setResult(null);
    setAnalysisStatus(AnalysisStatus.IDLE);
    setError(null);
    // Stay on home tab while selecting/uploading
    setActiveTab('home');
  };

  const startNewAnalysis = () => {
    handleImageSelect(null);
    setActiveTab('home');
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setAnalysisStatus(AnalysisStatus.ANALYZING);
    setError(null);

    try {
      const data = await analyzeMedicalImage(selectedImage, userLocation);
      setResult(data);
      setAnalysisStatus(AnalysisStatus.SUCCESS);
      setActiveTab('analysis'); // Auto switch to result
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Please try again or check your API key.");
      setAnalysisStatus(AnalysisStatus.ERROR);
    }
  };

  // 1. Show Auth Screen if not logged in
  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  // Define the Home View Component inline for clarity
  const HomeView = () => (
    <div className="space-y-12 relative animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Animated Cartoon Elements (Background) */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-[-1] opacity-60 hidden xl:block overflow-hidden">
         <div className="absolute top-10 left-[-50px] animate-[bounce_4s_infinite]">
            <Bot size={64} className="text-slate-300 rotate-[-12deg]" />
         </div>
         <div className="absolute top-20 right-[-50px] animate-[pulse_3s_infinite]">
            <Heart size={48} className="text-rose-200 fill-rose-100" />
         </div>
         <div className="absolute bottom-40 left-[-30px] animate-[spin_10s_linear_infinite]">
            <Activity size={56} className="text-blue-200" />
         </div>
         <div className="absolute bottom-60 right-[-40px] animate-[bounce_5s_infinite]">
            <Stethoscope size={64} className="text-emerald-200 rotate-[15deg]" />
         </div>
      </div>

      {/* Header Area */}
      <div className="text-center space-y-6 relative">
        <div className="inline-flex items-center space-x-2 bg-white border border-rose-200 rounded-full px-4 py-1.5 shadow-sm mb-2 hover:scale-105 transition-transform duration-300">
            <Sparkles size={14} className="text-rose-500" />
            <span className="text-xs font-bold text-rose-500 tracking-wider uppercase">AI Powered Analysis</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight font-brand leading-tight">
          Medical Insight <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-red-600">Reimagined.</span>
        </h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Welcome, <span className="font-bold text-rose-600">{user.fullName || user.identifier}</span>! 
          Upload an X-ray, CT scan, or MRI for instant analysis.
        </p>
      </div>

      {/* Main Action Area */}
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Upload Section */}
        <div className="bg-white/50 backdrop-blur-sm p-2 rounded-[2rem] shadow-xl shadow-rose-100/50 border border-white hover:shadow-2xl hover:shadow-rose-200/50 transition-all duration-300">
            <ImageUpload 
              onImageSelected={handleImageSelect} 
              selectedImage={selectedImage}
              isAnalyzing={analysisStatus === AnalysisStatus.ANALYZING}
            />
        </div>

        {/* Analysis Action */}
        {selectedImage && analysisStatus !== AnalysisStatus.ANALYZING && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="w-full max-w-md relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <MapPin size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Enter City/Region (e.g. New York) for local doctors" 
                value={userLocation}
                onChange={(e) => setUserLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-rose-300 focus:ring-2 focus:ring-rose-200 bg-white shadow-sm text-slate-700 transition-all placeholder:text-slate-400"
              />
            </div>

            <button
              onClick={handleAnalyze}
              className="group relative inline-flex items-center justify-center px-8 py-4 text-xl font-bold text-white transition-all duration-200 bg-rose-600 font-brand rounded-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-rose-200 hover:bg-rose-700 hover:shadow-xl hover:shadow-rose-500/30 hover:-translate-y-1 active:scale-95"
            >
              <Microscope className="mr-3 h-6 w-6 group-hover:rotate-12 transition-transform" />
              Run Analysis
              <div className="absolute -inset-1 rounded-2xl bg-rose-400 opacity-0 group-hover:opacity-20 blur-md transition duration-200" />
            </button>
          </div>
        )}

        {/* Error Message */}
        {analysisStatus === AnalysisStatus.ERROR && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-2xl flex items-center shadow-sm animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-red-100 p-2 rounded-full mr-4">
                <AlertCircle className="text-red-600" size={24} />
            </div>
            <div>
                <h3 className="text-red-900 font-bold font-brand">Analysis Failed</h3>
                <p className="text-red-700 text-sm mt-0.5">{error}</p>
            </div>
          </div>
        )}
        
        {/* Features Dashboard Widgets - Only show if not selecting an image yet */}
        {!selectedImage && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
               <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                   <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                      <Zap size={24} />
                   </div>
                   <h3 className="font-bold text-lg text-slate-800 mb-2">Instant AI Analysis</h3>
                   <p className="text-slate-500 text-sm leading-relaxed">
                       Advanced algorithms scan X-rays & MRIs in seconds to detect anomalies.
                   </p>
               </div>
               
               <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                   <div className="bg-emerald-50 w-12 h-12 rounded-xl flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
                      <Search size={24} />
                   </div>
                   <h3 className="font-bold text-lg text-slate-800 mb-2">Find Specialists</h3>
                   <p className="text-slate-500 text-sm leading-relaxed">
                       Get matched with top-rated doctors in your specific region.
                   </p>
               </div>

               <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                   <div className="bg-amber-50 w-12 h-12 rounded-xl flex items-center justify-center text-amber-600 mb-4 group-hover:scale-110 transition-transform">
                      <Shield size={24} />
                   </div>
                   <h3 className="font-bold text-lg text-slate-800 mb-2">Privacy First</h3>
                   <p className="text-slate-500 text-sm leading-relaxed">
                       Your medical data is encrypted and secure. We prioritize your privacy.
                   </p>
               </div>
            </div>
        )}

        {/* Generator */}
        {!selectedImage && (
          <div className="pt-8 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
             <ImageGenerator onImageGenerated={handleImageSelect} />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] font-sans selection:bg-rose-500 selection:text-white overflow-x-hidden">
      {/* Background decoration */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-rose-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-blue-200/10 rounded-full blur-3xl" />
      </div>

      <Header userIdentifier={user.fullName || user.identifier} onLogout={handleLogout} />

      <main className="relative z-10 flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        
        {/* Main Grid Layout with Persistent Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
            
            {/* SIDEBAR NAVIGATION - Always Visible */}
            <aside className="hidden lg:block">
                <div className="sticky top-24 space-y-4">
                    
                    {/* Navigation Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Menu</div>
                        <nav className="space-y-2">
                            <button 
                                onClick={() => setActiveTab('home')}
                                className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all ${
                                activeTab === 'home' 
                                ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' 
                                : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                <div className="flex items-center">
                                    <HomeIcon size={20} className="mr-3" />
                                    Home
                                </div>
                                {activeTab === 'home' && <ChevronRight size={16} />}
                            </button>

                            {/* Conditional Tabs */}
                            <button 
                                onClick={() => result && setActiveTab('analysis')}
                                disabled={!result}
                                className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all ${
                                activeTab === 'analysis' 
                                ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                                : result 
                                    ? 'text-slate-600 hover:bg-slate-50' 
                                    : 'text-slate-300 cursor-not-allowed'
                                }`}
                            >
                                <div className="flex items-center">
                                    <FileText size={20} className="mr-3" />
                                    Analysis Report
                                </div>
                                {activeTab === 'analysis' && <ChevronRight size={16} />}
                            </button>

                            <button 
                                onClick={() => result && setActiveTab('doctors')}
                                disabled={!result}
                                className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all ${
                                activeTab === 'doctors' 
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                                : result 
                                    ? 'text-slate-600 hover:bg-blue-50 hover:text-blue-600'
                                    : 'text-slate-300 cursor-not-allowed'
                                }`}
                            >
                                <div className="flex items-center">
                                    <Stethoscope size={20} className="mr-3" />
                                    Find Doctors
                                </div>
                                {activeTab === 'doctors' && <ChevronRight size={16} />}
                            </button>

                            <button 
                                onClick={() => result && setActiveTab('diet')}
                                disabled={!result}
                                className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all ${
                                activeTab === 'diet' 
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' 
                                : result
                                    ? 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-600'
                                    : 'text-slate-300 cursor-not-allowed'
                                }`}
                            >
                                <div className="flex items-center">
                                    <Utensils size={20} className="mr-3" />
                                    Dietary Plan
                                </div>
                                {activeTab === 'diet' && <ChevronRight size={16} />}
                            </button>
                        </nav>
                        
                        <div className="mt-6 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Support</div>
                         <nav className="space-y-2">
                            <button 
                                onClick={() => setActiveTab('contact')}
                                className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all ${
                                activeTab === 'contact' 
                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' 
                                : 'text-slate-600 hover:bg-purple-50 hover:text-purple-600'
                                }`}
                            >
                                <div className="flex items-center">
                                    <Mail size={20} className="mr-3" />
                                    Contact Us
                                </div>
                                {activeTab === 'contact' && <ChevronRight size={16} />}
                            </button>

                            <button 
                                onClick={() => setActiveTab('feedback')}
                                className={`w-full flex items-center justify-between p-3 rounded-xl font-bold transition-all ${
                                activeTab === 'feedback' 
                                ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' 
                                : 'text-slate-600 hover:bg-orange-50 hover:text-orange-600'
                                }`}
                            >
                                <div className="flex items-center">
                                    <MessageSquare size={20} className="mr-3" />
                                    Feedback
                                </div>
                                {activeTab === 'feedback' && <ChevronRight size={16} />}
                            </button>
                        </nav>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-3">
                        <button 
                            onClick={startNewAnalysis}
                            className="w-full flex items-center justify-center p-3 rounded-xl border-2 border-slate-100 text-slate-600 font-bold hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50 transition-all group"
                        >
                            <Plus size={18} className="mr-2 group-hover:rotate-90 transition-transform" />
                            New Analysis
                        </button>
                    </div>
                    
                    {/* User Profile Card */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 text-white shadow-lg">
                        <div className="flex items-center space-x-3 mb-3">
                            <div className="bg-white/10 p-2 rounded-full">
                                <Bot size={20} className="text-rose-400" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400 font-bold uppercase">Logged in as</p>
                                <p className="font-bold text-sm truncate w-[140px]">{user.fullName || 'User'}</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors flex items-center justify-center"
                        >
                            <LogOut size={14} className="mr-2" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className="min-w-0">
                {/* Mobile Navigation (Visible only on small screens) */}
                <div className="lg:hidden mb-6 overflow-x-auto pb-2 -mx-4 px-4 flex space-x-3 scrollbar-hide">
                     <button 
                        onClick={() => setActiveTab('home')}
                        className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm border whitespace-nowrap ${activeTab === 'home' ? 'bg-rose-500 text-white border-rose-600' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                        Home
                    </button>
                    {result && (
                        <>
                            <button 
                                onClick={() => setActiveTab('analysis')}
                                className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm border whitespace-nowrap ${activeTab === 'analysis' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-600'}`}
                            >
                                Report
                            </button>
                            <button 
                                onClick={() => setActiveTab('doctors')}
                                className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm border whitespace-nowrap ${activeTab === 'doctors' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-600'}`}
                            >
                                Doctors
                            </button>
                            <button 
                                onClick={() => setActiveTab('diet')}
                                className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm border whitespace-nowrap ${activeTab === 'diet' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200 text-slate-600'}`}
                            >
                                Diet Plan
                            </button>
                        </>
                    )}
                    <button 
                        onClick={() => setActiveTab('contact')}
                        className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm border whitespace-nowrap ${activeTab === 'contact' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                        Contact
                    </button>
                     <button 
                        onClick={() => setActiveTab('feedback')}
                        className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold text-sm border whitespace-nowrap ${activeTab === 'feedback' ? 'bg-orange-500 text-white border-orange-500' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                        Feedback
                    </button>
                </div>

                {activeTab === 'home' && <HomeView />}
                {activeTab === 'analysis' && result && <AnalysisResultView result={result} />}
                {activeTab === 'doctors' && result && <DoctorsView result={result} userLocation={userLocation} />}
                {activeTab === 'diet' && result && <DietPlanView result={result} />}
                {activeTab === 'contact' && <ContactView />}
                {activeTab === 'feedback' && <FeedbackView />}
            </div>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default App;