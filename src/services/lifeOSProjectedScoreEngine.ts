import {
  LifeMetrics,
  PredictiveTrajectory,
  OpportunityFinding,
  DecisionCompressionResult,
  ProjectedLifeScore,
  TrajectoryDriverContribution,
  DomainProjectedImpact,
  CausalFactorDomain,
  AdaptiveCalibrationState
} from '../types/lifeos';

/**
 * 🚀 PROJECTED LIFE SCORE & COUNTERFACTUAL SIMULATION ENGINE (Phase 8)
 *
 * Quantified Future Guidance Layer:
 * 1. Calculates Current Weighted Life Score.
 * 2. Simulates 14-Day Status Quo Trajectory Drift based on active Risks and Opportunities.
 * 3. Enforces Stability Constraints (maxHorizonSwing = ±20 points).
 * 4. Runs Counterfactual Simulation:
 *    - Status Quo (Without Action)
 *    - Optimal Intervention (With Highest-Leverage Decision)
 *    - The Decisive Leverage Swing (Points Gained/Saved)
 * 5. Provides Detailed Trajectory Drivers (+/- point breakdown) and an Explainability Score (0-100).
 */

export const MAX_HORIZON_SWING = 20; // Stability constraint to prevent erratic point volatility

// Domain Composite Weights
export const METRIC_WEIGHTS: Record<keyof LifeMetrics, number> = {
  healthConsistency: 0.25,
  workBalanceIndex: 0.20,
  goalVelocity: 0.25,
  financialStability: 0.15,
  familyEngagement: 0.15
};

/**
 * Calculate the Current Composite Life Score (0 - 100)
 */
export function calculateCurrentLifeScore(metrics: LifeMetrics): number {
  const raw =
    metrics.healthConsistency * METRIC_WEIGHTS.healthConsistency +
    metrics.workBalanceIndex * METRIC_WEIGHTS.workBalanceIndex +
    metrics.goalVelocity * METRIC_WEIGHTS.goalVelocity +
    metrics.financialStability * METRIC_WEIGHTS.financialStability +
    metrics.familyEngagement * METRIC_WEIGHTS.familyEngagement;

  return Math.min(100, Math.max(10, Math.round(raw)));
}

export interface ProjectedScoreParams {
  metrics: LifeMetrics;
  risks: PredictiveTrajectory[];
  opportunities: OpportunityFinding[];
  causalResult?: DecisionCompressionResult | null;
  calibrationState?: AdaptiveCalibrationState | null;
  horizonDays?: number;
}

/**
 * Main Engine Entry Point: Computes Projected Life Score & Counterfactual Simulation
 */
export function calculateProjectedLifeScore(params: ProjectedScoreParams): ProjectedLifeScore {
  const {
    metrics,
    risks,
    opportunities,
    causalResult,
    calibrationState,
    horizonDays = 14
  } = params;

  const currentScore = calculateCurrentLifeScore(metrics);
  const trajectoryDrivers: TrajectoryDriverContribution[] = [];

  // Domain drift accumulators
  const domainDrifts: Record<keyof LifeMetrics, { statusQuo: number; optimal: number }> = {
    healthConsistency: { statusQuo: 0, optimal: 0 },
    workBalanceIndex: { statusQuo: 0, optimal: 0 },
    goalVelocity: { statusQuo: 0, optimal: 0 },
    financialStability: { statusQuo: 0, optimal: 0 },
    familyEngagement: { statusQuo: 0, optimal: 0 }
  };

  // 1. Analyze Negative Trajectory Drivers (From Active Risks)
  risks.forEach(risk => {
    let contribution = -2;
    let rationale = '';
    let domain: CausalFactorDomain = 'health';

    if (risk.type === 'burnout_trajectory') {
      const isCritical = risk.severity === 'critical';
      contribution = isCritical ? -6 : -4;
      domain = 'health';
      rationale = 'استمرار ضغط العمل دون استشفاء يهبط بتركيز اليوم وتوازن الطاقة.';
      domainDrifts.healthConsistency.statusQuo -= isCritical ? 14 : 9;
      domainDrifts.workBalanceIndex.statusQuo -= isCritical ? 16 : 10;
      domainDrifts.healthConsistency.optimal += 5;
      domainDrifts.workBalanceIndex.optimal += 8;
    } else if (risk.type === 'goal_delay_risk') {
      contribution = risk.severity === 'high' ? -4 : -3;
      domain = 'goals';
      rationale = 'بطء وتيرة الإنجاز مقارنة بالموعد النهائي يهدد بتأخر تسليم المحطات.';
      domainDrifts.goalVelocity.statusQuo -= 12;
      domainDrifts.goalVelocity.optimal += 8;
    } else if (risk.type === 'budget_overrun_risk') {
      contribution = risk.severity === 'high' ? -4 : -2;
      domain = 'finance';
      rationale = 'تسارع وتيرة الصرف التقديري يقلص الهامش الآمن للميزانية الشهرية.';
      domainDrifts.financialStability.statusQuo -= 14;
      domainDrifts.financialStability.optimal += 6;
    } else if (risk.type === 'habit_decay') {
      contribution = -2;
      domain = 'habits';
      rationale = 'انقطاع التسجيل لعدة أيام يهدد بانكسار السلاسل السلوكية التراكمية.';
      domainDrifts.healthConsistency.statusQuo -= 8;
      domainDrifts.healthConsistency.optimal += 5;
    }

    trajectoryDrivers.push({
      factorId: risk.id || risk.type,
      name: risk.headline,
      domain,
      contribution,
      rationale
    });
  });

  // 2. Analyze Positive Trajectory Drivers (From Active Opportunities)
  opportunities.forEach(opp => {
    let contribution = +3;
    let rationale = '';
    let domain: CausalFactorDomain = 'goals';

    if (opp.type === 'momentum_surge') {
      contribution = opp.leverageScore >= 85 ? +5 : +4;
      domain = 'goals';
      rationale = 'نافذة تدفق ذهني عالية مهيأة لتحقيق قفزة نوعية في تقدم الأهداف.';
      domainDrifts.goalVelocity.statusQuo += 6;
      domainDrifts.workBalanceIndex.statusQuo += 3;
      domainDrifts.goalVelocity.optimal += 16;
      domainDrifts.workBalanceIndex.optimal += 8;
    } else if (opp.type === 'habit_anchor') {
      contribution = +3;
      domain = 'habits';
      rationale = 'تثبيت العادات الجديدة بالروتين الراسخ التلقائي يرفع استدامة السلوك.';
      domainDrifts.healthConsistency.statusQuo += 5;
      domainDrifts.healthConsistency.optimal += 12;
    }

    trajectoryDrivers.push({
      factorId: opp.id || opp.type,
      name: opp.headline,
      domain,
      contribution,
      rationale
    });
  });

  // Sort trajectory drivers by absolute impact descending
  trajectoryDrivers.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  // 3. Compute Net Trajectory Drift with Stability Clamp (±MAX_HORIZON_SWING)
  const rawSum = trajectoryDrivers.reduce((acc, d) => acc + d.contribution, 0);
  const netDelta = Math.min(MAX_HORIZON_SWING, Math.max(-MAX_HORIZON_SWING, rawSum));
  const projectedScore = Math.min(100, Math.max(15, currentScore + netDelta));

  // 4. Counterfactual Simulation (Optimal Intervention)
  // If the user executes the Single Highest-Leverage Decision:
  // - Negative factors caused by the primary root driver are mitigated by ~75%
  // - Positive opportunities are maximized
  const totalNegative = trajectoryDrivers.filter(d => d.contribution < 0).reduce((a, b) => a + b.contribution, 0);
  const totalPositive = trajectoryDrivers.filter(d => d.contribution > 0).reduce((a, b) => a + b.contribution, 0);

  const mitigatedNegativeGain = Math.round(Math.abs(totalNegative) * 0.75);
  const amplifiedPositiveGain = Math.round(totalPositive * 1.3);
  const optimalDelta = Math.min(MAX_HORIZON_SWING, Math.max(2, mitigatedNegativeGain + amplifiedPositiveGain));

  const optimalScore = Math.min(100, Math.max(currentScore + 2, currentScore + optimalDelta));
  const leverageSwing = Math.max(0, optimalScore - projectedScore);

  // 5. Determine Trajectory Trend
  let trend: 'accelerating' | 'declining' | 'stable' = 'stable';
  if (netDelta > 2) trend = 'accelerating';
  else if (netDelta < -2) trend = 'declining';

  // 6. Domain-by-Domain Projected Impacts
  const domainImpacts: Record<keyof LifeMetrics, DomainProjectedImpact> = {
    healthConsistency: {
      current: metrics.healthConsistency,
      projected: Math.min(100, Math.max(10, metrics.healthConsistency + domainDrifts.healthConsistency.statusQuo)),
      optimal: Math.min(100, Math.max(10, metrics.healthConsistency + domainDrifts.healthConsistency.optimal)),
      delta: domainDrifts.healthConsistency.statusQuo
    },
    workBalanceIndex: {
      current: metrics.workBalanceIndex,
      projected: Math.min(100, Math.max(10, metrics.workBalanceIndex + domainDrifts.workBalanceIndex.statusQuo)),
      optimal: Math.min(100, Math.max(10, metrics.workBalanceIndex + domainDrifts.workBalanceIndex.optimal)),
      delta: domainDrifts.workBalanceIndex.statusQuo
    },
    goalVelocity: {
      current: metrics.goalVelocity,
      projected: Math.min(100, Math.max(10, metrics.goalVelocity + domainDrifts.goalVelocity.statusQuo)),
      optimal: Math.min(100, Math.max(10, metrics.goalVelocity + domainDrifts.goalVelocity.optimal)),
      delta: domainDrifts.goalVelocity.statusQuo
    },
    financialStability: {
      current: metrics.financialStability,
      projected: Math.min(100, Math.max(10, metrics.financialStability + domainDrifts.financialStability.statusQuo)),
      optimal: Math.min(100, Math.max(10, metrics.financialStability + domainDrifts.financialStability.optimal)),
      delta: domainDrifts.financialStability.statusQuo
    },
    familyEngagement: {
      current: metrics.familyEngagement,
      projected: Math.min(100, Math.max(10, metrics.familyEngagement + domainDrifts.familyEngagement.statusQuo)),
      optimal: Math.min(100, Math.max(10, metrics.familyEngagement + domainDrifts.familyEngagement.optimal)),
      delta: domainDrifts.familyEngagement.statusQuo
    }
  };

  // 7. Causal Attribution & Master Intervention
  const primaryDriverName = causalResult?.rootCauseInsight?.primaryDriver?.name ||
    (trajectoryDrivers[0]?.name ?? 'استقرار المسارات الحياتية');
  const primaryDriverDomain: CausalFactorDomain = causalResult?.rootCauseInsight?.primaryDriver?.domain ||
    (trajectoryDrivers[0]?.domain ?? 'health');
  const recommendedIntervention = causalResult?.masterAction ||
    (risks.length > 0
      ? risks[0].preventativeActions[0] || 'مراجعة أولويات الأسبوع وتثبيت فترات الاستشفاء'
      : opportunities.length > 0
      ? opportunities[0].breakthroughAction
      : 'الحفاظ على وتيرة الانضباط اليومية الحالية');

  const causalExplanation = causalResult?.rootCauseInsight
    ? `المحرك المركزي هو ${causalResult.rootCauseInsight.primaryDriver.name} بقوة دومينو ${causalResult.rootCauseInsight.dominoScore}/100. حل هذا العامل يحسم فارقاً استراتيجياً قدره +${leverageSwing} نقطة في جودة حياتك.`
    : netDelta >= 0
    ? `مسار حياتك يتجه للصعود المستقر (+${netDelta} نقطة) بدعم من ثبات العادات وزخم الأهداف النشطة.`
    : `مسار حياتك يشهد تراجعاً محتملاً (${netDelta} نقطة) نتيجة تراكم الإجهاد أو بطء وتيرة الإنجاز.`;

  // 8. Confidence & Explainability Scores
  const trustScore = calibrationState?.globalTrustScore || 85;
  const confidenceScore = Math.min(96, Math.max(60, Math.round(trustScore * 0.9 + (trajectoryDrivers.length > 0 ? 8 : 0))));

  // Explainability: based on grounded findings and causal factors
  const hasCausalData = Boolean(causalResult?.rootCauseInsight);
  const factorCount = trajectoryDrivers.length;
  const rawExplainability = 60 + (hasCausalData ? 25 : 10) + Math.min(15, factorCount * 3);
  const explainabilityScore = Math.min(98, Math.max(65, rawExplainability));

  return {
    currentScore,
    projectedScore,
    optimalScore,
    netDelta,
    leverageSwing,
    trend,
    horizonDays,
    primaryDriverName,
    primaryDriverDomain,
    trajectoryDrivers,
    recommendedIntervention,
    causalExplanation,
    domainImpacts,
    confidenceScore,
    explainabilityScore
  };
}
