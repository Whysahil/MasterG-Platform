
import React from 'react';
import { AppView } from '../types';
import { 
  LayoutDashboard, 
  PenTool, 
  MessageSquare, 
  BookOpen, 
  Image as ImageIcon, 
  Globe,
  GraduationCap
} from 'lucide-react';

interface NavigationProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { view: AppView.DASHBOARD, icon: LayoutDashboard, label: 'Home' },
    { view: AppView.EXAM_PREP, icon: GraduationCap, label: 'Exams' },
    { view: AppView.LMR, icon: BookOpen, label: 'Notes' },
    { view: AppView.CHAT, icon: MessageSquare, label: 'AI Tutor' },
    { view: AppView.WHITEBOARD, icon: PenTool, label: 'Board' },
    { view: AppView.POSTER, icon: ImageIcon, label: 'Poster' },
    { view: AppView.STITCH, icon: Globe, label: 'Translate' },
  ];

  return (
    <>
      {/* DESKTOP & TABLET SIDEBAR (Hidden on Mobile) */}
      <div className="hidden lg:flex w-64 bg-slate-900 text-white flex-col flex-shrink-0 transition-all duration-300 h-full border-r border-slate-800">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm z-10">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-900/20">M</div>
          <div>
            <span className="font-bold text-lg tracking-tight block leading-none">MasterG</span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Offline AI</span>
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={22} className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/20 rounded-l-full" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-slate-800/50 rounded-lg p-3 text-xs text-slate-400 border border-slate-700/50">
            <p className="font-semibold text-slate-300 mb-1">Cross-Platform Ready</p>
            <p className="opacity-70">v2.1 • Mobile & Web</p>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Visible only on lg and smaller) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 z-50 pb-safe">
        <nav className="flex justify-around items-center p-2 h-[60px]">
          {/* We show only top 5 items for mobile bottom bar to prevent crowding */}
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 active:scale-95 transition-transform ${
                  isActive ? 'text-indigo-400' : 'text-slate-500'
                }`}
              >
                <div className={`p-1.5 rounded-xl transition-colors ${isActive ? 'bg-indigo-500/10' : 'bg-transparent'}`}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
          {/* Mobile "More" Menu Trigger (Logic handled via switching logic if needed, simplifed here) */}
        </nav>
      </div>
    </>
  );
};

export default Navigation;
