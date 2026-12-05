import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Target,
  HeartPulse,
  Briefcase,
  Coins,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  Info,
  Calendar,
  Layers,
  RefreshCw,
  Award,
  Zap,
  Compass,
  Sliders,
  Rocket,
  Network,
  Brain
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useLifeOS } from '../../context/LifeOSContext';
import { getStoredEvents, TIMELINE_EVENT_CUSTOM_NAME } from '../../services/lifeOSTimelineService';
import {
  calculateAllLifeMetrics,
  getWeekOverWeekComparison,
  saveAnalyticsSnapshot,
  getAnalyticsSnapshots
} from '../../services/lifeOSAnalyticsService';
import { detectDomainCorrelations } from '../../services/lifeOSCorrelationEngine';
import { generateLifeInsights, injectInsightsIntoTimeline } from '../../services/lifeOSInsightsService';
import { evaluateAllTrajectories } from '../../services/lifeOSPredictiveEngine';
import { getPastWeeklyReviews, isWeeklyReviewDue } from '../../services/lifeOSReviewService';
import {
  trackActivePredictions,
  evaluatePastPredictions,
  getStoredPredictionOutcomes,
  getPredictionAccuracyStats
} from '../../services/lifeOSPredictionTrackingService';
import { evaluateAllOpportunities } from '../../services/lifeOSOpportunityEngine';
import {
  trackActiveOpportunities,
  evaluatePastOpportunities,
  getOpportunityAccuracyStats,
  getStoredOpportunityOutcomes,
  getAdaptiveCalibrationState
} from '../../services/lifeOSOpportunityTrackingService';
import { LifeOSWeeklyReviewModal } from './LifeOSWeeklyReviewModal';
import {
  LifeMetrics,
  MetricBreakdown,
  CorrelationFinding,
  LifeInsight,
  PredictiveTrajectory,
  WeeklyReview,
  PredictionOutcome,
  PredictionAccuracyStats,
  OpportunityFinding,
  OpportunityOutcome,
  OpportunityAccuracyStats,
  AdaptiveCalibrationState,
  DecisionCompressionResult,
  CausalFactor,
  RootCauseInsight,
  ProjectedLifeScore,
  TrajectoryDriverContribution
} from '../../types/lifeos';
import { synthesizeDecisionCompression } from '../../services/lifeOSCausalEngine';
import { calculateProjectedLifeScore } from '../../services/lifeOSProjectedScoreEngine';

export const LifeOSAnalyticsView: React.FC = () => {
  const { user } = useAuth();
  const { setActiveTab } = useUI();
  const {
    lifeGoals,
    lifeHabits,
    healthMetrics,
    financeTransactions,
    familyMembers,
    familyEvents
  } = useLifeOS();

  const [events, setEvents] = useState(() => (user?.id ? getStoredEvents(user.id) : []));
  const [snapshotSavedMsg, setSnapshotSavedMsg] = useState('');
  const [isWeeklyReviewOpen, setIsWeeklyReviewOpen] = useState(false);
  const weeklyReviewDue = user?.id ? isWeeklyReviewDue(user.id) : false;

  // Reload events on reactive timeline dispatch
  useEffect(() => {
    const handleEventRecorded = () => {
      if (user?.id) setEvents(getStoredEvents(user.id));
    };
    window.addEventListener(TIMELINE_EVENT_CUSTOM_NAME, handleEventRecorded);
    return () => window.removeEventListener(TIMELINE_EVENT_CUSTOM_NAME, handleEventRecorded);
  }, [user?.id]);

  // Compute 5 Core Metrics & Breakdowns strictly from Event Store
  const { metrics, breakdowns } = useMemo(() => {
    return calculateAllLifeMetrics(events);
  }, [events]);

  // Compute Week-over-Week differences
  const comparison = useMemo(() => {
    return user?.id ? getWeekOverWeekComparison(user.id, metrics) : { hasComparison: false, diffs: {} as any };
  }, [user?.id, metrics]);

  // Detect Structured Cross-Domain Correlations
  const correlations: CorrelationFinding[] = useMemo(() => {
    return detectDomainCorrelations(events, metrics);
  }, [events, metrics]);

  // Generate Actionable AI Insights
  const insights: LifeInsight[] = useMemo(() => {
    return generateLifeInsights(correlations, metrics);
  }, [correlations, metrics]);

  // Evaluate Predictive Trajectories (رادار الاستشراف والإنذار المبكر)
  const trajectories: PredictiveTrajectory[] = useMemo(() => {
    return evaluateAllTrajectories(events, metrics, lifeGoals, financeTransactions);
  }, [events, metrics, lifeGoals, financeTransactions]);

  // Load Past Weekly Reviews
  const pastReviews: WeeklyReview[] = useMemo(() => {
    return user?.id ? getPastWeeklyReviews(user.id) : [];
  }, [user?.id, isWeeklyReviewOpen]);

  // Prediction Verification & Feedback Loop State
  const [predictionOutcomes, setPredictionOutcomes] = useState<PredictionOutcome[]>(() =>
    user?.id ? getStoredPredictionOutcomes(user.id) : []
  );

  useEffect(() => {
    if (!user?.id) return;
    trackActivePredictions(user.id, trajectories);
    evaluatePastPredictions(user.id, {
      events,
      metrics,
      goals: lifeGoals,
      transactions: financeTransactions,
      habits: lifeHabits
    });
    setPredictionOutcomes(getStoredPredictionOutcomes(user.id));
  }, [user?.id, events.length, trajectories.length]);

  const accuracyStats: PredictionAccuracyStats | null = useMemo(() => {
    return user?.id ? getPredictionAccuracyStats(user.id) : null;
  }, [user?.id, predictionOutcomes]);

  // 🧮 Adaptive Calibration State
  const calibrationState: AdaptiveCalibrationState | null = useMemo(() => {
    return user?.id ? getAdaptiveCalibrationState(user.id) : null;
  }, [user?.id, events.length, predictionOutcomes.length]);

  // 🚀 Evaluate Opportunities (رادار اقتناص الفرص)
  const opportunities: OpportunityFinding[] = useMemo(() => {
    return evaluateAllOpportunities(
      events,
      metrics,
      lifeGoals,
      lifeHabits,
      healthMetrics || [],
      calibrationState?.multipliers || {},
      financeTransactions || [],
      familyMembers || [],
      familyEvents || []
    );
  }, [events, metrics, lifeGoals, lifeHabits, healthMetrics, calibrationState, financeTransactions, familyMembers, familyEvents]);

  // Opportunity Verification & Feedback Loop State
  const [opportunityOutcomes, setOpportunityOutcomes] = useState<OpportunityOutcome[]>(() =>
    user?.id ? getStoredOpportunityOutcomes(user.id) : []
  );

  useEffect(() => {
    if (!user?.id) return;
    trackActiveOpportunities(user.id, opportunities);
    evaluatePastOpportunities(user.id, {
      events,
      metrics,
      goals: lifeGoals,
      habits: lifeHabits,
      financeTransactions,
      familyMembers,
      familyEvents
    });
    setOpportunityOutcomes(getStoredOpportunityOutcomes(user.id));
  }, [user?.id, events.length, opportunities.length, financeTransactions?.length, familyMembers?.length, familyEvents?.length]);

  const oppStats: OpportunityAccuracyStats | null = useMemo(() => {
    return user?.id ? getOpportunityAccuracyStats(user.id) : null;
  }, [user?.id, opportunityOutcomes]);

  // 🧠 Decision Compression Engine & Causal Intelligence (Phase 7)
  const decisionCompression: DecisionCompressionResult | null = useMemo(() => {
    if (!user?.id || events.length === 0) return null;
    return synthesizeDecisionCompression({
      risks: trajectories,
      opportunities,
      metrics,
      events,
      goals: lifeGoals,
      habits: lifeHabits,
      healthMetrics
    });
  }, [user?.id, events.length, trajectories, opportunities, metrics, lifeGoals, lifeHabits, healthMetrics]);

  // 🚀 Projected Life Score & Counterfactual Simulation (Phase 8)
  const projectedLifeScore: ProjectedLifeScore | null = useMemo(() => {
    if (!user?.id || events.length === 0) return null;
    return calculateProjectedLifeScore({
      metrics,
      risks: trajectories,
      opportunities,
      causalResult: decisionCompression,
      calibrationState,
      horizonDays: 14
    });
  }, [user?.id, events.length, metrics, trajectories, opportunities, decisionCompression, calibrationState]);

  const [simulatorMode, setSimulatorMode] = useState<'statusQuo' | 'optimal'>('statusQuo');

  const [ledgerTab, setLedgerTab] = useState<'risks' | 'opportunities' | 'calibration'>('risks');

  // Auto-inject high-confidence insights into Life Timeline
  useEffect(() => {
    if (user?.id && insights.length > 0) {
      injectInsightsIntoTimeline(user.id, insights);
    }
  }, [user?.id, insights]);

  // Manual Snapshot Save
  const handleSaveWeeklySnapshot = () => {
    if (!user?.id) return;
    const newSnapshot = {
      id: `snap-${Date.now()}`,
      timestamp: new Date().toISOString(),
      period: 'week' as const,
      metrics
    };
    saveAnalyticsSnapshot(user.id, newSnapshot);
    setSnapshotSavedMsg('تم أرشفة لقطة الأسبوع بنجاح لمقارنة التقدم الدوري! 📸');
    confetti({
      particleCount: 60,
      spread: 50,
      origin: { y: 0.6 }
    });
    setTimeout(() => setSnapshotSavedMsg(''), 4000);
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          ثقة عالية ({confidence}%)
        </span>
      );
    }
    if (confidence >= 50) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
          ثقة متوسطة ({confidence}%)
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/50 border border-white/10">
        بيانات أولية ({confidence}%)
      </span>
    );
  };

  const getTrendPill = (key: keyof LifeMetrics) => {
    const diff = comparison.diffs?.[key] || 0;
    if (!comparison.hasComparison) {
      return (
        <span className="flex items-center gap-1 text-[10px] font-mono text-white/40">
          <Minus className="w-3 h-3" /> خط الأساس
        </span>
      );
    }
    if (diff > 0) {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-400">
          <TrendingUp className="w-3.5 h-3.5" /> +{diff}%
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-rose-400">
          <TrendingDown className="w-3.5 h-3.5" /> {diff}%
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-[10px] font-mono text-white/40">
        <Minus className="w-3 h-3" /> مستقر
      </span>
    );
  };

  const metricsConfig = [
    {
      key: 'goalVelocity' as keyof LifeMetrics,
      title: 'سرعة إنجاز الأهداف (Goal Velocity)',
      desc: 'معدل وتيرة قفزات الأهداف والمحطات في آخر أسبوعين',
      icon: Target,
      color: 'from-violet-600 to-purple-600',
      textColor: 'text-violet-400',
      badgeBg: 'bg-violet-500/10 border-violet-500/20',
      targetTab: 'lifeos_goals' as const
    },
    {
      key: 'healthConsistency' as keyof LifeMetrics,
      title: 'ثبات العادات والصحة (Health Consistency)',
      desc: 'استمرارية التمارين والماء وسلاسل العادات اليومية',
      icon: HeartPulse,
      color: 'from-emerald-600 to-teal-600',
      textColor: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/10 border-emerald-500/20',
      targetTab: 'lifeos_health' as const
    },
    {
      key: 'workBalanceIndex' as keyof LifeMetrics,
      title: 'مؤشر توازن العمل (Work Balance Index)',
      desc: 'كثافة مهام العمل مقابل أوقات الاستشفاء والأسرة',
      icon: Briefcase,
      color: 'from-cyan-600 to-blue-600',
      textColor: 'text-cyan-400',
      badgeBg: 'bg-cyan-500/10 border-cyan-500/20',
      targetTab: 'company_projects' as const
    },
    {
      key: 'financialStability' as keyof LifeMetrics,
      title: 'الاستقرار المالي (Financial Stability)',
      desc: 'تواتر فائض التدفق والإيرادات مقارنة بالمصروفات',
      icon: Coins,
      color: 'from-amber-600 to-orange-600',
      textColor: 'text-amber-400',
      badgeBg: 'bg-amber-500/10 border-amber-500/20',
      targetTab: 'lifeos_finance' as const
    },
    {
      key: 'familyEngagement' as keyof LifeMetrics,
      title: 'الحضور الأسري (Family Engagement)',
      desc: 'الوفاء بالمناسبات والمسؤوليات العائلية والمنزلية',
      icon: Users,
      color: 'from-rose-600 to-pink-600',
      textColor: 'text-rose-400',
      badgeBg: 'bg-rose-500/10 border-rose-500/20',
      targetTab: 'lifeos_family' as const
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              INTELLIGENCE LAYER
            </span>
            <span className="text-white/40 text-xs font-mono">
              مبني حصراً فوق {events.length} حدث تاريخي
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <span>المؤشرات والتحليلات الحياتية الذكية (LifeOS Analytics)</span>
            <BarChart3 className="w-7 h-7 text-indigo-400" />
          </h1>
          <p className="text-white/60 text-sm mt-1">
            مؤشرات كمية حقيقية وتحليل ارتباطات سببية بين دوائر حياتك لكشف العلاقات الخفية وتوجيه قراراتك.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <button
            onClick={() => setIsWeeklyReviewOpen(true)}
            className="relative flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold text-xs shadow-lg transition-all cursor-pointer"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>مراجعة الأسبوع (Weekly Review)</span>
            {weeklyReviewDue && (
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping absolute -top-1 -right-1" />
            )}
          </button>

          <button
            onClick={handleSaveWeeklySnapshot}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>حفظ لقطة أسبوعية (Save Snapshot)</span>
          </button>
        </div>
      </div>

      {snapshotSavedMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{snapshotSavedMsg}</span>
        </div>
      )}

      {/* 📊 SECTION 1: The 5 Core Life Metrics Cards with Confidence Scores */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <span>المؤشرات الحياتية الخمسة الأساسية</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </h2>
          <span className="text-xs text-white/40">
            {comparison.hasComparison ? 'مقارنة بآخر لقطة محفوظة' : 'يتم التحديث لحظياً مع كل حدث'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {metricsConfig.map(cfg => {
            const breakdown = breakdowns[cfg.key];
            const Icon = cfg.icon;
            return (
              <div
                key={cfg.key}
                onClick={() => setActiveTab(cfg.targetTab)}
                className="p-5 rounded-3xl bg-[#121217] hover:bg-[#161622] border border-white/10 hover:border-white/20 transition-all cursor-pointer group space-y-4 shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${cfg.badgeBg} ${cfg.textColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {getTrendPill(cfg.key)}
                  </div>

                  <h3 className="font-bold text-xs text-white group-hover:text-indigo-300 transition-colors">
                    {cfg.title.split('(')[0]}
                  </h3>
                  <p className="text-[10px] text-white/40 line-clamp-2 mt-0.5">
                    {cfg.desc}
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-black text-white font-mono">
                      {breakdown.value}%
                    </span>
                    {getConfidenceBadge(breakdown.confidenceScore)}
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${cfg.color} transition-all duration-700`}
                      style={{ width: `${breakdown.value}%` }}
                    />
                  </div>

                  <div className="text-[10px] text-white/50 border-t border-white/5 pt-2 flex items-center justify-between">
                    <span className="truncate">{breakdown.details || 'قيد الاحتساب'}</span>
                    <ArrowRight className="w-3 h-3 rotate-180 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mr-1" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 🔮 SECTION 2: Predictive Trajectories & Early Warning Radar */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#18121E] via-[#141420] to-[#12121A] border border-rose-500/20 space-y-5 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base text-white">رادار الاستشراف والتنبؤ المبكر (Predictive Radar)</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  PROACTIVE ADVISOR
                </span>
              </div>
              <p className="text-white/40 text-xs">
                استقراء رياضي لانحدار الأنماط لاكتشاف مخاطر الإجهاد أو التعثر قبل حدوثها
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/5 text-white/60 border border-white/10 self-start sm:self-auto">
            {trajectories.length} مسارات مرصودة
          </span>
        </div>

        {trajectories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trajectories.map(traj => (
              <div
                key={traj.id}
                className={`p-5 rounded-2xl border space-y-3 transition-all ${
                  traj.severity === 'critical'
                    ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500/60'
                    : traj.severity === 'high'
                    ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-500/60'
                    : 'bg-indigo-950/20 border-indigo-500/40 hover:border-indigo-500/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400">
                      الأفق المتوقع: خلال {traj.horizonDays} أيام
                    </span>
                    <h3 className="font-bold text-xs text-white">
                      {traj.headline}
                    </h3>
                  </div>

                  <span className="px-2 py-1 rounded-xl text-xs font-mono font-black bg-white/10 text-white">
                    {traj.probability}%
                  </span>
                </div>

                {/* Probability Bar */}
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                    style={{ width: `${traj.probability}%` }}
                  />
                </div>

                <p className="text-xs text-white/70 leading-relaxed">
                  {traj.projectedOutcome}
                </p>

                <div className="text-[11px] text-white/50 bg-white/5 p-2.5 rounded-xl border border-white/5">
                  <span className="text-white/40 block text-[10px] mb-0.5">السبب الجذري:</span>
                  {traj.rootCause}
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-indigo-300 block">خطوات التدخل العاجلة لكسر النمط:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {traj.preventativeActions.map((act, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-200"
                      >
                        ⚡ {act}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white/5 text-center text-xs text-emerald-300/80 border border-emerald-500/20 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>جميع المسارات الحياتية مستقرة وضمن الحدود الآمنة للأسبوع القادم.</span>
          </div>
        )}
      </div>

      {/* 🚀 SECTION 2.1: Opportunity Engine & Leverage Radar (رادار استشراف الفرص ومضاعفات الأثر) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#101824] via-[#121620] to-[#12121A] border border-cyan-500/20 space-y-5 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Zap className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base text-white">رادار استشراف الفرص ومضاعفات الأثر (Opportunity Radar)</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  OFFENSIVE INTELLIGENCE
                </span>
              </div>
              <p className="text-white/40 text-xs">
                اكتشاف نوافذ التدفق الذهني ومرتكزات العادات لتحقيق قفزات نوعية في الأهداف (Accelerate Success)
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 self-start sm:self-auto">
            {opportunities.length} فرص نشطة
          </span>
        </div>

        {opportunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {opportunities.map(opp => (
              <div
                key={opp.id}
                className="p-5 rounded-2xl border border-cyan-500/30 bg-cyan-950/15 hover:border-cyan-500/50 space-y-3 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                        النافذة الزمنية: {opp.horizonDays} أيام • جهد: {opp.effortLevel === 'low' ? 'منخفض 🟢' : opp.effortLevel === 'medium' ? 'متوسط 🟡' : 'مكثف 🔴'}
                      </span>
                      <h3 className="font-bold text-xs text-white">
                        {opp.headline}
                      </h3>
                    </div>

                    <div className="px-2.5 py-1 rounded-xl text-xs font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shrink-0">
                      Leverage {opp.leverageScore}/100
                    </div>
                  </div>

                  {/* Leverage Bar */}
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400"
                      style={{ width: `${opp.leverageScore}%` }}
                    />
                  </div>

                  <p className="text-xs text-white/70 leading-relaxed">
                    {opp.expectedUpside}
                  </p>

                  <div className="text-[11px] text-white/50 bg-white/5 p-2.5 rounded-xl border border-white/5 space-y-1">
                    <span className="text-white/40 block text-[10px]">الشروط المحققة لتفعيل الفرصة:</span>
                    <div className="flex flex-wrap gap-1">
                      {opp.prerequisitesMet.map((pre, i) => (
                        <span key={i} className="text-[10px] text-white/70 bg-white/5 px-2 py-0.5 rounded">
                          ✓ {pre}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 space-y-1">
                  <span className="text-[10px] font-bold text-cyan-300 block">خطوة الاختراق المقترحة (Breakthrough):</span>
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-200 font-medium flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{opp.breakthroughAction}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white/5 text-center text-xs text-white/50 border border-white/10 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>يراقب النظام ثبات الأداء لاكتشاف أول نافذة لتعظيم الأثر واقتناص الفرص.</span>
          </div>
        )}
      </div>

      {/* 🧠 SECTION 2.2: Decision Compression Engine & Causal Graph (محرك الذكاء السببي وأحجار الدومينو) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#111322] via-[#141525] to-[#0e101d] border border-indigo-500/25 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base text-white">محرك الذكاء السببي وأحجار الدومينو (Causal Intelligence & Domino Graph)</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  EXECUTIVE UNDERSTANDING
                </span>
              </div>
              <p className="text-white/40 text-xs">
                الإجابة عن السؤال الجوهري: "لماذا يحدث ذلك؟" وتحديد حجر الدومينو المركزي الذي يسقط المخاطر ويطلق الزخم
              </p>
            </div>
          </div>
          {decisionCompression?.rootCauseInsight && (
            <span className="px-3 py-1 rounded-full text-xs font-mono font-black bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 self-start sm:self-auto flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>DOMINO SCORE: {decisionCompression.rootCauseInsight.dominoScore}/100</span>
            </span>
          )}
        </div>

        {decisionCompression?.rootCauseInsight ? (
          <div className="space-y-6">
            {/* Primary Driver Hero Banner */}
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent border border-indigo-500/30 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      PRIMARY ROOT DRIVER • العامل الجذري الأكبر
                    </span>
                    <span className="text-xs text-white/50">
                      الدائرة: {decisionCompression.rootCauseInsight.primaryDriver.domain}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {decisionCompression.rootCauseInsight.primaryDriver.name}
                  </h3>
                </div>

                <div className="flex items-center gap-4 self-start md:self-auto">
                  <div className="text-right">
                    <div className="text-[10px] text-white/50">ثقل التأثير الشبكي</div>
                    <div className="text-sm font-mono font-black text-indigo-300">
                      {decisionCompression.rootCauseInsight.primaryDriver.influenceWeight}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-white/50">قوة الأثر (Leverage)</div>
                    <div className="text-sm font-mono font-black text-emerald-300">
                      {decisionCompression.rootCauseInsight.leverageScore}/100
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Domino Chain Steps */}
              {decisionCompression.rootCauseInsight.primaryDriver.chainSteps && (
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-[11px] font-bold text-white/60 block">
                    سلسلة الدومينو السببية (Causal Cascade):
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {decisionCompression.rootCauseInsight.primaryDriver.chainSteps.map((step, idx, arr) => (
                      <React.Fragment key={idx}>
                        <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                          idx === 0
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30 font-bold'
                            : idx === arr.length - 1
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30 font-bold'
                            : 'bg-white/5 text-white/80 border-white/10'
                        }`}>
                          {step}
                        </span>
                        {idx < arr.length - 1 && (
                          <span className="text-white/30 text-xs font-bold">➔</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {/* Master Intervention */}
              <div className="p-4 rounded-xl bg-white/[0.04] border border-indigo-500/25 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <Zap className="w-4 h-4 text-indigo-400" />
                  <span>التدخل التنفيذي الأعلى أثراً (Single Master Action):</span>
                </div>
                <p className="text-sm text-white font-medium pr-6 leading-relaxed">
                  {decisionCompression.rootCauseInsight.recommendedIntervention}
                </p>
                <div className="pt-2 text-xs text-indigo-300/80 flex items-center gap-2">
                  <span className="font-bold text-indigo-400">🎯 النتيجة المركبة:</span>
                  <span>{decisionCompression.rootCauseInsight.expectedSynergyImpact}</span>
                </div>
              </div>
            </div>

            {/* Other Causal Factors in the Graph */}
            {decisionCompression.causalFactors.length > 1 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">
                  جميع العوامل السببية في الرسم البياني ({decisionCompression.causalFactors.length} عوامل مرصودة)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {decisionCompression.causalFactors.slice(1).map(factor => (
                    <div
                      key={factor.id}
                      className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{factor.name}</span>
                        <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
                          وزن التأثير {factor.influenceWeight}%
                        </span>
                      </div>
                      <p className="text-xs text-white/60 line-clamp-2">
                        {factor.description}
                      </p>
                      <div className="text-[10px] text-white/40">
                        يدعم {factor.supportingFindings.length} مؤشرات ومسارات نشطة
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white/5 text-center text-xs text-emerald-300/80 border border-emerald-500/20 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>المنظومة في حالة اتزان سببي مستقر، لم يتم رصد أي عقدة اختناق متعددة المسارات.</span>
          </div>
        )}
      </div>

      {/* 🚀 SECTION 2.3: Projected Life Score & Counterfactual Simulator (محاكي مسار جودة الحياة المستقبلي) */}
      {projectedLifeScore && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#121626] via-[#141525] to-[#0f111e] border border-cyan-500/25 space-y-6 shadow-2xl">
          {/* Header row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Rocket className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-base text-white">
                    محاكي مسار جودة الحياة المستقبلي (Projected Life Score Simulator)
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    COUNTERFACTUAL ENGINE
                  </span>
                </div>
                <p className="text-white/40 text-xs">
                  مقارنة كمية ديناميكية بين مسار الاستمرار التلقائي ومسار التدخل التنفيذي على أفق 14 يوماً
                </p>
              </div>
            </div>

            {/* Interactive Mode Selector: Status Quo vs Optimal */}
            <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10">
                <button
                  onClick={() => setSimulatorMode('statusQuo')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    simulatorMode === 'statusQuo'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  <span>المسار التلقائي (Status Quo)</span>
                  <span className="font-mono font-black">{projectedLifeScore.projectedScore}</span>
                </button>

                <button
                  onClick={() => setSimulatorMode('optimal')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    simulatorMode === 'optimal'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  <Zap className="w-3 h-3 text-emerald-400" />
                  <span>مع التدخل (Optimal)</span>
                  <span className="font-mono font-black">{projectedLifeScore.optimalScore}</span>
                </button>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/20 to-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-black">
                SWING: +{projectedLifeScore.leverageSwing} pts
              </div>
            </div>
          </div>

          {/* Active Mode Simulation Banner */}
          <div className={`p-5 rounded-2xl border transition-all ${
            simulatorMode === 'optimal'
              ? 'bg-emerald-950/20 border-emerald-500/30'
              : 'bg-rose-950/15 border-rose-500/20'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    simulatorMode === 'optimal'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {simulatorMode === 'optimal' ? '🟢 سيناريو التدخل التنفيذي الحاسم' : '🔴 سيناريو استمرار النمط الحالي'}
                  </span>
                  <span className="text-xs text-white/50 font-mono">
                    المؤشر المتوقع: {simulatorMode === 'optimal' ? projectedLifeScore.optimalScore : projectedLifeScore.projectedScore} (فارق: {
                      simulatorMode === 'optimal'
                        ? `+${projectedLifeScore.optimalScore - projectedLifeScore.currentScore}`
                        : projectedLifeScore.netDelta > 0
                        ? `+${projectedLifeScore.netDelta}`
                        : projectedLifeScore.netDelta
                    } نقطة)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed pt-1">
                  {simulatorMode === 'optimal'
                    ? `تطبيق قرار "${projectedLifeScore.recommendedIntervention}" يفكك أحجار الدومينو السلبية، ويحمي المسار من التراجع ويحقق قفزة نوعية بمقدار +${projectedLifeScore.leverageSwing} نقطة مقارنة بترك الوضع على ما هو عليه.`
                    : `استمرار النمط دون تدخل يؤدي إلى تراكم أثر "${projectedLifeScore.primaryDriverName}" وتراجع المسارات النشطة بنحو ${Math.abs(projectedLifeScore.netDelta)} نقاط خلال 14 يوماً.`}
                </p>
              </div>
            </div>
          </div>

          {/* Domain-by-Domain Triple Comparison Progress Bars */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/50">
              توقعات الدوائر الخمس ({simulatorMode === 'optimal' ? 'مسار التدخل التنفيذي' : 'مسار الاستمرار التلقائي'})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(projectedLifeScore.domainImpacts).map(([domainKey, impact]) => {
                const targetScore = simulatorMode === 'optimal' ? impact.optimal : impact.projected;
                const delta = targetScore - impact.current;
                const domainNames: Record<string, string> = {
                  healthConsistency: 'الصحة والاستشفاء',
                  workBalanceIndex: 'توازن العمل والطاقة',
                  goalVelocity: 'سرعة إنجاز الأهداف',
                  financialStability: 'الاستقرار المالي',
                  familyEngagement: 'التواجد الأسري'
                };

                return (
                  <div
                    key={domainKey}
                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{domainNames[domainKey] || domainKey}</span>
                      <span className={`text-xs font-mono font-bold ${
                        delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-rose-400' : 'text-white/40'
                      }`}>
                        {delta > 0 ? `+${delta}%` : delta < 0 ? `${delta}%` : 'مستقر'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-white/40 font-mono">
                        <span>الحالي: {impact.current}%</span>
                        <span>المتوقع: {targetScore}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden flex">
                        <div
                          className="h-full bg-white/20 transition-all duration-500"
                          style={{ width: `${impact.current}%` }}
                        />
                        {delta > 0 && (
                          <div
                            className="h-full bg-emerald-400 transition-all duration-500"
                            style={{ width: `${delta}%` }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trajectory Drivers Breakdown (Why this specific score?) */}
          {projectedLifeScore.trajectoryDrivers.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-white/5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/50">
                  عوامل تشكيل المسار والتأثير النقطي (Trajectory Drivers)
                </h3>
                <span className="text-[10px] text-white/40 font-mono">
                  إيضاح سببي {projectedLifeScore.explainabilityScore}% • ثقة {projectedLifeScore.confidenceScore}%
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {projectedLifeScore.trajectoryDrivers.map((drv, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border space-y-1 ${
                      drv.contribution < 0
                        ? 'bg-rose-500/[0.04] border-rose-500/20'
                        : 'bg-emerald-500/[0.04] border-emerald-500/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white truncate max-w-[180px]">
                        {drv.name}
                      </span>
                      <span className={`text-xs font-mono font-black ${
                        drv.contribution < 0 ? 'text-rose-400' : 'text-emerald-400'
                      }`}>
                        {drv.contribution > 0 ? `+${drv.contribution}` : drv.contribution} pts
                      </span>
                    </div>
                    <p className="text-[11px] text-white/60 line-clamp-2">
                      {drv.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer note: Stability Clamp Guarantee */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/40 pt-2 border-t border-white/5">
            <span>🛡️ النموذج يخضع لقيد استقرار المسار (Max Swing: ±20 نقطة) لتفادي الانجراف المفاجئ وغير الواقعي.</span>
            <span className="font-mono">Adaptive Horizon: 14 Days</span>
          </div>
        </div>
      )}

      {/* ⚖️ SECTION 2.5: Dual Intelligence Verification & Calibration Ledger */}
      <div className="p-6 rounded-3xl bg-[#121217] border border-white/10 space-y-5 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base text-white">
                  سجل التحقق والمساءلة التنفيذي (Dual Intelligence Ledger)
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  TRUTH LOOP & CALIBRATION
                </span>
              </div>
              <p className="text-white/40 text-xs">
                مقارنة مخرجات الذكاء الدفاعي (تفادي الأزمات) والهجومي (اقتناص الفرص) مع الواقع، وتعديل الثقة تلقائياً
              </p>
            </div>
          </div>

          {/* Interactive 3-Tab Navigator */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10 self-start lg:self-auto">
            <button
              onClick={() => setLedgerTab('risks')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                ledgerTab === 'risks'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <span>🛡️ تفادي الأزمات</span>
              <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.2 rounded-full">
                {predictionOutcomes.length}
              </span>
            </button>

            <button
              onClick={() => setLedgerTab('opportunities')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                ledgerTab === 'opportunities'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <span>🚀 اقتناص الفرص</span>
              <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.2 rounded-full">
                {opportunityOutcomes.length}
              </span>
            </button>

            <button
              onClick={() => setLedgerTab('calibration')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                ledgerTab === 'calibration'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>🧮 المعايرة التكيفية</span>
            </button>
          </div>
        </div>

        {/* TAB 1: RISKS & CRISES AVERTED */}
        {ledgerTab === 'risks' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.02] p-3 rounded-2xl border border-white/5">
              {accuracyStats?.hasSufficientSample ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-right">
                    <div className="text-[10px] text-white/50">الموثوقية الكلية</div>
                    <div className="text-sm font-mono font-black text-emerald-400">
                      {accuracyStats.overallReliability}%
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-right">
                    <div className="text-[10px] text-white/50">أزمات تم تفاديها</div>
                    <div className="text-sm font-mono font-black text-indigo-400">
                      🛡️ {accuracyStats.preventedCount}
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-right">
                    <div className="text-[10px] text-white/50">نسبة نجاح التدخل</div>
                    <div className="text-sm font-mono font-black text-purple-400">
                      {accuracyStats.interventionSuccessRate}%
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-right">
                    <div className="text-[10px] text-white/50">إجمالي العينات</div>
                    <div className="text-sm font-mono font-black text-white/80">
                      {accuracyStats.totalEvaluated}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>🌱 مرحلة تجميع سجل الثقة للمخاطر (العينات: {accuracyStats?.totalEvaluated || 0}/5)</span>
                </div>
              )}
            </div>

            {predictionOutcomes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-white/40 text-[11px]">
                      <th className="pb-2.5 font-normal">الخطر المتوقع والأفق</th>
                      <th className="pb-2.5 font-normal">الاحتمال</th>
                      <th className="pb-2.5 font-normal">التدابير الوقائية المسجلة</th>
                      <th className="pb-2.5 font-normal">النتيجة الواقعية (Outcome Class)</th>
                      <th className="pb-2.5 font-normal">تفاصيل تقييم الواقع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {predictionOutcomes.map(item => {
                      const isEvaluated = item.status === 'evaluated';
                      const horizonFormatted = new Date(item.horizonDate).toLocaleDateString('ar-EG', {
                        month: 'short',
                        day: 'numeric'
                      });

                      return (
                        <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 pl-4 align-top">
                            <div className="font-bold text-white text-xs">{item.headline}</div>
                            <div className="text-[10px] text-white/40 font-mono mt-0.5">
                              الأفق: {horizonFormatted}
                            </div>
                          </td>

                          <td className="py-3 px-3 align-top font-mono font-bold text-white/80">
                            {Math.round(item.predictedProbability)}%
                          </td>

                          <td className="py-3 px-3 align-top">
                            {item.recommendationSnapshot && item.recommendationSnapshot.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-xs">
                                {item.recommendationSnapshot.map((rec, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-indigo-300"
                                  >
                                    ⚡ {rec}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-white/30 text-[10px]">—</span>
                            )}
                          </td>

                          <td className="py-3 px-3 align-top">
                            {!isEvaluated ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/25">
                                ⏳ قيد المراقبة
                              </span>
                            ) : item.evaluationResult === 'prevented' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                                🛡️ تم تفاديها (Prevented)
                              </span>
                            ) : item.evaluationResult === 'occurred' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-400 border border-sky-500/25">
                                ✅ تحققت (Materialized)
                              </span>
                            ) : item.evaluationResult === 'inconclusive' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/20 text-slate-300 border border-slate-500/30">
                                ⚪ غير حاسمة
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25">
                                ❌ غير دقيقة
                              </span>
                            )}
                          </td>

                          <td className="py-3 pr-3 align-top text-[11px] text-white/60 max-w-sm leading-relaxed">
                            {item.evaluationDetails || 'في انتظار انقضاء الأفق لرصد الواقع.'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-white/40">لا توجد تنبؤات مخاطر مسجلة بعد.</div>
            )}
          </div>
        )}

        {/* TAB 2: OPPORTUNITIES CAPITALIZATION */}
        {ledgerTab === 'opportunities' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.02] p-3 rounded-2xl border border-white/5">
              {oppStats?.hasSufficientSample ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-right">
                    <div className="text-[10px] text-white/50">نسبة الاقتناص</div>
                    <div className="text-sm font-mono font-black text-cyan-400">
                      {oppStats.capitalizationRate}%
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-right">
                    <div className="text-[10px] text-white/50">فرص تم اقتناصها بنجاح</div>
                    <div className="text-sm font-mono font-black text-emerald-400">
                      🚀 {oppStats.capitalizedCount}
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-right">
                    <div className="text-[10px] text-white/50">متوسط الأثر المتحقق</div>
                    <div className="text-sm font-mono font-black text-purple-400">
                      Leverage {oppStats.averageLeverageRealized}/100
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-right">
                    <div className="text-[10px] text-white/50">إجمالي العينات</div>
                    <div className="text-sm font-mono font-black text-white/80">
                      {oppStats.totalEvaluated}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span>🌱 مرحلة تجميع سجل الفرص (العينات: {oppStats?.totalEvaluated || 0}/5)</span>
                </div>
              )}
            </div>

            {opportunityOutcomes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-white/40 text-[11px]">
                      <th className="pb-2.5 font-normal">الفرصة والأفق الزمني</th>
                      <th className="pb-2.5 font-normal">معامل الأثر (Leverage)</th>
                      <th className="pb-2.5 font-normal">خطوة الاختراق المحفوظة</th>
                      <th className="pb-2.5 font-normal">النتيجة الواقعية (Outcome Class)</th>
                      <th className="pb-2.5 font-normal">تفاصيل تقييم الواقع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {opportunityOutcomes.map(item => {
                      const isEvaluated = item.status === 'evaluated';
                      const horizonFormatted = new Date(item.horizonDate).toLocaleDateString('ar-EG', {
                        month: 'short',
                        day: 'numeric'
                      });

                      return (
                        <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 pl-4 align-top">
                            <div className="font-bold text-white text-xs">{item.headline}</div>
                            <div className="text-[10px] text-white/40 font-mono mt-0.5">
                              النافذة: {horizonFormatted} • جهد:{' '}
                              {item.effortLevel === 'low' ? 'منخفض 🟢' : item.effortLevel === 'medium' ? 'متوسط 🟡' : 'مكثف 🔴'}
                            </div>
                          </td>

                          <td className="py-3 px-3 align-top font-mono font-bold text-cyan-300">
                            {item.leverageScore}/100
                          </td>

                          <td className="py-3 px-3 align-top">
                            {item.recommendationSnapshot && item.recommendationSnapshot.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-xs">
                                {item.recommendationSnapshot.map((rec, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-[10px] text-cyan-300"
                                  >
                                    ⚡ {rec}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-white/30 text-[10px]">—</span>
                            )}
                          </td>

                          <td className="py-3 px-3 align-top">
                            {!isEvaluated ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                                ⏳ قيد المراقبة
                              </span>
                            ) : item.outcome === 'capitalized' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                                🚀 تم اغتنامها (Capitalized)
                              </span>
                            ) : item.outcome === 'partial' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/25">
                                ⚡ استغلال جزئي (Partial)
                              </span>
                            ) : item.outcome === 'inconclusive' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/20 text-slate-300 border border-slate-500/30">
                                ⚪ غير حاسمة
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25">
                                ⏳ فرصة ضائعة (Missed)
                              </span>
                            )}
                          </td>

                          <td className="py-3 pr-3 align-top text-[11px] text-white/60 max-w-sm leading-relaxed">
                            {item.evaluationDetails || 'في انتظار انقضاء الأفق لرصد الواقع.'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-white/40">لا توجد فرص مسجلة في السجل بعد.</div>
            )}
          </div>
        )}

        {/* TAB 3: ADAPTIVE CALIBRATION ENGINE */}
        {ledgerTab === 'calibration' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/20 via-indigo-950/20 to-transparent border border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-black text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  <span>مؤشر الثقة الكلي المتعلم ذاتياً (Global Trust Score):</span>
                  <span className="text-sm font-mono font-bold text-purple-300">
                    {calibrationState?.globalTrustScore || 85}%
                  </span>
                </div>
                <p className="text-[11px] text-white/60 leading-relaxed">
                  يقوم المحرك بتعديل ثقة التنبؤات والفرص ديناميكياً بناءً على نسبة تحققها التاريخية، ليتعلم النظام ذاتياً بمرور الوقت.
                </p>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-right shrink-0">
                <div className="text-[10px] text-white/50">إجمالي الفحوصات المنجزة</div>
                <div className="text-sm font-mono font-bold text-white">
                  {calibrationState?.totalEvaluationsConducted || 0} تقييم واقعي
                </div>
              </div>
            </div>

            {calibrationState && Object.keys(calibrationState.multipliers).length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(calibrationState.multipliers).map(([key, mult]) => (
                  <div
                    key={key}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-2 hover:border-white/15 transition-all"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white truncate max-w-[140px]">
                        {key === 'burnout_trajectory' && 'مسار الإجهاد'}
                        {key === 'goal_delay_risk' && 'خطر تعثر الأهداف'}
                        {key === 'budget_overrun_risk' && 'عجز الميزانية'}
                        {key === 'habit_decay' && 'انطفاء العادات'}
                        {key === 'momentum_surge' && 'تسارع الزخم الذهني'}
                        {key === 'habit_anchor' && 'تثبيت العادات'}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white/70">
                        {mult.historicalReliability}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[11px]">
                      <span className="text-white/40">معامل المعايرة:</span>
                      <span
                        className={`font-mono font-bold ${
                          mult.multiplier > 1.0
                            ? 'text-emerald-400'
                            : mult.multiplier < 1.0
                            ? 'text-amber-400'
                            : 'text-white/70'
                        }`}
                      >
                        × {mult.multiplier.toFixed(2)}
                      </span>
                    </div>

                    <div className="text-[10px] text-white/40 flex items-center justify-between">
                      <span>العينات: {mult.sampleCount}</span>
                      <span className={mult.isCalibrated ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                        {mult.isCalibrated ? '✓ تمت المعايرة' : 'قيد التدريب'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-white/40">
                يجري احتساب معاملات المعايرة التكيفية فور انقضاء أول 3 عينات لكل نوع.
              </div>
            )}
          </div>
        )}
      </div>

      {/* 🧠 SECTION 3: Cross-Domain Correlation Findings (الارتباطات السببية بين الدوائر) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#12121A] via-[#141420] to-[#181826] border border-white/10 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base text-white">محرك الارتباطات السببية (Cross-Domain Correlation Engine)</h2>
              <p className="text-white/40 text-xs">
                اكتشاف تأثير ضغط العمل على النوم، أو أثر العادات على سرعة إنجاز الأهداف
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/5 text-white/60 border border-white/10 self-start sm:self-auto">
            {correlations.length} ارتباطات مرصودة
          </span>
        </div>

        {correlations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {correlations.map(finding => {
              const isWarning = finding.severity === 'high' || finding.type === 'work_burnout' || finding.type === 'financial_stress';
              return (
                <div
                  key={finding.id}
                  className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                    isWarning
                      ? 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40'
                      : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isWarning ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      )}
                      <span className="font-bold text-xs text-white">
                        {finding.type === 'work_burnout' && 'ارتباط ضغط العمل بتراجع النشاط البدني'}
                        {finding.type === 'financial_stress' && 'ارتباط تسارع النفقات بالاستقرار المالي'}
                        {finding.type === 'habit_momentum' && 'ارتباط ثبات العادات بتسارع الأهداف'}
                        {finding.type === 'life_harmony' && 'ارتباط متزن وشامل بين العمل والأسرة والصحة'}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/60">
                      دقة الارتباط {finding.confidence}%
                    </span>
                  </div>

                  <p className="text-xs text-white/60 leading-relaxed">
                    {finding.type === 'work_burnout' && 'رصد النظام ارتفاعاً في تسليمات العمل مقابل غياب الأنشطة الرياضية والنوم المريح، مما يهدد بالإنهاك.'}
                    {finding.type === 'financial_stress' && 'تزامن تكرار المصروفات مع انخفاض نسبة الفائض المالي المسجل في التدفقات.'}
                    {finding.type === 'habit_momentum' && 'الحفاظ على العادات اليومية يرفع بشكل مباشر من سرعة الوصول إلى محطات الأهداف الكبرى.'}
                    {finding.type === 'life_harmony' && 'تتزامن إنتاجية العمل المرتفعة مع الوفاء بالمناسبات الأسرية دون التأثير سلباً على قياسات الصحة.'}
                  </p>

                  <div className="flex items-center gap-2 text-[10px] text-white/40 pt-1 border-t border-white/5">
                    <span>الدوائر المعنية:</span>
                    <span className="font-mono text-indigo-300">
                      {finding.metricsInvolved.join(' ⟷ ')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white/5 text-center text-xs text-white/40">
            لا توجد مخاطر إرهاق أو ضغوطات غير متزنة مرصودة حالياً. يستمر المحرك في مراقبة التدفقات.
          </div>
        )}
      </div>

      {/* 💡 SECTION 3: Actionable AI Insights Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <span>توجيهات ورؤى الذكاء الاصطناعي التفسيرية (LifeOS AI Insights)</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </h2>
          <span className="text-xs text-white/40">
            تُحقن تلقائياً في شريط الحياة كأحداث System Insight
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map(ins => {
            const isWarn = ins.severity === 'warning';
            return (
              <div
                key={ins.id}
                className={`p-5 rounded-3xl border transition-all space-y-3 ${
                  isWarn
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-indigo-500/10 border-indigo-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">
                      {isWarn ? '⚠️' : '💡'}
                    </span>
                    <h3 className="font-bold text-sm text-white">
                      {ins.title}
                    </h3>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    isWarn
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                  }`}>
                    {isWarn ? 'تنبيه استراتيجي' : 'اكتشاف إيجابي'}
                  </span>
                </div>

                <p className="text-xs text-white/70 leading-relaxed">
                  {ins.message}
                </p>

                {ins.actionRecommendation && (
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-xs text-indigo-200 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>التوصية العملية:</strong> {ins.actionRecommendation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 📑 SECTION 5: Archived Weekly Reviews (سجل مراجعات الأسابيع المعتمدة) */}
      <div className="p-6 rounded-3xl bg-[#121217] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base text-white">سجل مراجعات الأسابيع المعتمدة (Weekly Reviews Archive)</h2>
              <p className="text-white/40 text-xs">
                السجل التاريخي للاستراتيجيات الأسبوعية والقرارات المعتمدة
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsWeeklyReviewOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all self-start sm:self-auto cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>بدء مراجعة جديدة للأسبوع</span>
          </button>
        </div>

        {pastReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {pastReviews.map(rev => (
              <div
                key={rev.id}
                onClick={() => setIsWeeklyReviewOpen(true)}
                className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition-all cursor-pointer space-y-2 group"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white group-hover:text-amber-300 transition-colors">
                    الأسبوع {rev.weekNumber} • {rev.year}
                  </span>
                  <span className="text-[10px] font-mono text-white/40">
                    {new Date(rev.publishedAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
                <p className="text-xs text-white/60 line-clamp-2">
                  {rev.topInsightHeadline}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-white/40 pt-1 border-t border-white/5">
                  <span className="text-emerald-400 font-bold">✓ {rev.keyWins.length} انتصارات</span>
                  <span>•</span>
                  <span className="text-purple-400 font-bold">🎯 {rev.nextWeekPriorities.length} أولويات</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-white/40">
            لم تسجل أي مراجعات أسبوعية بعد. يمكنك بدء أول مراجعة أسبوعية بالضغط على الزر أعلاه.
          </div>
        )}
      </div>

      {/* 📑 Weekly Life Review Modal */}
      <LifeOSWeeklyReviewModal
        isOpen={isWeeklyReviewOpen}
        onClose={() => setIsWeeklyReviewOpen(false)}
      />
    </div>
  );
};
