import React from 'react';
import {
  Sparkles,
  LayoutDashboard,
  GraduationCap,
  Building2,
  Menu,
  Briefcase,
  Layers
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TabKey } from '../../types';

export const MobileBottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    role,
    setIsAiAdvisorOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    notifications,
    studentTasks
  } = useApp();

  const isLifeOSActive = activeTab.startsWith('lifeos');
  const isStudentActive = activeTab.startsWith('student');
  const isCompanyActive = activeTab.startsWith('company') || activeTab.startsWith('cms');
  const isClientActive = activeTab === 'client_portal';

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const urgentTasksCount = studentTasks.filter(t => t.status !== 'done' && t.priority === 'urgent').length;

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F0F12]/95 backdrop-blur-2xl border-t border-white/10 shadow-[0_-8px_30px_rgba(0,0,0,0.8)] pb-[env(safe-area-inset-bottom,0px)]"
      aria-label="شريط التنقل السفلي"
    >
      <div className="flex items-center justify-around px-2 py-1.5 max-w-lg mx-auto">
        {/* 1. LifeOS Hub */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('lifeos_dashboard');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 active:scale-90 ${
            isLifeOSActive
              ? 'text-indigo-400 font-bold'
              : 'text-white/50 hover:text-white/80'
          }`}
        >
          <div className="relative">
            <LayoutDashboard className={`w-5 h-5 transition-transform ${isLifeOSActive ? 'scale-110 text-indigo-400' : ''}`} />
            {isLifeOSActive && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-500 rounded-full" />
            )}
          </div>
          <span className="text-[10px] mt-1 font-medium tracking-tight">LifeOS</span>
        </button>

        {/* 2. Student Hub (or Client) */}
        {role !== 'client' ? (
          <button
            type="button"
            onClick={() => {
              setActiveTab('student_dashboard');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 active:scale-90 ${
              isStudentActive
                ? 'text-purple-400 font-bold'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <div className="relative">
              <GraduationCap className={`w-5 h-5 transition-transform ${isStudentActive ? 'scale-110 text-purple-400' : ''}`} />
              {urgentTasksCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
              {isStudentActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-purple-500 rounded-full" />
              )}
            </div>
            <span className="text-[10px] mt-1 font-medium tracking-tight">الدراسة</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setActiveTab('client_portal');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 active:scale-90 ${
              isClientActive
                ? 'text-amber-400 font-bold'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-medium tracking-tight">مشروعي</span>
          </button>
        )}

        {/* 3. Central AI Sparkle Button */}
        <button
          type="button"
          onClick={() => setIsAiAdvisorOpen(true)}
          className="flex flex-col items-center justify-center -mt-4 active:scale-95 transition-transform"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-600/40">
            <div className="w-full h-full bg-[#0F0F12] rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-300 animate-pulse" />
            </div>
          </div>
          <span className="text-[10px] text-indigo-300 font-bold mt-0.5">Gemini AI</span>
        </button>

        {/* 4. Company & Projects Hub */}
        {role !== 'client' && (
          <button
            type="button"
            onClick={() => {
              setActiveTab('company_dashboard');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 active:scale-90 ${
              isCompanyActive
                ? 'text-emerald-400 font-bold'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <div className="relative">
              <Building2 className={`w-5 h-5 transition-transform ${isCompanyActive ? 'scale-110 text-emerald-400' : ''}`} />
              {isCompanyActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full" />
              )}
            </div>
            <span className="text-[10px] mt-1 font-medium tracking-tight">الشركة</span>
          </button>
        )}

        {/* 5. Menu / All Sections Drawer */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 active:scale-90 ${
            isMobileMenuOpen
              ? 'text-white font-bold'
              : 'text-white/50 hover:text-white/80'
          }`}
        >
          <div className="relative">
            <Menu className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-indigo-500 rounded-full" />
            )}
          </div>
          <span className="text-[10px] mt-1 font-medium tracking-tight">الأقسام</span>
        </button>
      </div>
    </nav>
  );
};
