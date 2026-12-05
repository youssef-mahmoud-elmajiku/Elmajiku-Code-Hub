import React from 'react';
import {
  LayoutDashboard,
  Target,
  CalendarDays,
  GraduationCap,
  BookOpen,
  CheckSquare,
  AlertCircle,
  FileText,
  Calendar,
  Award,
  Building2,
  FolderKanban,
  Users,
  Clock,
  Briefcase,
  Receipt,
  Share2,
  GitBranch,
  Sparkles,
  Image,
  ExternalLink,
  HeartPulse,
  Coins,
  Brain,
  SlidersHorizontal,
  Plus,
  Cloud,
  History,
  BarChart3,
  X,
  LogOut,
  RotateCcw
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TabKey } from '../../types';
import { LIFE_DOMAINS, LIFE_PERSONAS } from '../../types/lifeos';

export const Sidebar: React.FC = () => {
  const {
    user,
    userProfile,
    role,
    activeTab,
    setActiveTab,
    studentTasks,
    obstacles,
    exams,
    projects,
    contentPosts,
    lifeGoals,
    familyEvents,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    setIsOnboardingOpen,
    logout,
    resetAllData
  } = useApp();

  const activeDomains = userProfile?.activeDomains || ['learning', 'goals', 'calendar'];
  const personaConfig = userProfile?.persona ? LIFE_PERSONAS[userProfile.persona] : null;

  const urgentStudentTasksCount = studentTasks.filter(t => t.status !== 'done' && t.priority === 'urgent').length;
  const openObstaclesCount = obstacles.filter(o => o.status === 'open').length;
  const activeProjectsCount = projects.filter(p => p.status !== 'completed').length;
  const scheduledPostsCount = contentPosts.filter(p => p.status === 'scheduled').length;
  const activeGoalsCount = lifeGoals.filter(g => g.status === 'active').length;
  const pendingFamilyEventsCount = familyEvents.filter(e => !e.isCompleted).length;

  interface NavItem {
    key: TabKey;
    label: string;
    icon: any;
    badge?: number;
    badgeColor?: string;
  }

  interface NavSection {
    title: string;
    icon: any;
    items: NavItem[];
  }

  const sections: NavSection[] = [];

  if (role === 'client') {
    sections.push({
      title: 'CLIENT PORTAL • بوابة العميل',
      icon: Briefcase,
      items: [
        { key: 'client_portal', label: 'متابعة مشروعي والاعتمادات', icon: FolderKanban }
      ]
    });
  } else {
    // 🌟 LIFEOS CORE
    sections.push({
      title: 'LIFEOS CORE • نظام تشغيل الحياة',
      icon: Sparkles,
      items: [
        { key: 'lifeos_dashboard', label: 'لوحة حياتي (LifeOS Hub)', icon: LayoutDashboard },
        {
          key: 'lifeos_goals',
          label: 'بوصلة الأهداف الكبرى',
          icon: Target,
          badge: activeGoalsCount,
          badgeColor: 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
        },
        { key: 'lifeos_calendar', label: 'التقويم الموحد المركزي', icon: CalendarDays },
        { key: 'lifeos_timeline', label: 'شريط مسيرة الحياة (Timeline)', icon: History },
        { key: 'lifeos_analytics', label: 'المؤشرات والتحليلات الذكية', icon: BarChart3 },
        { key: 'lifeos_settings', label: 'النسخ السحابي والإعدادات', icon: Cloud }
      ]
    });

    // 🎓 LEARNING DOMAIN
    if (activeDomains.includes('learning')) {
      sections.push({
        title: 'LEARNING • التعلم والدراسة',
        icon: GraduationCap,
        items: [
          { key: 'student_dashboard', label: 'لوحة المتابعة الدراسية', icon: LayoutDashboard },
          { key: 'student_subjects', label: 'المواد والمحاضرات (AI)', icon: BookOpen },
          {
            key: 'student_tasks',
            label: 'إدارة التسكات والواجبات',
            icon: CheckSquare,
            badge: urgentStudentTasksCount,
            badgeColor: 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
          },
          {
            key: 'student_obstacles',
            label: 'تتبع العقبات والحلول',
            icon: AlertCircle,
            badge: openObstaclesCount,
            badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
          },
          { key: 'student_notes', label: 'دفتر الملاحظات الذكي', icon: FileText },
          {
            key: 'student_exams',
            label: 'جدول الامتحانات والعد التنازلي',
            icon: Award,
            badge: exams.length,
            badgeColor: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
          }
        ]
      });
    }

    // 💼 WORK & CAREER DOMAIN
    if (activeDomains.includes('work')) {
      sections.push({
        title: 'WORK & PROJECTS • العمل والمشاريع',
        icon: Building2,
        items: [
          { key: 'company_dashboard', label: 'لوحة قيادة العمل', icon: LayoutDashboard },
          {
            key: 'company_projects',
            label: 'المشاريع والمهام الحالية',
            icon: FolderKanban,
            badge: activeProjectsCount,
            badgeColor: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
          },
          { key: 'company_team', label: 'فريق العمل والحضور', icon: Users },
          { key: 'company_time_tracking', label: 'تتبع ساعات العمل', icon: Clock }
        ]
      });
    }

    // 👨‍👩‍👧‍👦 FAMILY & HOME DOMAIN
    if (activeDomains.includes('family')) {
      sections.push({
        title: 'FAMILY & HOME • الأسرة والمنزل',
        icon: Users,
        items: [
          {
            key: 'lifeos_family',
            label: 'دفتر العائلة والمسؤوليات',
            icon: Users,
            badge: pendingFamilyEventsCount,
            badgeColor: 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
          }
        ]
      });
    }

    // 🏃‍♂️ HEALTH & VITALITY DOMAIN
    if (activeDomains.includes('health')) {
      sections.push({
        title: 'HEALTH • الصحة واللياقة',
        icon: HeartPulse,
        items: [
          { key: 'lifeos_health', label: 'مؤشرات النشاط والصحة', icon: HeartPulse }
        ]
      });
    }

    // 💰 FINANCE & WEALTH DOMAIN
    if (activeDomains.includes('finance')) {
      sections.push({
        title: 'FINANCE • المالية والثروة',
        icon: Coins,
        items: [
          { key: 'lifeos_finance', label: 'الميزانية والتدفق المالي', icon: Coins },
          ...(role === 'admin'
            ? [
                { key: 'company_clients' as TabKey, label: 'العملاء والعقود الرسمية', icon: Briefcase },
                { key: 'company_invoices' as TabKey, label: 'الفواتير والمدفوعات', icon: Receipt }
              ]
            : [])
        ]
      });
    }

    // 📚 SECOND BRAIN / KNOWLEDGE DOMAIN
    if (activeDomains.includes('knowledge')) {
      sections.push({
        title: 'SECOND BRAIN • بنك المعرفة',
        icon: Brain,
        items: [
          { key: 'lifeos_knowledge', label: 'خزينة الحكمة والملاحظات', icon: Brain }
        ]
      });
    }

    // ✍️ CONTENT & CMS DOMAIN
    if (activeDomains.includes('content') && role === 'admin') {
      sections.push({
        title: 'CONTENT & CMS • صناعة المحتوى',
        icon: Share2,
        items: [
          { key: 'cms_dashboard', label: 'إحصائيات المحتوى', icon: LayoutDashboard },
          {
            key: 'cms_calendar',
            label: 'تقويم النشر والتوزيع',
            icon: CalendarDays,
            badge: scheduledPostsCount,
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
          },
          { key: 'cms_workflow', label: 'مسار الإنتاج (Workflow)', icon: GitBranch },
          { key: 'cms_ai_assistant', label: 'المساعد التسويقي (Gemini)', icon: Sparkles },
          { key: 'cms_library', label: 'مكتبة الوسائط والتصاميم', icon: Image }
        ]
      });
    }
  }

  const renderNavList = () => (
    <>
      {/* App Logo Header */}
      <div className="flex items-center gap-3 mb-1 px-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-emerald-500 p-[2px]">
          <div className="w-full h-full bg-[#0F0F12] rounded-[10px] flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="url(#logo-grad-sidebar)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <linearGradient id="logo-grad-sidebar" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-white font-black text-lg tracking-wide">ELMAJILU</span>
            <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[9px] font-bold">
              LifeOS
            </span>
          </div>
          <span className="text-indigo-400 font-mono text-[9px] tracking-[0.3em] uppercase -mt-0.5">
            Human Core
          </span>
        </div>
      </div>

      {/* User profile with Persona Badge */}
      <div className="p-3.5 sm:p-4 rounded-3xl bg-white/5 border border-white/10 space-y-2.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white text-sm italic shadow-lg shadow-indigo-600/30 shrink-0 border border-indigo-400/40">
            {user?.name ? (
              user.name.trim().split(/\s+/).length >= 2
                ? (user.name.trim().split(/\s+/)[0][0] + user.name.trim().split(/\s+/)[1][0]).toUpperCase()
                : user.name.trim().slice(0, 2).toUpperCase()
            ) : (
              role === 'admin' ? 'AD' : role === 'team_member' ? 'TM' : 'CL'
            )}
          </div>
          <div className="overflow-hidden flex-1">
            <h3 className="font-bold text-sm text-white truncate" title={user?.name || ''}>
              {user?.name || (role === 'admin' ? 'المدير المسؤول' : 'المستخدم')}
            </h3>
            <p className="text-[11px] font-mono text-white/40 uppercase tracking-tight truncate">
              {user?.email || 'USER'}
            </p>
          </div>
        </div>

        {/* Persona Pill */}
        {personaConfig && (
          <div className="flex items-center justify-between bg-white/5 px-2.5 py-1 rounded-xl border border-white/5 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-indigo-300">
              <span>{personaConfig.icon}</span>
              <span>{personaConfig.title}</span>
            </span>
            <span className="text-[10px] font-mono text-white/40">
              {activeDomains.length} دوائر
            </span>
          </div>
        )}
      </div>

      {/* Manage Life Domains Button */}
      <button
        onClick={() => {
          setIsOnboardingOpen(true);
          setIsMobileMenuOpen(false);
        }}
        className="w-full py-2.5 px-3 rounded-2xl text-xs font-bold bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-dashed border-white/20 transition-all flex items-center justify-center gap-2"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
        <span>تخصيص دوائر الحياة (+ Manage)</span>
      </button>

      {/* Dynamic Nav List */}
      <div className="flex flex-col gap-6">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-3 text-[10px] font-black font-mono text-white/40 uppercase tracking-[0.2em]">
              <section.icon className="w-3.5 h-3.5 text-indigo-400" />
              <span>{section.title}</span>
            </div>
            <div className="flex flex-col gap-1">
              {section.items.map(item => {
                const isActive = activeTab === item.key;
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setActiveTab(item.key);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-bold transition-all duration-150 text-right ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400'
                        : 'text-white/60 hover:text-white hover:bg-white/5 active:scale-[0.99]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-white/40'}`} />
                      <span className="font-bold">{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${item.badgeColor || 'bg-white/10 text-white'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile-Only Actions */}
      <div className="lg:hidden pt-4 border-t border-white/10 space-y-2">
        <button
          onClick={() => {
            if (window.confirm('هل ترغب في إعادة ضبط جميع البيانات النموذجية؟')) {
              resetAllData();
              setIsMobileMenuOpen(false);
            }
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/5 text-white/60 hover:text-white text-xs font-semibold border border-white/5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة ضبط البيانات النموذجية</span>
        </button>

        <button
          onClick={() => {
            logout();
            setIsMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-bold"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>تسجيل الخروج من الحساب</span>
        </button>
      </div>

      {/* Brand Watermark / Footer */}
      <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/40 uppercase tracking-widest">
        <span>LIFEOS v1.0</span>
        <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          ACTIVE
        </span>
      </div>
    </>
  );

  return (
    <>
      {/* 💻 Desktop Sidebar (Sticky, always visible on lg+) */}
      <aside className="hidden lg:flex w-72 shrink-0 bg-[#0F0F12] border-l border-white/10 p-6 flex-col gap-6 overflow-y-auto max-h-[calc(100vh-80px)] sticky top-[73px]">
        {renderNavList()}
      </aside>

      {/* 📱 Mobile Drawer (Slide-Over Sheet with Backdrop) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop Blur */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity animate-fadeIn"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-[85%] max-w-xs bg-[#0F0F12] border-l border-white/10 h-full flex flex-col p-4 sm:p-5 overflow-y-auto shadow-2xl z-10 animate-slideLeft">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-xs font-black tracking-widest text-indigo-400 uppercase font-mono">
                قائمة الأقسام • MENU
              </span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-5 flex-1">
              {renderNavList()}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
