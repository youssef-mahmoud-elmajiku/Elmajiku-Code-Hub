import React from 'react';
import {
  Sparkles,
  Bell,
  Search,
  RotateCcw,
  LogOut,
  Command
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface HeaderProps {
  onOpenCommandPalette?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCommandPalette }) => {
  const {
    user,
    role,
    logout,
    setIsAiAdvisorOpen,
    isNotificationsOpen,
    setIsNotificationsOpen,
    notifications,
    resetAllData
  } = useApp();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-30 bg-[#0F0F12]/95 border-b border-white/10 px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand & Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center font-black text-xl sm:text-2xl italic text-white shadow-lg shadow-indigo-600/30 ring-1 ring-white/20 shrink-0">
            E
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-base sm:text-xl lg:text-2xl font-black tracking-tighter uppercase text-white font-display">
                Elmajilu <span className="text-indigo-500">Code Hub</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-widest px-1.5 sm:px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 uppercase">
                OS
              </span>
            </div>
            <p className="text-[10px] text-white/40 font-mono tracking-tight hidden md:block">
              STUDENT & COMPANY HQ • GEMINI 3.7 FLASH
            </p>
          </div>
        </div>

        {/* Mobile Right Quick Controls (Clean & Compact) */}
        <div className="flex md:hidden items-center gap-1.5">
          {/* Quick Search / Command Palette */}
          <button
            onClick={onOpenCommandPalette}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 active:scale-95 transition-all"
            title="البحث السريع (Ctrl + K)"
          >
            <Search className="w-4 h-4 text-indigo-400" />
          </button>

          {/* Notifications button */}
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 active:scale-95 transition-all"
            title="مركز الإشعارات والتنبيهات"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute 1 top-1 left-1 w-2 h-2 bg-indigo-500 rounded-full" />
            )}
          </button>

          {/* Compact User Pill */}
          <div className="flex items-center bg-white/5 px-2.5 py-1 rounded-xl border border-white/10 text-xs gap-1.5">
            <div className="w-5 h-5 rounded-full bg-indigo-600/50 flex items-center justify-center text-[10px] font-bold text-indigo-200">
              {user?.name ? user.name.slice(0, 1).toUpperCase() : 'U'}
            </div>
            <span className="text-[11px] font-bold text-white max-w-[70px] truncate">
              {user?.name ? user.name.split(' ')[0] : 'أنت'}
            </span>
          </div>
        </div>

        {/* Desktop Controls */}
        <div className="hidden md:flex flex-wrap items-center justify-end gap-3">
          {/* Command Palette Trigger */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all text-xs group"
            title="البحث السريع والأوامر (Ctrl + K)"
          >
            <Search className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-medium">بحث سريع...</span>
            <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-mono bg-white/10 text-white/80 rounded border border-white/10 font-bold">
              <span>Ctrl</span>
              <span>K</span>
            </kbd>
          </button>

          {/* User Profile & Logout */}
          <div className="flex items-center bg-[#0A0A0B] p-1 rounded-full border border-white/10 text-xs gap-1">
            <div className="flex items-center gap-2 px-3 py-1">
              <div className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-[10px] font-bold text-indigo-300 shrink-0">
                {user?.name ? user.name.slice(0, 1).toUpperCase() : 'U'}
              </div>
              <span className="text-xs font-bold text-white tracking-wide">
                {user?.name || 'مستخدم'}
              </span>
              <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20 uppercase">
                {user?.role || role}
              </span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all duration-150 bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white border border-red-500/30"
              title="تسجيل الخروج"
            >
              <span className="uppercase tracking-tight text-[11px]">خروج</span>
            </button>
          </div>

          {/* AI Advisor Button */}
          <button
            onClick={() => setIsAiAdvisorOpen(true)}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 border border-indigo-400/40 transition-all transform active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
            <span>AI ADVISOR</span>
            <span className="px-1.5 py-0.5 text-[9px] bg-white/20 rounded-md font-mono">GEMINI</span>
          </button>

          {/* Notifications button */}
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-colors"
            title="مركز الإشعارات والتنبيهات"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-indigo-500 text-[10px] font-black rounded-full flex items-center justify-center text-white ring-2 ring-[#0F0F12]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Reset Demo Data Button */}
          <button
            onClick={() => {
              if (window.confirm('هل ترغب في إعادة ضبط جميع البيانات إلى حالتها الأولية النموذجية؟')) {
                resetAllData();
              }
            }}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white border border-white/10 flex items-center justify-center transition-colors"
            title="إعادة ضبط البيانات النموذجية"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
