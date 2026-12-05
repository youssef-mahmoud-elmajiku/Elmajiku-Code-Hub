import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  LifeHabit,
  HealthMetric,
  FinanceTransaction,
  FamilyMember,
  FamilyEvent,
  WeeklyReview,
  WeeklyReviewGoalsSection,
  WeeklyReviewHealthSection,
  WeeklyReviewFinanceSection,
  WeeklyReviewFamilySection,
  WeeklyReviewStrategicSection,
  StructuredPriorityItem
} from '../types/lifeos';
import { recordLifeEvent } from './lifeOSTimelineService';
import { getWeekOverWeekComparison } from './lifeOSAnalyticsService';
import { detectDomainCorrelations } from './lifeOSCorrelationEngine';
import { generateLifeInsights } from './lifeOSInsightsService';

export const WEEKLY_REVIEWS_KEY = (userId: string) => `elmajilu_u_${userId}_weekly_reviews`;

/**
 * 📅 Helper: Get ISO Week Number
 */
export function getISOWeek(d: Date = new Date()): { week: number; year: number } {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  const week = 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
  return { week, year: date.getFullYear() };
}

/**
 * 📚 Get Past Weekly Reviews
 */
export function getPastWeeklyReviews(userId: string): WeeklyReview[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(WEEKLY_REVIEWS_KEY(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * ⏰ Check if a Weekly Review is currently due
 * Due if today is Friday or Sunday, or if > 6 days have passed since last review
 */
export function isWeeklyReviewDue(userId: string): boolean {
  if (!userId) return false;
  const reviews = getPastWeeklyReviews(userId);
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 is Sunday, 5 is Friday

  if (reviews.length === 0) return true;

  const lastReview = reviews[0];
  const lastPublishedTime = new Date(lastReview.publishedAt).getTime();
  const daysSinceLastReview = (now.getTime() - lastPublishedTime) / 86400000;

  if (daysSinceLastReview >= 6) return true;
  if ((dayOfWeek === 5 || dayOfWeek === 0) && daysSinceLastReview >= 4) return true;

  return false;
}

/**
 * 🏗️ Synthesize & Generate Weekly Review Draft (Weekly Life Review Engine V1)
 */
export function generateWeeklyReviewDraft(
  userId: string,
  events: LifeEvent[],
  metrics: LifeMetrics,
  goals: LifeGoal[] = [],
  habits: LifeHabit[] = [],
  healthMetrics: HealthMetric[] = [],
  financeTransactions: FinanceTransaction[] = [],
  familyMembers: FamilyMember[] = [],
  familyEvents: FamilyEvent[] = []
): WeeklyReview {
  const now = new Date();
  const { week, year } = getISOWeek(now);

  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const fourteenDaysAgo = Date.now() - 14 * 86400000;
  const sevenDaysAgoStr = new Date(sevenDaysAgo).toISOString().split('T')[0];

  // Filter last 7 days events vs prior 7 days
  const weekEvents = events.filter(e => new Date(e.timestamp).getTime() >= sevenDaysAgo);
  const comparison = getWeekOverWeekComparison(userId, metrics);

  // ==========================================
  // 1. 🎯 GOALS SECTION
  // ==========================================
  const goalMilestoneEvents = weekEvents.filter(
    e => e.type === 'goal_milestone_completed' || e.type === 'goal_completed' || e.type === 'manual_milestone'
  );

  const achievedMilestoneTitles: string[] = goalMilestoneEvents.map(e => e.title);
  // Fallback to milestones marked completed in goals if events are sparse
  if (achievedMilestoneTitles.length === 0) {
    goals.forEach(g => {
      (g.milestones || []).forEach(m => {
        if (m.isCompleted && achievedMilestoneTitles.length < 3) {
          achievedMilestoneTitles.push(m.title);
        }
      });
    });
  }

  const activeGoals = goals.filter(g => g.status === 'active');
  const topProgressGoal = activeGoals.length > 0
    ? [...activeGoals].sort((a, b) => b.progress - a.progress)[0]
    : undefined;

  const goalsConfidence = goals.length > 0 && (weekEvents.some(e => e.domainId === 'goals') || achievedMilestoneTitles.length > 0)
    ? 90
    : goals.length > 0
    ? 70
    : 35;

  const goalsSection: WeeklyReviewGoalsSection = {
    completedMilestonesCount: achievedMilestoneTitles.length,
    achievedMilestones: achievedMilestoneTitles,
    goalVelocity: metrics.goalVelocity,
    velocityDelta: comparison.diffs?.goalVelocity || 0,
    activeGoalsCount: activeGoals.length,
    topProgressGoal: topProgressGoal
      ? { id: topProgressGoal.id, title: topProgressGoal.title, deltaProgress: topProgressGoal.progress }
      : undefined,
    confidence: goalsConfidence
  };

  // ==========================================
  // 2. 🏃 HEALTH SECTION
  // ==========================================
  const recentHealth = healthMetrics.filter(h => h.date ? h.date >= sevenDaysAgoStr : true).slice(0, 7);
  const healthSample = recentHealth.length > 0 ? recentHealth : healthMetrics.slice(0, 7);

  const avgSleepHours = healthSample.length > 0
    ? Math.round((healthSample.reduce((acc, h) => acc + (h.sleepHours || 7), 0) / healthSample.length) * 10) / 10
    : 7.0;

  const totalWorkoutMinutes = healthSample.reduce((acc, h) => acc + (h.workoutMinutes || 0), 0);
  const workoutSessionsCount = healthSample.filter(h => (h.workoutMinutes || 0) > 0).length +
    weekEvents.filter(e => e.type === 'health_workout_logged').length;

  const avgWaterCups = healthSample.length > 0
    ? Math.round((healthSample.reduce((acc, h) => acc + (h.waterCups || 4), 0) / healthSample.length) * 10) / 10
    : 5.0;

  const healthConfidence = healthSample.length >= 5
    ? 95
    : healthSample.length >= 3
    ? 75
    : healthSample.length >= 1
    ? 45
    : 25;

  const sleepQualityTrend = avgSleepHours >= 7.5 ? 'improved' : avgSleepHours >= 6.5 ? 'stable' : 'declined';

  const healthSection: WeeklyReviewHealthSection = {
    avgSleepHours,
    workoutSessionsCount,
    totalWorkoutMinutes,
    avgWaterCups,
    healthConsistency: metrics.healthConsistency,
    consistencyDelta: comparison.diffs?.healthConsistency || 0,
    sleepQualityTrend,
    confidence: healthConfidence
  };

  // ==========================================
  // 3. 💰 FINANCE SECTION
  // ==========================================
  const recentTx = financeTransactions.filter(t => t.date ? t.date >= sevenDaysAgoStr : true);
  const txSample = recentTx.length > 0 ? recentTx : financeTransactions.slice(0, 10);

  const totalIncome = txSample
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = txSample
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netCashflow = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100)) : 0;

  // Largest expense category
  const expenseByCategory: Record<string, number> = {};
  txSample.filter(t => t.type === 'expense').forEach(t => {
    expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
  });
  const largestExpenseCategory = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] || 'مصروفات عامة';

  const financeConfidence = recentTx.length >= 3
    ? 90
    : txSample.length > 0
    ? 65
    : 30;

  const financeSection: WeeklyReviewFinanceSection = {
    totalIncome,
    totalExpenses,
    netCashflow,
    savingsRate,
    financialStability: metrics.financialStability,
    stabilityDelta: comparison.diffs?.financialStability || 0,
    largestExpenseCategory,
    confidence: financeConfidence
  };

  // ==========================================
  // 4. 👨‍👩‍👧‍👦 FAMILY SECTION
  // ==========================================
  const completedFamEvents = familyEvents.filter(e => e.isCompleted);
  const pendingFamEvents = familyEvents.filter(e => !e.isCompleted);

  const familyConfidence = familyMembers.length > 0 && familyEvents.length > 0
    ? 85
    : familyMembers.length > 0
    ? 60
    : 35;

  const familySection: WeeklyReviewFamilySection = {
    completedEventsCount: completedFamEvents.length,
    completedEvents: completedFamEvents.map(e => e.title),
    delayedOrPendingCount: pendingFamEvents.length,
    familyEngagement: metrics.familyEngagement,
    engagementDelta: comparison.diffs?.familyEngagement || 0,
    confidence: familyConfidence
  };

  // ==========================================
  // 5. 💡 STRATEGIC INSIGHT & AI SYNTHESIS
  // ==========================================
  const correlations = detectDomainCorrelations(events, metrics);
  const insights = generateLifeInsights(correlations, metrics);

  // 🏷️ Week Theme Determination
  let weekTheme = 'أسبوع المراجعة الشاملة وتثبيت الركائز';
  if (metrics.workBalanceIndex < 50 || correlations.some(c => c.type === 'work_burnout')) {
    weekTheme = 'أسبوع استعادة التوازن والاستشفاء';
  } else if (metrics.goalVelocity >= 65 || correlations.some(c => c.type === 'habit_momentum')) {
    weekTheme = 'أسبوع بناء الزخم وحسم الأهداف';
  } else if (metrics.financialStability < 50 || correlations.some(c => c.type === 'financial_stress')) {
    weekTheme = 'أسبوع الانضباط والتركيز المالي';
  } else if (metrics.familyEngagement >= 75) {
    weekTheme = 'أسبوع التناغم الأسري والدفء الاجتماعي';
  } else if (metrics.healthConsistency >= 75) {
    weekTheme = 'أسبوع الاستقرار البدني وتثبيت العادات';
  }

  // 🌟 Best Decision This Week
  let bestDecision = 'المحافظة على الحضور والوفاء بالالتزامات الأساسية دون انقطاع.';
  const maxHabitStreak = Math.max(0, ...habits.map(h => h.streak));
  if (maxHabitStreak >= 4) {
    bestDecision = `الالتزام الصارم بسلاسل العادات اليومية (${maxHabitStreak} أيام متتالية) وحماية روتين الصباح.`;
  } else if (workoutSessionsCount >= 3) {
    bestDecision = `المواظبة على النشاط البدني والاستشفاء بـ ${workoutSessionsCount} جلسات رياضية مجدولة.`;
  } else if (savingsRate >= 20) {
    bestDecision = `ترشيد النفقات التشغيلية وتحقيق فائض سيولة مالي إيجابي بنسبة ${savingsRate}%.`;
  } else if (achievedMilestoneTitles.length > 0) {
    bestDecision = `حسم إنجاز محطة "${achievedMilestoneTitles[0]}" في توقيتها المخطط.`;
  }

  // ⚠️ Biggest Risk
  let biggestRisk = 'لا توجد أزمات حرجة، ولكن يُخشى من التسويف الطفيف في بداية الأسبوع.';
  if (correlations.some(c => c.type === 'work_burnout') || metrics.workBalanceIndex < 50) {
    biggestRisk = 'تزايد ضغط العمل المسائي على حساب ساعات النوم وجودة الاستشفاء الذهني.';
  } else if (correlations.some(c => c.type === 'financial_stress') || metrics.financialStability < 50) {
    biggestRisk = 'تسارع وتيرة المصروفات غير المجدولة وانخفاض فائض الميزانية المتاح.';
  } else if (metrics.goalVelocity < 45) {
    biggestRisk = 'تباطؤ نسبي في وتيرة حسم المحطات التنفيذية للأهداف الاستراتيجية الكبرى.';
  } else if (pendingFamEvents.length >= 3) {
    biggestRisk = 'تراكم بعض الالتزامات الأسرية والشخصية المؤجلة التي تتطلب حضوراً مباشراً.';
  }

  // 🎯 Next Week Master Priority
  let nextWeekTopPriority = 'الحفاظ على التناغم الإيجابي واستثمار الزخم لإنهاء المهام الأكثر تحدياً.';
  if (biggestRisk.includes('ضغط العمل')) {
    nextWeekTopPriority = 'ترشيد العمل بعد 8 مساءً وحماية 7 ساعات نوم منتظمة يومياً.';
  } else if (biggestRisk.includes('المصروفات')) {
    nextWeekTopPriority = 'ضبط الإنفاق وتجميد المشتريات غير الضرورية ومتابعة الدفعات المستحقة.';
  } else if (biggestRisk.includes('تباطؤ')) {
    nextWeekTopPriority = topProgressGoal
      ? `حسم المحطة التالية مباشرة في هدف "${topProgressGoal.title}".`
      : 'تحديد هدف استراتيجي واضح للأسبوع القادم وحسم محطته الأولى.';
  }

  // 🚀 The 3 AI-Suggested Next Week Priorities (Goal + Risk + Opportunity)
  const structuredPriorities: StructuredPriorityItem[] = [
    {
      type: 'goal',
      title: topProgressGoal
        ? `حسم المحطة القادمة في هدف "${topProgressGoal.title}"`
        : 'إنجاز المحطة المحورية في الهدف الاستراتيجي الأول',
      source: 'مستخرج من أهدافك الكبرى ومحطاتها القادمة',
      icon: 'Target'
    },
    {
      type: 'risk',
      title: biggestRisk.includes('ضغط العمل')
        ? 'تقليل العمل الليلي بعد 8 مساءً وحماية ساعات الاستشفاء'
        : biggestRisk.includes('المصروفات')
        ? 'ترشيد المشتريات غير الأساسية ومتابعة تحصيل الدفعات المعلقة'
        : 'حسم المهام الأكثر تعقيداً في أول 48 ساعة من الأسبوع لمنع التسويف',
      source: 'تحييد أكبر خطر مرصود بمحرك الارتباطات',
      icon: 'AlertTriangle'
    },
    {
      type: 'opportunity',
      title: maxHabitStreak >= 3
        ? 'استثمار الزخم النفسي العالي لمضاعفة وتيرة الإنتاج الصباحي'
        : workoutSessionsCount >= 2
        ? 'جدولة 3 جلسات تدريبية وتغذية متوازنة لتعزيز مستويات الطاقة'
        : 'توجيه فائض الوقت والسيولة لتعزيز المشاريع المؤجلة وبناء الأصول',
      source: 'اقتناص فرصة الزخم الحالية',
      icon: 'Rocket'
    }
  ];

  const strategicConfidence = Math.round((goalsConfidence + healthConfidence + financeConfidence + familyConfidence) / 4);

  const strategicSection: WeeklyReviewStrategicSection = {
    weekTheme,
    bestDecision,
    biggestRisk,
    nextWeekTopPriority,
    structuredPriorities,
    topCorrelations: correlations,
    recommendedAction: insights[0]?.actionRecommendation || 'المضي قدماً بنفس الزخم مع التركيز على الأولويات الثلاث المعتمدة.',
    confidence: strategicConfidence
  };

  // 🌟 Overall Review Confidence Score (0 - 100)
  const reviewConfidence = Math.round(
    (goalsConfidence + healthConfidence + financeConfidence + familyConfidence + strategicConfidence) / 5
  );

  // Synthesize Key Wins for backward compatibility
  const keyWins: string[] = [];
  if (achievedMilestoneTitles.length > 0) {
    keyWins.push(`إتمام ${achievedMilestoneTitles.length} محطات وإنجازات رئيسية في مسارات الأهداف.`);
  }
  if (workoutSessionsCount >= 2) {
    keyWins.push(`الحفاظ على النشاط البدني والاستشفاء بـ ${workoutSessionsCount} جلسات رياضية.`);
  }
  if (savingsRate > 0) {
    keyWins.push(`تحقيق وفر مالي إيجابي بنسبة ${savingsRate}% من إجمالي دخل الأسبوع.`);
  }
  if (completedFamEvents.length > 0) {
    keyWins.push(`الوفاء بـ ${completedFamEvents.length} مناسبات والتزامات أسرية ومنزلية.`);
  }
  if (keyWins.length === 0) {
    keyWins.push('الحفاظ على استمرارية المنظومة وتسجيل الأنشطة الحياتية بانتظام.');
  }

  // Synthesize Areas of Concern for backward compatibility
  const areasOfConcern: string[] = [biggestRisk];
  if (metrics.workBalanceIndex < 50) {
    areasOfConcern.push('كثافة مهام العمل العالية وتراجع أوقات الحركة والنوم المريح.');
  }
  if (metrics.financialStability < 50) {
    areasOfConcern.push('تسارع المصروفات اليومية مقارنة بالسيولة المتاحة.');
  }

  const nextWeekPrioritiesStrings = structuredPriorities.map(p => p.title);

  const startDate = new Date(sevenDaysAgo).toISOString().split('T')[0];
  const endDate = now.toISOString().split('T')[0];

  return {
    id: `rev-${year}-W${week}`,
    weekNumber: week,
    year,
    startDate,
    endDate,
    weekTheme,
    reviewConfidence,
    metrics,
    metricsDiff: comparison.diffs,
    goalsSection,
    healthSection,
    financeSection,
    familySection,
    strategicSection,
    keyWins,
    areasOfConcern,
    topInsightHeadline: `${weekTheme} • ${bestDecision}`,
    nextWeekPriorities: nextWeekPrioritiesStrings,
    userReflectionNote: '',
    isArchived: false,
    publishedAt: now.toISOString()
  };
}

/**
 * 🚀 Publish & Persist Weekly Review
 */
export function publishWeeklyReview(userId: string, review: WeeklyReview): void {
  if (!userId) return;

  try {
    const existing = getPastWeeklyReviews(userId);
    const updated = [review, ...existing.filter(r => r.id !== review.id)];
    localStorage.setItem(WEEKLY_REVIEWS_KEY(userId), JSON.stringify(updated));

    // Record official milestone event into LifeEvent Store
    recordLifeEvent(userId, {
      domainId: 'goals',
      type: 'weekly_review_published',
      title: `📑 اعتماد مراجعة الأسبوع ${review.weekNumber} (${review.year})`,
      description: `تم نشر التقرير التنفيذي للأسبوع: ${review.keyWins.length} إنجازات رئيسية و ${review.nextWeekPriorities.length} أولويات معتمدة للأسبوع القادم.`,
      icon: 'Award',
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      metadata: {
        reviewId: review.id,
        weekNumber: review.weekNumber,
        targetTab: 'lifeos_analytics'
      }
    });
  } catch (err) {
    console.error('Failed to publish weekly review:', err);
  }
}
