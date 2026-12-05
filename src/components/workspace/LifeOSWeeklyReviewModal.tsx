import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Award,
  Target,
  HeartPulse,
  Briefcase,
  Coins,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  Calendar,
  Layers,
  Save,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Moon,
  Droplets,
  Dumbbell,
  Wallet,
  Star,
  Rocket,
  Copy,
  Check,
  CalendarCheck2,
  ShieldCheck,
  Flame,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';
import {
  useLifeGoals,
  useLifeHabits,
  useHealthMetrics,
  useFinanceTransactions,
  useFamilyMembers,
  useFamilyEvents
} from '../../context/LifeOSContext';
import { getStoredEvents } from '../../services/lifeOSTimelineService';
import { calculateAllLifeMetrics } from '../../services/lifeOSAnalyticsService';
import {
  generateWeeklyReviewDraft,
  publishWeeklyReview,
  getPastWeeklyReviews
} from '../../services/lifeOSReviewService';
import { WeeklyReview, LifeMetrics } from '../../types/lifeos';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onReviewPublished?: () => void;
}

export const LifeOSWeeklyReviewModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onReviewPublished
}) => {
  const { user } = useAuth();
  const { lifeGoals } = useLifeGoals();
  const { lifeHabits } = useLifeHabits();
  const { healthMetrics } = useHealthMetrics();
  const { financeTransactions } = useFinanceTransactions();
  const { familyMembers } = useFamilyMembers();
  const { familyEvents } = useFamilyEvents();

  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [reviewDraft, setReviewDraft] = useState<WeeklyReview | null>(null);
  const [reflectionText, setReflectionText] = useState('');
  const [priorities, setPriorities] = useState<string[]>([]);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [planBridgeNotif, setPlanBridgeNotif] = useState(false);
  const [pastReviews, setPastReviews] = useState<WeeklyReview[]>([]);
  const [selectedPastReview, setSelectedPastReview] = useState<WeeklyReview | null>(null);

  // Initialize draft when modal opens
  useEffect(() => {
    if (isOpen && user?.id) {
      const events = getStoredEvents(user.id);
      const { metrics } = calculateAllLifeMetrics(events);
      const draft = generateWeeklyReviewDraft(
        user.id,
        events,
        metrics,
        lifeGoals,
        lifeHabits,
        healthMetrics,
        financeTransactions,
        familyMembers,
        familyEvents
      );

      setReviewDraft(draft);
      setPriorities(draft.nextWeekPriorities);
      setReflectionText(draft.userReflectionNote || '');

      const past = getPastWeeklyReviews(user.id);
      setPastReviews(past);

      // Celebrate opening the weekly review
      confetti({
        particleCount: 45,
        spread: 50,
        origin: { y: 0.6 }
      });
    }
  }, [isOpen, user?.id, lifeGoals, lifeHabits, healthMetrics, financeTransactions, familyMembers, familyEvents]);

  if (!isOpen || !reviewDraft) return null;

  const handlePublish = () => {
    if (!user?.id || !reviewDraft) return;

    const finalReview: WeeklyReview = {
      ...reviewDraft,
      nextWeekPriorities: priorities.filter(p => p.trim().length > 0),
      userReflectionNote: reflectionText.trim(),
      publishedAt: new Date().toISOString()
    };

    publishWeeklyReview(user.id, finalReview);

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.5 }
    });

    if (onReviewPublished) onReviewPublished();
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const handleCopySummary = () => {
    if (!reviewDraft) return;
    const text = `📑 مراجعة الأسبوع ${reviewDraft.weekNumber} (${reviewDraft.year})
🏷️ طابع الأسبوع: ${reviewDraft.weekTheme}
🎯 سرعة الأهداف: ${reviewDraft.goalsSection.goalVelocity}% (${reviewDraft.goalsSection.velocityDelta >= 0 ? '+' : ''}${reviewDraft.goalsSection.velocityDelta}%)
🏃 الصحة: ${reviewDraft.healthSection.avgSleepHours} ساعة نوم • ${reviewDraft.healthSection.workoutSessionsCount} تمارين
💰 المالية: فائض نقدي ${reviewDraft.financeSection.netCashflow >= 0 ? '+' : ''}${reviewDraft.financeSection.netCashflow} EGP
👨‍👩‍👧‍👦 العائلة: ${reviewDraft.familySection.completedEventsCount} مناسبات مكتملة
🌟 أفضل قرار: ${reviewDraft.strategicSection.bestDecision}
⚠️ أكبر خطر: ${reviewDraft.strategicSection.biggestRisk}
🎯 أولوية الأسبوع القادم: ${reviewDraft.strategicSection.nextWeekTopPriority}`;

    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleBridgeToPlan = () => {
    setPlanBridgeNotif(true);
    setTimeout(() => setPlanBridgeNotif(false), 3500);
  };

  const getTrendBadge = (diff: number) => {
    if (diff > 0) {
      return (
        <span className="flex items-center gap-0.5 text-[11px] font-bold font-mono text-emerald-400">
          <TrendingUp className="w-3 h-3" /> +{diff}%
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="flex items-center gap-0.5 text-[11px] font-bold font-mono text-rose-400">
          <TrendingDown className="w-3 h-3" /> {diff}%
        </span>
      );
    }
    return (
      <span className="flex items-center gap-0.5 text-[11px] font-mono text-white/40">
        <Minus className="w-3 h-3" /> مستقر
      </span>
    );
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>دقة عالية ({confidence}%)</span>
        </span>
      );
    }
    if (confidence >= 50) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          <span>دقة متوسطة ({confidence}%)</span>
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/60 border border-white/15 flex items-center gap-1">
        <Info className="w-3 h-3 text-white/40" />
        <span>دقة أولية ({confidence}%)</span>
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-[#111116] border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Header Ribbon */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-indigo-950/50 via-[#151522] to-[#111116]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  WEEKLY LIFE REVIEW V1
                </span>
                <span className="text-white/50 text-xs font-mono">
                  الأسبوع {reviewDraft.weekNumber} • {reviewDraft.year}
                </span>
                {getConfidenceBadge(reviewDraft.reviewConfidence)}
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1 flex items-center gap-2">
                <span>مراجعة الأسبوع والبوصلة الاستراتيجية</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <div className="flex bg-white/5 rounded-2xl p-1 border border-white/10">
              <button
                onClick={() => setActiveTab('create')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'create'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                المراجعة الحالية
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'history'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <span>الأرشيف</span>
                {pastReviews.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                    {pastReviews.length}
                  </span>
                )}
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-2xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {activeTab === 'create' ? (
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin scrollbar-thumb-white/10">
            {/* 🏷️ Week Theme Banner */}
            <div className="p-4 rounded-3xl bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-pink-500/5 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-indigo-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-wide uppercase text-indigo-300/80 block">
                    طابع ورسالة الأسبوع (Week Theme)
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {reviewDraft.weekTheme}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={handleCopySummary}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 border border-white/10"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSummary ? 'تم النسخ!' : 'نسخ الملخص'}</span>
                </button>
              </div>
            </div>

            {/* 🌟 5 CORE DOMAIN REVIEW CARDS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. 🎯 GOALS SECTION */}
              <div className="p-4 rounded-3xl bg-[#15151E] border border-white/10 hover:border-violet-500/40 transition-all space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center font-bold">
                      <Target className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">
                      1. الأهداف وسرعة الإنجاز
                    </h4>
                  </div>
                  {getTrendBadge(reviewDraft.goalsSection.velocityDelta)}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">Goal Velocity</span>
                    <span className="text-xl font-black font-mono text-white">
                      {reviewDraft.goalsSection.goalVelocity}%
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">محطات منجزة</span>
                    <span className="text-xl font-black font-mono text-emerald-400">
                      {reviewDraft.goalsSection.completedMilestonesCount}
                    </span>
                  </div>
                </div>

                {reviewDraft.goalsSection.achievedMilestones.length > 0 ? (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white/40 block">المحطات المحسومة:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {reviewDraft.goalsSection.achievedMilestones.slice(0, 3).map((m, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-lg text-[10px] bg-violet-500/15 text-violet-300 border border-violet-500/25 truncate max-w-[200px]">
                          ✓ {m}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-white/40 italic">
                    تم تسجيل تقدم عام في الأهداف النشطة ({reviewDraft.goalsSection.activeGoalsCount} أهداف قيد التنفيذ).
                  </p>
                )}
              </div>

              {/* 2. 🏃 HEALTH SECTION */}
              <div className="p-4 rounded-3xl bg-[#15151E] border border-white/10 hover:border-emerald-500/40 transition-all space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                      <HeartPulse className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">
                      2. الصحة والاستشفاء البدني
                    </h4>
                  </div>
                  {getTrendBadge(reviewDraft.healthSection.consistencyDelta)}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-2xl bg-white/5 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] text-white/50 mb-0.5">
                      <Moon className="w-3 h-3 text-indigo-400" />
                      <span>متوسط النوم</span>
                    </div>
                    <span className="text-base font-black font-mono text-white">
                      {reviewDraft.healthSection.avgSleepHours} س
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] text-white/50 mb-0.5">
                      <Dumbbell className="w-3 h-3 text-emerald-400" />
                      <span>التمارين</span>
                    </div>
                    <span className="text-base font-black font-mono text-emerald-400">
                      {reviewDraft.healthSection.workoutSessionsCount} جلسات
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] text-white/50 mb-0.5">
                      <Droplets className="w-3 h-3 text-cyan-400" />
                      <span>الماء</span>
                    </div>
                    <span className="text-base font-black font-mono text-cyan-300">
                      {reviewDraft.healthSection.avgWaterCups} ك
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5">
                  <span className="text-white/50">ثبات مؤشر الصحة: <strong className="text-white font-mono">{reviewDraft.healthSection.healthConsistency}%</strong></span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    reviewDraft.healthSection.sleepQualityTrend === 'improved'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : reviewDraft.healthSection.sleepQualityTrend === 'stable'
                      ? 'bg-white/10 text-white/70'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}>
                    {reviewDraft.healthSection.sleepQualityTrend === 'improved' ? 'نوم مريح وممتاز' : reviewDraft.healthSection.sleepQualityTrend === 'stable' ? 'نوم مستقر' : 'تراجع في جودة النوم'}
                  </span>
                </div>
              </div>

              {/* 3. 💰 FINANCE SECTION */}
              <div className="p-4 rounded-3xl bg-[#15151E] border border-white/10 hover:border-amber-500/40 transition-all space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                      <Coins className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">
                      3. المالية والتدفقات النقدية
                    </h4>
                  </div>
                  {getTrendBadge(reviewDraft.financeSection.stabilityDelta)}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">الدخل</span>
                    <span className="text-xs font-black font-mono text-emerald-400 truncate block">
                      +{reviewDraft.financeSection.totalIncome.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">المصروفات</span>
                    <span className="text-xs font-black font-mono text-rose-400 truncate block">
                      -{reviewDraft.financeSection.totalExpenses.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">صافي الفائض</span>
                    <span className={`text-xs font-black font-mono truncate block ${
                      reviewDraft.financeSection.netCashflow >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {reviewDraft.financeSection.netCashflow >= 0 ? '+' : ''}{reviewDraft.financeSection.netCashflow.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5 text-white/60">
                  <span>نسبة الوفر: <strong className="text-white font-mono">{reviewDraft.financeSection.savingsRate}%</strong></span>
                  <span className="truncate max-w-[150px] text-[10px] text-white/40">أكبر بند: {reviewDraft.financeSection.largestExpenseCategory}</span>
                </div>
              </div>

              {/* 4. 👨‍👩‍👧‍👦 FAMILY SECTION */}
              <div className="p-4 rounded-3xl bg-[#15151E] border border-white/10 hover:border-rose-500/40 transition-all space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                      <Users className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">
                      4. العائلة والالتزامات الاجتماعية
                    </h4>
                  </div>
                  {getTrendBadge(reviewDraft.familySection.engagementDelta)}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">مناسبات مكتملة</span>
                    <span className="text-xl font-black font-mono text-emerald-400">
                      {reviewDraft.familySection.completedEventsCount}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 text-center">
                    <span className="text-[10px] text-white/50 block">التزامات معلقة</span>
                    <span className="text-xl font-black font-mono text-amber-400">
                      {reviewDraft.familySection.delayedOrPendingCount}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5 text-white/60">
                  <span>مؤشر الحضور الأسري: <strong className="text-white font-mono">{reviewDraft.familySection.familyEngagement}%</strong></span>
                  <span className="text-[10px] text-white/40">
                    {reviewDraft.familySection.completedEventsCount > 0 ? '✓ تم الوفاء بالواجبات' : 'لا توجد مناسبات مسجلة'}
                  </span>
                </div>
              </div>
            </div>

            {/* 5. 💡 STRATEGIC INSIGHT SYNTHESIS (BEST DECISION, BIGGEST RISK, NEXT WEEK TOP PRIORITY) */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-[#161622] via-[#14141E] to-[#121218] border border-indigo-500/30 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    5. البوصلة الاستراتيجية للأسبوع (Strategic Insight)
                  </h3>
                </div>
                <span className="text-[10px] text-indigo-300 font-mono">
                  مدعومة بمحرك الارتباطات السببية
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* 🌟 Best Decision */}
                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>أفضل قرار هذا الأسبوع</span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed font-medium">
                    {reviewDraft.strategicSection.bestDecision}
                  </p>
                </div>

                {/* ⚠️ Biggest Risk */}
                <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>أكبر خطر مرصود</span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed font-medium">
                    {reviewDraft.strategicSection.biggestRisk}
                  </p>
                </div>

                {/* 🎯 Next Week Top Priority */}
                <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-purple-400 text-xs font-bold">
                    <Target className="w-4 h-4" />
                    <span>أولوية الأسبوع القادم الاستراتيجية</span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed font-medium">
                    {reviewDraft.strategicSection.nextWeekTopPriority}
                  </p>
                </div>
              </div>
            </div>

            {/* 🚀 THE 3 AI-SUGGESTED NEXT WEEK PRIORITIES */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Rocket className="w-4 h-4 text-indigo-400" />
                  <h3 className="font-bold text-xs uppercase tracking-wider text-white">
                    الأولويات الثلاث الذكية المقترحة للأسبوع القادم
                  </h3>
                </div>
                <span className="text-[10px] text-white/40">قابلة للتعديل والتخصيص</span>
              </div>

              <div className="space-y-2.5">
                {reviewDraft.strategicSection.structuredPriorities.map((item, idx) => {
                  const badgeConfig = item.type === 'goal'
                    ? { bg: 'bg-violet-500/20 text-violet-300 border-violet-500/30', label: '🎯 مسار الأهداف' }
                    : item.type === 'risk'
                    ? { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/30', label: '⚠️ تحييد الخطر' }
                    : { bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', label: '🚀 اقتناص فرصة' };

                  return (
                    <div key={idx} className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className={`px-2 py-0.5 rounded-md font-bold border ${badgeConfig.bg}`}>
                          {badgeConfig.label}
                        </span>
                        <span className="text-white/40">{item.source}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-xl bg-white/10 text-white font-bold font-mono text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={priorities[idx] !== undefined ? priorities[idx] : item.title}
                          onChange={e => {
                            const updated = [...priorities];
                            updated[idx] = e.target.value;
                            setPriorities(updated);
                          }}
                          className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-indigo-500 text-xs text-white outline-none transition-colors"
                          placeholder={`أولوية الأسبوع ${idx + 1}...`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ✍️ Personal Reflection */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-white/80 flex items-center justify-between">
                <span>تأمل وخاطرة شخصية لهذا الأسبوع (Personal Reflection):</span>
                <span className="text-[10px] text-white/40 font-normal">اختياري وتوثيقي</span>
              </label>
              <textarea
                value={reflectionText}
                onChange={e => setReflectionText(e.target.value)}
                placeholder="ما هو الدرس الأهم الذي خرجت به هذا الأسبوع؟ وما العادة أو القرار الذي تريد ترسيخه في الأسبوع القادم؟"
                rows={2}
                className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus:border-indigo-500 text-xs text-white outline-none resize-none transition-colors"
              />
            </div>

            {planBridgeNotif && (
              <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 text-xs text-indigo-200 animate-fadeIn flex items-center gap-2">
                <CalendarCheck2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>تم تجهيز الأولويات الثلاث كركائز لخطة الأسبوع القادم بنجاح (Executive Planning Ready).</span>
              </div>
            )}
          </div>
        ) : (
          /* Archive Tab */
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 scrollbar-thin scrollbar-thumb-white/10">
            {pastReviews.length > 0 ? (
              <div className="space-y-3">
                {pastReviews.map(rev => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <Award className="w-4 h-4 text-indigo-400" />
                        <h4 className="font-bold text-sm text-white">
                          مراجعة الأسبوع {rev.weekNumber} ({rev.year})
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {rev.weekTheme || 'مراجعة أسبوعية'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {getConfidenceBadge(rev.reviewConfidence || 80)}
                        <span className="text-[10px] font-mono text-white/40">
                          {new Date(rev.publishedAt).toLocaleDateString('ar-EG')}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed">
                      {rev.topInsightHeadline}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      <div className="p-2 rounded-xl bg-white/5 text-center text-[10px]">
                        <span className="text-white/40 block">الأهداف</span>
                        <span className="font-bold text-white font-mono">{rev.metrics.goalVelocity}%</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white/5 text-center text-[10px]">
                        <span className="text-white/40 block">الصحة</span>
                        <span className="font-bold text-emerald-400 font-mono">{rev.metrics.healthConsistency}%</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white/5 text-center text-[10px]">
                        <span className="text-white/40 block">المالية</span>
                        <span className="font-bold text-amber-400 font-mono">{rev.metrics.financialStability}%</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white/5 text-center text-[10px]">
                        <span className="text-white/40 block">الأسرة</span>
                        <span className="font-bold text-rose-400 font-mono">{rev.metrics.familyEngagement}%</span>
                      </div>
                    </div>

                    {rev.userReflectionNote && (
                      <div className="p-2.5 rounded-xl bg-white/5 text-[11px] text-white/60 italic border-t border-white/5">
                        "{rev.userReflectionNote}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-16 text-center text-xs text-white/40 space-y-2">
                <Award className="w-10 h-10 text-white/20 mx-auto" />
                <p>لم يتم أرشفة أي مراجعات أسبوعية سابقة بعد. ستظهر مراجعاتك المعتمدة هنا تباعاً.</p>
              </div>
            )}
          </div>
        )}

        {/* Footer Ribbon */}
        {activeTab === 'create' && (
          <div className="p-4 sm:p-5 border-t border-white/10 bg-[#111116] flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBridgeToPlan}
              className="flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200 transition-colors self-start sm:self-auto"
            >
              <CalendarCheck2 className="w-4 h-4 text-indigo-400" />
              <span>تحويل الأولويات إلى خطة الأسبوع القادم</span>
            </button>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-bold text-xs transition-colors"
              >
                إغلاق
              </button>

              <button
                type="button"
                onClick={handlePublish}
                className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-black text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex-1 sm:flex-none"
              >
                <Save className="w-4 h-4" />
                <span>اعتماد ونشر مراجعة الأسبوع (Publish Review)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
