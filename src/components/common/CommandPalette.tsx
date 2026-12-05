import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  X,
  BookOpen,
  FolderKanban,
  CheckSquare,
  Sparkles,
  Download,
  LogOut,
  Plus,
  Receipt,
  Users,
  Calendar,
  Share2,
  ExternalLink,
  GraduationCap,
  Building2,
  Clock,
  ArrowRight,
  Command,
  FileText,
  Target,
  HeartPulse,
  Coins,
  Brain,
  SlidersHorizontal,
  CalendarDays
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TabKey } from '../../types';
import { pdfService } from '../../services/pdfService';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  title: string;
  subtitle?: string;
  category: 'navigation' | 'academic' | 'business' | 'action';
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const {
    user,
    subjects,
    projects,
    studentTasks,
    invoices,
    clients,
    setActiveTab,
    setIsAiAdvisorOpen,
    logout,
    lectures,
    obstacles,
    notes,
    exams,
    teamMembers,
    timeLogs,
    contentPosts,
    notifications,
    setIsOnboardingOpen
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global keydown handler inside palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Build searchable items
  const allItems: PaletteItem[] = useMemo(() => {
    const items: PaletteItem[] = [];

    // Quick Actions
    items.push({
      id: 'act-customize-lifeos',
      title: 'تخصيص دوائر الحياة والشخصية (LifeOS Customizer)',
      subtitle: 'تعديل شخصيتك، واختيار الدوائر المفعلة والهدف الأهم',
      category: 'action',
      icon: SlidersHorizontal,
      badge: 'LifeOS Core',
      badgeColor: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
      onSelect: () => {
        setIsOnboardingOpen(true);
        onClose();
      }
    });

    items.push({
      id: 'act-ai',
      title: 'استشارة المستشار الاستراتيجي الذكي (LifeOS AI)',
      subtitle: 'تحليل الأولويات، موازنة دوائر الحياة، وحل التحديات',
      category: 'action',
      icon: Sparkles,
      badge: 'LifeOS AI',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      onSelect: () => {
        setIsAiAdvisorOpen(true);
        onClose();
      }
    });

    items.push({
      id: 'act-backup',
      title: 'تصدير نسخة احتياطية من مساحة العمل (Backup Export)',
      subtitle: 'حفظ جميع المواد والمشاريع والمهام والفواتير في ملف JSON مشفر',
      category: 'action',
      icon: Download,
      badge: 'JSON Backup',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      onSelect: () => {
        pdfService.exportWorkspaceBackup(
          {
            subjects,
            lectures,
            studentTasks,
            obstacles,
            notes,
            exams,
            projects,
            clients,
            invoices,
            teamMembers,
            timeLogs,
            contentPosts,
            notifications
          },
          user?.name || 'User'
        );
        onClose();
      }
    });

    // Navigation Items
    const navs: Array<{ title: string; tab: TabKey; icon: React.ElementType; sub: string }> = [
      { title: 'لوحة تشغيل حياتي المركزية (LifeOS Hub)', tab: 'lifeos_dashboard', icon: Sparkles, sub: 'نظرة شمولية موحدة على جميع دوائر حياتك اليوم' },
      { title: 'بوصلة الأهداف الكبرى (Goals Engine)', tab: 'lifeos_goals', icon: Target, sub: 'إدارة وتتبع الأهداف العابرة لجميع جوانب الحياة' },
      { title: 'التقويم الموحد الشامل (Unified Calendar)', tab: 'lifeos_calendar', icon: CalendarDays, sub: 'كل الامتحانات والمشاريع ومناسبات الأسرة في تقويم واحد' },
      { title: 'دفتر الأسرة والمنزل (Family & Home)', tab: 'lifeos_family', icon: Users, sub: 'أفراد العائلة، المواعيد المنزلية، ومسؤوليات البيت' },
      { title: 'مؤشرات الصحة واللياقة (Health & Vitality)', tab: 'lifeos_health', icon: HeartPulse, sub: 'شرب الماء، النوم، النشاط البدني، والمزاج' },
      { title: 'المالية والثروة والميزانية (Finance & Wealth)', tab: 'lifeos_finance', icon: Coins, sub: 'الدخل والمصاريف وصناديق الادخار والفواتير' },
      { title: 'بنك المعرفة والعقل الثاني (Second Brain)', tab: 'lifeos_knowledge', icon: Brain, sub: 'خزينة الأفكار والحكم وخلاصات الكتب المنظمة' },
      { title: 'المواد الدراسية والمحاضرات (AI)', tab: 'student_subjects', icon: BookOpen, sub: 'إدارة المقررات وكبسولات المحاضرات بالذكاء الاصطناعي' },
      { title: 'المهام والواجبات والعقبات', tab: 'student_tasks', icon: CheckSquare, sub: 'متابعة الواجبات وحلول العقبات بالذكاء الاصطناعي' },
      { title: 'جدول الامتحانات والعد التنازلي', tab: 'student_exams', icon: Calendar, sub: 'العد التنازلي للاختبارات والمواعيد' },
      { title: 'المشاريع البرمجية والمهام', tab: 'company_projects', icon: FolderKanban, sub: 'تتبع الـ Sprints والـ Milestones' },
      { title: 'فريق العمل وتتبع الساعات', tab: 'company_team', icon: Clock, sub: 'إدارة الفريق وساعات العمل اليومية' },
      { title: 'العملاء والفواتير الرسمية', tab: 'company_clients', icon: Receipt, sub: 'إصدار الفواتير ومتابعة الحسابات' },
      { title: 'صناعة المحتوى والتسويق الرقمي', tab: 'cms_dashboard', icon: Share2, sub: 'أفكار وجدولة منشورات LinkedIn وX' },
      { title: 'بوابة العميل (Client Portal)', tab: 'client_portal', icon: ExternalLink, sub: 'شاشة مخصصة لاعتماد مراحل المشروع' }
    ];

    navs.forEach(n => {
      items.push({
        id: `nav-${n.tab}`,
        title: `انتقل إلى: ${n.title}`,
        subtitle: n.sub,
        category: 'navigation',
        icon: n.icon,
        badge: 'تنقل',
        badgeColor: 'bg-white/10 text-white/70 border-white/10',
        onSelect: () => {
          setActiveTab(n.tab);
          onClose();
        }
      });
    });

    // Subjects
    subjects.forEach(sub => {
      const subLectures = lectures.filter(l => l.subjectId === sub.id);
      items.push({
        id: `sub-${sub.id}`,
        title: `المادة: ${sub.name}`,
        subtitle: `${sub.code || 'كود عام'} • ${subLectures.length} محاضرة مسجلة`,
        category: 'academic',
        icon: BookOpen,
        badge: 'مادة دراسية',
        badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
        onSelect: () => {
          setActiveTab('student_subjects');
          onClose();
        }
      });
    });

    // Projects
    projects.forEach(p => {
      items.push({
        id: `proj-${p.id}`,
        title: `مشروع: ${p.name}`,
        subtitle: `إنجاز ${p.progress}% • الميزانية $${p.budget?.toLocaleString() || 5000} • التسليم: ${p.deadline}`,
        category: 'business',
        icon: FolderKanban,
        badge: 'مشروع شركة',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        onSelect: () => {
          setActiveTab('company_projects');
          onClose();
        }
      });
    });

    // Clients
    clients.forEach(c => {
      items.push({
        id: `client-${c.id}`,
        title: `العميل: ${c.company || c.name}`,
        subtitle: `المسؤول: ${c.contactPerson || 'غير محدد'} • القيمة التعاقدية $${c.contractValue?.toLocaleString() || 5000}`,
        category: 'business',
        icon: Users,
        badge: 'عميل',
        badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        onSelect: () => {
          setActiveTab('company_clients');
          onClose();
        }
      });
    });

    // Tasks
    studentTasks.filter(t => t.status !== 'done').slice(0, 5).forEach(t => {
      items.push({
        id: `task-${t.id}`,
        title: `مهمة: ${t.title}`,
        subtitle: `الأولوية: ${t.priority === 'urgent' ? 'عاجلة' : t.priority === 'high' ? 'عالية' : 'عادية'} • الاستحقاق: ${t.deadline}`,
        category: 'academic',
        icon: CheckSquare,
        badge: 'مهمة قادمة',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        onSelect: () => {
          setActiveTab('student_tasks');
          onClose();
        }
      });
    });

    // Logout
    items.push({
      id: 'act-logout',
      title: 'تسجيل الخروج من الحساب',
      subtitle: `تسجيل خروج ${user?.name || ''} وتفريغ الجلسة بأمان`,
      category: 'action',
      icon: LogOut,
      badge: 'خروج',
      badgeColor: 'bg-red-500/20 text-red-300 border-red-500/30',
      onSelect: () => {
        onClose();
        logout();
      }
    });

    return items;
  }, [subjects, projects, studentTasks, clients, invoices, user, setActiveTab, setIsAiAdvisorOpen, logout, onClose]);

  // Filter items by query
  const filteredItems = useMemo(() => {
    if (!query.trim()) return allItems;
    const q = query.toLowerCase().trim();
    return allItems.filter(
      item =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.badge && item.badge.toLowerCase().includes(q))
    );
  }, [allItems, query]);

  // Keyboard navigation
  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filteredItems[selectedIndex];
      if (item) item.onSelect();
    }
  };

  // Scroll selected into view
  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center p-4 pt-16 md:pt-24 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-indigo-500/30 rounded-2xl shadow-2xl shadow-indigo-950/50 overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyNavigation}
      >
        {/* Search Input Header */}
        <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-slate-900/90">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="ابحث عن مادة، مشروع، عميل، فاتورة، أو اكتب أمراً..."
            className="w-full bg-transparent text-white placeholder:text-white/40 text-sm md:text-base outline-none font-medium"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-white/40 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-white/40">
            <span>ESC للإغلاق</span>
          </div>
        </div>

        {/* Results List */}
        <div ref={listRef} className="overflow-y-auto p-2 space-y-1 divide-y divide-white/5">
          {filteredItems.length === 0 ? (
            <div className="p-12 text-center text-white/40">
              <Command className="w-8 h-8 mx-auto mb-3 opacity-30 text-indigo-400" />
              <p className="text-sm">لا توجد نتائج مطابقة لـ "{query}"</p>
              <p className="text-xs text-white/25 mt-1">جرّب البحث باسم مادة، مشروع، أو تنقل سريع</p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  data-index={idx}
                  onClick={item.onSelect}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-white translate-x-1'
                      : 'hover:bg-white/5 text-white/80 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30' : 'bg-white/5 text-white/60'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate flex items-center gap-2">
                        <span>{item.title}</span>
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-white/40 truncate mt-0.5">{item.subtitle}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 mr-3">
                    {item.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor || 'bg-white/10 text-white/60 border-white/10'}`}>
                        {item.badge}
                      </span>
                    )}
                    {isSelected && (
                      <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        <span>Enter</span>
                        <ArrowRight className="w-3 h-3 rotate-180" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 border-t border-white/10 bg-slate-950/60 flex items-center justify-between text-[11px] text-white/40 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/10 text-white/70">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/10 text-white/70">↓</kbd> للتنقل
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/10 text-white/70">Enter</kbd> للاختيار
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Elmajilu Command Hub</span>
          </div>
        </div>
      </div>
    </div>
  );
};
