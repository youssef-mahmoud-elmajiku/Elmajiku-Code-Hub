import { LifeEvent, LifeMetrics, CorrelationFinding, CorrelationType } from '../types/lifeos';

/**
 * 🧠 Cross-Domain Correlation Engine
 * Discovers causal, multi-domain patterns strictly from the Event Store & calculated metrics.
 * Produces structured `CorrelationFinding` objects decoupled from UI text.
 */
export function detectDomainCorrelations(
  events: LifeEvent[],
  metrics: LifeMetrics
): CorrelationFinding[] {
  const findings: CorrelationFinding[] = [];
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 86400000;
  const fourteenDaysAgo = now - 14 * 86400000;

  // Filter last 14 days events
  const recentEvents = events.filter(e => new Date(e.timestamp).getTime() >= fourteenDaysAgo);
  const workEvents = recentEvents.filter(e => e.domainId === 'work' || e.type.startsWith('work_'));
  const healthEvents = recentEvents.filter(e => e.domainId === 'health' || e.type.startsWith('health_'));
  const familyEvents = recentEvents.filter(e => e.domainId === 'family' || e.type.startsWith('family_'));
  const financeEvents = recentEvents.filter(e => e.domainId === 'finance' || e.type.startsWith('finance_'));
  const habitEvents = recentEvents.filter(e => e.type === 'habit_completed');
  const goalEvents = recentEvents.filter(e => e.domainId === 'goals' || e.type.startsWith('goal_'));

  // 1. WORK BURNOUT DETECTION (Work High + Health Low)
  if (workEvents.length >= 3 && (metrics.workBalanceIndex < 60 || healthEvents.length <= 1)) {
    const isSevere = metrics.workBalanceIndex < 45 || healthEvents.length === 0;
    findings.push({
      id: `corr-burnout-${Date.now()}`,
      type: 'work_burnout',
      severity: isSevere ? 'high' : 'medium',
      confidence: Math.min(95, 50 + workEvents.length * 8),
      supportingEvents: workEvents.slice(0, 5).map(e => e.id),
      detectedAt: new Date().toISOString(),
      metricsInvolved: ['workBalanceIndex', 'healthConsistency']
    });
  }

  // 2. FINANCIAL STRESS DETECTION (Expenses > Income or rapid expense spikes)
  const expenseEvents = financeEvents.filter(e => e.type === 'finance_expense_added');
  if (metrics.financialStability < 55 && expenseEvents.length >= 2) {
    findings.push({
      id: `corr-finstress-${Date.now()}`,
      type: 'financial_stress',
      severity: metrics.financialStability < 40 ? 'high' : 'medium',
      confidence: Math.min(92, 50 + expenseEvents.length * 10),
      supportingEvents: expenseEvents.slice(0, 4).map(e => e.id),
      detectedAt: new Date().toISOString(),
      metricsInvolved: ['financialStability']
    });
  }

  // 3. HABIT MOMENTUM (High habit streaks driving Goal Velocity)
  const maxStreak = Math.max(0, ...habitEvents.map(e => e.metadata?.streak || 0));
  if ((maxStreak >= 5 || metrics.healthConsistency >= 75) && metrics.goalVelocity >= 60) {
    findings.push({
      id: `corr-momentum-${Date.now()}`,
      type: 'habit_momentum',
      severity: 'low',
      confidence: 90,
      supportingEvents: [...habitEvents.slice(0, 3).map(e => e.id), ...goalEvents.slice(0, 2).map(e => e.id)],
      detectedAt: new Date().toISOString(),
      metricsInvolved: ['healthConsistency', 'goalVelocity']
    });
  }

  // 4. LIFE HARMONY (Simultaneous balance across Work, Family & Health)
  if (
    metrics.workBalanceIndex >= 65 &&
    metrics.familyEngagement >= 65 &&
    metrics.healthConsistency >= 65
  ) {
    findings.push({
      id: `corr-harmony-${Date.now()}`,
      type: 'life_harmony',
      severity: 'low',
      confidence: 94,
      supportingEvents: [
        ...familyEvents.slice(0, 2).map(e => e.id),
        ...workEvents.slice(0, 2).map(e => e.id),
        ...healthEvents.slice(0, 2).map(e => e.id)
      ],
      detectedAt: new Date().toISOString(),
      metricsInvolved: ['workBalanceIndex', 'familyEngagement', 'healthConsistency']
    });
  }

  return findings;
}
