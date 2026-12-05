import React from 'react';
import {
  Sparkles,
  Target,
  CheckCircle2,
  Clock,
  BookOpen,
  Briefcase,
  Users,
  HeartPulse,
  Coins,
  CalendarDays,
  Brain,
  Share2,
  TrendingUp,
  TrendingDown,
  Plus,
  Flame,
  ArrowUpRight,
  ShieldCheck,
  Award,
  History,
  BarChart3,
  AlertTriangle,
  Compass,
  Zap,
  Layers,
  Network
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import {
  useLifeOS,
  useUserProfile
} from '../../context/LifeOSContext';
import { useAcademic } from '../../context/AcademicContext';
import { useBusiness } from '../../context/BusinessContext';
import { LIFE_DOMAINS, LIFE_PERSONAS, LifeDomainId, OpportunityFinding } from '../../types/lifeos';
import { synthesizeDecisionCompression } from '../../services/lifeOSCausalEngine';
import { calculateProjectedLifeScore } from '../../services/lifeOSProjectedScoreEngine';
import { getStoredEvents } from '../../services/lifeOSTimelineService';
import { calculateAllLifeMetrics } from '../../services/lifeOSAnalyticsService';
import { detectDomainCorrelations } from '../../services/lifeOSCorrelationEngine';
import { generateLifeInsights } from '../../services/lifeOSInsightsService';
import { evaluateAllTrajectories } from '../../services/lifeOSPredictiveEngine';
import { isWeeklyReviewDue } from '../../services/lifeOSReviewService';
import {
  trackActivePredictions,
  evaluatePastPredictions,
  getPredictionAccuracyStats
} from '../../services/lifeOSPredictionTrackingService';
import { evaluateAllOpportunities } from '../../services/lifeOSOpportunityEngine';
import {
  trackActiveOpportunities,
  evaluatePastOpportunities,
  getOpportunityAccuracyStats,
  getAdaptiveCalibrationState
} from '../../services/lifeOSOpportunityTrackingService';
import { LifeOSWeeklyReviewModal } from './LifeOSWeeklyReviewModal';

export const LifeOSDashboard: React.FC = () => {
  const { user } = useAuth();
  const { activeTab, setActiveTab, setIsAiAdvisorOpen } = useUI();
  const { userProfile, setIsOnboardingOpen } = useUserProfile();
  const {
    lifeGoals,
    lifeHabits,
    familyEvents,
    familyMembers,
    healthMetrics,
    financeTransactions,
    knowledgeNotes,
    toggleHabit,
    updateGoalProgress,
    logHealthMetric,
    triggerConfetti
  } = useLifeOS();
  const { subjects, exams, studentTasks } = useAcademic();
  const { projects } = useBusiness();

  const activeDomains = userProfile?.activeDomains || ['learning', 'goals', 'calendar'];
  const personaConfig = userProfile?.persona ? LIFE_PERSONAS[userProfile.persona] : null;

  // Active Goals (limit 3 for dashboard summary)
  const activeGoals = lifeGoals.filter(g => g.status === 'active').slice(0, 3);

  // Latest Health Metric
  const latestHealth = healthMetrics[0] || {
    waterCups: 4,
    workoutMinutes: 30,
    sleepHours: 7,
    mood: 'good'
  };

  // Finance calculation
  const totalIncome = financeTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = financeTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalSavings = financeTransactions
    .filter(t => t.type === 'savings')
    .reduce((acc, t) => acc + t.amount, 0);

  // Upcoming exams
  const upcomingExams = exams.slice(0, 2);

  // Active projects
  const activeProjects = projects.filter(p => p.status !== 'completed').slice(0, 2);

  // Pending family events
  const pendingFamilyEvents = familyEvents.filter(e => !e.isCompleted).slice(0, 2);

  // Recent Life Timeline Events & Single Top AI Insight
  const allStoredEvents = user?.id ? getStoredEvents(user.id) : [];
  const recentEvents = allStoredEvents.slice(0, 4);

  const topInsight = React.useMemo(() => {
    if (!user?.id || allStoredEvents.length === 0) return null;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const correlations = detectDomainCorrelations(allStoredEvents, metrics);
    const insights = generateLifeInsights(correlations, metrics);
    if (insights.length === 0) return null;

    // Prioritize high-urgency warnings, then strongest insight
    const warning = insights.find(i => i.severity === 'warning');
    if (warning) return warning;
    return insights[0];
  }, [user?.id, allStoredEvents]);

  // Proactive Advisor: Weekly Review & Predictive Trajectory
  const [isWeeklyReviewOpen, setIsWeeklyReviewOpen] = React.useState(false);
  const weeklyReviewDue = user?.id ? isWeeklyReviewDue(user.id) : false;

  const topTrajectory = React.useMemo(() => {
    if (!user?.id || allStoredEvents.length === 0) return null;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const trajectories = evaluateAllTrajectories(allStoredEvents, metrics, lifeGoals, financeTransactions);
    return trajectories[0] || null;
  }, [user?.id, allStoredEvents, lifeGoals, financeTransactions]);

  // Prediction Feedback Loop: Track & Evaluate Horizons
  React.useEffect(() => {
    if (!user?.id) return;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const trajectories = evaluateAllTrajectories(allStoredEvents, metrics, lifeGoals, financeTransactions);

    trackActivePredictions(user.id, trajectories);

    evaluatePastPredictions(user.id, {
      events: allStoredEvents,
      metrics,
      goals: lifeGoals,
      transactions: financeTransactions,
      habits: lifeHabits
    });
  }, [user?.id, allStoredEvents.length]);

  const accuracyStats = React.useMemo(() => {
    return user?.id ? getPredictionAccuracyStats(user.id) : null;
  }, [user?.id, allStoredEvents.length]);

  // 🚀 Proactive Advisor: Opportunity Engine & Tracking
  const calibrationState = React.useMemo(() => {
    return user?.id ? getAdaptiveCalibrationState(user.id) : null;
  }, [user?.id, allStoredEvents.length]);

  const topOpportunity = React.useMemo(() => {
    if (!user?.id || allStoredEvents.length === 0) return null;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const opportunities = evaluateAllOpportunities(
      allStoredEvents,
      metrics,
      lifeGoals,
      lifeHabits,
      healthMetrics,
      calibrationState?.multipliers || {},
      financeTransactions,
      familyMembers,
      familyEvents
    );
    return opportunities[0] || null;
  }, [user?.id, allStoredEvents, lifeGoals, lifeHabits, healthMetrics, calibrationState, financeTransactions, familyMembers, familyEvents]);

  React.useEffect(() => {
    if (!user?.id) return;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const opportunities = evaluateAllOpportunities(
      allStoredEvents,
      metrics,
      lifeGoals,
      lifeHabits,
      healthMetrics,
      calibrationState?.multipliers || {},
      financeTransactions,
      familyMembers,
      familyEvents
    );

    trackActiveOpportunities(user.id, opportunities);

    evaluatePastOpportunities(user.id, {
      events: allStoredEvents,
      metrics,
      goals: lifeGoals,
      habits: lifeHabits,
      financeTransactions,
      familyMembers,
      familyEvents
    });
  }, [user?.id, allStoredEvents.length, financeTransactions.length, familyMembers.length, familyEvents.length]);

  const oppStats = React.useMemo(() => {
    return user?.id ? getOpportunityAccuracyStats(user.id) : null;
  }, [user?.id, allStoredEvents.length]);

  // 🧠 Decision Compression Engine & Causal Intelligence (Phase 7)
  const decisionCompression = React.useMemo(() => {
    if (!user?.id || allStoredEvents.length === 0) return null;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const risks = evaluateAllTrajectories(allStoredEvents, metrics, lifeGoals, financeTransactions);
    const opportunities = evaluateAllOpportunities(
      allStoredEvents,
      metrics,
      lifeGoals,
      lifeHabits,
      healthMetrics,
      calibrationState?.multipliers || {}
    );
    return synthesizeDecisionCompression({
      risks,
      opportunities,
      metrics,
      events: allStoredEvents,
      goals: lifeGoals,
      habits: lifeHabits,
      healthMetrics
    });
  }, [user?.id, allStoredEvents, lifeGoals, lifeHabits, healthMetrics, financeTransactions, calibrationState]);

  // 🚀 Projected Life Score & Counterfactual Simulation (Phase 8)
  const projectedLifeScore = React.useMemo(() => {
    if (!user?.id || allStoredEvents.length === 0) return null;
    const { metrics } = calculateAllLifeMetrics(allStoredEvents);
    const risks = evaluateAllTrajectories(allStoredEvents, metrics, lifeGoals, financeTransactions);
    const opportunities = evaluateAllOpportunities(
      allStoredEvents,
      metrics,
      lifeGoals,
      lifeHabits,
      healthMetrics,
      calibrationState?.multipliers || {}
    );
    return calculateProjectedLifeScore({
      metrics,
      risks,
      opportunities,
      causalResult: decisionCompression,
      calibrationState,
      horizonDays: 14
    });
  }, [user?.id, allStoredEvents, lifeGoals, lifeHabits, healthMetrics, financeTransactions, calibrationState, decisionCompression]);

  const handleWaterIncrement = () => {
    logHealthMetric({
      date: new Date().toISOString().split('T')[0],
      waterCups: (latestHealth.waterCups || 0) + 1,
      workoutMinutes: latestHealth.workoutMinutes || 0,
      sleepHours: latestHealth.sleepHours || 7,
      mood: latestHealth.mood || 'good',
      notes: 'تسجيل شرب كوب ماء جديد'
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#12121A] via-[#161622] to-[#1E1B2E] border border-white/10 p-6 lg:p-8 shadow-2xl">
        {/* Ambient background glows */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>LifeOS Core • نظام تشغيل الحياة</span>
              </span>

              {personaConfig && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
                  <span>{personaConfig.icon}</span>
                  <span>{personaConfig.title}</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl lg:text-3xl font-black text-white">
              مرحباً {user?.name ? user.name.split(' ')[0] : 'صديقي'} 👋، إليك نبض حياتك اليوم
            </h1>

            <p className="text-sm text-white/70 leading-relaxed">
              {personaConfig
                ? personaConfig.humanDescription
                : 'أنت إنسان تدير أهدافك، صحتك، عملك، وأسرتك في مساحة موحدة مصممة لراحتك وإنجازك.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsWeeklyReviewOpen(true)}
              className="relative px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-[11px] sm:text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span>مراجعة الأسبوع</span>
              {weeklyReviewDue && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute -top-1 -right-1" />
              )}
            </button>

            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-[11px] sm:text-xs font-bold bg-white/10 hover:bg-white/15 text-white border border-white/10 transition-colors flex items-center justify-center gap-1.5 sm:gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400" />
              <span>تخصيص الدوائر</span>
            </button>

            <button
              onClick={() => setIsAiAdvisorOpen(true)}
              className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-[11px] sm:text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all flex items-center justify-center gap-1.5 sm:gap-2"
              title="جلسة التوجيه التنفيذي وتجميد الأنشطة المشتتة"
            >
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span>جلسة القيادة</span>
            </button>

            <button
              onClick={() => setIsAiAdvisorOpen(true)}
              className="px-3 py-2 sm:px-5 sm:py-2.5 rounded-2xl text-[11px] sm:text-xs font-black bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5 sm:gap-2"
            >
              <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>مستشار AI</span>
            </button>
          </div>
        </div>

        {/* Life Domains Status Pill Ribbon */}
        <div className="relative z-10 mt-6 pt-6 border-t border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider pl-2">الدوائر النشطة:</span>
          {activeDomains.map(dId => {
            const domain = LIFE_DOMAINS[dId];
            if (!domain) return null;
            return (
              <button
                key={dId}
                onClick={() => setActiveTab(domain.defaultTab)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-all hover:scale-105 flex items-center gap-1.5 ${domain.badgeColor}`}
              >
                <span>{domain.name}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </button>
            );
          })}
        </div>
      </div>

      {/* 💡 Single Top AI Insight Banner (Clean, Focused, Not 10 Cards) */}
      {topInsight && (
        <div
          onClick={() => setActiveTab('lifeos_analytics')}
          className={`cursor-pointer group p-4 sm:p-5 rounded-3xl border transition-all shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            topInsight.severity === 'warning'
              ? 'bg-gradient-to-r from-amber-500/10 via-[#16141E] to-[#121217] border-amber-500/30 hover:border-amber-500/50'
              : 'bg-gradient-to-r from-indigo-500/10 via-[#141420] to-[#121217] border-indigo-500/30 hover:border-indigo-500/50'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center border ${
                topInsight.severity === 'warning'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
              }`}
            >
              {topInsight.severity === 'warning' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/60">
                  تحليل ذكي فوري
                </span>
                <h3 className="font-bold text-sm text-white group-hover:text-indigo-200 transition-colors">
                  {topInsight.title}
                </h3>
              </div>
              <p className="text-xs text-white/60 line-clamp-1 sm:line-clamp-none">
                {topInsight.message}
                {topInsight.actionRecommendation && (
                  <span className="text-indigo-300 font-semibold mr-1">
                    — {topInsight.actionRecommendation}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold shrink-0 self-end sm:self-auto text-indigo-400 group-hover:text-indigo-300 transition-colors">
            <span>استعراض المؤشرات</span>
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* 🚀 EXECUTIVE PROJECTED LIFE SCORE & DECISION COMPRESSION NEXUS (المحور التنفيذي الموحد) */}
      {projectedLifeScore && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#121528] via-[#161426] to-[#0d0f1e] border border-indigo-500/35 p-6 lg:p-7 shadow-2xl space-y-5 animate-fadeIn">
          {/* Ambient tech glows */}
          <div className="absolute -right-20 -top-20 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Header row */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-200 border border-indigo-500/30 flex items-center gap-1.5 shadow-sm">
                <Brain className="w-3.5 h-3.5 text-indigo-400" />
                <span>PROJECTED LIFE SCORE • مسار جودة الحياة المستقبلي</span>
              </span>

              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white/5 text-white/70 border border-white/10">
                أفق {projectedLifeScore.horizonDays} يوماً
              </span>

              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                إيضاح سببي {projectedLifeScore.explainabilityScore}%
              </span>
            </div>

            <button
              onClick={() => setActiveTab('lifeos_analytics')}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>محاكي المسار التفصيلي (Simulator)</span>
              <ArrowUpRight className="w-3 h-3 opacity-70" />
            </button>
          </div>

          {/* The 4 Quantitative Future Guidance Columns */}
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* 1. Current Score */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
              <div className="text-[11px] text-white/50 font-bold">المؤشر الحالي (Current)</div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white">
                {projectedLifeScore.currentScore}
                <span className="text-xs text-white/40 font-normal">/100</span>
              </div>
              <div className="text-[10px] text-white/40">محصلة المؤشرات الخمسة</div>
            </div>

            {/* 2. Projected Status Quo */}
            <div className={`p-4 rounded-2xl border space-y-1 ${
              projectedLifeScore.netDelta < 0
                ? 'bg-rose-500/[0.05] border-rose-500/20'
                : 'bg-emerald-500/[0.05] border-emerald-500/20'
            }`}>
              <div className="text-[11px] text-white/50 font-bold">المسار بدون تدخل (Status Quo)</div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                  {projectedLifeScore.projectedScore}
                </span>
                <span className={`text-xs font-mono font-bold flex items-center gap-0.5 ${
                  projectedLifeScore.netDelta < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}>
                  {projectedLifeScore.netDelta < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                  {projectedLifeScore.netDelta > 0 ? `+${projectedLifeScore.netDelta}` : projectedLifeScore.netDelta}
                </span>
              </div>
              <div className="text-[10px] text-white/40">إذا استمر النمط القائم</div>
            </div>

            {/* 3. Optimal With Master Action */}
            <div className="p-4 rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/30 space-y-1">
              <div className="text-[11px] text-emerald-300 font-bold">مع التدخل التنفيذي (Optimal)</div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-300">
                  {projectedLifeScore.optimalScore}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +{projectedLifeScore.optimalScore - projectedLifeScore.currentScore}
                </span>
              </div>
              <div className="text-[10px] text-emerald-300/60">بحل حجر الدومينو الأكبر</div>
            </div>

            {/* 4. The Decisive Leverage Swing */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 border border-emerald-400/40 space-y-1 shadow-lg">
              <div className="text-[11px] text-emerald-200 font-black flex items-center justify-between">
                <span>الفارق الحاسم للقرار</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-400/20 text-emerald-300">SWING</span>
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-300">
                +{projectedLifeScore.leverageSwing}
                <span className="text-xs font-bold mr-1">نقطة</span>
              </div>
              <div className="text-[10px] text-emerald-200/70">مكسب جودة الحياة بالقرار الواحد</div>
            </div>
          </div>

          {/* Trajectory Drivers Chips (Why this score specifically?) */}
          {projectedLifeScore.trajectoryDrivers.length > 0 && (
            <div className="relative z-10 flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold text-white/50 pl-1">عوامل تشكيل المسار:</span>
              {projectedLifeScore.trajectoryDrivers.slice(0, 4).map((drv, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border flex items-center gap-1.5 ${
                    drv.contribution < 0
                      ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                      : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20'
                  }`}
                  title={drv.rationale}
                >
                  <span>{drv.name}</span>
                  <span className="font-mono font-bold">
                    {drv.contribution > 0 ? `+${drv.contribution}` : drv.contribution}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* Master Action & Synergy Callout */}
          <div className="relative z-10 p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-indigo-400/25 hover:border-indigo-400/40 transition-all space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-black text-indigo-300">
                <Zap className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span>القرار والتدخل التنفيذي الواحد الأعلى أثراً (Single Master Action):</span>
              </div>
              <span className="text-[10px] font-mono text-indigo-400/80 bg-indigo-500/10 px-2 py-0.5 rounded">
                العامل الجذري: {projectedLifeScore.primaryDriverName}
              </span>
            </div>
            <p className="text-sm sm:text-base font-bold text-white leading-relaxed pr-6">
              {projectedLifeScore.recommendedIntervention}
            </p>
            <div className="pt-2 text-xs text-indigo-200/90 flex flex-wrap items-center justify-between gap-2 border-t border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-indigo-400 font-bold">🎯 التفسير السببي:</span>
                <span>{projectedLifeScore.causalExplanation}</span>
              </div>
              <span className="text-[10px] font-mono text-white/50">
                ثقة التوقع: {projectedLifeScore.confidenceScore}%
              </span>
            </div>

            <button
              onClick={() => setIsAiAdvisorOpen(true)}
              className="mt-3 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600 hover:opacity-90 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>فتح جلسة التوجيه التنفيذي وتجميد المهام المشتتة (Executive Coach Session)</span>
            </button>
          </div>
        </div>
      )}

      {/* 🌐 DUAL INTELLIGENCE HORIZON (أفق القيادة المزدوج: درع الحماية + قناص الفرص) */}
      {(topTrajectory || topOpportunity) && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-black text-white">أفق القيادة والذكاء المزدوج (Dual Intelligence Horizon)</h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                    BIDIRECTIONAL
                  </span>
                </div>
                <p className="text-[11px] text-white/50">
                  تكامل بين درع الوقاية لتفادي المخاطر ورادار استشراف الفرص ومضاعفات الأثر
                </p>
              </div>
            </div>

            {/* Human Impact Ledger Summary */}
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {accuracyStats?.hasSufficientSample ? (
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>🛡️ {accuracyStats.preventedCount} أزمات تم تفاديها</span>
                </span>
              ) : (
                <span className="text-[10px] text-amber-300/80 bg-amber-500/10 px-2 py-1 rounded-xl border border-amber-500/20">
                  🌱 سجل المخاطر: {accuracyStats?.totalEvaluated || 0}/5
                </span>
              )}

              {oppStats?.hasSufficientSample ? (
                <span className="text-[11px] font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-xl border border-cyan-500/20 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  <span>🚀 {oppStats.capitalizedCount} فرص تم اغتنامها</span>
                </span>
              ) : (
                <span className="text-[10px] text-cyan-300/80 bg-cyan-500/10 px-2 py-1 rounded-xl border border-cyan-500/20">
                  🌱 سجل الفرص: {oppStats?.totalEvaluated || 0}/5
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 🛡️ 1. Defensive Radar: What Should I Avoid? */}
            {topTrajectory ? (
              <div className="p-5 rounded-3xl bg-gradient-to-br from-rose-950/20 via-[#18121E] to-[#121217] border border-rose-500/30 shadow-xl space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                        🛡️ درع الوقاية • احتمال {topTrajectory.probability}%
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-white/50">
                      الأفق: خلال {topTrajectory.horizonDays} أيام
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-mono text-rose-300/80 font-bold">
                      ما الذي ينبغي تفاديه الآن؟ (Avoid Failure)
                    </div>
                    <h3 className="font-bold text-sm text-white">
                      {topTrajectory.headline}
                    </h3>
                    <p className="text-xs text-white/70 leading-relaxed">
                      {topTrajectory.projectedOutcome}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-bold text-rose-300 block">خطوات التدخل لكسر النمط:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {topTrajectory.preventativeActions.slice(0, 2).map((action, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-[10px] text-indigo-200"
                      >
                        ⚡ {action}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-emerald-950/10 border border-emerald-500/20 text-center flex flex-col items-center justify-center space-y-1.5 text-xs text-emerald-300/80 min-h-[160px]">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <span className="font-bold">درع الوقاية نشط: المسارات الحياتية مستقرة للأيام القادمة.</span>
              </div>
            )}

            {/* 🚀 2. Offensive Radar: What Should I Exploit? */}
            {topOpportunity ? (
              <div className="p-5 rounded-3xl bg-gradient-to-br from-cyan-950/20 via-[#101824] to-[#121217] border border-cyan-500/30 shadow-xl space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-cyan-400" />
                        🚀 قناص الفرص • Leverage {topOpportunity.leverageScore}/100
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/5 text-white/60">
                        جهد: {topOpportunity.effortLevel === 'low' ? 'منخفض 🟢' : topOpportunity.effortLevel === 'medium' ? 'متوسط 🟡' : 'مكثف 🔴'}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-white/50">
                      النافذة: {topOpportunity.horizonDays} أيام
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-mono text-cyan-300/80 font-bold">
                      ما الذي ينبغي اقتناصه الآن؟ (Accelerate Success)
                    </div>
                    <h3 className="font-bold text-sm text-white">
                      {topOpportunity.headline}
                    </h3>
                    <p className="text-xs text-white/70 leading-relaxed">
                      {topOpportunity.expectedUpside}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-bold text-cyan-300 block">خطوة الاختراق السريع (Breakthrough Action):</span>
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-200 font-medium flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{topOpportunity.breakthroughAction}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center space-y-1.5 text-xs text-white/50 min-h-[160px]">
                <Sparkles className="w-6 h-6 text-purple-400" />
                <span>يراقب النظام ثبات عاداتك وطاقتك لفتح نافذة الاختراق القادمة.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Habits & Daily Rituals Bar */}
      {lifeHabits.length > 0 && (
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
              <h2 className="text-base font-black text-white">العادات والطقوس اليومية المستمرة</h2>
            </div>
            <span className="text-xs font-mono text-white/40">قوة التراكم الإيجابي</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lifeHabits.map(habit => (
              <div
                key={habit.id}
                onClick={() => toggleHabit(habit.id)}
                className={`cursor-pointer p-3.5 rounded-2xl border transition-all flex items-center justify-between select-none ${
                  habit.isCompletedToday
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      habit.isCompletedToday
                        ? 'bg-emerald-500 border-emerald-500 text-black'
                        : 'border-white/30'
                    }`}
                  >
                    {habit.isCompletedToday && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${habit.isCompletedToday ? 'line-through opacity-80' : ''}`}>
                      {habit.title}
                    </h4>
                    <span className="text-[10px] text-white/40">
                      {LIFE_DOMAINS[habit.domainId]?.name || 'عام'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  <Flame className="w-3 h-3" />
                  <span>{habit.streak} أيام</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strategic Life Goals Section (Core Feature) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg font-black text-white">بوصلة الأهداف الاستراتيجية الكبرى</h2>
          </div>
          <button
            onClick={() => setActiveTab('lifeos_goals')}
            className="text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
          >
            <span>إدارة جميع الأهداف</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeGoals.map(goal => {
            const domain = LIFE_DOMAINS[goal.domainId];
            return (
              <div
                key={goal.id}
                className="bg-[#121217] border border-white/10 rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:border-white/20 transition-all shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${domain?.badgeColor || 'text-white bg-white/10'}`}>
                      {domain?.name || 'الهدف'}
                    </span>
                    <span className="text-[10px] font-mono text-white/40">
                      {goal.targetDate}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-white leading-relaxed line-clamp-2">
                    {goal.title}
                  </h3>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/50">نسبة التقدم:</span>
                    <span className="font-bold text-indigo-400">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => updateGoalProgress(goal.id, goal.progress + 10)}
                      disabled={goal.progress >= 100}
                      className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/20 transition-colors"
                    >
                      +10% تقدم
                    </button>
                    {goal.progress >= 100 ? (
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> تم الإنجاز
                      </span>
                    ) : (
                      <span className="text-[10px] text-white/40">قيد التنفيذ</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 📜 Life Activity Pulse Widget (Real-time Timeline Feed) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#12121A] to-[#171722] border border-white/10 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base text-white">نبض الأنشطة الحياتية (Life Activity Pulse)</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-white/40 text-xs">أحدث الإنجازات والتسجيلات المباشرة عبر دوائر حياتك</p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('lifeos_timeline')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all self-start sm:self-auto"
          >
            <span>عرض شريط الحياة الكامل</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {recentEvents.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
            {recentEvents.map((evt, idx) => {
              const domain = LIFE_DOMAINS[evt.domainId];
              return (
                <div
                  key={evt.id || idx}
                  onClick={() => evt.metadata?.targetTab && setActiveTab(evt.metadata.targetTab)}
                  className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition-all cursor-pointer group space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] border ${evt.badgeColor || 'bg-white/5 text-white/60'}`}>
                      {domain?.name || evt.domainId}
                    </span>
                    <span className="text-white/40 font-mono text-[10px]">
                      {new Date(evt.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                    {evt.title}
                  </h4>
                  {evt.description && (
                    <p className="text-[11px] text-white/50 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white/5 text-center text-xs text-white/40">
            لا توجد أنشطة مسجلة اليوم بعد. ستظهر فور تفاعلك مع أي دائرة.
          </div>
        )}
      </div>

      {/* Dynamic Life Domains Widget Grid (Only shows active domains) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* DOMAIN: LEARNING & STUDY */}
        {activeDomains.includes('learning') && (
          <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-indigo-500/40 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">التعلم والدراسة</h3>
                  <span className="text-[10px] text-white/40">{subjects.length} مواد مسجلة</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('student_dashboard')}
                className="text-indigo-400 text-xs font-bold hover:underline"
              >
                عرض المقررات
              </button>
            </div>

            <div className="space-y-2">
              {upcomingExams.length > 0 ? (
                upcomingExams.map(ex => (
                  <div key={ex.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                    <span className="font-bold text-white/90">{ex.title}</span>
                    <span className="text-indigo-400 font-mono text-[11px]">{ex.date}</span>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl bg-white/5 text-xs text-white/50 text-center">
                  لا توجد امتحانات قريبة مسجلة
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('student_subjects')}
              className="w-full py-2 rounded-xl text-xs font-bold bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 transition-colors"
            >
              فتح كبسولات المحاضرات والـ Flashcards
            </button>
          </div>
        )}

        {/* DOMAIN: WORK & PROJECTS */}
        {activeDomains.includes('work') && (
          <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-cyan-500/40 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">العمل والمشاريع</h3>
                  <span className="text-[10px] text-white/40">{activeProjects.length} مشاريع نشطة</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('company_dashboard')}
                className="text-cyan-400 text-xs font-bold hover:underline"
              >
                لوحة العمل
              </button>
            </div>

            <div className="space-y-2">
              {activeProjects.length > 0 ? (
                activeProjects.map(proj => (
                  <div key={proj.id} className="p-2.5 rounded-xl bg-white/5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white/90">{proj.name}</span>
                      <span className="text-cyan-400 font-mono">{proj.progress}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${proj.progress}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl bg-white/5 text-xs text-white/50 text-center">
                  جميع المشاريع مكتملة أو لم تبدأ بعد
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('company_projects')}
              className="w-full py-2 rounded-xl text-xs font-bold bg-cyan-600/20 text-cyan-300 hover:bg-cyan-600/30 border border-cyan-500/30 transition-colors"
            >
              إدارة تسليمات المشاريع وفريق العمل
            </button>
          </div>
        )}

        {/* DOMAIN: FAMILY & HOME */}
        {activeDomains.includes('family') && (
          <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-rose-500/40 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">الأسرة والمنزل</h3>
                  <span className="text-[10px] text-white/40">{familyMembers.length} أفراد في العائلة</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('lifeos_family')}
                className="text-rose-400 text-xs font-bold hover:underline"
              >
                دفتر العائلة
              </button>
            </div>

            <div className="space-y-2">
              {pendingFamilyEvents.length > 0 ? (
                pendingFamilyEvents.map(evt => (
                  <div key={evt.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                    <span className="font-bold text-white/90">{evt.title}</span>
                    <span className="text-rose-400 font-mono text-[11px]">{evt.date}</span>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl bg-white/5 text-xs text-white/50 text-center">
                  لا توجد مناسبات أسرية معلقة هذا الأسبوع
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('lifeos_family')}
              className="w-full py-2 rounded-xl text-xs font-bold bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/30 transition-colors"
            >
              إدارة المناسبات والمسؤوليات العائلية
            </button>
          </div>
        )}

        {/* DOMAIN: HEALTH & VITALITY */}
        {activeDomains.includes('health') && (
          <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-emerald-500/40 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">الصحة واللياقة</h3>
                  <span className="text-[10px] text-white/40">الوقود الحيوي ليومك</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('lifeos_health')}
                className="text-emerald-400 text-xs font-bold hover:underline"
              >
                المؤشرات
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-white/50 block">أكواب الماء اليوم:</span>
                <span className="text-xl font-black text-emerald-400 font-mono">{latestHealth.waterCups} / 8</span>
                <button
                  onClick={handleWaterIncrement}
                  className="mt-1 text-[10px] text-emerald-300 hover:text-emerald-200 bg-emerald-500/20 px-2 py-0.5 rounded-md"
                >
                  + كوب
                </button>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-white/50 block">النشاط البدني:</span>
                <span className="text-xl font-black text-teal-400 font-mono">{latestHealth.workoutMinutes} دقيقة</span>
                <span className="text-[10px] text-white/40 block mt-1">كارديو وتمارين</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('lifeos_health')}
              className="w-full py-2 rounded-xl text-xs font-bold bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 border border-emerald-500/30 transition-colors"
            >
              تسجيل قياسات اليوم والنشاط البدني
            </button>
          </div>
        )}

        {/* DOMAIN: FINANCE & WEALTH */}
        {activeDomains.includes('finance') && (
          <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-amber-500/40 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">المالية والثروة</h3>
                  <span className="text-[10px] text-white/40">التدفق والادخار</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('lifeos_finance')}
                className="text-amber-400 text-xs font-bold hover:underline"
              >
                الميزانية
              </button>
            </div>

            <div className="p-3 rounded-xl bg-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60">الدخل الإجمالي:</span>
                <span className="font-bold text-emerald-400 font-mono">{totalIncome.toLocaleString()} ر.س</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60">المصاريف:</span>
                <span className="font-bold text-rose-400 font-mono">{totalExpenses.toLocaleString()} ر.س</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                <span className="text-white/60">المدخرات والاستثمار:</span>
                <span className="font-bold text-amber-400 font-mono">{totalSavings.toLocaleString()} ر.س</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('lifeos_finance')}
              className="w-full py-2 rounded-xl text-xs font-bold bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 border border-amber-500/30 transition-colors"
            >
              تسجيل معاملة مالية وتتبع الأهداف
            </button>
          </div>
        )}

        {/* DOMAIN: SECOND BRAIN / KNOWLEDGE */}
        {activeDomains.includes('knowledge') && (
          <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-fuchsia-500/40 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">بنك المعرفة الشخصي</h3>
                  <span className="text-[10px] text-white/40">{knowledgeNotes.length} ملاحظات محفوظة</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('lifeos_knowledge')}
                className="text-fuchsia-400 text-xs font-bold hover:underline"
              >
                تصفح البنك
              </button>
            </div>

            <div className="space-y-2">
              {knowledgeNotes.slice(0, 2).map(n => (
                <div key={n.id} className="p-2.5 rounded-xl bg-white/5 text-xs">
                  <h4 className="font-bold text-white/90 truncate">{n.title}</h4>
                  <p className="text-[11px] text-white/50 line-clamp-1 mt-0.5">{n.content}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveTab('lifeos_knowledge')}
              className="w-full py-2 rounded-xl text-xs font-bold bg-fuchsia-600/20 text-fuchsia-300 hover:bg-fuchsia-600/30 border border-fuchsia-500/30 transition-colors"
            >
              كتابة فكرة سريعة أو تدوين حكمة
            </button>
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
