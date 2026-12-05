import { LifeEvent, LifeMetrics, MetricBreakdown, AnalyticsSnapshot } from '../types/lifeos';
import { getStoredEvents } from './lifeOSTimelineService';

export const ANALYTICS_SNAPSHOTS_KEY = (userId: string) => `elmajilu_u_${userId}_analytics_snapshots`;

/**
 * 🎯 1. Calculate Goal Velocity from LifeEvent Store
 * Measures momentum, progress jumps, and milestones over the last 14 days
 */
export function calculateGoalVelocity(events: LifeEvent[]): MetricBreakdown {
  const now = Date.now();
  const fourteenDaysAgo = now - 14 * 86400000;
  const sevenDaysAgo = now - 7 * 86400000;

  const goalEvents = events.filter(e => {
    const t = new Date(e.timestamp).getTime();
    return t >= fourteenDaysAgo && (e.domainId === 'goals' || e.type.startsWith('goal_'));
  });

  const sampleSize = goalEvents.length;

  // Confidence Score based on historical observations
  let confidenceScore = 15;
  if (sampleSize >= 1) confidenceScore = 40;
  if (sampleSize >= 3) confidenceScore = 70;
  if (sampleSize >= 6) confidenceScore = 95;

  if (sampleSize === 0) {
    return {
      value: 50, // Neutral baseline
      confidenceScore,
      trend: 'stable',
      sampleSize: 0,
      details: 'لا توجد قفزات أهداف مسجلة في آخر أسبوعين.'
    };
  }

  let totalProgressGained = 0;
  let completedGoalsCount = 0;

  goalEvents.forEach(e => {
    if (e.type === 'goal_completed') {
      completedGoalsCount += 1;
      totalProgressGained += 30;
    } else if (e.type === 'goal_progress_updated' && e.metadata?.newProgress && e.metadata?.previousProgress) {
      const delta = Math.max(0, e.metadata.newProgress - e.metadata.previousProgress);
      totalProgressGained += delta;
    } else {
      totalProgressGained += 10;
    }
  });

  // Calculate score (normalized)
  let score = Math.min(100, Math.max(20, Math.round(40 + (totalProgressGained * 0.6) + (completedGoalsCount * 15))));

  // Trend detection: recent 7 days vs previous 7 days
  const recentEvents = goalEvents.filter(e => new Date(e.timestamp).getTime() >= sevenDaysAgo).length;
  const olderEvents = goalEvents.filter(e => new Date(e.timestamp).getTime() < sevenDaysAgo).length;
  const trend: 'up' | 'down' | 'stable' = recentEvents > olderEvents ? 'up' : recentEvents < olderEvents ? 'down' : 'stable';

  return {
    value: score,
    confidenceScore,
    trend,
    sampleSize,
    details: `${sampleSize} أحداث أهداف و ${completedGoalsCount} إنجازات مكتملة.`
  };
}

/**
 * 🏃‍♂️ 2. Calculate Health Consistency from LifeEvent Store
 * Measures habit frequency, exercise logs, and regularity over 14 days
 */
export function calculateHealthConsistency(events: LifeEvent[]): MetricBreakdown {
  const now = Date.now();
  const fourteenDaysAgo = now - 14 * 86400000;
  const sevenDaysAgo = now - 7 * 86400000;

  const healthEvents = events.filter(e => {
    const t = new Date(e.timestamp).getTime();
    return (
      t >= fourteenDaysAgo &&
      (e.domainId === 'health' || e.type.startsWith('health_'))
    );
  });

  // Count distinct active health days
  const activeDaysSet = new Set<string>();
  let maxStreakDetected = 0;

  healthEvents.forEach(e => {
    const dayKey = e.timestamp.slice(0, 10);
    activeDaysSet.add(dayKey);
    if (e.metadata?.streak && e.metadata.streak > maxStreakDetected) {
      maxStreakDetected = e.metadata.streak;
    }
  });

  const distinctDays = activeDaysSet.size;
  const sampleSize = healthEvents.length;

  let confidenceScore = 20;
  if (distinctDays >= 3) confidenceScore = 60;
  if (distinctDays >= 7) confidenceScore = 85;
  if (distinctDays >= 10) confidenceScore = 98;

  if (sampleSize === 0) {
    return {
      value: 45,
      confidenceScore,
      trend: 'stable',
      sampleSize: 0,
      details: 'لا توجد أنشطة صحية مسجلة في آخر أسبوعين.'
    };
  }

  // Base score from day coverage (up to 14 days)
  const coverageRate = Math.min(1, distinctDays / 10);
  const streakBonus = Math.min(25, maxStreakDetected * 3);
  const score = Math.min(100, Math.max(25, Math.round((coverageRate * 75) + streakBonus)));

  const recentCount = healthEvents.filter(e => new Date(e.timestamp).getTime() >= sevenDaysAgo).length;
  const olderCount = healthEvents.filter(e => new Date(e.timestamp).getTime() < sevenDaysAgo).length;
  const trend: 'up' | 'down' | 'stable' = recentCount > olderCount ? 'up' : recentCount < olderCount ? 'down' : 'stable';

  return {
    value: score,
    confidenceScore,
    trend,
    sampleSize,
    details: `${distinctDays} أيام نشاط صحي من أصل 14 يوماً مع سلسلة ${maxStreakDetected} أيام.`
  };
}

/**
 * ⚖️ 3. Calculate Work Balance Index from LifeEvent Store
 * Evaluates work density vs personal vitality & family restoration
 */
export function calculateWorkBalance(events: LifeEvent[]): MetricBreakdown {
  const now = Date.now();
  const fourteenDaysAgo = now - 14 * 86400000;

  const relevantEvents = events.filter(e => new Date(e.timestamp).getTime() >= fourteenDaysAgo);

  const workCount = relevantEvents.filter(e => e.domainId === 'work' || e.type.startsWith('work_')).length;
  const lifeCount = relevantEvents.filter(e =>
    ['health', 'family', 'learning'].includes(e.domainId) ||
    e.type.startsWith('health_') ||
    e.type.startsWith('family_') ||
    e.type === 'habit_completed'
  ).length;

  const sampleSize = workCount + lifeCount;

  let confidenceScore = 25;
  if (sampleSize >= 5) confidenceScore = 65;
  if (sampleSize >= 12) confidenceScore = 90;
  if (sampleSize >= 20) confidenceScore = 98;

  if (sampleSize === 0) {
    return {
      value: 70, // Baseline balanced assumption
      confidenceScore,
      trend: 'stable',
      sampleSize: 0,
      details: 'بيانات الأنشطة غير كافية لتقدير مؤشر التوازن بدقة.'
    };
  }

  const workRatio = workCount / sampleSize;
  let score = 75;

  if (workRatio >= 0.35 && workRatio <= 0.65) {
    score = 90; // Ideal equilibrium
  } else if (workRatio > 0.65 && workRatio <= 0.8) {
    score = 65; // Slightly work-heavy
  } else if (workRatio > 0.8) {
    score = 38; // Heavy workaholic / Burnout risk!
  } else {
    score = 60; // Low work engagement
  }

  const trend: 'up' | 'down' | 'stable' = score >= 75 ? 'up' : score < 60 ? 'down' : 'stable';

  return {
    value: score,
    confidenceScore,
    trend,
    sampleSize,
    details: `نسبة العمل ${Math.round(workRatio * 100)}% (${workCount} عمل مقابل ${lifeCount} حياة).`
  };
}

/**
 * 💰 4. Calculate Financial Stability from LifeEvent Store
 * Evaluates net flow and income vs expense events
 */
export function calculateFinancialStability(events: LifeEvent[]): MetricBreakdown {
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 86400000;

  const financeEvents = events.filter(e => {
    const t = new Date(e.timestamp).getTime();
    return t >= thirtyDaysAgo && (e.domainId === 'finance' || e.type.startsWith('finance_'));
  });

  const sampleSize = financeEvents.length;

  let confidenceScore = 20;
  if (sampleSize >= 3) confidenceScore = 55;
  if (sampleSize >= 8) confidenceScore = 88;
  if (sampleSize >= 15) confidenceScore = 96;

  let incomeTotal = 0;
  let expenseTotal = 0;

  financeEvents.forEach(e => {
    const amt = Number(e.metadata?.amount) || 0;
    if (e.type === 'finance_income_added' || e.type === 'finance_invoice_paid') {
      incomeTotal += amt;
    } else if (e.type === 'finance_expense_added') {
      expenseTotal += amt;
    }
  });

  if (sampleSize === 0 || (incomeTotal === 0 && expenseTotal === 0)) {
    return {
      value: 65,
      confidenceScore,
      trend: 'stable',
      sampleSize,
      details: 'لم تسجل عمليات مالية كافية خلال آخر 30 يوماً.'
    };
  }

  let score = 65;
  if (incomeTotal > expenseTotal) {
    const savingsRatio = (incomeTotal - expenseTotal) / Math.max(incomeTotal, 1);
    score = Math.min(98, Math.max(65, Math.round(70 + savingsRatio * 28)));
  } else {
    const deficitRatio = (expenseTotal - incomeTotal) / Math.max(expenseTotal, 1);
    score = Math.max(25, Math.round(65 - deficitRatio * 40));
  }

  const trend: 'up' | 'down' | 'stable' = incomeTotal >= expenseTotal ? 'up' : 'down';

  return {
    value: score,
    confidenceScore,
    trend,
    sampleSize,
    details: `صافي التدفق: ${(incomeTotal - expenseTotal).toLocaleString()} ر.س (${financeEvents.length} عمليات).`
  };
}

/**
 * 👨‍👩‍👧‍👦 5. Calculate Family Engagement from LifeEvent Store
 * Evaluates completion and presence in home & family events
 */
export function calculateFamilyEngagement(events: LifeEvent[]): MetricBreakdown {
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 86400000;

  const familyEvents = events.filter(e => {
    const t = new Date(e.timestamp).getTime();
    return t >= thirtyDaysAgo && (e.domainId === 'family' || e.type.startsWith('family_'));
  });

  const sampleSize = familyEvents.length;

  let confidenceScore = 20;
  if (sampleSize >= 2) confidenceScore = 60;
  if (sampleSize >= 5) confidenceScore = 85;
  if (sampleSize >= 10) confidenceScore = 95;

  if (sampleSize === 0) {
    return {
      value: 70,
      confidenceScore,
      trend: 'stable',
      sampleSize: 0,
      details: 'لا توجد التزامات عائلية مسجلة مؤخراً.'
    };
  }

  const completed = familyEvents.filter(e => e.type === 'family_event_completed').length;
  const created = familyEvents.filter(e => e.type === 'family_event_created').length;

  const completionRatio = completed / Math.max(sampleSize, 1);
  const score = Math.min(100, Math.max(40, Math.round(55 + completionRatio * 40 + Math.min(10, sampleSize * 2))));

  return {
    value: score,
    confidenceScore,
    trend: completed >= created ? 'up' : 'stable',
    sampleSize,
    details: `${completed} التزامات عائلية منجزة من أصل ${sampleSize} حدث.`
  };
}

/**
 * 🏛️ Calculate All 5 Life Metrics from Event Store
 */
export function calculateAllLifeMetrics(events: LifeEvent[]): {
  metrics: LifeMetrics;
  breakdowns: Record<keyof LifeMetrics, MetricBreakdown>;
} {
  const gv = calculateGoalVelocity(events);
  const hc = calculateHealthConsistency(events);
  const wb = calculateWorkBalance(events);
  const fs = calculateFinancialStability(events);
  const fe = calculateFamilyEngagement(events);

  const metrics: LifeMetrics = {
    goalVelocity: gv.value,
    healthConsistency: hc.value,
    workBalanceIndex: wb.value,
    financialStability: fs.value,
    familyEngagement: fe.value
  };

  const breakdowns: Record<keyof LifeMetrics, MetricBreakdown> = {
    goalVelocity: gv,
    healthConsistency: hc,
    workBalanceIndex: wb,
    financialStability: fs,
    familyEngagement: fe
  };

  return { metrics, breakdowns };
}

/**
 * 📸 Snapshots Analytics Engine (Week vs Week / Month vs Month)
 */
export function getAnalyticsSnapshots(userId: string): AnalyticsSnapshot[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(ANALYTICS_SNAPSHOTS_KEY(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAnalyticsSnapshot(userId: string, snapshot: AnalyticsSnapshot): void {
  if (!userId) return;
  try {
    const existing = getAnalyticsSnapshots(userId);
    const updated = [snapshot, ...existing.filter(s => s.id !== snapshot.id)].slice(0, 30);
    localStorage.setItem(ANALYTICS_SNAPSHOTS_KEY(userId), JSON.stringify(updated));
  } catch {}
}

export function getWeekOverWeekComparison(
  userId: string,
  currentMetrics: LifeMetrics
): {
  hasComparison: boolean;
  diffs: Record<keyof LifeMetrics, number>;
  previousSnapshotDate?: string;
} {
  const snapshots = getAnalyticsSnapshots(userId);
  if (snapshots.length === 0) {
    return {
      hasComparison: false,
      diffs: {
        goalVelocity: 0,
        healthConsistency: 0,
        workBalanceIndex: 0,
        financialStability: 0,
        familyEngagement: 0
      }
    };
  }

  const prev = snapshots[0];
  const diffs = {
    goalVelocity: currentMetrics.goalVelocity - prev.metrics.goalVelocity,
    healthConsistency: currentMetrics.healthConsistency - prev.metrics.healthConsistency,
    workBalanceIndex: currentMetrics.workBalanceIndex - prev.metrics.workBalanceIndex,
    financialStability: currentMetrics.financialStability - prev.metrics.financialStability,
    familyEngagement: currentMetrics.familyEngagement - prev.metrics.familyEngagement
  };

  return {
    hasComparison: true,
    diffs,
    previousSnapshotDate: prev.timestamp
  };
}
