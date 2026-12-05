import { LifeEvent, LifeEventType, LifeDomainId, LIFE_DOMAINS } from '../types/lifeos';

export const TIMELINE_EVENT_CUSTOM_NAME = 'lifeos:event_recorded';

export const getEventStoreKey = (userId: string): string => {
  return `elmajilu_u_${userId}_timeline_events`;
};

/**
 * 🎨 Helpers to get default icon and badge styling for any domain & event type
 */
export function getDefaultEventStyling(domainId: LifeDomainId, type: LifeEventType | string): { icon: string; badgeColor: string } {
  switch (domainId) {
    case 'goals':
      return {
        icon: 'Target',
        badgeColor: 'text-violet-400 bg-violet-500/10 border-violet-500/20'
      };
    case 'health':
      return {
        icon: type.includes('water') ? 'Droplets' : type.includes('workout') ? 'Activity' : 'HeartPulse',
        badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      };
    case 'finance':
      return {
        icon: 'Coins',
        badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
      };
    case 'work':
      return {
        icon: 'Briefcase',
        badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
      };
    case 'family':
      return {
        icon: 'Users',
        badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
      };
    case 'learning':
      return {
        icon: 'GraduationCap',
        badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
      };
    case 'knowledge':
      return {
        icon: 'BookOpen',
        badgeColor: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20'
      };
    default:
      return {
        icon: 'Sparkles',
        badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
      };
  }
}

/**
 * 📦 Read stored events for a user
 */
export function getStoredEvents(userId: string): LifeEvent[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(getEventStoreKey(userId)) || localStorage.getItem(`elmajilu_u_${userId}_event_store`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * 💾 Write events to persistent Event Store
 */
export function saveStoredEvents(userId: string, events: LifeEvent[]): void {
  if (!userId) return;
  try {
    // Keep up to 600 latest events to ensure snappy performance
    const pruned = events.slice(0, 600);
    localStorage.setItem(getEventStoreKey(userId), JSON.stringify(pruned));
  } catch (err) {
    console.warn('Failed to save to event store:', err);
  }
}

/**
 * ⚡ RECORD LIFE EVENT: The Central Event Sourcing Entry Point
 * Stores the event permanently, guarantees timestamps & IDs, and notifies subscribers
 */
export function recordLifeEvent(
  userId: string,
  eventData: Omit<LifeEvent, 'id' | 'timestamp'> & { timestamp?: string; id?: string }
): LifeEvent {
  const styling = getDefaultEventStyling(eventData.domainId, eventData.type);
  const newEvent: LifeEvent = {
    id: eventData.id || `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: eventData.timestamp || new Date().toISOString(),
    domainId: eventData.domainId,
    type: eventData.type,
    title: eventData.title,
    description: eventData.description,
    icon: eventData.icon || styling.icon,
    badgeColor: eventData.badgeColor || styling.badgeColor,
    metadata: eventData.metadata || {}
  };

  if (userId) {
    const currentEvents = getStoredEvents(userId);
    // Prevent duplicate event with exact same ID
    const filtered = currentEvents.filter(e => e.id !== newEvent.id);
    const updated = [newEvent, ...filtered];
    saveStoredEvents(userId, updated);
  }

  // Dispatch browser event so open UI components update in real-time
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(TIMELINE_EVENT_CUSTOM_NAME, {
        detail: newEvent
      })
    );
  }

  return newEvent;
}

/**
 * 🌱 Seed Initial Event History from existing user state if event store is empty
 */
export function seedInitialEventHistory(userId: string, appState: any): LifeEvent[] {
  if (!userId) return [];
  const existing = getStoredEvents(userId);
  if (existing.length > 0) return existing;

  const seeded: LifeEvent[] = [];
  const now = Date.now();

  // 1. Seed from Goals
  if (Array.isArray(appState.lifeGoals)) {
    appState.lifeGoals.forEach((g: any, idx: number) => {
      seeded.push({
        id: `evt-init-goal-${g.id}`,
        timestamp: g.createdAt || new Date(now - (idx + 1) * 86400000 * 3).toISOString(),
        domainId: g.domainId || 'goals',
        type: g.progress === 100 ? 'goal_completed' : 'goal_created',
        title: g.progress === 100 ? `إكمال الهدف الاستراتيجي: ${g.title}` : `تأسيس هدف جديد: ${g.title}`,
        description: `التقدم الحالي: ${g.progress}% | النطاق الزمني: حتى ${g.targetDate}`,
        icon: 'Target',
        badgeColor: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
        metadata: { entityId: g.id, progress: g.progress, targetTab: 'lifeos_goals' }
      });
    });
  }

  // 2. Seed from Habits
  if (Array.isArray(appState.lifeHabits)) {
    appState.lifeHabits.forEach((h: any, idx: number) => {
      if (h.streak > 0 || h.isCompletedToday) {
        seeded.push({
          id: `evt-init-habit-${h.id}`,
          timestamp: new Date(now - idx * 3600000 * 4).toISOString(),
          domainId: h.domainId || 'health',
          type: 'habit_completed',
          title: `إنجاز عادة يومية: ${h.title}`,
          description: `المحافظة على سلسلة إنجاز متتالية لمدة ${h.streak} يوماً 🔥`,
          icon: 'Flame',
          badgeColor: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
          metadata: { streak: h.streak, targetTab: 'lifeos_dashboard' }
        });
      }
    });
  }

  // 3. Seed from Finance Transactions
  if (Array.isArray(appState.financeTransactions)) {
    appState.financeTransactions.slice(0, 10).forEach((t: any) => {
      seeded.push({
        id: `evt-init-fin-${t.id}`,
        timestamp: t.date ? new Date(t.date).toISOString() : new Date().toISOString(),
        domainId: 'finance',
        type: t.type === 'income' ? 'finance_income_added' : 'finance_expense_added',
        title: t.type === 'income' ? `تسجيل إيراد وارد: ${t.title}` : `تسجيل مصروف: ${t.title}`,
        description: `المبلغ: ${t.amount.toLocaleString()} ر.س (${t.category})`,
        icon: 'Coins',
        badgeColor: t.type === 'income' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        metadata: { amount: t.amount, entityId: t.id, targetTab: 'lifeos_finance' }
      });
    });
  }

  // 4. Seed from Projects
  if (Array.isArray(appState.projects)) {
    appState.projects.slice(0, 5).forEach((p: any) => {
      seeded.push({
        id: `evt-init-proj-${p.id}`,
        timestamp: new Date(now - 86400000 * 2).toISOString(),
        domainId: 'work',
        type: p.status === 'completed' ? 'work_project_completed' : 'work_project_created',
        title: `مشروع عمل: ${p.name || p.title}`,
        description: `نسبة الإنجاز: ${p.progress || 0}% | الحالة: ${p.status}`,
        icon: 'Briefcase',
        badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
        metadata: { entityId: p.id, targetTab: 'company_projects' }
      });
    });
  }

  // 5. Seed from Family Events
  if (Array.isArray(appState.familyEvents)) {
    appState.familyEvents.slice(0, 5).forEach((fe: any) => {
      seeded.push({
        id: `evt-init-fam-${fe.id}`,
        timestamp: fe.date ? new Date(fe.date).toISOString() : new Date().toISOString(),
        domainId: 'family',
        type: fe.isCompleted ? 'family_event_completed' : 'family_event_created',
        title: `حدث عائلي: ${fe.title}`,
        description: `التاريخ: ${fe.date} (${fe.category || 'مناسبة عائلية'})`,
        icon: 'Users',
        badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
        metadata: { entityId: fe.id, targetTab: 'lifeos_family' }
      });
    });
  }

  // 6. Seed from Knowledge
  if (Array.isArray(appState.knowledgeNotes)) {
    appState.knowledgeNotes.slice(0, 5).forEach((n: any) => {
      seeded.push({
        id: `evt-init-note-${n.id}`,
        timestamp: n.updatedAt || new Date().toISOString(),
        domainId: 'knowledge',
        type: 'knowledge_note_created',
        title: `تدوين فكرة في بنك المعرفة: ${n.title}`,
        description: `التصنيف: ${n.category || 'عام'} | الوسوم: ${n.tags?.join(', ') || 'أفكار'}`,
        icon: 'BookOpen',
        badgeColor: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20',
        metadata: { entityId: n.id, targetTab: 'lifeos_knowledge' }
      });
    });
  }

  // Sort descending by timestamp
  seeded.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  saveStoredEvents(userId, seeded);
  return seeded;
}

/**
 * 📅 Group events into time periods (Today, Yesterday, This Week, This Month, Earlier)
 */
export interface TimelineGroup {
  periodKey: 'today' | 'yesterday' | 'this_week' | 'this_month' | 'earlier';
  periodLabel: string;
  periodLabelEn: string;
  events: LifeEvent[];
}

export function groupEventsByPeriod(events: LifeEvent[]): TimelineGroup[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOfWeek = startOfToday - 7 * 86400000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const groups: Record<string, LifeEvent[]> = {
    today: [],
    yesterday: [],
    this_week: [],
    this_month: [],
    earlier: []
  };

  events.forEach(evt => {
    const t = new Date(evt.timestamp).getTime();
    if (t >= startOfToday) {
      groups.today.push(evt);
    } else if (t >= startOfYesterday) {
      groups.yesterday.push(evt);
    } else if (t >= startOfWeek) {
      groups.this_week.push(evt);
    } else if (t >= startOfMonth) {
      groups.this_month.push(evt);
    } else {
      groups.earlier.push(evt);
    }
  });

  const result: TimelineGroup[] = [];

  if (groups.today.length > 0) {
    result.push({ periodKey: 'today', periodLabel: 'اليوم', periodLabelEn: 'Today', events: groups.today });
  }
  if (groups.yesterday.length > 0) {
    result.push({ periodKey: 'yesterday', periodLabel: 'أمس', periodLabelEn: 'Yesterday', events: groups.yesterday });
  }
  if (groups.this_week.length > 0) {
    result.push({ periodKey: 'this_week', periodLabel: 'هذا الأسبوع', periodLabelEn: 'This Week', events: groups.this_week });
  }
  if (groups.this_month.length > 0) {
    result.push({ periodKey: 'this_month', periodLabel: 'هذا الشهر', periodLabelEn: 'This Month', events: groups.this_month });
  }
  if (groups.earlier.length > 0) {
    result.push({ periodKey: 'earlier', periodLabel: 'سابقاً', periodLabelEn: 'Earlier', events: groups.earlier });
  }

  return result;
}

/**
 * 🔍 Filter Timeline Events by domain, period, and search query
 */
export function filterTimelineEvents(
  events: LifeEvent[],
  domain: LifeDomainId | 'all',
  period: string,
  searchQuery: string
): LifeEvent[] {
  const q = searchQuery.trim().toLowerCase();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfToday - 7 * 86400000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  return events.filter(evt => {
    // 1. Domain Filter
    if (domain !== 'all' && evt.domainId !== domain) {
      return false;
    }

    // 2. Period Filter
    const t = new Date(evt.timestamp).getTime();
    if (period === 'today' && t < startOfToday) return false;
    if (period === 'week' && t < startOfWeek) return false;
    if (period === 'month' && t < startOfMonth) return false;

    // 3. Search query
    if (q) {
      const matchTitle = evt.title.toLowerCase().includes(q);
      const matchDesc = evt.description ? evt.description.toLowerCase().includes(q) : false;
      const matchDomain = (LIFE_DOMAINS[evt.domainId]?.name || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchDomain) {
        return false;
      }
    }

    return true;
  });
}
