import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  LifeHabit,
  HealthMetric,
  PredictiveTrajectory,
  OpportunityFinding,
  CausalFactor,
  RootCauseInsight,
  DecisionCompressionResult
} from '../types/lifeos';

/**
 * 🧠 DECISION COMPRESSION ENGINE & CAUSAL INTELLIGENCE LAYER (Phase 7)
 *
 * Converts disparate signals, predictive risks, and offensive opportunities
 * into a coherent causal graph and compresses them into a SINGLE HIGHEST-LEVERAGE DECISION.
 *
 * Answers the critical executive question:
 * "Why is it happening?" and "Which single domino knocks down the most obstacles and unlocks the greatest momentum?"
 */

export interface CausalAnalysisParams {
  risks: PredictiveTrajectory[];
  opportunities: OpportunityFinding[];
  metrics: LifeMetrics;
  events?: LifeEvent[];
  goals?: LifeGoal[];
  habits?: LifeHabit[];
  healthMetrics?: HealthMetric[];
}

/**
 * Build and evaluate causal factors from active risks and opportunities.
 */
export function evaluateCausalFactors(params: CausalAnalysisParams): CausalFactor[] {
  const { risks, opportunities, metrics, healthMetrics = [] } = params;
  const factors: CausalFactor[] = [];

  const latestHealth = healthMetrics[0];
  const sleepHours = latestHealth?.sleepHours ?? 7;

  // 1. Sleep & Recovery Deficit (عجز الاستشفاء والنوم)
  // Connects: Burnout Risk, Goal Delay Slippage, Habit Decay
  const hasBurnout = risks.some(r => r.type === 'burnout_trajectory');
  const hasGoalSlip = risks.some(r => r.type === 'goal_delay_risk');
  const hasHabitDecay = risks.some(r => r.type === 'habit_decay');
  const isSleepLow = sleepHours < 6.5;
  const isHealthLow = metrics.healthConsistency < 60;

  if (hasBurnout || (isSleepLow && isHealthLow) || (hasGoalSlip && isHealthLow)) {
    const connectedFindings: string[] = [];
    if (hasBurnout) connectedFindings.push('خطر استنزاف وإرهاق مهني مرصود');
    if (hasGoalSlip) connectedFindings.push('احتمال تعثر إنجاز الأهداف لبطء وتيرة التركيز');
    if (hasHabitDecay) connectedFindings.push('انكسار سلاسل العادات اليومية لهبوط الطاقة');

    // Calculate influence weight
    const rawWeight = 40 + (hasBurnout ? 30 : 0) + (isSleepLow ? 15 : 0) + (hasGoalSlip ? 10 : 0);
    const influenceWeight = Math.min(96, Math.max(35, rawWeight));

    factors.push({
      id: 'causal-sleep-recovery',
      name: 'عجز الاستشفاء وجودة النوم (Sleep & Recovery Deficit)',
      domain: 'health',
      influenceWeight,
      confidence: Math.min(95, 75 + (hasBurnout ? 15 : 0) + (isSleepLow ? 10 : 0)),
      description:
        'هبوط ساعات النوم وجودة الاستشفاء البدني يشكل العائق الخفي وراء تشتت التركيز، وتراكم الإجهاد، وتباطؤ الأهداف الاستراتيجية.',
      supportingFindings: connectedFindings,
      chainSteps: [
        'عجز ساعات النوم والاستشفاء',
        'هبوط الطاقة واليقظة العصبية',
        'تشتت التركيز أثناء ساعات العمل',
        'تأخر تسليم محطات الأهداف',
        'تراكم الضغوط وخطر الإرهاق المهني'
      ]
    });
  }

  // 2. Workload Fragmentation & Friction (تشتت المهام وتزاحم الالتزامات)
  // Connects: Goal Slippage, Work Balance Deficit, Lack of Focus Sprints
  const isWorkOverloaded = metrics.workBalanceIndex < 55;
  if (hasGoalSlip || isWorkOverloaded || hasBurnout) {
    const connectedFindings: string[] = [];
    if (hasGoalSlip) connectedFindings.push('خطر تأخر تسليم الأهداف الكبرى');
    if (isWorkOverloaded) connectedFindings.push('خلل مؤشر توازن العمل واستنزاف الوقت');
    if (hasBurnout) connectedFindings.push('ضغط بيئة العمل وتزاحم المسؤوليات');

    const influenceWeight = Math.min(90, Math.max(30, 35 + (isWorkOverloaded ? 25 : 0) + (hasGoalSlip ? 25 : 0)));

    factors.push({
      id: 'causal-workload-friction',
      name: 'تشتت المهام وتزاحم الالتزامات (Workload Fragmentation)',
      domain: 'work',
      influenceWeight,
      confidence: Math.min(92, 70 + (hasGoalSlip ? 15 : 0) + (isWorkOverloaded ? 10 : 0)),
      description:
        'تعدد المهام المتزامنة والمقاطعات المتكررة يبتلع وقت التركيز العميق (Deep Work) ويمنع تحقيق قفزات ملموسة في الأهداف الكبرى.',
      supportingFindings: connectedFindings,
      chainSteps: [
        'تزاحم المهام المتزامنة والمقاطعات',
        'غياب فترات العمل العميق غير المنقطع',
        'هبوط سرعة إنجاز المحطات الرئيسية',
        'ضغط المواعيد وتراكم الالتزامات المعلقة'
      ]
    });
  }

  // 3. Unplanned Financial Drift (التسرب المالي غير المخطط)
  const hasBudgetRisk = risks.some(r => r.type === 'budget_overrun_risk');
  const isFinanceLow = metrics.financialStability < 60;
  if (hasBudgetRisk || isFinanceLow) {
    const connectedFindings: string[] = [];
    if (hasBudgetRisk) connectedFindings.push('احتمال تجاوز الميزانية الشهرية وعجز السيولة');
    if (isFinanceLow) connectedFindings.push('تذبذب مؤشر الاستقرار المالي');

    const influenceWeight = Math.min(88, Math.max(30, 45 + (hasBudgetRisk ? 35 : 0)));

    factors.push({
      id: 'causal-financial-leakage',
      name: 'التسرب المالي والمصروفات التقديرية (Discretionary Drift)',
      domain: 'finance',
      influenceWeight,
      confidence: Math.min(90, 70 + (hasBudgetRisk ? 20 : 0)),
      description:
        'تسارع وتيرة الإنفاق التقديري غير المخطط يضغط ميزانية الشهر ويثير قلقاً مالياً يؤثر على راحة البال والتركيز العام.',
      supportingFindings: connectedFindings,
      chainSteps: [
        'مشتريات تقديرية غير مجدولة مسبقاً',
        'تسارع معدل الصرف اليومي (Daily Burn Rate)',
        'تآكل الهامش المالي المخصص للطوارئ والادخار',
        'توليد ضغط ذهني مالي معطل للأولويات'
      ]
    });
  }

  // 4. Habit Anchor & Behavioral Traction (قوة الدفع السلوكي بالعادات الراسخة - محرك إيجابي)
  const hasMomentumOpp = opportunities.some(o => o.type === 'momentum_surge');
  const hasAnchorOpp = opportunities.some(o => o.type === 'habit_anchor');
  if (hasMomentumOpp || hasAnchorOpp || metrics.healthConsistency >= 65) {
    const connectedFindings: string[] = [];
    if (hasMomentumOpp) connectedFindings.push('نافذة تدفق وزخم ذهني لتسريع هدف نشط');
    if (hasAnchorOpp) connectedFindings.push('فرصة تثبيت عادات جديدة بربطها بالعادات التلقائية');

    const influenceWeight = Math.min(94, Math.max(35, 40 + (hasMomentumOpp ? 30 : 0) + (hasAnchorOpp ? 20 : 0)));

    factors.push({
      id: 'causal-habit-momentum',
      name: 'قوة الدفع السلوكي بالعادات الراسخة (Behavioral Traction Catalyst)',
      domain: 'habits',
      influenceWeight,
      confidence: Math.min(96, 75 + (hasMomentumOpp ? 15 : 0)),
      description:
        'استقرار نمط العادات اليومية يولد زخماً سلوكياً تلقائياً يتيح ربط أهداف جديدة وتجاوز مقاومة البدايات بأقل جهد ذهني.',
      supportingFindings: connectedFindings,
      chainSteps: [
        'تثبيت العادات التلقائية (Routine Automation)',
        'انخفاض المقاومة الذهنية للبدء (Low Friction)',
        'توليد طاقة إنجاز إيجابية (Momentum Wave)',
        'تسريع قفزات الأهداف الاستراتيجية'
      ]
    });
  }

  // Sort by influence weight descending
  return factors.sort((a, b) => b.influenceWeight - a.influenceWeight);
}

/**
 * Calculate the Domino Score (0 to 100).
 * Measures the multiplier ripple power of addressing this specific root cause:
 * - Number of active risks it mitigates (x28)
 * - Number of opportunities it unlocks (x18)
 * - Number of life domains it spans (x12)
 * - Base influence weight bonus
 */
export function calculateDominoScore(
  factor: CausalFactor,
  activeRisks: PredictiveTrajectory[],
  activeOpportunities: OpportunityFinding[]
): { dominoScore: number; affectedRisks: string[]; affectedOpps: string[]; leverageScore: number } {
  const affectedRisks: string[] = [];
  const affectedOpps: string[] = [];

  // Map factor ID to corresponding finding signatures
  if (factor.id === 'causal-sleep-recovery') {
    activeRisks.forEach(r => {
      if (r.type === 'burnout_trajectory' || r.type === 'goal_delay_risk' || r.type === 'habit_decay') {
        affectedRisks.push(r.headline);
      }
    });
    activeOpportunities.forEach(o => {
      if (o.type === 'momentum_surge') {
        affectedOpps.push(o.headline);
      }
    });
  } else if (factor.id === 'causal-workload-friction') {
    activeRisks.forEach(r => {
      if (r.type === 'goal_delay_risk' || r.type === 'burnout_trajectory') {
        affectedRisks.push(r.headline);
      }
    });
    activeOpportunities.forEach(o => {
      if (o.type === 'momentum_surge') {
        affectedOpps.push(o.headline);
      }
    });
  } else if (factor.id === 'causal-financial-leakage') {
    activeRisks.forEach(r => {
      if (r.type === 'budget_overrun_risk') {
        affectedRisks.push(r.headline);
      }
    });
  } else if (factor.id === 'causal-habit-momentum') {
    activeOpportunities.forEach(o => {
      affectedOpps.push(o.headline);
    });
    activeRisks.forEach(r => {
      if (r.type === 'habit_decay') {
        affectedRisks.push(r.headline);
      }
    });
  }

  const riskImpactCount = Math.max(1, affectedRisks.length);
  const oppImpactCount = affectedOpps.length;
  const uniqueDomainsCount = new Set([
    factor.domain,
    ...(affectedRisks.length > 0 ? ['health', 'goals'] : []),
    ...(oppImpactCount > 0 ? ['work'] : [])
  ]).size;

  // Formula:
  const rawScore =
    riskImpactCount * 28 +
    oppImpactCount * 18 +
    uniqueDomainsCount * 12 +
    Math.round(factor.influenceWeight * 0.15);

  const dominoScore = Math.min(98, Math.max(35, rawScore));
  const leverageScore = Math.min(99, Math.max(50, Math.round((dominoScore * 0.7) + (factor.influenceWeight * 0.3))));

  return {
    dominoScore,
    affectedRisks,
    affectedOpps,
    leverageScore
  };
}

/**
 * Generate Master Intervention & Expected Synergy Impact for a given primary driver.
 */
function buildMasterIntervention(
  primaryDriver: CausalFactor,
  dominoScore: number,
  affectedRisks: string[],
  affectedOpps: string[],
  goals: LifeGoal[] = []
): { masterAction: string; synergyImpact: string; headline: string; rationale: string } {
  const topGoalTitle = goals.find(g => g.status === 'active')?.title || 'هدفك الاستراتيجي الأهم';

  switch (primaryDriver.id) {
    case 'causal-sleep-recovery':
      return {
        headline: 'استعادة طاقة الاستشفاء لتفكيك 3 مسارات حرجة معاً',
        rationale:
          'تحليل البيانات السببية يثبت أن نقص النوم والاستشفاء هو المحرك المشترك الخفي وراء الإجهاد وتأخر الأهداف وانكسار العادات. حل هذا العامل يسقط أحجار الدومينو السلبية بضربة واحدة.',
        masterAction:
          'تقديم موعد النوم الليلة بمقدار 60 دقيقة كاملة مع إيقاف الشاشات والمشتتات قبلها بنصف ساعة، وتخصيص 30 دقيقة مشي خفيف صباح الغد.',
        synergyImpact: `معالجة هذا العامل الواحد ستخفض ${Math.max(2, affectedRisks.length)} مخاطر نشطة وتفتح نافذة صفاء ذهني لتسريع "${topGoalTitle}".`
      };

    case 'causal-workload-friction':
      return {
        headline: 'تطبيق قاعدة الحظر التنفيذي لكسر اختناق المهام',
        rationale:
          'التشتت الناجم عن المهام المتزامنة يمتص طاقة اليوم دون تحقيق قفزة نوعية. تركيز كل الجهد على مسار رئيسي واحد يحقق الاختراق المطلوب.',
        masterAction:
          `حجز جلستي تركيز عميق (Deep Focus Sprints) لـ 90 دقيقة مخصصة حصراً لإنجاز المحطة المعلقة في "${topGoalTitle}" مع تجميد كافة المقاطعات.`,
        synergyImpact: `حسم هذه المحطة يخفض ضغط المواعيد، ويعيد وتيرة التقدم إلى المسار الآمن مع توفير مساحة هادئة للراحة الأسرية.`
      };

    case 'causal-financial-leakage':
      return {
        headline: 'تجميد المصروفات التقديرية وتأمين سقف الميزانية',
        rationale:
          'تسارع النفقات في مطلع الشهر يهدد بحدوث عجز غير مبرر. فرض انضباط مؤقت يحمي السيولة ويزيل التوتر الذهني.',
        masterAction:
          'تفعيل حظر الإنفاق التقديري (Discretionary Spending Freeze) للأيام الـ 7 القادمة ومراجعة أي فواتير أو اشتراكات متكررة غير مستغلة.',
        synergyImpact: `إعادة المسار المالي إلى التوازن التام وتفادي عجز متوقع بنهاية الشهر مع الحفاظ على مدخرات الأهداف.`
      };

    case 'causal-habit-momentum':
    default:
      return {
        headline: 'استثمار الروتين الراسخ لإطلاق قفزة نوعية مركبة',
        rationale:
          'لديك زخم سلوكي تلقائي ممتاز في عاداتك اليومية. استثمار هذه القوة الدافعة هو أقصر طريق لاقتناص فرص تسريع الإنجاز.',
        masterAction:
          `ربط عادة تعزيز هدف "${topGoalTitle}" بنهاية أقوى عاداتك اليومية مباشرة (Habit Stacking) مع ممارسة خطوة الاختراق فوراً.`,
        synergyImpact: `مضاعفة معدل الالتزام 3x وتحويل الزخم الفردي إلى إنجاز تراكمي يعزز توازن الحياة واستقرارها.`
      };
  }
}

/**
 * 🌟 MAIN ENTRY POINT: Synthesize Causal Domino Graph & Compress Decisions
 * Transforms dozens of signals into ONE clear highest-leverage decision.
 */
export function synthesizeDecisionCompression(
  params: CausalAnalysisParams
): DecisionCompressionResult {
  const { risks, opportunities, goals = [] } = params;

  // 1. Evaluate all active causal factors
  const causalFactors = evaluateCausalFactors(params);

  if (causalFactors.length === 0) {
    return {
      rootCauseInsight: null,
      causalFactors: [],
      totalRisksAnalyzed: risks.length,
      totalOpportunitiesAnalyzed: opportunities.length,
      compressedDecisionHeadline: 'المنظومة في حالة اتزان تنفيذي مستقر',
      compressedDecisionRationale: 'كافة المسارات الحياتية تسير بوتيرة متوازنة دون رصد أسباب جذرية تتطلب تدخلاً طارئاً.',
      masterAction: 'واصل وتيرة الانضباط اليومية الحالية مع مراجعة مؤشراتك بنهاية الأسبوع.'
    };
  }

  // 2. Select primary driver and calculate Domino Score
  const primaryDriver = causalFactors[0];
  const { dominoScore, affectedRisks, affectedOpps, leverageScore } = calculateDominoScore(
    primaryDriver,
    risks,
    opportunities
  );

  // 3. Build master intervention and synergy statement
  const { masterAction, synergyImpact, headline, rationale } = buildMasterIntervention(
    primaryDriver,
    dominoScore,
    affectedRisks,
    affectedOpps,
    goals
  );

  const rootCauseInsight: RootCauseInsight = {
    primaryDriver,
    affectedTrajectories: affectedRisks.length > 0 ? affectedRisks : primaryDriver.supportingFindings,
    affectedOpportunities: affectedOpps,
    dominoCount: Math.max(1, affectedRisks.length + affectedOpps.length),
    dominoScore,
    recommendedIntervention: masterAction,
    leverageScore,
    expectedSynergyImpact: synergyImpact
  };

  return {
    rootCauseInsight,
    causalFactors,
    totalRisksAnalyzed: risks.length,
    totalOpportunitiesAnalyzed: opportunities.length,
    compressedDecisionHeadline: headline,
    compressedDecisionRationale: rationale,
    masterAction
  };
}
