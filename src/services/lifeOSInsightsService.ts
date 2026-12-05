import { LifeEvent, LifeMetrics, CorrelationFinding, LifeInsight, LifeDomainId } from '../types/lifeos';
import { recordLifeEvent, getStoredEvents } from './lifeOSTimelineService';

/**
 * 💡 AI Insights Generator
 * Translates structured `CorrelationFinding` objects and `LifeMetrics` into rich, actionable Arabic insights.
 */
export function generateLifeInsights(
  findings: CorrelationFinding[],
  metrics: LifeMetrics
): LifeInsight[] {
  const insights: LifeInsight[] = [];
  const now = new Date().toISOString();

  // 1. Convert Correlation Findings to Insights
  findings.forEach(finding => {
    switch (finding.type) {
      case 'work_burnout':
        insights.push({
          id: `ins-${finding.id}`,
          severity: finding.severity === 'high' ? 'warning' : 'info',
          title: 'خطر إجهاد مهني وضغط عمل متصاعد',
          message: 'رصد المحرك ارتفاعاً حاداً في كثافة مهام العمل بالتزامن مع تراجع قياسات النوم والأنشطة البدنية لعدة أيام متتالية.',
          actionRecommendation: 'خصص 30 دقيقة مشي خفيف اليوم، واحرص على النوم قبل منتصف الليل لتجديد طاقتك الذهنية.',
          relatedDomains: ['work', 'health'],
          metricKey: 'workBalanceIndex',
          correlationId: finding.id,
          timestamp: now
        });
        break;

      case 'financial_stress':
        insights.push({
          id: `ins-${finding.id}`,
          severity: 'warning',
          title: 'تسارع في وتيرة المصروفات مقارنة بالإيرادات',
          message: 'تكررت عمليات الصرف والإنفاق مؤخراً بنسبة تؤثر على فائض الميزانية ومؤشر الاستقرار المالي.',
          actionRecommendation: 'راجع قائمة النفقات الأخيرة في لوحة المالية وجمد المشتريات غير الضرورية حتى بداية الأسبوع القادم.',
          relatedDomains: ['finance'],
          metricKey: 'financialStability',
          correlationId: finding.id,
          timestamp: now
        });
        break;

      case 'habit_momentum':
        insights.push({
          id: `ins-${finding.id}`,
          severity: 'success',
          title: 'زخم إنجاز متصاعد وتناغم بين العادات والأهداف',
          message: 'ثباتك على سلاسل العادات اليومية يغذي وتيرة تقدم أهدافك الاستراتيجية الكبرى بمعدل ملحوظ.',
          actionRecommendation: 'استثمر هذا التدفق النفسي المرتفع لحسم المحطة الأصعب في هدفك الأول اليوم.',
          relatedDomains: ['health', 'goals'],
          metricKey: 'goalVelocity',
          correlationId: finding.id,
          timestamp: now
        });
        break;

      case 'life_harmony':
        insights.push({
          id: `ins-${finding.id}`,
          severity: 'success',
          title: 'توازن استثنائي وتناغم بين العمل والأسرة والجسد',
          message: 'أداؤك الأخير يمثل نموذجاً متزناً يجمع بين تحقيق إنجازات العمل والوفاء بالالتزامات العائلية دون إهمال صحتك.',
          actionRecommendation: 'حافظ على هذا الإيقاع المتزن؛ فهو الضمان الأكبر للاستمرارية دون إنهاك.',
          relatedDomains: ['work', 'family', 'health'],
          metricKey: 'workBalanceIndex',
          correlationId: finding.id,
          timestamp: now
        });
        break;
    }
  });

  // 2. Fallback metric-driven insights if no major correlations triggered
  if (insights.length === 0) {
    if (metrics.healthConsistency >= 75) {
      insights.push({
        id: `ins-health-good-${Date.now()}`,
        severity: 'success',
        title: 'ثبات صحي وبدني مشجع جداً',
        message: 'حافظت على أكثر من 75% من أنشطتك وعاداتك الصحية خلال الفترة الأخيرة.',
        actionRecommendation: 'واصل شرب الماء والانتظام في أوقات النوم للحفاظ على صفاء ذهنك.',
        relatedDomains: ['health'],
        metricKey: 'healthConsistency',
        timestamp: now
      });
    } else if (metrics.healthConsistency < 45) {
      insights.push({
        id: `ins-health-low-${Date.now()}`,
        severity: 'info',
        title: 'فرصة لاستعادة وتيرة النشاط البدني',
        message: 'مؤشر الاستمرارية الصحية منخفض نسبياً مؤخراً؛ جسدك يحتاج إلى المزيد من الحركة والترطيب.',
        actionRecommendation: 'سجل شرب 8 أكواب ماء اليوم مع تمرين تمدد بسيط لمدة 15 دقيقة.',
        relatedDomains: ['health'],
        metricKey: 'healthConsistency',
        timestamp: now
      });
    }

    if (metrics.goalVelocity >= 70) {
      insights.push({
        id: `ins-goal-fast-${Date.now()}`,
        severity: 'success',
        title: 'وتيرة سريعة في إنجاز الأهداف الكبرى',
        message: 'تتحرك أهدافك الاستراتيجية بسرعة أعلى من المتوسط؛ إنجازاتك المتتالية تصنع فارقاً حقيقياً.',
        relatedDomains: ['goals'],
        metricKey: 'goalVelocity',
        timestamp: now
      });
    }
  }

  return insights;
}

/**
 * ⚡ Auto-inject significant AI insights into the LifeEvent Store as `system_insight`
 * Checks for duplicate injections in the last 48 hours to prevent spamming the Life Timeline
 */
export function injectInsightsIntoTimeline(userId: string, insights: LifeInsight[]): void {
  if (!userId || insights.length === 0) return;

  const existingEvents = getStoredEvents(userId);
  const now = Date.now();
  const twoDaysAgo = now - 48 * 3600000;

  // Filter recently injected system insights
  const recentInsights = existingEvents.filter(e => {
    const t = new Date(e.timestamp).getTime();
    return t >= twoDaysAgo && e.type === 'system_insight';
  });

  insights.forEach(insight => {
    // Only inject high-value warnings or successes
    if (insight.severity === 'info' && insights.length > 1) return;

    // Check if an insight with this title was already recorded in last 48h
    const isAlreadyRecorded = recentInsights.some(e => e.title.includes(insight.title));
    if (!isAlreadyRecorded) {
      recordLifeEvent(userId, {
        domainId: insight.relatedDomains[0] || 'goals',
        type: 'system_insight',
        title: `💡 تحليل ذكي: ${insight.title}`,
        description: `${insight.message}${insight.actionRecommendation ? ` — التوجيه: ${insight.actionRecommendation}` : ''}`,
        icon: 'Sparkles',
        badgeColor: insight.severity === 'warning'
          ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
          : 'text-purple-400 bg-purple-500/10 border-purple-500/20',
        metadata: {
          insightSeverity: insight.severity,
          targetTab: 'lifeos_analytics'
        }
      });
    }
  });
}
