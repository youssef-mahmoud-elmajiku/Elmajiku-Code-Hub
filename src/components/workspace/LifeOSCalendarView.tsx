import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  GraduationCap,
  Briefcase,
  Users,
  Target,
  Share2,
  Clock,
  Plus,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LifeDomainId, LIFE_DOMAINS } from '../../types/lifeos';

interface UnifiedEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  domainId: LifeDomainId;
  type: string;
}

export const LifeOSCalendarView: React.FC = () => {
  const {
    exams,
    subjects,
    studentTasks,
    projects,
    familyEvents,
    contentPosts,
    lifeGoals,
    userProfile
  } = useApp();

  const [selectedDomainFilter, setSelectedDomainFilter] = useState<LifeDomainId | 'all'>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Aggregate all events across all domains into one unified timeline
  const unifiedEvents: UnifiedEvent[] = [];

  // 1. Exams (Learning)
  exams.forEach(ex => {
    const sub = subjects.find(s => s.id === ex.subjectId);
    unifiedEvents.push({
      id: `exam_${ex.id}`,
      title: `امتحان: ${ex.title || sub?.name || 'اختبار'}`,
      date: ex.date,
      time: ex.time,
      domainId: 'learning',
      type: 'امتحان نهائي/دوري'
    });
  });

  // 2. Tasks (Learning)
  studentTasks.filter(t => t.status !== 'done').forEach(t => {
    unifiedEvents.push({
      id: `task_${t.id}`,
      title: `تسليم واجب: ${t.title}`,
      date: t.deadline,
      domainId: 'learning',
      type: 'واجب دراسي'
    });
  });

  // 3. Project Milestones (Work)
  projects.forEach(p => {
    p.milestones?.filter(m => m.status !== 'completed').forEach(m => {
      unifiedEvents.push({
        id: `proj_m_${m.id}`,
        title: `تسليم مشروع (${p.name}): ${m.title}`,
        date: m.dueDate,
        domainId: 'work',
        type: 'محطة مشروع'
      });
    });
  });

  // 4. Family Events (Family)
  familyEvents.forEach(fe => {
    unifiedEvents.push({
      id: `fam_${fe.id}`,
      title: `مناسبة عائلية: ${fe.title}`,
      date: fe.date,
      domainId: 'family',
      type: 'موعد أسري'
    });
  });

  // 5. Content Posts (Content)
  contentPosts.filter(p => p.scheduledDate).forEach(p => {
    unifiedEvents.push({
      id: `post_${p.id}`,
      title: `نشر محتوى: ${p.title}`,
      date: p.scheduledDate!,
      time: p.scheduledTime,
      domainId: 'content',
      type: 'جدولة نشر'
    });
  });

  // 6. Strategic Goals (Goals)
  lifeGoals.filter(g => g.status === 'active').forEach(g => {
    unifiedEvents.push({
      id: `goal_${g.id}`,
      title: `موعد هدف: ${g.title}`,
      date: g.targetDate,
      domainId: 'goals',
      type: 'أفق استراتيجي'
    });
  });

  // Filtered list
  const filteredEvents = unifiedEvents
    .filter(ev => {
      if (selectedDomainFilter === 'all') return true;
      return ev.domainId === selectedDomainFilter;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const activeDomains = userProfile?.activeDomains || ['learning', 'work', 'goals'];

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-400 font-mono text-xs font-bold uppercase tracking-wider">
            <CalendarDays className="w-4 h-4" />
            <span>التقويم الموحد المركزي • Unified Master Calendar</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">جدول الحياة المتكامل</h1>
          <p className="text-xs lg:text-sm text-white/60 mt-1">
            لا داعي للتنقل بين 5 جداول؛ كل امتحاناتك، تسليمات عملك، مناسبات عائلتك، ومواعيدك في شاشة واحدة.
          </p>
        </div>
      </div>

      {/* Domain Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedDomainFilter('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${
            selectedDomainFilter === 'all'
              ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30'
              : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
          }`}
        >
          كل المواعيد المشتركة ({unifiedEvents.length})
        </button>

        {activeDomains.map(dId => {
          const domain = LIFE_DOMAINS[dId];
          if (!domain) return null;
          const count = unifiedEvents.filter(e => e.domainId === dId).length;
          const isSelected = selectedDomainFilter === dId;
          return (
            <button
              key={dId}
              onClick={() => setSelectedDomainFilter(dId)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap flex items-center gap-2 ${
                isSelected
                  ? 'bg-white text-black border-white shadow-lg'
                  : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
              }`}
            >
              <span>{domain.name}</span>
              <span className="text-[10px] opacity-60 font-mono">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Events Stream List */}
      <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <h2 className="text-base font-black text-white">المواعيد القادمة في كل الدوائر</h2>
          <span className="text-xs font-mono text-white/40">مرتبة زمنياً حسب الأقرب</span>
        </div>

        <div className="space-y-3">
          {filteredEvents.length > 0 ? (
            filteredEvents.map(event => {
              const domain = LIFE_DOMAINS[event.domainId];
              const eventDate = new Date(event.date);
              const isToday = event.date === new Date().toISOString().split('T')[0];

              return (
                <div
                  key={event.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isToday
                      ? 'bg-blue-950/20 border-blue-500/50 shadow-md shadow-blue-500/10'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/10 shrink-0 font-mono">
                      <span className="text-xs text-white/50">{eventDate.toLocaleDateString('ar-EG', { month: 'short' })}</span>
                      <span className="text-base font-black text-white">{eventDate.getDate() || '—'}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${domain?.badgeColor || 'text-white bg-white/10'}`}>
                          {domain?.name || 'عام'}
                        </span>
                        <span className="text-[10px] text-white/40 font-mono">{event.type}</span>
                        {isToday && (
                          <span className="text-[10px] font-bold bg-blue-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                            اليوم!
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-white">{event.title}</h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-white/60 sm:text-left self-end sm:self-center">
                    {event.time && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span>{event.time}</span>
                      </span>
                    )}
                    <span className="text-white/40">{event.date}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-white/40 space-y-2">
              <CalendarDays className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-sm">لا توجد مواعيد مسجلة في هذا التصنيف.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
