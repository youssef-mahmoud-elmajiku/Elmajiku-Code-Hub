import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X,
  Sparkles,
  Send,
  Loader2,
  Trash2,
  Bot,
  User,
  Copy,
  CheckCircle2,
  GraduationCap,
  Building2,
  Share2,
  Code2,
  Lightbulb,
  HeartPulse,
  Coins,
  Users,
  CalendarDays,
  Target,
  Brain,
  Rocket,
  PauseCircle,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LIFE_DOMAINS, LIFE_PERSONAS } from '../../types/lifeos';
import { getStoredEvents } from '../../services/lifeOSTimelineService';
import { calculateAllLifeMetrics } from '../../services/lifeOSAnalyticsService';
import { evaluateAllTrajectories } from '../../services/lifeOSPredictiveEngine';
import { evaluateAllOpportunities } from '../../services/lifeOSOpportunityEngine';
import { synthesizeDecisionCompression } from '../../services/lifeOSCausalEngine';
import { calculateProjectedLifeScore } from '../../services/lifeOSProjectedScoreEngine';
import { synthesizeExecutiveDirective } from '../../services/lifeOSExecutiveCoachService';
import { getPastWeeklyReviews } from '../../services/lifeOSReviewService';
import { safeApiFetch } from '../../services/api';

export const UnifiedAIAssistantModal: React.FC = () => {
  const {
    isAiAdvisorOpen,
    setIsAiAdvisorOpen,
    user,
    userProfile,
    lifeGoals,
    lifeHabits,
    familyMembers,
    familyEvents,
    healthMetrics,
    financeTransactions,
    subjects,
    exams,
    projects,
    studentTasks
  } = useApp();

  const personaConfig = userProfile?.persona ? LIFE_PERSONAS[userProfile.persona] : null;
  const personaTitle = personaConfig ? personaConfig.title : 'مستخدم LifeOS';

  const [isExecutiveCardExpanded, setIsExecutiveCardExpanded] = useState(true);

  // 👑 Synthesize Phase 9 Executive Directive
  const executiveDirective = useMemo(() => {
    try {
      const allEvents = user?.id ? getStoredEvents(user.id) : [];
      const { metrics } = calculateAllLifeMetrics(allEvents);
      const trajectories = evaluateAllTrajectories(allEvents, metrics, lifeGoals, financeTransactions);
      const opportunities = evaluateAllOpportunities(allEvents, metrics, lifeGoals, lifeHabits, healthMetrics, {}, financeTransactions, familyMembers, familyEvents);
      const causalResult = synthesizeDecisionCompression({
        risks: trajectories,
        opportunities,
        metrics,
        events: allEvents,
        goals: lifeGoals,
        habits: lifeHabits,
        healthMetrics
      });
      const projectedScore = calculateProjectedLifeScore({
        metrics,
        risks: trajectories,
        opportunities,
        causalResult,
        horizonDays: 14
      });

      return synthesizeExecutiveDirective({
        metrics,
        risks: trajectories,
        opportunities,
        goals: lifeGoals,
        habits: lifeHabits,
        projectedLifeScore: projectedScore,
        causalResult,
        directiveType: 'daily',
        horizonDays: 3
      });
    } catch (e) {
      console.error('Failed to synthesize Executive Directive in modal:', e);
      return null;
    }
  }, [user?.id, lifeGoals, lifeHabits, healthMetrics, financeTransactions]);

  const [messages, setMessages] = useState<Array<{ id: string; role: 'user' | 'assistant'; text: string; timestamp: string }>>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `مرحباً بك ${user?.name ? user.name.split(' ')[0] : 'صديقي'} 👋! أنا مستشارك الشخصي الشامل في **LifeOS AI**.\n\nأنا أعرفك بعمق وأتابع نبض دوائر حياتك:\n• **دورك في الحياة:** ${personaTitle}\n• **الأهداف الكبرى:** لديك ${lifeGoals.filter(g => g.status === 'active').length} أهداف استراتيجية قيد التنفيذ.\n• **العادات والطقوس:** تتبع ${lifeHabits.length} عادات يومية.\n• **الأسرة والصحة والمال والعمل:** كل مواعيدك والتزاماتك حاضرة في ذاكرتي.\n\nجرّب أن تطلب مني: *"نظملي الأسبوع الجاي"* أو *"ماذا يجب أن أفعل وأتجاهل الآن؟"* كيف أخدمك الآن؟`,
      timestamp: 'الآن'
    }
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Dynamic quick prompts adapted to the user's persona and active domains
  const quickPrompts = useMemo(() => {
    const list = [
      {
        label: '🎯 اعتمد هذا التوجيه التنفيذي اليوم',
        icon: Target,
        prompt: 'أنا أعتمد التوجيه التنفيذي الصادر لليوم. فصّل لي خطوات تطبيق القرار التنفيذي الأعلى أثراً بدقة، وتأكد من تجميد المهام التي حددتها لي لحماية طاقتي الذهنية.'
      },
      {
        label: '⏸ اشرح لي لماذا أجمد هذه المهام؟',
        icon: PauseCircle,
        prompt: 'لماذا نصحتني بتجميد هذه المهام والعادات بالتحديد؟ اشرح لي منطق معادلة (الأثر ÷ الجهد) وكيف يحرر ذلك تركيزي لحجر الدومينو الأكبر.'
      },
      {
        label: `📈 قفزة الـ +${executiveDirective?.quantifiedImpact.leverageSwing || 15} نقطة بالمحاكاة`,
        icon: Rocket,
        prompt: `اشرح لي بالأرقام كيف سترفع خطة التدخل التنفيذي مؤشر جودة حياتي بفارق +${executiveDirective?.quantifiedImpact.leverageSwing || 15} نقطة وما هي الخطوة الأولى الملموسة الآن؟`
      },
      {
        label: 'نظملي خطة الأسبوع القادم بتوازن',
        icon: CalendarDays,
        prompt: 'نظملي خطة متوازنة وشاملة للأسبوع القادم، توزع وقتي بين أهدافي الكبرى، ومسؤوليات العمل، والتزامات أسرتي، وعاداتي الصحية والرياضة.'
      },
      {
        label: 'مراجعة أهدافي واقتراح تسريع الإنجاز',
        icon: Target,
        prompt: 'ألقِ نظرة على أهدافي الاستراتيجية المسجلة حالياً، وقيّم سرعة إنجازي واقترح 3 خطوات فورية للـ 30 يوماً القادمة.'
      },
      {
        label: 'استعادة التوازن والتغلب على التشتت',
        icon: Lightbulb,
        prompt: 'أشعر ببعض الضغط والتشتت بين المسؤوليات، كيف أرتب أولوياتي اليوم وأستعيد طاقتي وهدوئي النفسي؟'
      },
      {
        label: 'تحليل الوضع المالي والإنفاق',
        icon: Coins,
        prompt: 'راجع تدفقي المالي والمصاريف والمدخرات، واقترح لي خطة لترشيد النفقات وزيادة صندوق الطوارئ والادخار.'
      }
    ];

    return list;
  }, [userProfile?.persona, executiveDirective?.quantifiedImpact.leverageSwing]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isAiAdvisorOpen) {
      scrollToBottom();
    }
  }, [messages, isAiAdvisorOpen]);

  const [routedContextBadge, setRoutedContextBadge] = useState<{ name: string; icon: string } | null>(null);

  // 🧠 Context Router: Dynamically routes and prunes context to avoid token bloat and hallucination
  const routeLifeOSContext = (query: string): { categoryName: string; categoryIcon: string; contextText: string } => {
    const q = query.toLowerCase();

    const isFinance = /مصاريف|دخل|فلوس|ميزانية|ادخار|فاتورة|تسعير|تكلفة|أرباح|مال|finance|budget|money|invoice/.test(q);
    const isPlanning = /نظملي|أسبوع|يومي|جدول|مواعيد|امتحان|وقت|بكرة|اليوم|calendar|schedule|week|plan/.test(q);
    const isHealth = /صحة|رياضة|تمرين|ماء|نوم|وزن|طاقة|تعب|إرهاق|كارديو|health|workout|sleep/.test(q);
    const isFamily = /أسرة|عائلة|أبناء|بيت|مناسبة|أطفال|زوج|ولد|بنت|منزل|family|home/.test(q);
    const isStudy = /مذاكرة|محاضرة|امتحان|مادة|شرح|واجب|جامعة|كورس|study|exam|lecture/.test(q);
    const isWork = /مشروع|كود|برمجة|عميل|تسليم|فريق|شركة|project|code|client/.test(q);
    const isOverwhelmed = /مشتت|أولوياتي|توازن|ضغط|مش عارف|تائه|focus|overwhelmed|balance/.test(q);

    let categoryName = 'سياق تنفيذي شامل';
    let categoryIcon = '🌐';
    const sections: string[] = [
      `=== بطاقة المستخدم (LifeOS Identity) ===`,
      `- الاسم: ${user?.name || 'صديقي'}`,
      `- الدور والشخصية: ${personaTitle}`
    ];

    if (isFinance) {
      categoryName = 'المالية والثروة';
      categoryIcon = '💰';
      const totalInc = financeTransactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
      const totalExp = financeTransactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
      const totalSav = financeTransactions.filter(t => t.type === 'savings').reduce((a, b) => a + b.amount, 0);
      sections.push(
        `\n[سياق موجه: الدائرة المالية]`,
        `- إجمالي الدخل: ${totalInc.toLocaleString()} ر.س`,
        `- إجمالي المصاريف: ${totalExp.toLocaleString()} ر.س`,
        `- صافي التدفق: ${(totalInc - totalExp).toLocaleString()} ر.س`,
        `- مخصص الادخار والاستثمار: ${totalSav.toLocaleString()} ر.س`,
        `- الأهداف المالية: ${lifeGoals.filter(g => g.domainId === 'finance').map(g => `${g.title} (${g.progress}%)`).join('; ') || 'لا توجد أهداف مالية خاصة'}`
      );
    } else if (isPlanning) {
      categoryName = 'التخطيط والتقويم الموحد';
      categoryIcon = '📅';
      const upcomingDeadlines = [
        ...exams.map(e => `امتحان: ${e.title} (${e.date})`),
        ...projects.flatMap(p => p.milestones?.filter(m => m.status !== 'completed').map(m => `تسليم محطة: ${p.name} - ${m.title} (${m.dueDate})`) || []),
        ...familyEvents.filter(e => !e.isCompleted).map(e => `موعد عائلي: ${e.title} (${e.date})`),
        ...studentTasks.filter(t => t.status !== 'done').slice(0, 3).map(t => `واجب: ${t.title} (${t.deadline})`)
      ];
      sections.push(
        `\n[سياق موجه: التخطيط والمواعيد القادمة]`,
        `- الأهداف النشطة الأهم: ${lifeGoals.slice(0, 3).map(g => `${g.title} (${g.progress}%)`).join('; ')}`,
        `- العادات اليومية المستمرة: ${lifeHabits.map(h => `${h.title} (سلسلة ${h.streak} أيام)`).join('; ')}`,
        `- المواعيد والتسليمات القادمة: ${upcomingDeadlines.slice(0, 6).join(' | ') || 'لا توجد مواعيد ضاغطة'}`
      );
    } else if (isHealth) {
      categoryName = 'الصحة واللياقة';
      categoryIcon = '🏃‍♂️';
      const latestHealth = healthMetrics[0];
      sections.push(
        `\n[سياق موجه: الدائرة الصحية والبدنية]`,
        latestHealth
          ? `- قياسات اليوم: ماء (${latestHealth.waterCups}/8 أكواب)، رياضة (${latestHealth.workoutMinutes} دقيقة)، نوم (${latestHealth.sleepHours} ساعات)، مزاج (${latestHealth.mood})`
          : `- قياسات الصحة: قيد التتبع اليومي`,
        `- العادات الصحية النشطة: ${lifeHabits.filter(h => h.domainId === 'health').map(h => `${h.title} (سلسلة ${h.streak} أيام)`).join('; ') || 'شرب الماء والرياضة'}`
      );
    } else if (isFamily) {
      categoryName = 'الأسرة والمنزل';
      categoryIcon = '👨‍👩‍👧‍👦';
      sections.push(
        `\n[سياق موجه: دائرة الأسرة والبيت]`,
        `- أفراد العائلة (${familyMembers.length}): ${familyMembers.map(m => `${m.name} (${m.role})`).join(', ')}`,
        `- المناسبات والالتزامات الأسرية: ${familyEvents.filter(e => !e.isCompleted).map(e => `${e.title} في ${e.date}`).join('; ') || 'لا توجد التزامات معلقة'}`
      );
    } else if (isStudy) {
      categoryName = 'التعلم والمقررات';
      categoryIcon = '🎓';
      sections.push(
        `\n[سياق موجه: الدراسة والامتحانات]`,
        `- المواد المسجلة: ${subjects.map(s => s.name).join(', ')}`,
        `- الامتحانات القادمة: ${exams.map(e => `${e.title} في ${e.date}`).join(', ') || 'لا توجد امتحانات قريبة'}`
      );
    } else if (isWork) {
      categoryName = 'العمل والمشاريع';
      categoryIcon = '💼';
      sections.push(
        `\n[سياق موجه: المشاريع والعمل]`,
        `- المشاريع الحالية: ${projects.map(p => `${p.name} (إنجاز ${p.progress}%)`).join(', ')}`
      );
    } else if (isOverwhelmed) {
      categoryName = 'إدارة الأولويات والتوازن';
      categoryIcon = '🧘‍♂️';
      sections.push(
        `\n[سياق موجه: استعادة التوازن والتركيز]`,
        `- أهم 2 أهداف استراتيجية: ${lifeGoals.slice(0, 2).map(g => g.title).join('; ')}`,
        `- العادات اليومية لليوم: ${lifeHabits.map(h => `${h.title}: ${h.isCompletedToday ? 'تمت' : 'متبقية'}`).join('; ')}`,
        `- قاعدة التوازن: وجّه المستخدم للتركيز على مهمة واحدة جوهرية، وحثه على التنفس والراحة البدنية.`
      );
    } else {
      categoryName = 'ملخص تنفيذي موجز';
      categoryIcon = '🌐';
      sections.push(
        `\n[سياق تنفيذي موجز]`,
        `- الأهداف الأهم: ${lifeGoals.slice(0, 2).map(g => `${g.title} (${g.progress}%)`).join('; ')}`,
        `- العادات: ${lifeHabits.length} عادات مستمرة`,
        `- دوائر الحياة المفعلة: ${(userProfile?.activeDomains || []).map(d => LIFE_DOMAINS[d]?.name || d).join(', ')}`
      );
    }

    // 🔮 Forward-Looking Proactive Advisor: Inject Predictive Trajectory & Weekly Priorities
    if (user?.id) {
      try {
        const allEvents = getStoredEvents(user.id);
        const { metrics } = calculateAllLifeMetrics(allEvents);
        const trajectories = evaluateAllTrajectories(allEvents, metrics, lifeGoals, financeTransactions);
        const pastReviews = getPastWeeklyReviews(user.id);
        const latestReview = pastReviews[0];

        // 🧠 Causal Intelligence & Decision Compression (Phase 7)
        const opportunities = evaluateAllOpportunities(allEvents, metrics, lifeGoals, lifeHabits, healthMetrics, {}, financeTransactions, familyMembers, familyEvents);
        const causalResult = synthesizeDecisionCompression({
          risks: trajectories,
          opportunities,
          metrics,
          events: allEvents,
          goals: lifeGoals,
          habits: lifeHabits,
          healthMetrics
        });

        if (causalResult.rootCauseInsight) {
          const rc = causalResult.rootCauseInsight;
          sections.push(
            `\n[🧠 التقييم السببي التنفيذي وحجر الدومينو الأكبر (Decision Compression Engine)]`,
            `- العامل الجذري الأكبر (Primary Root Driver): ${rc.primaryDriver.name} (Domino Score: ${rc.dominoScore}/100 - ثقل التأثير الشبكي ${rc.primaryDriver.influenceWeight}%)`,
            `- التحليل التفسيري (Why is it happening?): يربط بين ${rc.dominoCount} مسارات ومخاطر نشطة: ${rc.affectedTrajectories.join('; ')}`,
            `- القرار والتدخل التنفيذي الواحد الأعلى أثراً (Single Master Action): ${rc.recommendedIntervention}`,
            `- الأثر التراكمي المتوقع: ${rc.expectedSynergyImpact}`
          );
        }

        // 🚀 Projected Life Score & Counterfactual Simulation (Phase 8)
        const projectedScore = calculateProjectedLifeScore({
          metrics,
          risks: trajectories,
          opportunities,
          causalResult,
          horizonDays: 14
        });

        sections.push(
          `\n[🚀 طبقة التوجيه الكمي للمستقبل ومحاكاة القرارات (Projected Life Score & Counterfactual Simulation)]`,
          `- المؤشر الحالي (Current Score): ${projectedScore.currentScore}/100`,
          `- المسار المتوقع بدون تدخل (Status Quo): ${projectedScore.projectedScore}/100 (فارق: ${projectedScore.netDelta > 0 ? `+${projectedScore.netDelta}` : projectedScore.netDelta} نقطة خلال 14 يوماً)`,
          `- المسار المتوقع مع تنفيذ التدخل التنفيذي (Optimal Intervention): ${projectedScore.optimalScore}/100 (+${projectedScore.optimalScore - projectedScore.currentScore} نقطة)`,
          `- الفارق الحاسم للقرار (The Decisive Leverage Swing): +${projectedScore.leverageSwing} نقطة جودة حياة يحسمها قرار واحد!`,
          `- عوامل تشكيل المسار (Trajectory Drivers): ${projectedScore.trajectoryDrivers.slice(0, 3).map(d => `${d.name} (${d.contribution > 0 ? `+${d.contribution}` : d.contribution} pts)`).join('; ')}`,
          `- إيضاح سببي: ${projectedScore.explainabilityScore}% • موثوقية: ${projectedScore.confidenceScore}%`,
          `- توجيه للمستشار (Adaptive Executive Coach): عندما يسألك المستخدم عن وضعه العام، أو أولوياته، أو مسار حياته، تحدّث بلغة الأرقام والمحاكاة المقابلة: وضّح له رقمه الحالي، وإلى أين ينحدر أو يصعد مساره إذا لم يتخذ إجراء، وما هو الفارق الحاسم بالنقاط (+${projectedScore.leverageSwing} نقطة) الذي سيحققه بالقرار التنفيذي الأعلى أثراً.`
        );

        // 👑 Phase 9: Adaptive Executive Directive (Chief of Staff Mode)
        if (executiveDirective) {
          sections.push(
            `\n[👑 توجيه القيادة التنفيذي المعتمد (Executive Directive - Chief of Staff Mode)]`,
            `- العنوان: ${executiveDirective.headline}`,
            `- ما يهم الآن (What Matters Now): ${executiveDirective.whatMattersNow.title} (حجر الدومينو: ${executiveDirective.whatMattersNow.dominoScore}/100)`,
            `- ما يجب تجميده فوراً (What To Ignore Engine): ${executiveDirective.whatToIgnore.map(it => `${it.title} [تجميد ${it.freezeDurationDays} أيام - يوفر: ${it.energySavedImpact}]`).join('; ')}`,
            `- القرار التنفيذي الأعلى أثراً (Single Best Action): ${executiveDirective.singleBestAction.title} (الوقت المقدر: ${executiveDirective.singleBestAction.estimatedMinutes} دقيقة)`,
            `- الأثر القيادي المحسوب: من ${executiveDirective.quantifiedImpact.statusQuoScore} إلى ${executiveDirective.quantifiedImpact.optimalScore} (+${executiveDirective.quantifiedImpact.leverageSwing} نقطة فارق حاسم)`,
            `- توجيه للمستشار (Executive Operating System): لا تقدم قوائم نصائح مشتتة أو عامة. تحدث كمدير مكتب تنفيذي محترف: وجّه المستخدم لتطبيق هذا القرار الواحد الأعلى أثراً، وأكد عليه ضرورة تجميد الأنشطة الثانوية المحددة لحماية طاقته وكسر حجر الدومينو السلبي.`
          );
        }

        if (trajectories.length > 0) {
          const topTraj = trajectories[0];
          sections.push(
            `\n[🔮 إنذار استباقي من رادار التوقعات (Predictive Radar)]`,
            `- الخطر المرصود: ${topTraj.headline} (احتمال ${topTraj.probability}% خلال ${topTraj.horizonDays} أيام)`,
            `- السيناريو المتوقع: ${topTraj.projectedOutcome}`,
            `- خطوات كسر النمط: ${topTraj.preventativeActions.join('; ')}`
          );
        }

        if (latestReview && latestReview.nextWeekPriorities.length > 0) {
          sections.push(
            `\n[📑 أولويات مراجعة الأسبوع ${latestReview.weekNumber}]`,
            `- الأولويات المعتمدة: ${latestReview.nextWeekPriorities.join('; ')}`
          );
        }
      } catch (e) {
        console.warn('Failed to inject predictive context to AI:', e);
      }
    }

    return {
      categoryName,
      categoryIcon,
      contextText: sections.join('\n')
    };
  };

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim() || isLoading) return;

    const newMsgId = `usr-${Date.now()}`;
    const userMsg = {
      id: newMsgId,
      role: 'user' as const,
      text: userText.trim(),
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const routed = routeLifeOSContext(userText);
    setRoutedContextBadge({ name: routed.categoryName, icon: routed.categoryIcon });

    try {
      const response = await safeApiFetch<{ reply?: string }>('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.concat(userMsg).map(m => ({ role: m.role, content: m.text })),
          context: routed.contextText
        })
      });

      const assistantText = response.data?.reply || (response.ok ? 'تم استلام استفسارك، ولكن تعذر معالجة الرد حالياً.' : (response.error || 'خدمة الذكاء الاصطناعي غير متصلة حالياً بالسيرفر.'));

      setMessages(prev => [
        ...prev,
        {
          id: `ast-${Date.now()}`,
          role: 'assistant',
          text: assistantText,
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'عذراً، حدث خطأ أثناء الاتصال بنموذج الذكاء الاصطناعي. يرجى التأكد من الاتصال والمحاولة ثانية.',
          timestamp: 'الآن'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAiAdvisorOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="bg-[#101015] border border-white/10 rounded-3xl w-full max-w-3xl h-[85vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Brain className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base text-white">
                  مستشار الحياة الشامل (LifeOS AI)
                </h3>
                {personaConfig && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {personaConfig.icon} {personaConfig.title}
                  </span>
                )}
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-xs text-white/50">
                مستشارك الشخصي العارف ببياناتك وأهدافك ومواعيدك لموازنة وتطوير حياتك
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm('هل تريد مسح سجل المحادثة والبدء من جديد؟')) {
                  setMessages(prev => [prev[0]]);
                }
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
              title="مسح المحادثة"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsAiAdvisorOpen(false)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 👑 PINNED EXECUTIVE DIRECTIVE CARD (Phase 9: Chief of Staff Layer) */}
        {executiveDirective && (
          <div className="border-b border-white/10 bg-gradient-to-b from-indigo-950/40 via-[#12111A] to-[#0A0A0E] shrink-0 transition-all">
            {/* Header / Summary Bar */}
            <div className="p-3 sm:px-5 flex items-center justify-between gap-2 border-b border-white/5">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-amber-500/20">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className="text-xs font-black text-white truncate">
                    التوجيه التنفيذي المعتمد (Executive Directive)
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    أفق {executiveDirective.directiveHorizonDays} أيام
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-black">
                    SWING: +{executiveDirective.quantifiedImpact.leverageSwing} pts
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline text-[10px] font-mono text-white/50">
                  ثقة {executiveDirective.confidenceScore}% • إيضاح {executiveDirective.explainabilityScore}%
                </span>
                <button
                  onClick={() => setIsExecutiveCardExpanded(prev => !prev)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors flex items-center gap-1 text-[11px]"
                  title={isExecutiveCardExpanded ? 'طي بطاقة التوجيه' : 'عرض تفاصيل التوجيه'}
                >
                  <span className="hidden sm:inline text-[10px]">{isExecutiveCardExpanded ? 'طي' : 'تفاصيل'}</span>
                  {isExecutiveCardExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Expanded Detailed View */}
            {isExecutiveCardExpanded && (
              <div className="p-3 sm:p-5 max-h-[36vh] overflow-y-auto space-y-3.5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Pillar 1: 🎯 What Matters Now */}
                  <div className="p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[11px] font-black text-indigo-400 flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5" />
                          ما يهم الآن (What Matters Now)
                        </span>
                        <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                          دومينو: {executiveDirective.dominoScore}/100
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white leading-snug">
                        {executiveDirective.whatMattersNow.title}
                      </h4>
                      <p className="text-[11px] text-white/70 mt-1 leading-relaxed">
                        {executiveDirective.whatMattersNow.rationale}
                      </p>
                    </div>
                  </div>

                  {/* Pillar 3: ⚡ Single Best Action */}
                  <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[11px] font-black text-emerald-400 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5" />
                          القرار التنفيذي الأعلى أثراً (Single Best Action)
                        </span>
                        <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          ⏱ {executiveDirective.singleBestAction.estimatedMinutes} دقيقة
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-emerald-100 leading-snug">
                        {executiveDirective.singleBestAction.title}
                      </h4>
                      <p className="text-[11px] text-emerald-200/70 mt-1 leading-relaxed">
                        {executiveDirective.singleBestAction.instructions}
                      </p>
                    </div>

                    <button
                      onClick={() => handleSendMessage(`أنا أعتمد القرار التنفيذي: "${executiveDirective.singleBestAction.title}". فصّل لي خطوات البدء فوراً وتأكد من تجميد المهام المشتتة.`)}
                      className="mt-2 w-full py-1.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span>اعتمد وابدأ التنفيذ الآن</span>
                      <ArrowRight className="w-3 h-3 rotate-180" />
                    </button>
                  </div>
                </div>

                {/* Pillar 2: ⏸ What To Ignore Engine (ما يجب تجميده فوراً) */}
                <div className="p-3.5 rounded-2xl bg-amber-500/[0.04] border border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                      <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
                      ما يجب تجميده فوراً (What To Ignore Engine - حماية الطاقة الذهنية)
                    </span>
                    <span className="text-[10px] font-mono text-amber-300/80 bg-amber-500/10 px-2 py-0.5 rounded">
                      {executiveDirective.whatToIgnore.length} عناصر مجمدة
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    {executiveDirective.whatToIgnore.map((item, idx) => (
                      <div key={item.id || idx} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                            {item.category}
                          </span>
                          <span className="text-[10px] font-mono text-white/50">
                            تجميد {item.freezeDurationDays} أيام
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-white/90 leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[10px] text-white/60 leading-tight">
                          {item.rationale}
                        </p>
                        <p className="text-[9px] text-emerald-400 font-mono pt-1">
                          ⚡ {item.energySavedImpact}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pillar 4: 📈 Quantified Future Guidance Summary */}
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-white/50 text-[11px]">المحاكاة المستقبلية:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-white/40 font-mono">الحالي: {executiveDirective.quantifiedImpact.currentScore}</span>
                      <span className="text-white/30">→</span>
                      <span className="text-rose-400 font-mono">دون تدخل: {executiveDirective.quantifiedImpact.statusQuoScore}</span>
                      <span className="text-white/30">→</span>
                      <span className="text-emerald-400 font-mono font-bold">بتنفيذ القرار: {executiveDirective.quantifiedImpact.optimalScore}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-black">
                      فارق حاسم: +{executiveDirective.quantifiedImpact.leverageSwing} نقطة
                    </span>
                    <span className="text-[10px] text-white/50 font-mono">
                      (خفض {executiveDirective.quantifiedImpact.risksMitigatedCount} مخاطر)
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#0A0A0E]">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[82%] rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-600/20'
                    : 'bg-[#15151C] text-white/90 border border-white/10 rounded-bl-none shadow-lg'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2 pb-1 border-b border-white/10 text-[11px] opacity-80">
                  <div className="flex items-center gap-1.5 font-bold">
                    {msg.role === 'user' ? (
                      <>
                        <User className="w-3.5 h-3.5" />
                        <span>{user?.name || 'أنت'}</span>
                      </>
                    ) : (
                      <>
                        <Brain className="w-3.5 h-3.5 text-indigo-400" />
                        <span>LifeOS AI Advisor</span>
                      </>
                    )}
                  </div>
                  <span className="font-mono text-[10px] opacity-60">{msg.timestamp}</span>
                </div>

                <div className="whitespace-pre-line font-sans prose prose-invert prose-xs max-w-none">
                  {msg.text}
                </div>

                {msg.role === 'assistant' && (
                  <div className="pt-2 mt-2 border-t border-white/5 flex items-center justify-end">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(msg.text);
                        alert('تم نسخ الرد إلى الحافظة!');
                      }}
                      className="text-[11px] text-white/40 hover:text-indigo-300 flex items-center gap-1 font-mono transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      <span>نسخ الإجابة</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex flex-col items-end gap-1.5">
              {routedContextBadge && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 animate-pulse">
                  <span>{routedContextBadge.icon}</span>
                  <span>موجه السياق الذكي (Context Router): تم حصر وتوجيه سياق ({routedContextBadge.name})</span>
                </div>
              )}
              <div className="bg-[#15151C] border border-white/10 p-4 rounded-3xl text-xs text-white/70 flex items-center gap-2.5 shadow-lg">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                <span>LifeOS AI يحلل سياق {routedContextBadge ? routedContextBadge.name : 'حياتك'} ويصيغ خطة متوازنة...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Carousel */}
        {messages.length <= 2 && (
          <div className="p-3 bg-[#0F0F14] border-t border-white/10 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              <span className="text-[11px] font-bold text-white/40 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                مقترحات سياقية:
              </span>
              {quickPrompts.map((qp, idx) => {
                const Icon = qp.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(qp.prompt)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/40 text-white/80 text-xs font-semibold transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{qp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 border-t border-white/10 bg-[#0F0F14]">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="اطلب تنظيم أسبوعك، استشارة في أهدافك، أو موازنة وقتك مع أسرتك..."
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-indigo-500 shadow-inner"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">إرسال</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
