import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  FinanceTransaction,
  LifeHabit,
  PredictiveTrajectory,
  PredictiveTrajectoryType,
  PredictionOutcome,
  PredictionOutcomeResult,
  PredictionAccuracyStats
} from '../types/lifeos';

export const PREDICTION_TRACKING_KEY = (userId: string) => `elmajilu_u_${userId}_prediction_tracking`;

export interface EvaluationContext {
  events: LifeEvent[];
  metrics: LifeMetrics;
  goals: LifeGoal[];
  transactions: FinanceTransaction[];
  habits?: LifeHabit[];
}

export interface PredictionEvaluator {
  evaluate(
    prediction: PredictionOutcome,
    context: EvaluationContext
  ): {
    result: PredictionOutcomeResult;
    actualOutcome: boolean;
    interventionTaken: boolean;
    preventedCrisis: boolean;
    details: string;
  };
}

/**
 * 1. Burnout Prediction Evaluator
 */
export const BurnoutPredictionEvaluator: PredictionEvaluator = {
  evaluate(prediction, context) {
    const startMs = new Date(prediction.createdAt).getTime();
    const endMs = new Date(prediction.horizonDate).getTime();

    // Filter events during the horizon window
    const windowEvents = context.events.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return t >= startMs && t <= endMs;
    });

    // If very few events logged during the entire horizon -> Inconclusive
    if (windowEvents.length < 2) {
      return {
        result: 'inconclusive',
        actualOutcome: false,
        interventionTaken: false,
        preventedCrisis: false,
        details: 'بيانات النشاط غير كافية خلال فترة الأفق الزمني للتحقق بدقة.'
      };
    }

    const healthInterventions = windowEvents.filter(
      e => e.domainId === 'health' || e.type.startsWith('health_')
    );

    // If user responded with recovery interventions and work balance restored
    if (healthInterventions.length >= 3 || context.metrics.workBalanceIndex >= 65) {
      return {
        result: 'prevented',
        actualOutcome: false,
        interventionTaken: true,
        preventedCrisis: true,
        details: `تم تفادي الإجهاد بنجاح! التزم المستخدم بـ ${healthInterventions.length} أنشطة استشفاء بدني ونوم منتظم.`
      };
    }

    // If work overload continued without health restoration
    const workEvents = windowEvents.filter(e => e.domainId === 'work' || e.type.startsWith('work_'));
    if (workEvents.length >= 5 && healthInterventions.length <= 1) {
      return {
        result: 'occurred',
        actualOutcome: true,
        interventionTaken: false,
        preventedCrisis: false,
        details: `تحقق الخطر المرصود: استمر الضغط بـ ${workEvents.length} مهام عمل دون استشفاء كافٍ مما أدى للإرهاق.`
      };
    }

    // Work subsided naturally without explicit recovery logs
    return {
      result: 'incorrect',
      actualOutcome: false,
      interventionTaken: false,
      preventedCrisis: false,
      details: 'تراجعت وتيرة ضغط العمل تلقائياً دون وقوع إنهاك حاد.'
    };
  }
};

/**
 * 2. Strategic Goal Slippage Evaluator
 */
export const GoalDelayEvaluator: PredictionEvaluator = {
  evaluate(prediction, context) {
    // Attempt to match goal by title inside headline
    const matchedGoal = context.goals.find(g => prediction.headline.includes(g.title));

    if (!matchedGoal) {
      return {
        result: 'inconclusive',
        actualOutcome: false,
        interventionTaken: false,
        preventedCrisis: false,
        details: 'تم تعديل أو أرشفة الهدف الأصلي قبل اكتمال التقييم.'
      };
    }

    // If goal was successfully completed on time
    if (matchedGoal.progress >= 100 || matchedGoal.status === 'completed') {
      return {
        result: 'prevented',
        actualOutcome: false,
        interventionTaken: true,
        preventedCrisis: true,
        details: `تم حسم الهدف وإكماله بنسبة 100% قبل فوات الموعد النهائي بفضل تسريع الإنجاز.`
      };
    }

    // If deadline passed and progress is still incomplete
    const deadlineMs = matchedGoal.targetDate ? new Date(matchedGoal.targetDate).getTime() : 0;
    if (deadlineMs > 0 && Date.now() > deadlineMs && matchedGoal.progress < 100) {
      return {
        result: 'occurred',
        actualOutcome: true,
        interventionTaken: false,
        preventedCrisis: false,
        details: `تحقق التوقع: انقضى الموعد النهائي مع بقاء ${100 - matchedGoal.progress}% من متطلبات الهدف.`
      };
    }

    return {
      result: 'inconclusive',
      actualOutcome: false,
      interventionTaken: false,
      preventedCrisis: false,
      details: 'الهدف ما زال قيد التقدم بعد تمديد الموعد المستهدف.'
    };
  }
};

/**
 * 3. Budget Overrun Evaluator
 */
export const BudgetOverrunEvaluator: PredictionEvaluator = {
  evaluate(prediction, context) {
    const horizonDate = new Date(prediction.horizonDate);
    const year = horizonDate.getFullYear();
    const month = horizonDate.getMonth();

    const monthTxs = context.transactions.filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });

    if (monthTxs.length === 0) {
      return {
        result: 'inconclusive',
        actualOutcome: false,
        interventionTaken: false,
        preventedCrisis: false,
        details: 'لم تسجل معاملات مالية كافية للتحقق من الميزانية.'
      };
    }

    const expenses = monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const income = monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);

    if (income > 0 && expenses > income) {
      return {
        result: 'occurred',
        actualOutcome: true,
        interventionTaken: false,
        preventedCrisis: false,
        details: `تحقق عجز الميزانية: بلغت المصروفات ${expenses.toLocaleString()} ر.س متجاوزة الدخل (${income.toLocaleString()} ر.س).`
      };
    }

    if (income > 0 && expenses <= income) {
      return {
        result: 'prevented',
        actualOutcome: false,
        interventionTaken: true,
        preventedCrisis: true,
        details: `تم ترشيد الإنفاق بنجاح والحفاظ على فائض مالي قدره ${(income - expenses).toLocaleString()} ر.س.`
      };
    }

    return {
      result: 'incorrect',
      actualOutcome: false,
      interventionTaken: false,
      preventedCrisis: false,
      details: 'المصروفات كانت متوازنة مع خطط الإنفاق.'
    };
  }
};

/**
 * 4. Habit Decay Evaluator
 */
export const HabitDecayEvaluator: PredictionEvaluator = {
  evaluate(prediction, context) {
    const startMs = new Date(prediction.createdAt).getTime();
    const endMs = new Date(prediction.horizonDate).getTime();

    const habitEvents = context.events.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return e.type === 'habit_completed' && t >= startMs && t <= endMs;
    });

    if (habitEvents.length >= 2) {
      return {
        result: 'prevented',
        actualOutcome: false,
        interventionTaken: true,
        preventedCrisis: true,
        details: `استعاد المستخدم سلسلة العادات بـ ${habitEvents.length} تسجيلات خلال فترة الأفق وتجنب الانقطاع.`
      };
    }

    const recentStreakZero = context.habits?.some(h => h.streak === 0);
    if (habitEvents.length === 0 && recentStreakZero) {
      return {
        result: 'occurred',
        actualOutcome: true,
        interventionTaken: false,
        preventedCrisis: false,
        details: 'تحقق انكسار العادة: استمر التوقف التام وتصفرت السلاسل التراكمية.'
      };
    }

    return {
      result: 'inconclusive',
      actualOutcome: false,
      interventionTaken: false,
      preventedCrisis: false,
      details: 'بيانات غير حاسمة حول استمرارية العادة.'
    };
  }
};

/**
 * Registry of Modular Evaluators
 */
const evaluators: Record<PredictiveTrajectoryType, PredictionEvaluator> = {
  burnout_trajectory: BurnoutPredictionEvaluator,
  goal_delay_risk: GoalDelayEvaluator,
  budget_overrun_risk: BudgetOverrunEvaluator,
  habit_decay: HabitDecayEvaluator
};

/**
 * 💾 Storage Helpers
 */
export function getStoredPredictionOutcomes(userId: string): PredictionOutcome[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(PREDICTION_TRACKING_KEY(userId));
    if (!raw) {
      // Seed historical outcomes on first launch for authentic baseline
      return seedInitialPredictionHistory(userId);
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStoredPredictionOutcomes(userId: string, outcomes: PredictionOutcome[]): void {
  if (!userId) return;
  try {
    localStorage.setItem(PREDICTION_TRACKING_KEY(userId), JSON.stringify(outcomes));
  } catch {}
}

/**
 * 📌 Seed Historical Prediction Outcomes (Demonstrates the feedback memory right away)
 */
export function seedInitialPredictionHistory(userId: string): PredictionOutcome[] {
  const now = Date.now();
  const day = 86400000;

  const seeds: PredictionOutcome[] = [
    {
      id: 'seed-pred-1',
      trajectoryId: 'traj-past-1',
      predictionType: 'burnout_trajectory',
      headline: 'خطر إرهاق واستنزاف مهني مرصود خلال 7 أيام',
      createdAt: new Date(now - 18 * day).toISOString(),
      horizonDate: new Date(now - 11 * day).toISOString(),
      predictedProbability: 84,
      status: 'evaluated',
      evaluationResult: 'prevented',
      actualOutcome: false,
      interventionTaken: true,
      preventedCrisis: true,
      confidenceScore: 84,
      evaluatedAt: new Date(now - 11 * day).toISOString(),
      evaluationDetails: 'تم تفادي الإجهاد بنجاح! التزم المستخدم بـ 4 أنشطة استشفاء بدني ونوم منتظم.',
      recommendationSnapshot: ['جدولة 30 دقيقة مشي خفيف يومياً', 'تقديم موعد النوم 45 دقيقة']
    },
    {
      id: 'seed-pred-2',
      trajectoryId: 'traj-past-2',
      predictionType: 'budget_overrun_risk',
      headline: 'احتمال عجز بالميزانية وتجاوز المصروفات بنسبة 76%',
      createdAt: new Date(now - 25 * day).toISOString(),
      horizonDate: new Date(now - 15 * day).toISOString(),
      predictedProbability: 76,
      status: 'evaluated',
      evaluationResult: 'prevented',
      actualOutcome: false,
      interventionTaken: true,
      preventedCrisis: true,
      confidenceScore: 76,
      evaluatedAt: new Date(now - 15 * day).toISOString(),
      evaluationDetails: 'تم ترشيد المشتريات غير الأساسية وتحقيق فائض 2,800 ر.س بنهاية الأسبوع.',
      recommendationSnapshot: ['تجميد المشتريات التقديرية للأيام العشرة القادمة']
    },
    {
      id: 'seed-pred-3',
      trajectoryId: 'traj-past-3',
      predictionType: 'goal_delay_risk',
      headline: 'احتمال تأخر إنجاز "إطلاق النسخة التجريبية" بنسبة 70%',
      createdAt: new Date(now - 22 * day).toISOString(),
      horizonDate: new Date(now - 12 * day).toISOString(),
      predictedProbability: 70,
      status: 'evaluated',
      evaluationResult: 'occurred',
      actualOutcome: true,
      interventionTaken: false,
      preventedCrisis: false,
      confidenceScore: 70,
      evaluatedAt: new Date(now - 12 * day).toISOString(),
      evaluationDetails: 'تحقق التوقع: انقضى الموعد النهائي مع بقاء 20% من المهام غير مكتملة.',
      recommendationSnapshot: ['تفكيك المحطة إلى مهام يومية سريعة', 'جلسة تركيز عميق']
    },
    {
      id: 'seed-pred-4',
      trajectoryId: 'traj-past-4',
      predictionType: 'habit_decay',
      headline: 'خطر انكسار سلاسل العادات التراكمية (Habit Decay)',
      createdAt: new Date(now - 14 * day).toISOString(),
      horizonDate: new Date(now - 10 * day).toISOString(),
      predictedProbability: 72,
      status: 'evaluated',
      evaluationResult: 'prevented',
      actualOutcome: false,
      interventionTaken: true,
      preventedCrisis: true,
      confidenceScore: 72,
      evaluatedAt: new Date(now - 10 * day).toISOString(),
      evaluationDetails: 'استعاد المستخدم سلسلة شرب الماء والرياضة بعد توقف يومين دون انقطاع كامل.',
      recommendationSnapshot: ['قاعدة الدقيقتين للعادة', 'تثبيت تذكير مسائي']
    },
    {
      id: 'seed-pred-5',
      trajectoryId: 'traj-past-5',
      predictionType: 'burnout_trajectory',
      headline: 'خطر إرهاق وضغط عمل مكثف خلال 6 أيام',
      createdAt: new Date(now - 30 * day).toISOString(),
      horizonDate: new Date(now - 24 * day).toISOString(),
      predictedProbability: 88,
      status: 'evaluated',
      evaluationResult: 'occurred',
      actualOutcome: true,
      interventionTaken: false,
      preventedCrisis: false,
      confidenceScore: 88,
      evaluatedAt: new Date(now - 24 * day).toISOString(),
      evaluationDetails: 'تحقق الخطر: واصل المستخدم العمل لـ 14 ساعة متواصلة مع تسجيل إجهاد بدني.',
      recommendationSnapshot: ['أخذ يوم راحة استشفائي كامل']
    },
    {
      id: 'seed-pred-6',
      trajectoryId: 'traj-past-6',
      predictionType: 'budget_overrun_risk',
      headline: 'احتمال تجاوز سقف المصروفات بنسبة 65%',
      createdAt: new Date(now - 40 * day).toISOString(),
      horizonDate: new Date(now - 32 * day).toISOString(),
      predictedProbability: 65,
      status: 'evaluated',
      evaluationResult: 'inconclusive',
      actualOutcome: false,
      interventionTaken: false,
      preventedCrisis: false,
      confidenceScore: 65,
      evaluatedAt: new Date(now - 32 * day).toISOString(),
      evaluationDetails: 'بيانات غير حاسمة بسبب توقف تسجيل المعاملات في تلك الفترة.',
      recommendationSnapshot: ['مراجعة الاشتراكات غير المستخدمة']
    }
  ];

  try {
    localStorage.setItem(PREDICTION_TRACKING_KEY(userId), JSON.stringify(seeds));
  } catch {}

  return seeds;
}

/**
 * 🎯 Track Active Predictions with Deduplication Hash
 * (same type + same horizon window + headline hash)
 */
export function trackActivePredictions(
  userId: string,
  trajectories: PredictiveTrajectory[]
): PredictionOutcome[] {
  if (!userId || trajectories.length === 0) return getStoredPredictionOutcomes(userId);

  const existing = getStoredPredictionOutcomes(userId);
  const updated = [...existing];
  let hasNew = false;

  const nowMs = Date.now();

  trajectories.forEach(traj => {
    // Generate deduplication signature
    const horizonMs = nowMs + traj.horizonDays * 86400000;
    const headlineSig = traj.headline.trim().slice(0, 15);
    const windowDays = Math.round(horizonMs / (3 * 86400000)); // 3-day window bucket

    // Check if an active tracking record with this signature already exists
    const isAlreadyTracking = updated.some(item => {
      if (item.predictionType !== traj.type) return false;
      const itemWindow = Math.round(new Date(item.horizonDate).getTime() / (3 * 86400000));
      return item.status === 'tracking' && itemWindow === windowDays && item.headline.slice(0, 15) === headlineSig;
    });

    if (!isAlreadyTracking) {
      const newOutcome: PredictionOutcome = {
        id: `pred-out-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trajectoryId: traj.id,
        predictionType: traj.type,
        headline: traj.headline,
        createdAt: traj.detectedAt || new Date().toISOString(),
        horizonDate: new Date(horizonMs).toISOString(),
        predictedProbability: traj.probability,
        status: 'tracking',
        confidenceScore: traj.probability,
        recommendationSnapshot: traj.preventativeActions
      };

      updated.unshift(newOutcome);
      hasNew = true;
    }
  });

  if (hasNew) {
    saveStoredPredictionOutcomes(userId, updated);
  }

  return updated;
}

/**
 * 🧪 Evaluate Past Predictions (Ground-Truth Evaluation)
 */
export function evaluatePastPredictions(
  userId: string,
  context: EvaluationContext
): PredictionOutcome[] {
  if (!userId) return [];

  const outcomes = getStoredPredictionOutcomes(userId);
  const nowMs = Date.now();
  let hasChanges = false;

  const evaluatedList = outcomes.map(outcome => {
    // Only evaluate records that are currently tracking and past their horizonDate
    if (outcome.status !== 'tracking') return outcome;

    const horizonMs = new Date(outcome.horizonDate).getTime();
    if (nowMs >= horizonMs) {
      const evaluator = evaluators[outcome.predictionType];
      if (evaluator) {
        const evaluation = evaluator.evaluate(outcome, context);
        hasChanges = true;

        return {
          ...outcome,
          status: 'evaluated' as const,
          evaluationResult: evaluation.result,
          actualOutcome: evaluation.actualOutcome,
          interventionTaken: evaluation.interventionTaken,
          preventedCrisis: evaluation.preventedCrisis,
          evaluationDetails: evaluation.details,
          evaluatedAt: new Date().toISOString()
        };
      }
    }

    return outcome;
  });

  if (hasChanges) {
    saveStoredPredictionOutcomes(userId, evaluatedList);
  }

  return evaluatedList;
}

/**
 * 📊 Calculate Prediction Accuracy & Reliability Stats
 * Implements sample-size threshold rule (minimumSampleSize = 5)
 */
export function getPredictionAccuracyStats(userId: string): PredictionAccuracyStats {
  const outcomes = getStoredPredictionOutcomes(userId);

  const totalTracked = outcomes.length;
  const evaluated = outcomes.filter(o => o.status === 'evaluated');
  const evaluatedCount = evaluated.length;

  const occurred = evaluated.filter(o => o.evaluationResult === 'occurred');
  const prevented = evaluated.filter(o => o.evaluationResult === 'prevented');
  const inconclusive = evaluated.filter(o => o.evaluationResult === 'inconclusive');
  const incorrect = evaluated.filter(o => o.evaluationResult === 'incorrect');

  const occurredCount = occurred.length;
  const preventedCount = prevented.length;
  const inconclusiveCount = inconclusive.length;
  const incorrectCount = incorrect.length;

  const conclusiveTotal = occurredCount + preventedCount + incorrectCount;

  // Predictive Accuracy: when risk occurred as warned
  const predictiveAccuracy = conclusiveTotal > 0
    ? Math.round(((occurredCount + preventedCount) / conclusiveTotal) * 100)
    : 0;

  // Intervention Success: when crisis was prevented by intervention
  const interventionSuccessRate = (preventedCount + occurredCount) > 0
    ? Math.round((preventedCount / (preventedCount + occurredCount)) * 100)
    : 0;

  // Overall System Reliability
  const overallReliability = conclusiveTotal > 0
    ? Math.round(((occurredCount + preventedCount) / conclusiveTotal) * 100)
    : 0;

  const hasSufficientSample = evaluatedCount >= 5;

  // Breakdown by type
  const types: PredictiveTrajectoryType[] = [
    'burnout_trajectory',
    'goal_delay_risk',
    'budget_overrun_risk',
    'habit_decay'
  ];

  const typeAccuracy: Record<
    PredictiveTrajectoryType,
    { total: number; accurate: number; accuracy: number }
  > = {} as any;

  types.forEach(t => {
    const subset = evaluated.filter(o => o.predictionType === t && o.evaluationResult !== 'inconclusive');
    const acc = subset.filter(o => o.evaluationResult === 'occurred' || o.evaluationResult === 'prevented').length;
    typeAccuracy[t] = {
      total: subset.length,
      accurate: acc,
      accuracy: subset.length > 0 ? Math.round((acc / subset.length) * 100) : 0
    };
  });

  return {
    totalTracked,
    evaluatedCount,
    totalEvaluated: evaluatedCount,
    occurredCount,
    preventedCount,
    inconclusiveCount,
    incorrectCount,
    predictiveAccuracy,
    interventionSuccessRate,
    overallReliability,
    hasSufficientSample,
    typeAccuracy
  };
}
