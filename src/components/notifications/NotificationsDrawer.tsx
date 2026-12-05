import React from 'react';
import {
  X,
  Bell,
  CheckCheck,
  Award,
  CheckSquare,
  Clock,
  Briefcase,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationsDrawer: React.FC = () => {
  const {
    isNotificationsOpen,
    setIsNotificationsOpen,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setActiveTab
  } = useApp();

  if (!isNotificationsOpen) return null;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'exam':
        return Award;
      case 'task':
        return CheckSquare;
      case 'deadline':
        return Clock;
      case 'client':
        return Briefcase;
      default:
        return Bell;
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm flex justify-start">
      <div className="w-full max-w-sm bg-slate-900 border-l border-slate-800 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm text-white">مركز التنبيهات والإشعارات</h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={markAllNotificationsAsRead}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-1 rounded-lg hover:bg-slate-800"
              title="تحديد الكل كمقروء"
            >
              <CheckCheck className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsNotificationsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {notifications.map(n => {
            const Icon = getNotificationIcon(n.type);

            return (
              <div
                key={n.id}
                onClick={() => {
                  markNotificationAsRead(n.id);
                  if (n.targetTab) {
                    setActiveTab(n.targetTab as any);
                    setIsNotificationsOpen(false);
                  }
                }}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-1 ${
                  n.isRead
                    ? 'bg-slate-950/40 border-slate-800/60 opacity-70'
                    : 'bg-indigo-950/30 border-indigo-500/40 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <h4 className="font-bold text-xs text-white">{n.title}</h4>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{n.time}</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pr-8">{n.message}</p>
              </div>
            );
          })}

          {notifications.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-xs">لا توجد إشعارات جديدة.</div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 text-center">
          <span className="text-[11px] text-slate-400">التنبيهات المباشرة متزامنة مع الخادم</span>
        </div>
      </div>
    </div>
  );
};
