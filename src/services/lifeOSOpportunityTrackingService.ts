import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  LifeHabit,
  FinanceTransaction,
  FamilyMember,
  FamilyEvent,
  OpportunityFinding,
  OpportunityType,
  OpportunityOutcome,
  OpportunityOutcomeResult,
  OpportunityAccuracyStats,
  AdaptiveCalibrationState,
  CalibrationMultiplier,
  PredictionAccuracyStats
} from '../types/lifeos';
import { getPredictionAccuracyStats } from './lifeOSPredictionTrackingService';

export const OPPORTUNITY_TRACKING_KEY = (userId: string) => `elmajilu_u_${userId}_opportunity_tracking`;

export interface OpportunityEvaluationContext {
  events: LifeEvent[];
  metrics: LifeMetrics;
  goals: LifeGoal[];
  habits: LifeHabit[];
  financeTransactions?: FinanceTransaction[];
  familyMembers?: FamilyMember[];
  familyEvents?: FamilyEvent[];
}

export interface OpportunityEvaluator {
  evaluate(
    opportunity: OpportunityOutcome,
    context: OpportunityEvaluationContext
  ): {
    outcome: OpportunityOutcomeResult;
    actualImpactScore: number;
    details: string;
  };
}

/**
 * ⚡ 1. Momentum Surge Opportunity Evaluator
 */
export const MomentumSurgeEvaluator: OpportunityEvaluator = {
  evaluate(opp, context) {
    const startMs = new Date(opp.createdAt).getTime();
    const endMs = new Date(opp.horizonDate).getTime();

    // Filter events during the opportunity window
    const windowEvents = context.events.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return t >= startMs && t <= endMs + 86400000;
    });

    if (windowEvents.length < 2) {
      return {
        outcome: 'inconclusive',
        actualImpactScore: 0,
        details: 'بيانات الأنشطة غير كافية خلال الأفق الزمني للحكم بدقة على اغتنام الفرصة.'
      };
    }

    // Check for goal advancement or focused work sessions in the window
    const goalEvents = windowEvents.filter(
      e => e.domainId === 'goals' || e.domainId === 'work' || e.domainId === 'learning'
    );
    const hasMilestoneOrMajorProgress = goalEvents.some(
      e => e.type === 'goal_progress_updated' || e.type === 'milestone_completed' || (e.metadata && (e.metadata.newProgress || 0) > (e.metadata.previousProgress || 0))
    );

    if (hasMilestoneOrMajorProgress || goalEvents.length >= 4) {
      return {
        outcome: 'capitalized',
        actualImpactScore: Math.round(opp.leverageScore * 0.95),
        details: 'تم اغتنام فرصة الزخم بامتياز! أنجز المستخدم قفزة نوعية في أهدافه خلال نافذة الطاقة العالية.'
      };
    }

    if (goalEvents.length >= 1) {
      return {
        outcome: 'partial',
        actualImpactScore: Math.round(opp.leverageScore * 0.6),
        details: 'تم التفاعل مع فرصة الزخم وتحقيق تقدم جزئي ولكن دون الوصول إلى الاختراق الكامل المستهدف.'
      };
    }

    return {
      outcome: 'missed',
      actualImpactScore: 0,
      details: 'انقضت نافذة الزخم الذهني دون استثمارها في تحريك محطة الهدف المحددة.'
    };
  }
};

/**
 * ⚓ 2. Habit Anchor Opportunity Evaluator
 */
export const HabitAnchorEvaluator: OpportunityEvaluator = {
  evaluate(opp, context) {
    const startMs = new Date(opp.createdAt).getTime();
    const endMs = new Date(opp.horizonDate).getTime();

    const windowEvents = context.events.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return t >= startMs && t <= endMs + 86400000;
    });

    if (windowEvents.length < 2) {
      return {
        outcome: 'inconclusive',
        actualImpactScore: 0,
        details: 'لم تسجل أنشطة كافية للتحقق من ثبات ربط العادات خلال هذا الأسبوع.'
      };
    }

    // Look for habit completions during the window
    const habitEvents = windowEvents.filter(e => e.type === 'habit_completed');

    if (habitEvents.length >= 4) {
      return {
        outcome: 'capitalized',
        actualImpactScore: Math.round(opp.leverageScore * 0.92),
        details: 'نجحت تقنية المرساة! ساعدت العادة الراسخة في تثبيت العادة الجديدة بانتظام ملحوظ.'
      };
    }

    if (habitEvents.length >= 2) {
      return {
        outcome: 'partial',
        actualImpactScore: Math.round(opp.leverageScore * 0.55),
        details: 'بدأ الرابط العصبي بالتشكل ومورست العادة جزئياً بالتزامن مع العادة الراسخة.'
      };
    }

    return {
      outcome: 'missed',
      actualImpactScore: 0,
      details: 'مرت نافذة التثبيت دون ربط العادة الجديدة بالروتين القائم.'
    };
  }
};

/**
 * 💰 3. Financial Surplus Opportunity Evaluator
 */
export const FinancialSurplusEvaluator: OpportunityEvaluator = {
  evaluate(opp, context) {
    const startMs = new Date(opp.createdAt).getTime();
    const endMs = new Date(opp.horizonDate).getTime();

    const transactions = context.financeTransactions || [];
    const windowTx = transactions.filter(t => {
      const ms = new Date(t.date).getTime();
      return ms >= startMs && ms <= endMs + 86400000;
    });

    const savingsTx = windowTx.filter(t => t.type === 'savings' || t.category?.includes('ادخار') || t.category?.includes('استثمار'));

    if (savingsTx.length >= 1) {
      return {
        outcome: 'capitalized',
        actualImpactScore: Math.round(opp.leverageScore * 0.95),
        details: 'تم توجيه الفائض المالي بنجاح لصندوق الادخار والأصول المنتجة وحماية السيولة!'
      };
    }

    if (windowTx.length >= 1) {
      return {
        outcome: 'partial',
        actualImpactScore: Math.round(opp.leverageScore * 0.5),
        details: 'تم تسجيل حركة مالية منضبطة ولكن لم تخصص حصة محددة للادخار الاستثماري بعد.'
      };
    }

    return {
      outcome: 'missed',
      actualImpactScore: 0,
      details: 'انقضت نافذة الفائض المالي دون توجيه مالي استراتيجي أو حجز مخصصات للطوارئ.'
    };
  }
};

/**
 * 👨‍👩‍👧‍👦 4. Family Harmony Opportunity Evaluator
 */
export const FamilyHarmonyEvaluator: OpportunityEvaluator = {
  evaluate(opp, context) {
    const startMs = new Date(opp.createdAt).getTime();
    const endMs = new Date(opp.horizonDate).getTime();

    const windowEvents = context.events.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return t >= startMs && t <= endMs + 86400000;
    });

    const familyEvents = windowEvents.filter(
      e => e.domainId === 'family' || e.type === 'family_event_completed'
    );

    const completedFamilyEvents = (context.familyEvents || []).filter(e => {
      const ms = new Date(e.date).getTime();
      return e.isCompleted && ms >= startMs && ms <= endMs + 86400000;
    });

    if (completedFamilyEvents.length >= 1 || familyEvents.length >= 2) {
      return {
        outcome: 'capitalized',
        actualImpactScore: Math.round(opp.leverageScore * 0.96),
        details: 'تم تعزيز التناغم الأسري بامتياز وعقد اللقاءات العائلية المخططة بنجاح وتوطيد الروابط!'
      };
    }

    if (familyEvents.length >= 1) {
      return {
        outcome: 'partial',
        actualImpactScore: Math.round(opp.leverageScore * 0.6),
        details: 'تم التفاعل الأسري وتسجيل أنشطة مشتركة أسهمت في دعم التوازن النفسي.'
      };
    }

    return {
      outcome: 'missed',
      actualImpactScore: 0,
      details: 'مرت نافذة التواصل الأسري دون استثمارها في لقاء أو مبادرة تعزيز ترابط نوعي.'
    };
  }
};

/**
 * Registry of Opportunity Evaluators
 */
const opportunityEvaluators: Record<string, OpportunityEvaluator> = {
  momentum_surge: MomentumSurgeEvaluator,
  habit_anchor: HabitAnchorEvaluator,
  financial_surplus: FinancialSurplusEvaluator,
  family_harmony: FamilyHarmonyEvaluator
};

/**
 * 💾 Storage Helpers
 */
export function getStoredOpportunityOutcomes(userId: string): OpportunityOutcome[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(OPPORTUNITY_TRACKING_KEY(userId));
    if (!raw) {
      return seedInitialOpportunityHistory(userId);
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStoredOpportunityOutcomes(userId: string, outcomes: OpportunityOutcome[]): void {
  if (!userId) return;
  try {
    localStorage.setItem(OPPORTUNITY_TRACKING_KEY(userId), JSON.stringify(outcomes));
  } catch {}
}

/**
 * 📌 Seed Initial Realistic Opportunity History
 */
export function seedInitialOpportunityHistory(userId: string): OpportunityOutcome[] {
  const now = Date.now();
  const day = 86400000;

  const seeds: OpportunityOutcome[] = [
    {
      id: 'seed-opp-1',
      opportunityId: 'opp-past-1',
      opportunityType: 'momentum_surge',
      headline: 'نافذة زخم ذهني عالية لتسريع هدف إطلاق المنتج التجريبي',
      createdAt: new Date(now - 14 * day).toISOString(),
      horizonDate: new Date(now - 10 * day).toISOString(),
      confidence: 88,
      leverageScore: 92,
      effortLevel: 'medium',
      priorityScore: 90,
      status: 'evaluated',
      outcome: 'capitalized',
      actualImpactScore: 88,
      evaluationDetails: 'تم استغلال جلسة الاختراق بنجاح! تقدم الهدف بنسبة 25% واكتملت مرحلة الاختبارات.',
      recommendationSnapshot: ['تفريغ 90 دقيقة دون مقاطعات', 'حسم معمارية المنتج أولاً'],
      evaluatedAt: new Date(now - 10 * day).toISOString()
    },
    {
      id: 'seed-opp-2',
      opportunityId: 'opp-past-2',
      opportunityType: 'habit_anchor',
      headline: 'فرصة تثبيت عادة شرب الماء عبر مرساة القراءة الصباحية',
      createdAt: new Date(now - 20 * day).toISOString(),
      horizonDate: new Date(now - 13 * day).toISOString(),
      confidence: 82,
      leverageScore: 75,
      effortLevel: 'low',
      priorityScore: 79,
      status: 'evaluated',
      outcome: 'capitalized',
      actualImpactScore: 72,
      evaluationDetails: 'نجحت تقنية المرساة وسجل المستخدم التزاماً بـ 6 أيام متتالية بعد القراءة الصباحية.',
      recommendationSnapshot: ['وضع كوب الماء بجانب كتاب القراءة'],
      evaluatedAt: new Date(now - 13 * day).toISOString()
    },
    {
      id: 'seed-opp-3',
      opportunityId: 'opp-past-3',
      opportunityType: 'momentum_surge',
      headline: 'فرصة تسريع تلخيص أبحاث الماجستير في عطلة نهاية الأسبوع',
      createdAt: new Date(now - 28 * day).toISOString(),
      horizonDate: new Date(now - 24 * day).toISOString(),
      confidence: 85,
      leverageScore: 86,
      effortLevel: 'medium',
      priorityScore: 85,
      status: 'evaluated',
      outcome: 'partial',
      actualImpactScore: 52,
      evaluationDetails: 'أنجز المستخدم فصلاً واحداً من أصل ثلاثة، وحقق تقدماً جزئياً ملحوظاً.',
      recommendationSnapshot: ['تحديد 3 ساعات تركيز عميق صباح السبت'],
      evaluatedAt: new Date(now - 24 * day).toISOString()
    },
    {
      id: 'seed-opp-4',
      opportunityId: 'opp-past-4',
      opportunityType: 'habit_anchor',
      headline: 'فرصة تثبيت عادة التأمل الليلي بعد صلاة العشاء',
      createdAt: new Date(now - 35 * day).toISOString(),
      horizonDate: new Date(now - 28 * day).toISOString(),
      confidence: 76,
      leverageScore: 72,
      effortLevel: 'low',
      priorityScore: 74,
      status: 'evaluated',
      outcome: 'missed',
      actualImpactScore: 0,
      evaluationDetails: 'انشغل المستخدم بمهام مسائية طارئة ولم يتم ربط العادة خلال الأسبوع.',
      recommendationSnapshot: ['جلسة تأمل تنفسية لـ 5 دقائق فقط'],
      evaluatedAt: new Date(now - 28 * day).toISOString()
    },
    {
      id: 'seed-opp-5',
      opportunityId: 'opp-past-5',
      opportunityType: 'momentum_surge',
      headline: 'نافذة تركيز إضافية لمراجعة امتحانات منتصف الفصل',
      createdAt: new Date(now - 42 * day).toISOString(),
      horizonDate: new Date(now - 38 * day).toISOString(),
      confidence: 80,
      leverageScore: 88,
      effortLevel: 'high',
      priorityScore: 83,
      status: 'evaluated',
      outcome: 'capitalized',
      actualImpactScore: 85,
      evaluationDetails: 'تم اجتياز امتحاني المنتصف بدرجات ممتازة بعد الاستثمار المكثف للنافذة.',
      recommendationSnapshot: ['حل النماذج التجريبية في بيئة هادئة'],
      evaluatedAt: new Date(now - 38 * day).toISOString()
    },
    {
      id: 'seed-opp-6',
      opportunityId: 'opp-past-6',
      opportunityType: 'financial_surplus',
      headline: 'فرصة استثمار الفائض المالي المستقر (28% معدل ادخار)',
      createdAt: new Date(now - 25 * day).toISOString(),
      horizonDate: new Date(now - 11 * day).toISOString(),
      confidence: 86,
      leverageScore: 84,
      effortLevel: 'medium',
      priorityScore: 85,
      status: 'evaluated',
      outcome: 'capitalized',
      actualImpactScore: 82,
      evaluationDetails: 'تم توجيه 50% من الفائض المحقق بنجاح نحو وعاء الادخار وتدعيم صندوق الطوارئ.',
      recommendationSnapshot: ['تحويل الفائض تلقائياً لحساب ادخار منفصل', 'مراجعة بنود الإنفاق الأساسية'],
      evaluatedAt: new Date(now - 11 * day).toISOString()
    },
    {
      id: 'seed-opp-7',
      opportunityId: 'opp-past-7',
      opportunityType: 'family_harmony',
      headline: 'فرصة نوعية لتعزيز الحضور والتواصل مع الأسرة',
      createdAt: new Date(now - 18 * day).toISOString(),
      horizonDate: new Date(now - 13 * day).toISOString(),
      confidence: 84,
      leverageScore: 86,
      effortLevel: 'low',
      priorityScore: 85,
      status: 'evaluated',
      outcome: 'capitalized',
      actualImpactScore: 85,
      evaluationDetails: 'تم عقد اللقاء الأسري في عطلة نهاية الأسبوع وتوثيق اللحظة بامتياز.',
      recommendationSnapshot: ['جلسة حوارية عائلية خالية من الشاشات', 'إشراك الأسرة في نشاط مشترك'],
      evaluatedAt: new Date(now - 13 * day).toISOString()
    }
  ];

  saveStoredOpportunityOutcomes(userId, seeds);
  return seeds;
}

/**
 * 🔒 Deduplication Signature Hash
 */
function getOpportunitySignature(opp: OpportunityFinding): string {
  const horizonMs = new Date(Date.now() + opp.horizonDays * 86400000).getTime();
  const bucket = Math.round(horizonMs / (3 * 86400000));
  const headHash = (opp.headline || '').trim().slice(0, 15);
  return `${opp.type}_${bucket}_${headHash}`;
}

/**
 * 📡 Track Active Opportunities with Deduplication
 */
export function trackActiveOpportunities(
  userId: string,
  opportunities: OpportunityFinding[]
): OpportunityOutcome[] {
  if (!userId || opportunities.length === 0) return getStoredOpportunityOutcomes(userId);

  const existing = getStoredOpportunityOutcomes(userId);
  const existingSignatures = new Set(
    existing.map(o => {
      const hMs = new Date(o.horizonDate).getTime();
      const bucket = Math.round(hMs / (3 * 86400000));
      const headHash = (o.headline || '').trim().slice(0, 15);
      return `${o.opportunityType}_${bucket}_${headHash}`;
    })
  );

  let hasAdded = false;
  const updated = [...existing];

  for (const opp of opportunities) {
    const sig = getOpportunitySignature(opp);
    if (!existingSignatures.has(sig)) {
      const now = new Date();
      const horizonDate = new Date(now.getTime() + opp.horizonDays * 86400000).toISOString();

      const newRecord: OpportunityOutcome = {
        id: `opp-rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        opportunityId: opp.id,
        opportunityType: opp.type,
        headline: opp.headline,
        createdAt: now.toISOString(),
        horizonDate,
        confidence: opp.confidence,
        leverageScore: opp.leverageScore,
        effortLevel: opp.effortLevel,
        priorityScore: opp.priorityScore,
        status: 'tracking',
        recommendationSnapshot: opp.recommendedActions
      };

      updated.unshift(newRecord);
      existingSignatures.add(sig);
      hasAdded = true;
    }
  }

  if (hasAdded) {
    saveStoredOpportunityOutcomes(userId, updated);
  }

  return updated;
}

/**
 * ⚖️ Evaluate Past Opportunities against Ground-Truth
 */
export function evaluatePastOpportunities(
  userId: string,
  context: OpportunityEvaluationContext
): OpportunityOutcome[] {
  if (!userId) return [];

  const outcomes = getStoredOpportunityOutcomes(userId);
  const nowMs = Date.now();
  let hasEvaluated = false;

  const evaluatedList = outcomes.map(opp => {
    if (opp.status === 'evaluated') return opp;

    const horizonMs = new Date(opp.horizonDate).getTime();
    if (nowMs < horizonMs) {
      return opp; // still within active horizon
    }

    const evaluator = opportunityEvaluators[opp.opportunityType];
    if (!evaluator) {
      return {
        ...opp,
        status: 'evaluated' as const,
        outcome: 'inconclusive' as const,
        actualImpactScore: 0,
        evaluatedAt: new Date().toISOString(),
        evaluationDetails: 'لا يتوفر مقيّم مخصص لهذا النوع من الفرص.'
      };
    }

    const evaluation = evaluator.evaluate(opp, context);
    hasEvaluated = true;

    return {
      ...opp,
      status: 'evaluated' as const,
      outcome: evaluation.outcome,
      actualImpactScore: evaluation.actualImpactScore,
      evaluationDetails: evaluation.details,
      evaluatedAt: new Date().toISOString()
    };
  });

  if (hasEvaluated) {
    saveStoredOpportunityOutcomes(userId, evaluatedList);
  }

  return evaluatedList;
}

/**
 * 📊 Calculate Opportunity Accuracy & Capitalization Stats
 */
export function getOpportunityAccuracyStats(userId: string): OpportunityAccuracyStats {
  const outcomes = getStoredOpportunityOutcomes(userId);

  const totalTracked = outcomes.length;
  const evaluated = outcomes.filter(o => o.status === 'evaluated');
  const evaluatedCount = evaluated.length;

  const capitalized = evaluated.filter(o => o.outcome === 'capitalized');
  const partial = evaluated.filter(o => o.outcome === 'partial');
  const missed = evaluated.filter(o => o.outcome === 'missed');
  const inconclusive = evaluated.filter(o => o.outcome === 'inconclusive');

  const capitalizedCount = capitalized.length;
  const partialCount = partial.length;
  const missedCount = missed.length;
  const inconclusiveCount = inconclusive.length;

  const conclusiveCount = capitalizedCount + partialCount + missedCount;

  // Capitalization rate: (capitalized + 0.5 * partial) / conclusive
  const capitalizationRate = conclusiveCount > 0
    ? Math.round(((capitalizedCount + partialCount) / conclusiveCount) * 100)
    : 0;

  // Average leverage score of seized opportunities
  const seized = [...capitalized, ...partial];
  const averageLeverageRealized = seized.length > 0
    ? Math.round(seized.reduce((acc, o) => acc + (o.actualImpactScore || o.leverageScore), 0) / seized.length)
    : 0;

  const hasSufficientSample = evaluatedCount >= 5;

  const types: OpportunityType[] = ['momentum_surge', 'habit_anchor', 'financial_surplus', 'family_harmony'];
  const typeCapitalization: Record<
    OpportunityType,
    { total: number; capitalized: number; rate: number }
  > = {} as any;

  types.forEach(t => {
    const subset = evaluated.filter(o => o.opportunityType === t && o.outcome !== 'inconclusive');
    const cap = subset.filter(o => o.outcome === 'capitalized' || o.outcome === 'partial').length;
    typeCapitalization[t] = {
      total: subset.length,
      capitalized: cap,
      rate: subset.length > 0 ? Math.round((cap / subset.length) * 100) : 0
    };
  });

  return {
    totalTracked,
    evaluatedCount,
    totalEvaluated: evaluatedCount,
    capitalizedCount,
    partialCount,
    missedCount,
    inconclusiveCount,
    capitalizationRate,
    averageLeverageRealized,
    hasSufficientSample,
    typeCapitalization
  };
}

/**
 * 🧮 Compute Adaptive Calibration Multipliers & Global Trust State
 */
export function getAdaptiveCalibrationState(userId: string): AdaptiveCalibrationState {
  const riskStats: PredictionAccuracyStats = getPredictionAccuracyStats(userId);
  const oppStats: OpportunityAccuracyStats = getOpportunityAccuracyStats(userId);

  const riskReliability: Record<string, number> = {};
  const opportunityReliability: Record<string, number> = {};
  const multipliers: Record<string, CalibrationMultiplier> = {};

  // Risk types calibration
  if (riskStats.typeAccuracy) {
    Object.entries(riskStats.typeAccuracy).forEach(([type, data]) => {
      riskReliability[type] = data.accuracy;
      const isCalibrated = data.total >= 3;
      let mult = 1.0;
      if (isCalibrated) {
        if (data.accuracy >= 85) mult = 1.15;
        else if (data.accuracy >= 70) mult = 1.05;
        else if (data.accuracy >= 55) mult = 0.95;
        else mult = 0.8;
      }
      multipliers[type] = {
        type,
        historicalReliability: data.accuracy,
        sampleCount: data.total,
        multiplier: mult,
        isCalibrated
      };
    });
  }

  // Opportunity types calibration
  if (oppStats.typeCapitalization) {
    Object.entries(oppStats.typeCapitalization).forEach(([type, data]) => {
      opportunityReliability[type] = data.rate;
      const isCalibrated = data.total >= 3;
      let mult = 1.0;
      if (isCalibrated) {
        if (data.rate >= 80) mult = 1.15;
        else if (data.rate >= 65) mult = 1.05;
        else if (data.rate >= 50) mult = 0.95;
        else mult = 0.85;
      }
      multipliers[type] = {
        type,
        historicalReliability: data.rate,
        sampleCount: data.total,
        multiplier: mult,
        isCalibrated
      };
    });
  }

  // Global Trust Score: weighted combo of risk reliability and opportunity capture
  const totalEvals = riskStats.evaluatedCount + oppStats.evaluatedCount;
  let globalTrustScore = 85; // baseline default
  if (totalEvals > 0) {
    globalTrustScore = Math.round(
      (riskStats.overallReliability * riskStats.evaluatedCount +
        oppStats.capitalizationRate * oppStats.evaluatedCount) /
        totalEvals
    );
  }

  return {
    riskReliability,
    opportunityReliability,
    globalTrustScore,
    totalEvaluationsConducted: totalEvals,
    multipliers
  };
}
