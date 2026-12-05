import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  LifeHabit,
  HealthMetric,
  FinanceTransaction,
  FamilyMember,
  FamilyEvent,
  OpportunityFinding,
  CalibrationMultiplier
} from '../types/lifeos';

/**
 * ⚡ 1. Evaluate Momentum Surge Opportunity (نافذة التدفق وتسارع الزخم)
 * Detects high recovery/clarity window with an active goal in prime acceleration phase.
 */
export function evaluateMomentumSurgeOpportunity(
  events: LifeEvent[],
  metrics: LifeMetrics,
  goals: LifeGoal[],
  healthMetrics: HealthMetric[] = [],
  calibration?: CalibrationMultiplier
): OpportunityFinding | null {
  const activeGoals = goals.filter(g => g.status === 'active' && g.progress < 90);
  if (activeGoals.length === 0) return null;

  // Check health and energy preconditions
  const latestHealth = healthMetrics[0];
  const hasGoodHealthMetric = latestHealth
    ? (latestHealth.sleepHours || 7) >= 6.5 && (latestHealth.waterCups || 4) >= 4
    : false;

  const isHighEnergy = metrics.healthConsistency >= 55 || hasGoodHealthMetric;
  const isWorkBalanced = metrics.workBalanceIndex >= 40; // no critical exhaustion

  if (!isHighEnergy || !isWorkBalanced) {
    return null;
  }

  // Select target goal: prioritize active goal with highest momentum or priority
  const targetGoal = [...activeGoals].sort((a, b) => (b.progress || 0) - (a.progress || 0))[0];

  const leverageScore = Math.min(96, Math.max(80, 80 + Math.round((targetGoal.progress || 30) * 0.15)));
  const rawConfidence = Math.min(94, Math.round(metrics.healthConsistency * 0.4 + (targetGoal.progress || 30) * 0.3 + 30));

  const confidence = calibration && calibration.isCalibrated
    ? Math.min(99, Math.round(rawConfidence * calibration.multiplier))
    : rawConfidence;

  const priorityScore = Math.round((leverageScore * 0.6) + (confidence * 0.4));

  return {
    id: `opp-momentum-${targetGoal.id}`,
    findingCategory: 'opportunity',
    type: 'momentum_surge',
    headline: `نافذة زخم ذهني عالية لتسريع هدف "${targetGoal.title}"`,
    confidence,
    horizonDays: 4,
    createdAt: new Date().toISOString(),
    leverageScore,
    effortLevel: 'medium',
    priorityScore,
    expectedUpside: 'تحقيق قفزة نوعية في تقدم الهدف وإنجاز محطة رئيسية بنسبة +20% باستثمار صفاء الذهن واستقرار الطاقة الحالية.',
    breakthroughAction: `جدولة جلسة اختراق عميق (Deep Breakthrough Sprint) لـ 90 دقيقة مخصصة لإنجاز محطة حرجة في "${targetGoal.title}".`,
    recommendedActions: [
      `تفريغ 90 دقيقة متواصلة دون مقاطعات خلال الـ 48 ساعة القادمة`,
      `حسم المرحلة المعلقة في هدف "${targetGoal.title}" أولاً`,
      `استغلال استقرار مؤشر الصحة (${metrics.healthConsistency}%) للحفاظ على التركيز العالي`
    ],
    prerequisitesMet: [
      `استقرار الطاقة ومؤشر الصحة (${metrics.healthConsistency}%)`,
      `هدف نشط مهيأ للقفزة بنسبة تقدم ${targetGoal.progress}%`,
      `غياب مؤشرات الإرهاق الحاد (توازن العمل: ${metrics.workBalanceIndex}%)`
    ],
    targetDomain: targetGoal.domainId || 'goals',
    targetEntityTitle: targetGoal.title,
    metricsInvolved: ['goalVelocity', 'healthConsistency', 'workBalanceIndex'],
    detectedAt: new Date().toISOString()
  };
}

/**
 * ⚓ 2. Evaluate Habit Anchor Opportunity (نافذة التثبيت بالعادات الراسخة - Habit Stacking)
 * Connects an established automatic habit with a struggling/new habit to build instant neural traction.
 */
export function evaluateHabitAnchorOpportunity(
  events: LifeEvent[],
  metrics: LifeMetrics,
  habits: LifeHabit[],
  calibration?: CalibrationMultiplier
): OpportunityFinding | null {
  if (!habits || habits.length < 2) return null;

  // Identify anchor habits (streak >= 5 or high consistency)
  const anchorHabits = habits.filter(h => (h.streak || 0) >= 5);
  // Identify struggling or newly initiated habits (streak <= 2)
  const strugglingHabits = habits.filter(h => (h.streak || 0) <= 2);

  if (anchorHabits.length === 0 || strugglingHabits.length === 0) {
    return null;
  }

  // Pick strongest anchor and most needing struggling habit
  const anchor = [...anchorHabits].sort((a, b) => (b.streak || 0) - (a.streak || 0))[0];
  const struggling = strugglingHabits[0];

  const leverageScore = 78;
  const rawConfidence = Math.min(92, Math.max(68, 65 + (anchor.streak || 5) * 2));

  const confidence = calibration && calibration.isCalibrated
    ? Math.min(98, Math.round(rawConfidence * calibration.multiplier))
    : rawConfidence;

  const priorityScore = Math.round((leverageScore * 0.6) + (confidence * 0.4));

  return {
    id: `opp-anchor-${struggling.id}`,
    findingCategory: 'opportunity',
    type: 'habit_anchor',
    headline: `فرصة تثبيت عادة "${struggling.title}" عبر مرساة "${anchor.title}"`,
    confidence,
    horizonDays: 7,
    createdAt: new Date().toISOString(),
    leverageScore,
    effortLevel: 'low', // Low effort because the anchor is already automated
    priorityScore,
    expectedUpside: 'مضاعفة استدامة العادة المتعثرة بنسبة 3x وكسر حاجز المقاومة الأولية بربطها مباشرة بنمط سلوكي تلقائي.',
    breakthroughAction: `ممارسة "${struggling.title}" فور الانتهاء مباشرة من "${anchor.title}" بدون أي فاصل زمني (قاعدة Habit Stacking).`,
    recommendedActions: [
      `وضع إشارة بصرية تذكرك بربط "${struggling.title}" بنهاية "${anchor.title}"`,
      `البدء بنسخة مصغرة لمدة يومين لتثبيت الرابط العصبي`,
      `تسجيل الإنجاز فوراً في LifeOS لتعزيز مسار الإثابة`
    ],
    prerequisitesMet: [
      `عادة مرساة قوية ("${anchor.title}") بسلسلة ثبات ${anchor.streak} أيام`,
      `عادة مهيأة للترقية السلوكية ("${struggling.title}")`,
      `جهد تنفيذي منخفض (Low Effort) لاعتماده على روتين قائم`
    ],
    targetDomain: struggling.domainId || 'goals',
    targetEntityTitle: struggling.title,
    metricsInvolved: ['goalVelocity', 'healthConsistency'],
    detectedAt: new Date().toISOString()
  };
}

/**
 * 💰 3. Evaluate Financial Surplus Opportunity (فرصة استثمار الفائض المالي المستقر)
 * Focuses on sustained surplus stability over multiple records rather than a single-month blip,
 * guiding users to allocate recurring excess liquidity toward emergency reserves or assets.
 */
export function evaluateFinancialSurplusOpportunity(
  events: LifeEvent[],
  metrics: LifeMetrics,
  transactions: FinanceTransaction[] = [],
  calibration?: CalibrationMultiplier
): OpportunityFinding | null {
  if (!transactions || transactions.length < 2) return null;

  // Compute totals and analyze stability
  let totalIncome = 0;
  let totalExpense = 0;

  for (const t of transactions) {
    if (t.type === 'income') totalIncome += Number(t.amount) || 0;
    else if (t.type === 'expense') totalExpense += Number(t.amount) || 0;
  }

  const netSavings = totalIncome - totalExpense;
  if (totalIncome <= 0 || netSavings <= 0) return null;

  const savingsRate = Math.round((netSavings / totalIncome) * 100);

  // Measure surplus stability: at least 15% savings rate, net positive margin, and sufficient transaction base
  const hasMultipleTransactions = transactions.length >= 3;
  const isHealthyMargin = savingsRate >= 15;
  const stabilityIndex = Math.min(
    100,
    Math.round(
      (isHealthyMargin ? 40 : 20) +
      (hasMultipleTransactions ? 30 : 15) +
      Math.min(30, Math.round(savingsRate * 0.5))
    )
  );

  // Require stabilityIndex >= 65 to prevent false alarms on single transient windfalls
  if (stabilityIndex < 65) {
    return null;
  }

  const leverageScore = 84;
  const rawConfidence = Math.min(94, Math.max(68, 60 + Math.round(stabilityIndex * 0.35)));

  const confidence = calibration && calibration.isCalibrated
    ? Math.min(98, Math.round(rawConfidence * calibration.multiplier))
    : rawConfidence;

  const priorityScore = Math.round((leverageScore * 0.6) + (confidence * 0.4));

  return {
    id: `opp-surplus-${transactions[0]?.id || Date.now()}`,
    findingCategory: 'opportunity',
    type: 'financial_surplus',
    headline: `فرصة استثمار الفائض المالي المستقر (${savingsRate}% معدل توفير)`,
    confidence,
    horizonDays: 14,
    createdAt: new Date().toISOString(),
    leverageScore,
    effortLevel: 'medium',
    priorityScore,
    expectedUpside: 'تحويل السيولة الفائضة المستقرة إلى صمامات أمان وأصول منتجة، مما يحصن استقرارك المالي ضد التضخم أو التوسع في الاستهلاك غير الضروري.',
    breakthroughAction: `تخصيص ما لا يقل عن 50% من الفائض المحقق (${Math.round(netSavings)} ج.م) لصندوق الطوارئ أو وعاء استثماري منضبط قبل نهاية الدورة المالية.`,
    recommendedActions: [
      `تحويل حصة من الفائض تلقائياً إلى حساب ادخار منفصل بعيداً عن حساب المصاريف اليومية`,
      `التأكد من اكتمال تغطية صندوق الطوارئ لـ 3 إلى 6 أشهر من المصاريف الأساسية`,
      `مراجعة بنود الإنفاق المتكررة لتثبيت هذه النسبة من التوفير كمعيار أساسي`
    ],
    prerequisitesMet: [
      `تحقيق استقرار فائض نقدي بمعدل ادخار ${savingsRate}%`,
      `مؤشر استقرار مالي متزن (${stabilityIndex}/100) مبني على سجل معاملات متعدد`,
      `صافي سيولة إيجابي بقيمة ${Math.round(netSavings)} ج.م`
    ],
    targetDomain: 'finance',
    targetEntityTitle: 'الميزانية والفائض المالي',
    metricsInvolved: ['financialStability', 'goalVelocity'],
    detectedAt: new Date().toISOString()
  };
}

/**
 * 👨‍👩‍👧‍👦 4. Evaluate Family Harmony Opportunity (نافذة التناغم والذكاء العلائقي)
 * Relational Intelligence Engine: detects opportunities for deep connection,
 * family gatherings, and mutual support when work stress is manageable and relational windows open.
 */
export function evaluateFamilyHarmonyOpportunity(
  events: LifeEvent[],
  metrics: LifeMetrics,
  familyMembers: FamilyMember[] = [],
  familyEvents: FamilyEvent[] = [],
  calibration?: CalibrationMultiplier
): OpportunityFinding | null {
  if (!familyMembers || familyMembers.length === 0) return null;

  // Check relational conditions
  const now = Date.now();
  const upcomingEvents = familyEvents.filter(e => {
    if (e.isCompleted) return false;
    const diffDays = (new Date(e.date).getTime() - now) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  });

  // Check recent family events in LifeEvents
  const recentFamilyLogs = events.filter(e => {
    const isFamilyDomain = e.domainId === 'family';
    const isRecent = (now - new Date(e.timestamp).getTime()) <= 14 * 86400000;
    return isFamilyDomain && isRecent;
  });

  // Energy/Stress check: need acceptable work balance so user isn't burned out
  const isEmotionallyAvailable = metrics.workBalanceIndex >= 35 && metrics.healthConsistency >= 40;

  // Trigger opportunity either if there's an upcoming event to turn into a high-impact bonding moment,
  // or if there is an interaction lull (no family event in 10+ days) while emotional capacity is good.
  const hasUpcomingEvent = upcomingEvents.length > 0;
  const isLullWithHighCapacity = recentFamilyLogs.length <= 1 && isEmotionallyAvailable;

  if (!hasUpcomingEvent && !isLullWithHighCapacity) {
    return null;
  }

  const targetEvent = upcomingEvents[0];
  const leverageScore = 86; // Relational harmony strongly anchors mental stability and longevity
  const rawConfidence = Math.min(
    95,
    Math.max(70, Math.round(55 + (metrics.workBalanceIndex * 0.25) + (familyMembers.length * 3)))
  );

  const confidence = calibration && calibration.isCalibrated
    ? Math.min(99, Math.round(rawConfidence * calibration.multiplier))
    : rawConfidence;

  const priorityScore = Math.round((leverageScore * 0.6) + (confidence * 0.4));

  const headline = targetEvent
    ? `فرصة استثمار فعالية "${targetEvent.title}" لتعزيز الترابط العائلي`
    : `فرصة نوعية لتعزيز الحضور والتواصل مع الأسرة (${familyMembers.length} أفراد)`;

  const breakthroughAction = targetEvent
    ? `التحضير لمشاركة استثنائية أو مفاجأة بسيطة خلال "${targetEvent.title}" لخلق ذكرى أسرية لا تُنسى.`
    : `جدولة جلسة حوارية أو لقاء عائلي غير متكلف مدته 45 دقيقة خالية تماماً من المشتتات والشاشات.`;

  return {
    id: `opp-family-${targetEvent?.id || Date.now()}`,
    findingCategory: 'opportunity',
    type: 'family_harmony',
    headline,
    confidence,
    horizonDays: 5,
    createdAt: new Date().toISOString(),
    leverageScore,
    effortLevel: 'low',
    priorityScore,
    expectedUpside: 'تعزيز الأمان النفسي، خفض التوتر المتراكم من ضغوط العمل، وتجديد الحيوية العاطفية عبر التواصل الحقيقي.',
    breakthroughAction,
    recommendedActions: [
      `تخصيص وقت مخصص للإنصات الفعال لأحد أفراد الأسرة دون تقديم حلول أو نصائح سريعة`,
      `إشراك أفراد العائلة في نشاط مشترك ممتع (وجبة، نزهة، أو جلسة استرخاء)`,
      `توثيق اللحظة السعيدة في سجل الحياة (LifeOS Timeline) لتغذية الذاكرة الإيجابية`
    ],
    prerequisitesMet: [
      `وجود شبكة عائلية مسجلة تتألف من ${familyMembers.length} أفراد`,
      `توفر سعة ذهنية وتوازن عمل مناسب (${metrics.workBalanceIndex}%)`,
      targetEvent ? `موعد عائلي مرتقب ("${targetEvent.title}") خلال الـ 7 أيام القادمة` : `نافذة هدوء مثالية للمبادرة بالتواصل`
    ],
    targetDomain: 'family',
    targetEntityTitle: targetEvent ? targetEvent.title : 'العائلة والترابط الأسري',
    metricsInvolved: ['workBalanceIndex', 'healthConsistency'],
    detectedAt: new Date().toISOString()
  };
}

/**
 * 🌟 Evaluate All Opportunities & Rank by Priority Score
 */
export function evaluateAllOpportunities(
  events: LifeEvent[],
  metrics: LifeMetrics,
  goals: LifeGoal[],
  habits: LifeHabit[],
  healthMetrics: HealthMetric[] = [],
  calibrationMultipliers: Record<string, CalibrationMultiplier> = {},
  financeTransactions: FinanceTransaction[] = [],
  familyMembers: FamilyMember[] = [],
  familyEvents: FamilyEvent[] = []
): OpportunityFinding[] {
  const findings: OpportunityFinding[] = [];

  // 1. Momentum Surge
  const momentum = evaluateMomentumSurgeOpportunity(
    events,
    metrics,
    goals,
    healthMetrics,
    calibrationMultipliers['momentum_surge']
  );
  if (momentum) findings.push(momentum);

  // 2. Habit Anchor
  const habitAnchor = evaluateHabitAnchorOpportunity(
    events,
    metrics,
    habits,
    calibrationMultipliers['habit_anchor']
  );
  if (habitAnchor) findings.push(habitAnchor);

  // 3. Financial Surplus (Surplus Stability)
  const financialSurplus = evaluateFinancialSurplusOpportunity(
    events,
    metrics,
    financeTransactions,
    calibrationMultipliers['financial_surplus']
  );
  if (financialSurplus) findings.push(financialSurplus);

  // 4. Family Harmony (Relational Intelligence)
  const familyHarmony = evaluateFamilyHarmonyOpportunity(
    events,
    metrics,
    familyMembers,
    familyEvents,
    calibrationMultipliers['family_harmony']
  );
  if (familyHarmony) findings.push(familyHarmony);

  // Sort by priorityScore descending: (leverage * 0.6) + (confidence * 0.4)
  return findings.sort((a, b) => b.priorityScore - a.priorityScore);
}

