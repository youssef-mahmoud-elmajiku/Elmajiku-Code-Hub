import React, { useState, useEffect } from 'react';
import {
  History,
  Target,
  Flame,
  HeartPulse,
  Coins,
  Briefcase,
  Users,
  GraduationCap,
  BookOpen,
  Sparkles,
  Search,
  Filter,
  Calendar,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useLifeOS } from '../../context/LifeOSContext';
import {
  LifeEvent,
  LifeDomainId,
  LIFE_DOMAINS
} from '../../types/lifeos';
import {
  getStoredEvents,
  groupEventsByPeriod,
  filterTimelineEvents,
  TimelineGroup,
  TIMELINE_EVENT_CUSTOM_NAME
} from '../../services/lifeOSTimelineService';

export const LifeTimelineView: React.FC = () => {
  const { user } = useAuth();
  const { setActiveTab } = useUI();
  const { recordLifeEvent } = useLifeOS();

  const [events, setEvents] = useState<LifeEvent[]>(() => {
    return user?.id ? getStoredEvents(user.id) : [];
  });

  const [selectedDomain, setSelectedDomain] = useState<LifeDomainId | 'all'>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Add Custom Event Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDomain, setNewEventDomain] = useState<LifeDomainId>('goals');
  const [newEventDesc, setNewEventDesc] = useState('');

  // Reload events on user switch or when a new event is recorded anywhere
  const refreshEvents = () => {
    if (user?.id) {
      setEvents(getStoredEvents(user.id));
    }
  };

  useEffect(() => {
    refreshEvents();

    const handleCustomEvent = () => {
      refreshEvents();
    };

    window.addEventListener(TIMELINE_EVENT_CUSTOM_NAME, handleCustomEvent);
    return () => {
      window.removeEventListener(TIMELINE_EVENT_CUSTOM_NAME, handleCustomEvent);
    };
  }, [user?.id]);

  const filteredEvents = filterTimelineEvents(events, selectedDomain, selectedPeriod, searchQuery);
  const groupedTimeline = groupEventsByPeriod(filteredEvents);

  const handleCreateCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    recordLifeEvent({
      domainId: newEventDomain,
      type: 'manual_milestone',
      title: newEventTitle.trim(),
      description: newEventDesc.trim() || undefined,
      timestamp: new Date().toISOString()
    });

    setNewEventTitle('');
    setNewEventDesc('');
    setIsAddModalOpen(false);
    refreshEvents();

    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  // Helper to format event relative/absolute time
  const formatEventTime = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);

      if (diffMins < 1) return 'الآن';
      if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
      if (diffHours < 24 && date.getDate() === now.getDate()) {
        return `اليوم ${date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`;
      }
      return date.toLocaleDateString('ar-EG', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  const getDomainIcon = (domainId: LifeDomainId) => {
    switch (domainId) {
      case 'goals':
        return <Target className="w-4 h-4 text-violet-400" />;
      case 'health':
        return <HeartPulse className="w-4 h-4 text-emerald-400" />;
      case 'finance':
        return <Coins className="w-4 h-4 text-amber-400" />;
      case 'work':
        return <Briefcase className="w-4 h-4 text-cyan-400" />;
      case 'family':
        return <Users className="w-4 h-4 text-rose-400" />;
      case 'learning':
        return <GraduationCap className="w-4 h-4 text-indigo-400" />;
      case 'knowledge':
        return <BookOpen className="w-4 h-4 text-fuchsia-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              LIFE ACTIVITY FEED
            </span>
            <span className="text-white/40 text-xs font-mono">
              {filteredEvents.length} حدث مسجل
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <span>شريط أحداث ومسيرة الحياة (Life Timeline)</span>
            <History className="w-7 h-7 text-indigo-400" />
          </h1>
          <p className="text-white/60 text-sm mt-1">
            سجل تاريخي حي ودائم يربط أهدافك، عاداتك، صحتك، وأعمالك في قصة حياة واحدة متكاملة.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>تسجيل حدث حياتي مخصص</span>
        </button>
      </div>

      {/* Filter Toolbar: Domain Pills, Time Period, Search */}
      <div className="p-4 rounded-3xl bg-[#121217] border border-white/10 space-y-4 shadow-lg">
        {/* Domain Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedDomain('all')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              selectedDomain === 'all'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            كافة الدوائر ({events.length})
          </button>

          {(Object.keys(LIFE_DOMAINS) as LifeDomainId[]).map(dId => {
            const domain = LIFE_DOMAINS[dId];
            const isSelected = selectedDomain === dId;
            const count = events.filter(e => e.domainId === dId).length;
            if (count === 0 && selectedDomain !== dId) return null;

            return (
              <button
                key={dId}
                onClick={() => setSelectedDomain(dId)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                {getDomainIcon(dId)}
                <span>{domain.name}</span>
                <span className="text-[10px] opacity-60">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Period & Search bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/5">
          {/* Period selector */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto text-xs">
            <span className="text-white/40 ml-2">الفترة:</span>
            {[
              { key: 'all', label: 'الكل' },
              { key: 'today', label: 'اليوم' },
              { key: 'week', label: 'هذا الأسبوع' },
              { key: 'month', label: 'هذا الشهر' }
            ].map(p => (
              <button
                key={p.key}
                onClick={() => setSelectedPeriod(p.key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedPeriod === p.key
                    ? 'bg-white/15 text-white font-bold'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-white/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="بحث في مجرى الأحداث..."
              className="w-full pl-3 pr-9 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Main Chronological Timeline Spine */}
      {groupedTimeline.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-[#121217] border border-dashed border-white/10 space-y-4">
          <History className="w-12 h-12 text-white/20 mx-auto" />
          <h3 className="font-bold text-lg text-white">لا توجد أحداث مسجلة في هذا النطاق</h3>
          <p className="text-white/50 text-xs max-w-md mx-auto">
            ستظهر هنا تلقائياً كافة إنجازاتك في الأهداف، العادات اليومية، التمارين، والعمليات المالية فور حدوثها.
          </p>
          <button
            onClick={() => {
              setSelectedDomain('all');
              setSelectedPeriod('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all"
          >
            إعادة تعيين الفلاتر
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedTimeline.map(group => (
            <div key={group.periodKey} className="space-y-4">
              {/* Period Header */}
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 rounded-xl bg-white/10 text-white font-bold text-xs tracking-wide">
                  {group.periodLabel}
                </span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
                <span className="text-[11px] font-mono text-white/40">
                  {group.events.length} أحداث
                </span>
              </div>

              {/* Vertical Spine Events */}
              <div className="relative pl-0 sm:pr-4 space-y-3.5">
                {/* Vertical glowing spine line */}
                <div className="absolute top-3 bottom-3 right-[15px] sm:right-[31px] w-[2px] bg-gradient-to-b from-indigo-500/30 via-purple-500/20 to-transparent pointer-events-none" />

                {group.events.map((evt, idx) => {
                  const domainInfo = LIFE_DOMAINS[evt.domainId];
                  return (
                    <div
                      key={evt.id || idx}
                      className="relative flex items-start gap-4 group animate-fadeIn"
                    >
                      {/* Timeline Node Icon */}
                      <div className="w-8 h-8 rounded-xl bg-[#15151E] border border-white/15 flex items-center justify-center shrink-0 z-10 shadow-md group-hover:border-indigo-400 group-hover:scale-110 transition-all duration-200">
                        {getDomainIcon(evt.domainId)}
                      </div>

                      {/* Event Card */}
                      <div className="flex-1 p-4 rounded-2xl bg-[#121217] hover:bg-[#161620] border border-white/10 hover:border-white/20 transition-all shadow-md group-hover:shadow-indigo-500/5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${evt.badgeColor || 'bg-white/5 text-white/70'}`}>
                              {domainInfo?.name || evt.domainId}
                            </span>
                            <h4 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                              {evt.title}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] font-mono text-white/40 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatEventTime(evt.timestamp)}
                            </span>

                            {/* Quick Jump Action */}
                            {evt.metadata?.targetTab && (
                              <button
                                onClick={() => setActiveTab(evt.metadata.targetTab)}
                                className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-white/40 hover:text-white transition-all text-xs flex items-center gap-1"
                                title="الانتقال إلى هذه الدائرة"
                              >
                                <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                              </button>
                            )}
                          </div>
                        </div>

                        {evt.description && (
                          <p className="text-white/60 text-xs leading-relaxed mt-1">
                            {evt.description}
                          </p>
                        )}

                        {/* Event Specific Badges */}
                        {evt.metadata && (
                          <div className="flex flex-wrap items-center gap-2 mt-2 pt-2 border-t border-white/5 text-[11px]">
                            {evt.metadata.streak !== undefined && (
                              <span className="px-2 py-0.5 rounded-md bg-orange-500/10 text-orange-400 font-bold border border-orange-500/20">
                                🔥 سلسلة {evt.metadata.streak} أيام
                              </span>
                            )}
                            {evt.metadata.newProgress !== undefined && (
                              <span className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-300 font-bold border border-violet-500/20">
                                🎯 إنجاز {evt.metadata.newProgress}%
                              </span>
                            )}
                            {evt.metadata.amount !== undefined && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 font-mono font-bold border border-amber-500/20">
                                💰 {evt.metadata.amount.toLocaleString()} ر.س
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 📝 Add Custom Life Event Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-[#13131A] rounded-3xl border border-white/10 shadow-2xl p-6 space-y-5 relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">تسجيل حدث وإنجاز حياتي جديد</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-white/40 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">عنوان الحدث أو الإنجاز</label>
                <input
                  type="text"
                  required
                  value={newEventTitle}
                  onChange={e => setNewEventTitle(e.target.value)}
                  placeholder="مثال: حضور مؤتمر برمجيات عالمي، شراء أجهزة جديدة..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">دائرة الحياة المرتبطة</label>
                <select
                  value={newEventDomain}
                  onChange={e => setNewEventDomain(e.target.value as LifeDomainId)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#181822] border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500 transition-all"
                >
                  {(Object.keys(LIFE_DOMAINS) as LifeDomainId[]).map(dId => (
                    <option key={dId} value={dId}>
                      {LIFE_DOMAINS[dId].name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">تفاصيل وملاحظات (اختياري)</label>
                <textarea
                  value={newEventDesc}
                  onChange={e => setNewEventDesc(e.target.value)}
                  placeholder="أضف سياقاً أو مشاعر أو تفاصيل حول هذا الحدث..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500 transition-all resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all"
                >
                  تخليد الحدث في الشريط الزمني
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
