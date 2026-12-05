import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  FinanceTransaction,
  PredictiveTrajectory,
  PredictiveTrajectoryType
} from '../types/lifeos';

/**
 * 🔮 Predictive Trajectory Engine (محرك الاستشراف والتحليلات التنبؤية)
 * Evaluates behavioral velocity, trend slopes, and resource depletion
 * to forecast upcoming obstacles BEFORE they materialize.
 */

/**
 * 1. Evaluate Burnout Trajectory (خطر مسار الإجهاد المهني)
 */
export function evaluateBurnoutTrajectory(
  events: LifeEvent[],
  metrics: LifeMetrics
): PredictiveTrajectory | null {
  const now = Date.now();
  const tenDaysAgo = now - 10 * 86400000;

  const recentEvents = events.filter(e => new Date(e.timestamp).getTime() >= tenDaysAgo);
  const workEvents = recentEvents.filter(e => e.domainId === 'work' || e.type.startsWith('work_'));
  const healthEvents = recentEvents.filter(e => e.domainId === 'health' || e.type.startsWith('health_'));

  // Condition: Work events are elevated while health/vitality is suppressed
  const isWorkHigh = workEvents.length >= 4 || metrics.workBalanceIndex < 55;
  const isHealthLow = healthEvents.length <= 2 || metrics.healthConsistency < 50;

  if (isWorkHigh && isHealthLow) {
    const intensity = Math.min(10, workEvents.length);
    const healthDeficit = Math.max(0, 5 - healthEvents.length);
    const probability = Math.min(92, Math.max(60, 55 + intensity * 3 + healthDeficit * 4));
    const horizonDays = Math.max(5, Math.min(14, 15 - Math.round(intensity * 0.8)));

    return {
      id: `pred-burnout-${Date.now()}`,
      type: 'burnout_trajectory',
      probability,
      horizonDays,
      severity: probability >= 75 ? 'critical' : 'high',
      headline: `خطر إرهاق واستنزاف مهني مرصود خلال ${horizonDays} أيام`,
      projectedOutcome:
        'إذا استمر ضغط المهام المتسارع دون استشفاء بدني، سيهبط منحنى التركيز وجودة اتخاذ القرار بنسبة تفوق 40%.',
      rootCause: `تراكم ${workEvents.length} أنشطة عمل متلاحقة خلال 10 أيام مقابل ${healthEvents.length} تسجيلات استشفاء صحي فقط.`,
      preventativeActions: [
        'جدولة 30 دقيقة مشي خفيف يومياً بعيداً عن الشاشات',
        'تقديم موعد النوم بمقدار 45 دقيقة للأيام الثلاثة القادمة',
        'تأجيل المهام والاجتماعات غير الطارئة لما بعد استعادة الطاقة'
      ],
      metricsInvolved: ['workBalanceIndex', 'healthConsistency'],
      detectedAt: new Date().toISOString()
    };
  }

  return null;
}

/**
 * 2. Evaluate Strategic Goal Slippage Risk (خطر تعثر الأهداف الاستراتيجية)
 */
export function evaluateGoalSlippage(
  goals: LifeGoal[],
  metrics: LifeMetrics
): PredictiveTrajectory | null {
  const activeGoalsWithDeadline = goals.filter(
    g => g.status === 'active' && g.targetDate && g.progress < 100
  );

  if (activeGoalsWithDeadline.length === 0) return null;

  const now = new Date();

  for (const goal of activeGoalsWithDeadline) {
    const targetDate = new Date(goal.targetDate);
    const diffMs = targetDate.getTime() - now.getTime();
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysRemaining > 0 && daysRemaining <= 30) {
      const remainingProgress = 100 - goal.progress;
      // Daily progress required vs current estimated velocity
      const requiredDailyRate = remainingProgress / daysRemaining;
      const currentVelocityFactor = Math.max(0.2, metrics.goalVelocity / 70); // 1.0 is healthy

      // If required daily pace significantly exceeds realistic momentum
      if (requiredDailyRate > 2.5 && currentVelocityFactor < 1.1) {
        const probability = Math.min(85, Math.max(55, Math.round(50 + (requiredDailyRate * 8) - (metrics.goalVelocity * 0.3))));

        return {
          id: `pred-goal-slip-${goal.id}`,
          type: 'goal_delay_risk',
          probability,
          horizonDays: daysRemaining,
          severity: daysRemaining <= 10 ? 'high' : 'medium',
          headline: `احتمال تأخر إنجاز "${goal.title}" بنسبة ${probability}%`,
          projectedOutcome: `الوتيرة الحالية للإنجاز تتطلب قفزة غير مسبوقة لتسليم الـ ${remainingProgress}% المتبقية قبل ${goal.targetDate}.`,
          rootCause: `تبقي ${daysRemaining} يوماً على الموعد النهائي بمعدل إنجاز يومي مطلوب يتجاوز السرعة الحالية.`,
          preventativeActions: [
            'تفكيك المحطة القادمة إلى 3 مهام يومية سريعة قابلة للتسليم',
            'حجز جلسة تركيز عميق (Deep Work) لمدة ساعتين غداً مخصصة لهذا الهدف',
            'تعديل الموعد المستهدف أسبوعاً إضافياً لتفادي الضغط غير المبرر إن أمكن'
          ],
          metricsInvolved: ['goalVelocity'],
          detectedAt: new Date().toISOString()
        };
      }
    }
  }

  return null;
}

/**
 * 3. Evaluate Budget Depletion / Overrun Risk (خطر تجاوز الميزانية الشهرية)
 */
export function evaluateBudgetTrajectory(
  transactions: FinanceTransaction[],
  metrics: LifeMetrics
): PredictiveTrajectory | null {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = Math.max(1, now.getDate());

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysRemainingInMonth = Math.max(1, daysInMonth - currentDay);

  // Current month transactions
  const monthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  });

  const monthExpenses = monthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthIncome = monthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  if (monthExpenses === 0 || currentDay < 5) return null;

  const dailyBurnRate = monthExpenses / currentDay;
  const projectedTotalExpense = monthExpenses + (dailyBurnRate * daysRemainingInMonth);

  // If projected expenses exceed income by notable margin
  if (monthIncome > 0 && projectedTotalExpense > monthIncome * 1.1) {
    const overrunAmount = Math.round(projectedTotalExpense - monthIncome);
    const probability = Math.min(90, Math.max(60, Math.round(60 + (overrunAmount / monthIncome) * 30)));

    return {
      id: `pred-budget-overrun-${Date.now()}`,
      type: 'budget_overrun_risk',
      probability,
      horizonDays: daysRemainingInMonth,
      severity: overrunAmount > 2000 ? 'high' : 'medium',
      headline: `احتمال عجز بالميزانية وتجاوز المصروفات بنهاية الشهر بنسبة ${probability}%`,
      projectedOutcome: `استمرار وتيرة الصرف الحالية (${Math.round(dailyBurnRate)} ر.س/يوم) سيؤدي إلى عجز متوقع بنحو ${overrunAmount.toLocaleString()} ر.س.`,
      rootCause: `تسارع النفقات في أول ${currentDay} يوماً من الشهر بمعدل يفوق السقف المسموح.`,
      preventativeActions: [
        'تجميد المشتريات والمصروفات التقديرية (Discretionary) للأيام العشرة القادمة',
        'مراجعة الاشتراكات الرقمية والخدمات التلقائية غير المستخدمة',
        'تسريع إصدار أو متابعة تحصيل أي فواتير معلقة للعملاء'
      ],
      metricsInvolved: ['financialStability'],
      detectedAt: new Date().toISOString()
    };
  }

  return null;
}

/**
 * 4. Evaluate Habit Decay Trajectory (خطر انطفاء العادات وسلاسل الاستمرارية)
 */
export function evaluateHabitDecay(
  events: LifeEvent[],
  metrics: LifeMetrics
): PredictiveTrajectory | null {
  const now = Date.now();
  const threeDaysAgo = now - 3 * 86400000;

  const recentHabitEvents = events.filter(
    e => e.type === 'habit_completed' && new Date(e.timestamp).getTime() >= threeDaysAgo
  );

  // If user previously had good health consistency (> 60) but zero habit events in last 3 days
  if (metrics.healthConsistency > 60 && recentHabitEvents.length === 0) {
    return {
      id: `pred-habit-decay-${Date.now()}`,
      type: 'habit_decay',
      probability: 72,
      horizonDays: 4,
      severity: 'medium',
      headline: 'خطر انكسار سلاسل العادات التراكمية (Habit Decay)',
      projectedOutcome: 'التوقف لأكثر من 3 أيام متتالية يرفع احتمال ترك العادة بالكامل بنسبة تتجاوز 65%.',
      rootCause: 'غياب تسجيل أي إنجاز للعادات اليومية خلال الـ 72 ساعة الماضية.',
      preventativeActions: [
        'إنجاز أسهل عادة اليوم في أقل من دقيقتين (قاعدة الدقيقتين)',
        'تثبيت تذكير مسائي قبل النوم لتسجيل الماء أو القراءة',
        'التركيز على الاستمرارية البسيطة بدلاً من المثالية المرهقة'
      ],
      metricsInvolved: ['healthConsistency'],
      detectedAt: new Date().toISOString()
    };
  }

  return null;
}

/**
 * 🌟 Evaluate All Predictive Trajectories & Rank by Urgency
 */
export function evaluateAllTrajectories(
  events: LifeEvent[],
  metrics: LifeMetrics,
  goals: LifeGoal[],
  transactions: FinanceTransaction[]
): PredictiveTrajectory[] {
  const trajectories: PredictiveTrajectory[] = [];

  const burnout = evaluateBurnoutTrajectory(events, metrics);
  if (burnout) trajectories.push(burnout);

  const goalSlip = evaluateGoalSlippage(goals, metrics);
  if (goalSlip) trajectories.push(goalSlip);

  const budgetOverrun = evaluateBudgetTrajectory(transactions, metrics);
  if (budgetOverrun) trajectories.push(budgetOverrun);

  const habitDecay = evaluateHabitDecay(events, metrics);
  if (habitDecay) trajectories.push(habitDecay);

  // Sort by severity (critical > high > medium > low) and then probability
  const severityRank: Record<string, number> = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1
  };

  return trajectories.sort((a, b) => {
    const diff = (severityRank[b.severity] || 0) - (severityRank[a.severity] || 0);
    if (diff !== 0) return diff;
    return b.probability - a.probability;
  });
}
