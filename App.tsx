
import React, { useState, Suspense, lazy } from 'react';
import Navigation from './components/Navigation';
import { AppView } from './types';
import { LayoutDashboard, GraduationCap, BookOpen, MessageSquare, PenTool, Loader2, User as UserIcon } from 'lucide-react';

// Lazy Load Heavy Components to unblock Main Thread on startup
const Whiteboard = lazy(() => import('./components/Whiteboard'));
const Chat = lazy(() => import('./components/Chat'));
const LMR = lazy(() => import('./components/LMR'));
const PosterGen = lazy(() => import('./components/PosterGen'));
const Stitch = lazy(() => import('./components/Stitch'));
const ExamPrep = lazy(() => import('./components/ExamPrep'));

const LoadingFallback = () => (
  <div className="h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 gap-3">
    <Loader2 size={40} className="animate-spin text-indigo-600" />
    <p className="text-sm font-medium animate-pulse">Loading Module...</p>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const userName = 'Student'; // Default username since auth is removed

  const renderView = () => {
    switch (currentView) {
      case AppView.WHITEBOARD:
        return <Whiteboard />;
      case AppView.CHAT:
        return <Chat />;
      case AppView.LMR:
        return <LMR />;
      case AppView.POSTER:
        return <PosterGen />;
      case AppView.STITCH:
        return <Stitch />;
      case AppView.EXAM_PREP:
        return <ExamPrep />;
      case AppView.DASHBOARD:
      default:
        return <Dashboard onNavigate={setCurrentView} userName={userName} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Sidebar for Desktop, Bottom Bar for Mobile */}
      <Navigation currentView={currentView} onNavigate={setCurrentView} />
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden h-full relative flex flex-col">
        {/* Content Container - Padded bottom for mobile nav, no padding for desktop sidebar */}
        <div className="flex-1 p-3 lg:p-6 overflow-hidden relative pb-[70px] lg:pb-6">
          <Suspense fallback={<LoadingFallback />}>
             <div className="h-full w-full max-w-7xl mx-auto animate-in fade-in duration-300">
               {renderView()}
             </div>
          </Suspense>
        </div>
      </main>
    </div>
  );
};

interface DashboardProps {
    onNavigate: (view: AppView) => void;
    userName: string;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, userName }) => {
  return (
    <div className="h-full overflow-y-auto pb-4 scrollbar-thin scrollbar-thumb-slate-300">
      <header className="mb-6 lg:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 mb-1">Welcome, {userName}</h1>
            <p className="text-sm lg:text-base text-slate-600">Your offline learning dashboard is ready.</p>
        </div>
        <div className="flex gap-2">
             <div className="px-3 py-2 bg-white border border-slate-200 rounded-lg flex items-center gap-2 text-slate-600 text-sm font-medium shadow-sm">
                <UserIcon size={16} className="text-indigo-500" /> <span className="hidden sm:inline">{userName}</span>
             </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-6 mb-8">
        <DashboardCard 
          title="Exam Prep Mode" 
          desc="JEE, NEET, and UPSC practice with Step-by-Step solutions."
          color="bg-red-600"
          icon={GraduationCap}
          onClick={() => onNavigate(AppView.EXAM_PREP)}
        />
        <DashboardCard 
          title="Syllabus & Notes" 
          desc="Generate NCERT-aligned notes for CBSE, ICSE, and State Boards."
          color="bg-amber-500"
          icon={BookOpen}
          onClick={() => onNavigate(AppView.LMR)}
        />
        <DashboardCard 
          title="AI Tutor Chat" 
          desc="Clear doubts in Hinglish, Tamil, Bengali and more."
          color="bg-emerald-500"
          icon={MessageSquare}
          onClick={() => onNavigate(AppView.CHAT)}
        />
        <DashboardCard 
          title="Smart Whiteboard" 
          desc="Handwrite math problems to get instant solutions."
          color="bg-indigo-500"
          icon={PenTool}
          onClick={() => onNavigate(AppView.WHITEBOARD)}
        />
      </div>
      
      <div className="p-4 lg:p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Board & Exam Status</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
           <StatusItem label="CBSE/NCERT" value="Aligned" status="active" />
           <StatusItem label="State Boards" value="Supported" status="active" />
           <StatusItem label="JEE/NEET" value="PYQ Ready" status="active" />
           <StatusItem label="Languages" value="14 Indian" status="active" />
        </div>
      </div>
    </div>
  );
};

const DashboardCard: React.FC<{ title: string; desc: string; color: string; icon: any; onClick: () => void }> = ({ title, desc, color, icon: Icon, onClick }) => (
  <button 
    onClick={onClick}
    className="text-left group bg-white p-5 lg:p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden active:scale-[0.98]"
  >
    <div className={`w-10 h-10 lg:w-12 lg:h-12 ${color} rounded-xl mb-4 flex items-center justify-center text-white shadow-lg opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all`}>
      <Icon size={20} className="lg:w-6 lg:h-6" />
    </div>
    <h3 className="text-base lg:text-lg font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{title}</h3>
    <p className="text-slate-500 text-xs lg:text-sm leading-relaxed">{desc}</p>
    
    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-20 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
        <Icon size={48} className="text-slate-900" />
    </div>
  </button>
);

const StatusItem: React.FC<{ label: string; value: string; status: 'active' | 'warning' }> = ({ label, value, status }) => (
  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
    <div className="text-[10px] lg:text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">{label}</div>
    <div className="flex items-center gap-2 font-medium text-slate-800 text-sm">
      <span className={`w-2 h-2 rounded-full ${status === 'active' ? 'bg-green-500' : 'bg-amber-500'} shadow-[0_0_8px_rgba(34,197,94,0.4)]`}></span>
      {value}
    </div>
  </div>
);

export default App;
