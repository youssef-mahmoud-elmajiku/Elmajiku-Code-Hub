import {
  LifeMetrics,
  PredictiveTrajectory,
  OpportunityFinding,
  DecisionCompressionResult,
  ProjectedLifeScore,
  ExecutiveDirective,
  ExecutiveDirectiveType,
  ExecutiveFocusItem,
  ExecutiveIgnoreItem,
  ExecutiveQuantifiedImpact,
  CausalFactorDomain,
  AdaptiveCalibrationState,
  LifeGoal,
  LifeHabit
} from '../types/lifeos';
import { calculateProjectedLifeScore } from './lifeOSProjectedScoreEngine';
import { synthesizeDecisionCompression } from './lifeOSCausalEngine';

/**
 * 👑 ADAPTIVE EXECUTIVE COACH & ORCHESTRATION LAYER (Phase 9)
 *
 * Transforms LifeOS from an advisory / analytics platform into an
 * Executive Command Operating System (Chief of Staff).
 *
 * Orchestration Sequence:
 * ProjectedLifeScore + RootCauseInsight + AdaptiveTrust + Active Risks + Active Opportunities
 *       ↓
 * ExecutiveDirective
 *
 * Answers the single decisive question every morning:
 * "What should I do now?"
 *
 * 4 Pillars of Executive Direction:
 * 1. What Matters Now (Primary Domino Factor)
 * 2. What To Ignore (Freeze low-impact / high-friction activities)
 * 3. Single Best Action (The highest-leverage master intervention)
 * 4. Quantified Impact (Status Quo vs Optimal + Leverage Point Swing)
 */

export interface SynthesizeDirectiveParams {
  metrics: LifeMetrics;
  risks: PredictiveTrajectory[];
  opportunities: OpportunityFinding[];
  goals?: LifeGoal[];
  habits?: LifeHabit[];
  projectedLifeScore?: ProjectedLifeScore | null;
  causalResult?: DecisionCompressionResult | null;
  calibrationState?: AdaptiveCalibrationState | null;
  directiveType?: ExecutiveDirectiveType;
  horizonDays?: number;
}

/**
 * What To Ignore Algorithm:
 * Evaluates active context and filters out low-impact / high-effort distractions
 * to protect cognitive bandwidth and channel focus to the master domino action.
 */
export function generateWhatToIgnoreList(
  primaryDomain: CausalFactorDomain,
  primaryDriverId: string,
  horizonDays: number,
  goals: LifeGoal[] = [],
  habits: LifeHabit[] = []
): ExecutiveIgnoreItem[] {
  const ignoreItems: ExecutiveIgnoreItem[] = [];

  // Determine freeze days (typically 3 to 7 days)
  const freezeDays = Math.max(3, Math.min(7, horizonDays));

  switch (primaryDomain) {
    case 'health':
      ignoreItems.push({
        id: 'ignore-low-priority-tasks',
        title: 'تجميد كافة المهام غير العاجلة في المشاريع الجانبية',
        category: 'task',
        freezeDurationDays: freezeDays,
        rationale: 'المهام الثانوية لا ترتبط بموعد تسليم حرج، واستمرار مطاردتها يستنزف 35% من طاقتك المسائية ويمنع الاستشفاء.',
        energySavedImpact: 'توفير 75 دقيقة يومياً وتوجيهها لمربع الاسترخاء والنوم المبكر'
      });
      ignoreItems.push({
        id: 'ignore-new-habit-trials',
        title: 'إيقاف تجربة أي عادات جديدة أو أهداف غير مستقرة',
        category: 'habit',
        freezeDurationDays: 7,
        rationale: 'محاولة بناء عادات جديدة أثناء عجز الاستشفاء تؤدي لمعدل فشل 80% وإجهاد قوة الإرادة.',
        energySavedImpact: 'حماية الذهن من تأنيب الضمير والتركيز فقط على حجر النوم والاستشفاء'
      });
      ignoreItems.push({
        id: 'ignore-routine-admin',
        title: 'تأجيل المراجعات الإدارية والمالية الروتينية التفصيلية',
        category: 'financial',
        freezeDurationDays: 3,
        rationale: 'متابعة الفواتير والجداول الثانوية لا تحرك المؤشر حالياً ويمكن جدولتها بنهاية الأسبوع.',
        energySavedImpact: 'تخفيف الحمل المعرفي بنسبة 25%'
      });
      break;

    case 'work':
    case 'goals':
      ignoreItems.push({
        id: 'ignore-minor-refactoring',
        title: 'تجميد التحسينات التجميلية وتفاصيل التصميم غير الأساسية',
        category: 'project',
        freezeDurationDays: freezeDays,
        rationale: 'الانشغال باللمسات الثانوية يعطي شعوراً زائفاً بالإنجاز ويؤخر تسليم جوهر المشروع الرئيسي.',
        energySavedImpact: 'استعادة ساعتين من التركيز العميق (Deep Work) المباشر'
      });
      ignoreItems.push({
        id: 'ignore-reactive-messages',
        title: 'إيقاف الرد الفوري على الاستفسارات غير العاجلة خارج نوافذ المعالجة المجمعة',
        category: 'general',
        freezeDurationDays: freezeDays,
        rationale: 'التشتت بين المحادثات يرفع كلفة التبديل الذهني (Context Switching) بنسبة 40%.',
        energySavedImpact: 'حماية فترات الإنتاجية الذهنية القصوى من الانقطاع'
      });
      break;

    case 'finance':
      ignoreItems.push({
        id: 'ignore-micro-budget-debates',
        title: 'تجميد النقاشات الدقيقة حول النفقات التشغيلية الهامشية',
        category: 'financial',
        freezeDurationDays: freezeDays,
        rationale: 'التدقيق في النفقات الضئيلة يستهلك طاقة اتخاذ القرار (Decision Fatigue) دون تأثير جوهري على التدفق.',
        energySavedImpact: 'توجيه طاقة التفكير لترشيد العقدين الماليين الأكبر حجماً'
      });
      break;

    case 'family':
      ignoreItems.push({
        id: 'ignore-work-spillover',
        title: 'منع فتح إشعارات وحسابات العمل بعد الساعة السابعة مساءً',
        category: 'task',
        freezeDurationDays: freezeDays,
        rationale: 'تداخل مهام العمل مع وقت الأسرة يضعف جودة الحضور الذهني ويسبب تشتتاً مزمناً.',
        energySavedImpact: 'إعادة بناء الروابط الأسرية وتقليل مستويات التوتر التراكمي'
      });
      break;

    default:
      ignoreItems.push({
        id: 'ignore-low-leverage-backlog',
        title: 'تجميد قائمة المهام التراكمية منخفضة الأثر (Low-Leverage Backlog)',
        category: 'task',
        freezeDurationDays: freezeDays,
        rationale: 'نسبة الأثر إلى الجهد أقل من 25%، والتعامل معها يشتت عن حجر الدومينو الأكبر.',
        energySavedImpact: 'حماية 60 دقيقة يومياً وتخصيصها للهدف المركزي'
      });
      break;
  }

  return ignoreItems;
}

/**
 * Formulate Quantified Executive Speech:
 * Generates an authoritative, quantified greeting connecting action directly to outcome.
 * Avoids vague adjectives in favor of concrete point swings and risk counts.
 */
export function generateExecutiveSpeech(
  directive: {
    domainName: string;
    focusTitle: string;
    horizonDays: number;
    currentScore: number;
    statusQuoScore: number;
    optimalScore: number;
    leverageSwing: number;
    risksMitigatedCount: number;
    opportunitiesAcceleratedCount: number;
    masterActionTitle: string;
  }
): string {
  const {
    focusTitle,
    horizonDays,
    statusQuoScore,
    optimalScore,
    leverageSwing,
    risksMitigatedCount,
    opportunitiesAcceleratedCount,
    masterActionTitle
  } = directive;

  const risksPart =
    risksMitigatedCount > 0
      ? `خفض ${risksMitigatedCount} مخاطر نشطة`
      : 'حماية المسار من أي هبوط محتمل';

  const oppsPart =
    opportunitiesAcceleratedCount > 0
      ? ` واقتناص ${opportunitiesAcceleratedCount} فرص تسريع استراتيجية`
      : '';

  return (
    `التركيز على "${focusTitle}" خلال أفق ${horizonDays} أيام يمنحك أكبر عائد استراتيجي متوقع حالياً.\n\n` +
    `تطبيق القرار التنفيذي "${masterActionTitle}" يحقق ${risksPart}${oppsPart}، ` +
    `مما يرفع مؤشر جودة الحياة المتوقع من ${statusQuoScore} إلى ${optimalScore} (فارق قيادي حاسم: +${leverageSwing} نقطة).\n\n` +
    `إليك توجيه القيادة المعتمد لما يجب تنفيذه فوراً، وما يجب تجميده لحماية طاقتك الذهنية.`
  );
}

/**
 * 🌟 MAIN ORCHESTRATOR ENTRY POINT
 * Synthesizes all intelligence layers into the unified ExecutiveDirective.
 */
export function synthesizeExecutiveDirective(
  params: SynthesizeDirectiveParams
): ExecutiveDirective {
  const {
    metrics,
    risks,
    opportunities,
    goals = [],
    habits = [],
    calibrationState = null,
    directiveType = risks.some(r => r.severity === 'critical') ? 'critical' : 'daily',
    horizonDays = directiveType === 'weekly' ? 7 : 3
  } = params;

  // Step 1: Resolve Causal Intelligence
  const causalResult =
    params.causalResult ??
    synthesizeDecisionCompression({
      risks,
      opportunities,
      metrics,
      goals,
      habits
    });

  // Step 2: Resolve Projected Life Score & Simulation
  const projectedLifeScore =
    params.projectedLifeScore ??
    calculateProjectedLifeScore({
      metrics,
      risks,
      opportunities,
      causalResult,
      calibrationState,
      horizonDays: Math.max(14, horizonDays)
    });

  // Step 3: Determine Domino & Focus
  const rootInsight = causalResult.rootCauseInsight;
  const primaryDriverName = rootInsight
    ? rootInsight.primaryDriver.name
    : projectedLifeScore.primaryDriverName || 'استقرار وتوازن المسارات';
  const primaryDomain: CausalFactorDomain = rootInsight
    ? rootInsight.primaryDriver.domain
    : projectedLifeScore.primaryDriverDomain || 'health';

  const dominoScore = rootInsight
    ? rootInsight.dominoScore
    : Math.max(50, projectedLifeScore.confidenceScore);

  const whatMattersNow: ExecutiveFocusItem = {
    title: primaryDriverName,
    domain: primaryDomain,
    headline: rootInsight
      ? `معالجة حجر الدومينو الأكبر: ${primaryDriverName}`
      : `تعزيز الزخم والاستقرار في دائرة ${primaryDomain}`,
    rationale: rootInsight
      ? `هذا العامل يرتبط شبكياً بـ ${rootInsight.dominoCount} مسارات وفرص نشطة ويتحكم بـ ${rootInsight.primaryDriver.influenceWeight}% من تقلبات الأداء.`
      : projectedLifeScore.causalExplanation,
    dominoScore
  };

  // Step 4: What To Ignore Algorithm
  const primaryDriverId = rootInsight ? rootInsight.primaryDriver.id : 'default_stabilization';
  const whatToIgnore = generateWhatToIgnoreList(
    primaryDomain,
    primaryDriverId,
    horizonDays,
    goals,
    habits
  );

  // Step 5: Single Best Action
  const masterActionText = rootInsight
    ? rootInsight.recommendedIntervention
    : projectedLifeScore.recommendedIntervention;

  const singleBestAction = {
    title: masterActionText,
    effort: (dominoScore > 75 ? 'medium' : 'low') as 'low' | 'medium' | 'high',
    estimatedMinutes: dominoScore > 80 ? 60 : 30,
    instructions: rootInsight
      ? `قم بتنفيذ هذا التدخل أولاً في بداية يومك. لا تنتقل للمهام التالية حتى تؤمّن اكتمال هذه الخطوة لحسم فارق الـ +${projectedLifeScore.leverageSwing} نقطة.`
      : 'حافظ على الالتزام اليومي المنتظم واعتمد وتيرة ثابتة غير قابلة للتفاوض.',
    targetDomain: primaryDomain
  };

  // Step 6: Quantified Impact
  const risksMitigatedCount = rootInsight
    ? rootInsight.affectedTrajectories.length
    : risks.length;
  const opportunitiesAcceleratedCount = rootInsight
    ? rootInsight.affectedOpportunities.length
    : opportunities.length;

  const quantifiedImpact: ExecutiveQuantifiedImpact = {
    currentScore: projectedLifeScore.currentScore,
    statusQuoScore: projectedLifeScore.projectedScore,
    optimalScore: projectedLifeScore.optimalScore,
    leverageSwing: projectedLifeScore.leverageSwing,
    risksMitigatedCount,
    opportunitiesAcceleratedCount,
    expectedHorizonDescription: `أفق ${horizonDays} أيام`
  };

  // Step 7: Executive Speech Greeting
  const coachGreeting = generateExecutiveSpeech({
    domainName: primaryDomain,
    focusTitle: primaryDriverName,
    horizonDays,
    currentScore: projectedLifeScore.currentScore,
    statusQuoScore: projectedLifeScore.projectedScore,
    optimalScore: projectedLifeScore.optimalScore,
    leverageSwing: projectedLifeScore.leverageSwing,
    risksMitigatedCount,
    opportunitiesAcceleratedCount,
    masterActionTitle: masterActionText
  });

  const headline = `توجيه القيادة التنفيذي: حسم فارق +${projectedLifeScore.leverageSwing} نقطة عبر ${primaryDriverName}`;
  const executiveSummary =
    `يقود هذا التوجيه انتقال LifeOS إلى منصة قيادة تنفيذية. استناداً إلى تقاطع ` +
    `${risks.length} مخاطر و${opportunities.length} فرص نشطة، يمثل "${primaryDriverName}" ` +
    `حجر الدومينو الأكبر بأثر شبكي (${dominoScore}/100). تنفيذ القرار المعتمد يرفع المسار إلى ` +
    `${projectedLifeScore.optimalScore} نقطة، بينما تجميد المهام المحددة يوفر الطاقة الذهنية اللازمة للتنفيذ.`;

  return {
    id: `directive-${Date.now()}`,
    directiveType,
    directiveHorizonDays: horizonDays,
    headline,
    executiveSummary,
    whatMattersNow,
    whatToIgnore,
    singleBestAction,
    quantifiedImpact,
    dominoFactorName: primaryDriverName,
    dominoScore,
    confidenceScore: projectedLifeScore.confidenceScore,
    explainabilityScore: projectedLifeScore.explainabilityScore,
    coachGreeting,
    generatedAt: new Date().toISOString()
  };
}
