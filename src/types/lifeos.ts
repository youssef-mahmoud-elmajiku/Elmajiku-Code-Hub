import { TabKey } from './index';

export type LifePersona =
  | 'student'
  | 'doctor'
  | 'family_head'
  | 'engineer'
  | 'business_owner'
  | 'freelancer'
  | 'creator'
  | 'employee';

export type LifeDomainId =
  | 'learning'
  | 'work'
  | 'family'
  | 'health'
  | 'finance'
  | 'goals'
  | 'calendar'
  | 'knowledge'
  | 'content';

export interface LifeDomain {
  id: LifeDomainId;
  name: string;
  nameEn: string;
  humanIntent: string; // e.g. "أريد تنظيم دراستي والتفوق الأكاديمي"
  icon: string;
  badgeColor: string;
  gradient: string;
  description: string;
  isCore?: boolean; // Core domains connect and unify everything
  defaultTab: TabKey;
  availableTabs: TabKey[];
}

export interface PersonaConfig {
  id: LifePersona;
  title: string;
  titleEn: string;
  icon: string;
  tagline: string;
  humanDescription: string;
  recommendedDomains: LifeDomainId[];
  defaultGoal: {
    title: string;
    domainId: LifeDomainId;
    targetDaysAhead: number;
  };
  defaultHabit: {
    title: string;
    domainId: LifeDomainId;
  };
}

export interface LifeGoal {
  id: string;
  title: string;
  domainId: LifeDomainId;
  description?: string;
  targetDate: string;
  progress: number; // 0 to 100
  status: 'active' | 'completed' | 'paused';
  milestones?: {
    id: string;
    title: string;
    isCompleted: boolean;
  }[];
  createdAt: string;
}

export interface LifeHabit {
  id: string;
  title: string;
  domainId: LifeDomainId;
  streak: number;
  isCompletedToday: boolean;
  frequency: 'daily' | 'weekly';
}

export interface FamilyMember {
  id: string;
  name: string;
  role: 'father' | 'mother' | 'son' | 'daughter' | 'other';
  birthDate?: string;
  notes?: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  date: string;
  category: 'gathering' | 'celebration' | 'health' | 'school' | 'other';
  responsibleMember?: string;
  isCompleted: boolean;
}

export interface HealthMetric {
  id: string;
  date: string;
  waterCups: number;
  workoutMinutes: number;
  sleepHours: number;
  mood: 'great' | 'good' | 'tired' | 'stressed';
  notes?: string;
}

export interface FinanceTransaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense' | 'savings';
  category: string;
  date: string;
  domainSource?: LifeDomainId;
}

export interface KnowledgeNote {
  id: string;
  title: string;
  category: string;
  tags: string[];
  content: string;
  domainId?: LifeDomainId;
  updatedAt: string;
}

export type LifeEventType =
  | 'goal_created'
  | 'goal_progress_updated'
  | 'goal_milestone_reached'
  | 'goal_completed'
  | 'habit_completed'
  | 'health_workout_logged'
  | 'health_water_logged'
  | 'health_metric_logged'
  | 'finance_income_added'
  | 'finance_expense_added'
  | 'finance_invoice_paid'
  | 'family_event_created'
  | 'family_event_completed'
  | 'work_project_created'
  | 'work_milestone_delivered'
  | 'work_task_completed'
  | 'study_lecture_summarized'
  | 'study_exam_scheduled'
  | 'knowledge_note_created'
  | 'system_insight'
  | 'weekly_review_published'
  | 'predictive_alert'
  | 'manual_milestone';

export interface LifeEvent {
  id: string;
  timestamp: string; // ISO string
  domainId: LifeDomainId;
  type: LifeEventType | string;
  title: string;
  description?: string;
  icon?: string;
  badgeColor?: string;
  metadata?: {
    entityId?: string;
    amount?: number;
    streak?: number;
    previousProgress?: number;
    newProgress?: number;
    score?: number;
    targetTab?: TabKey;
    insightSeverity?: 'info' | 'warning' | 'success';
    [key: string]: any;
  };
}

export interface LifeMetrics {
  goalVelocity: number;        // 0 to 100
  healthConsistency: number;   // 0 to 100
  workBalanceIndex: number;    // 0 to 100
  financialStability: number;  // 0 to 100
  familyEngagement: number;    // 0 to 100
}

export interface MetricBreakdown {
  value: number; // 0 to 100
  confidenceScore: number; // 0 to 100
  trend: 'up' | 'down' | 'stable';
  sampleSize: number;
  details?: string;
}

export interface AnalyticsSnapshot {
  id: string;
  timestamp: string;
  period: 'week' | 'month';
  metrics: LifeMetrics;
  comparison?: {
    goalVelocityDiff: number;
    healthConsistencyDiff: number;
    workBalanceDiff: number;
    financialStabilityDiff: number;
    familyEngagementDiff: number;
  };
}

export type CorrelationType =
  | 'work_burnout'
  | 'financial_stress'
  | 'habit_momentum'
  | 'life_harmony';

export interface CorrelationFinding {
  id: string;
  type: CorrelationType;
  severity: 'low' | 'medium' | 'high';
  confidence: number; // 0 to 100
  supportingEvents: string[]; // event IDs
  detectedAt: string;
  metricsInvolved: (keyof LifeMetrics)[];
}

export interface LifeInsight {
  id: string;
  severity: 'info' | 'warning' | 'success';
  title: string;
  message: string;
  actionRecommendation?: string;
  relatedDomains: LifeDomainId[];
  metricKey?: keyof LifeMetrics;
  correlationId?: string;
  timestamp: string;
}

// 🌐 Unified Intelligence Finding Abstraction
export interface IntelligenceFinding {
  id: string;
  type: string;
  findingCategory?: 'risk' | 'opportunity';
  headline: string;
  confidence?: number; // 0 to 100%
  horizonDays: number; // Time horizon in days
  createdAt?: string;
  recommendedActions?: string[];
  metricsInvolved?: (keyof LifeMetrics)[];
}

export type PredictiveTrajectoryType =
  | 'burnout_trajectory'
  | 'goal_delay_risk'
  | 'budget_overrun_risk'
  | 'habit_decay';

export interface RiskFinding extends IntelligenceFinding {
  findingCategory?: 'risk';
  type: PredictiveTrajectoryType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  predictedProbability?: number; // 0 to 100%
  probability?: number;
  projectedOutcome: string;
  rootCause: string;
  preventativeActions: string[];
  detectedAt: string;
}

export interface PredictiveTrajectory extends RiskFinding {
  probability: number; // 0 to 100%
}

// 🚀 Opportunity Engine V1: Types & Finding Abstraction
export type OpportunityType =
  | 'momentum_surge'
  | 'habit_anchor'
  | 'financial_surplus'
  | 'family_harmony';

export type OpportunityEffortLevel = 'low' | 'medium' | 'high';

export interface OpportunityFinding extends IntelligenceFinding {
  findingCategory: 'opportunity';
  type: OpportunityType;
  confidence: number;
  createdAt: string;
  recommendedActions: string[];
  expectedUpside: string;
  leverageScore: number; // 0 to 100 (حجم الأثر التحويلي المتوقع)
  effortLevel: OpportunityEffortLevel; // جهد التنفيذ المطلوب
  priorityScore: number; // (leverageScore * 0.6) + (confidence * 0.4)
  prerequisitesMet: string[];
  breakthroughAction: string;
  targetDomain: LifeDomainId;
  targetEntityTitle?: string;
  detectedAt: string;
}

// 🧠 Phase 7: Decision Compression Engine & Causal Intelligence
export type CausalFactorDomain =
  | 'health'
  | 'work'
  | 'finance'
  | 'habits'
  | 'relationships'
  | 'goals'
  | 'learning'
  | LifeDomainId;

export interface CausalFactor {
  id: string;
  name: string;
  domain: CausalFactorDomain;
  influenceWeight: number; // 0 to 100 (ثقل تأثير هذا العامل على المسارات النشطة)
  supportingFindings: string[]; // IDs or titles of affected findings
  confidence: number; // 0 to 100
  description?: string;
  chainSteps?: string[]; // e.g. ["Sleep Deficit", "Recovery Decline", "Focus Slip", "Burnout Risk"]
}

export interface RootCauseInsight {
  primaryDriver: CausalFactor;
  affectedTrajectories: string[]; // List of risk titles / IDs
  affectedOpportunities: string[]; // List of opportunity titles / IDs
  dominoCount: number; // Total number of risks & opportunities linked
  dominoScore: number; // 0 to 100 (مؤشر قوة الأثر المضاعف وحجم التغيير الشبكي)
  recommendedIntervention: string; // The single highest-leverage master intervention
  leverageScore: number; // 0 to 100
  expectedSynergyImpact: string; // e.g. "معالجة هذا العامل الواحد ستخفض 3 مخاطر نشطة وتفتح نافذة زخم لتسريع هدفك الرئيسي"
}

export interface DecisionCompressionResult {
  rootCauseInsight: RootCauseInsight | null;
  causalFactors: CausalFactor[];
  totalRisksAnalyzed: number;
  totalOpportunitiesAnalyzed: number;
  compressedDecisionHeadline: string;
  compressedDecisionRationale: string;
  masterAction: string;
}

// 🚀 Phase 8: Projected Life Score & Counterfactual Simulation
export interface TrajectoryDriverContribution {
  factorId: string;
  name: string;
  domain: CausalFactorDomain;
  contribution: number; // e.g. -6, -3, +4 points
  rationale: string;
}

export interface DomainProjectedImpact {
  current: number;
  projected: number;
  optimal: number;
  delta: number;
}

export interface ProjectedLifeScore {
  currentScore: number; // 0 to 100 (المؤشر الحالي الموزون)
  projectedScore: number; // 0 to 100 (المسار المتوقع في حال استمرار النمط دون تدخل)
  optimalScore: number; // 0 to 100 (المسار المتوقع في حال تنفيذ القرار التنفيذي الأعلى أثراً)
  netDelta: number; // projectedScore - currentScore (e.g. -9 or +8)
  leverageSwing: number; // optimalScore - projectedScore (e.g. +17 pts)
  trend: 'accelerating' | 'declining' | 'stable';
  horizonDays: number; // e.g. 14 days
  primaryDriverName: string;
  primaryDriverDomain: CausalFactorDomain;
  trajectoryDrivers: TrajectoryDriverContribution[];
  recommendedIntervention: string;
  causalExplanation: string;
  domainImpacts: Record<keyof LifeMetrics, DomainProjectedImpact>;
  confidenceScore: number; // 0 to 100
  explainabilityScore: number; // 0 to 100 (يقيس مدى قابلية التفسير وتوثيق الأدلة السببية)
}

// 👑 Phase 9: Adaptive Executive Coach & Orchestration Layer
export type ExecutiveDirectiveType = 'daily' | 'weekly' | 'critical';

export interface ExecutiveFocusItem {
  title: string;
  domain: CausalFactorDomain;
  headline: string;
  rationale: string;
  dominoScore: number;
}

export interface ExecutiveIgnoreItem {
  id: string;
  title: string;
  category: 'task' | 'habit' | 'project' | 'financial' | 'general';
  freezeDurationDays: number; // e.g. 3 to 7 days
  rationale: string;
  energySavedImpact: string; // e.g. "حماية 90 دقيقة يومياً من التشتت وتوجيهها للاستشفاء"
}

export interface ExecutiveQuantifiedImpact {
  currentScore: number;
  statusQuoScore: number;
  optimalScore: number;
  leverageSwing: number; // e.g. +17 pts
  risksMitigatedCount: number;
  opportunitiesAcceleratedCount: number;
  expectedHorizonDescription: string;
}

export interface ExecutiveDirective {
  id: string;
  directiveType: ExecutiveDirectiveType;
  directiveHorizonDays: number; // e.g. 3 or 7 days
  headline: string;
  executiveSummary: string;
  whatMattersNow: ExecutiveFocusItem;
  whatToIgnore: ExecutiveIgnoreItem[];
  singleBestAction: {
    title: string;
    effort: OpportunityEffortLevel;
    estimatedMinutes: number;
    instructions: string;
    targetDomain: CausalFactorDomain;
  };
  quantifiedImpact: ExecutiveQuantifiedImpact;
  dominoFactorName: string;
  dominoScore: number;
  confidenceScore: number;
  explainabilityScore: number;
  coachGreeting: string;
  generatedAt: string;
}

// 🌟 Weekly Life Review Engine V1 Types
export interface WeeklyReviewGoalsSection {
  completedMilestonesCount: number;
  achievedMilestones: string[];
  goalVelocity: number;
  velocityDelta: number; // e.g. +12%
  activeGoalsCount: number;
  topProgressGoal?: { id: string; title: string; deltaProgress: number };
  confidence: number; // 0 to 100
}

export interface WeeklyReviewHealthSection {
  avgSleepHours: number;
  workoutSessionsCount: number;
  totalWorkoutMinutes: number;
  avgWaterCups: number;
  healthConsistency: number;
  consistencyDelta: number;
  sleepQualityTrend: 'improved' | 'declined' | 'stable';
  confidence: number; // 0 to 100
}

export interface WeeklyReviewFinanceSection {
  totalIncome: number;
  totalExpenses: number;
  netCashflow: number; // income - expenses
  savingsRate: number; // percentage
  financialStability: number;
  stabilityDelta: number;
  largestExpenseCategory?: string;
  confidence: number; // 0 to 100
}

export interface WeeklyReviewFamilySection {
  completedEventsCount: number;
  completedEvents: string[];
  delayedOrPendingCount: number;
  familyEngagement: number;
  engagementDelta: number;
  confidence: number; // 0 to 100
}

export interface StructuredPriorityItem {
  type: 'goal' | 'risk' | 'opportunity';
  title: string;
  source: string; // e.g. "مستخرج من أهدافك الكبرى", "تحييد خطر إجهاد العمل", "اقتناص فرصة الزخم الرياضي"
  icon: string;
}

export interface WeeklyReviewStrategicSection {
  weekTheme: string; // 🌟 e.g. "أسبوع بناء الزخم"
  bestDecision: string; // 🌟 أفضل قرار هذا الأسبوع
  biggestRisk: string; // 🌟 أكبر خطر
  nextWeekTopPriority: string; // 🌟 أولوية الأسبوع القادم
  structuredPriorities: StructuredPriorityItem[]; // 🌟 The 3 AI-suggested priorities
  topCorrelations: CorrelationFinding[];
  recommendedAction: string;
  confidence: number; // 0 to 100
}

export interface WeeklyReview {
  id: string;
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  weekTheme: string; // 🌟 طابع وعنوان الأسبوع
  reviewConfidence: number; // 🌟 درجة الثقة الإجمالية في دقة المراجعة 0-100
  metrics: LifeMetrics;
  metricsDiff: Record<keyof LifeMetrics, number>;

  // 🌟 The 5 Core Structured Review Sections (Sprint: Weekly Life Review V1)
  goalsSection: WeeklyReviewGoalsSection;
  healthSection: WeeklyReviewHealthSection;
  financeSection: WeeklyReviewFinanceSection;
  familySection: WeeklyReviewFamilySection;
  strategicSection: WeeklyReviewStrategicSection;

  // Legacy compatibility fields
  keyWins: string[];
  areasOfConcern: string[];
  topInsightHeadline: string;
  nextWeekPriorities: string[];
  userReflectionNote?: string;
  isArchived: boolean;
  publishedAt: string;
}

export type PredictionOutcomeResult = 'occurred' | 'prevented' | 'inconclusive' | 'incorrect';

export interface PredictionOutcome {
  id: string;
  trajectoryId?: string;
  predictionType: PredictiveTrajectoryType;
  headline: string;
  createdAt: string;
  horizonDate: string;
  predictedProbability: number;
  status: 'tracking' | 'evaluated';
  evaluationResult?: PredictionOutcomeResult;
  actualOutcome?: boolean;
  interventionTaken?: boolean;
  preventedCrisis?: boolean;
  evaluationDetails?: string;
  confidenceScore: number;
  evaluatedAt?: string;
  recommendationSnapshot?: string[];
}

export interface PredictionAccuracyStats {
  totalTracked: number;
  evaluatedCount: number;
  totalEvaluated: number;
  occurredCount: number;
  preventedCount: number;
  inconclusiveCount: number;
  incorrectCount: number;
  predictiveAccuracy: number;      // %
  interventionSuccessRate: number; // %
  overallReliability: number;      // %
  hasSufficientSample: boolean;    // evaluatedCount >= 5
  typeAccuracy: Record<
    PredictiveTrajectoryType,
    { total: number; accurate: number; accuracy: number }
  >;
}

// 🎯 Opportunity Truth Loop: Outcomes & Verification Types
export type OpportunityOutcomeResult = 'capitalized' | 'partial' | 'missed' | 'inconclusive';

export interface OpportunityOutcome {
  id: string;
  opportunityId?: string;
  opportunityType: OpportunityType;
  headline: string;
  createdAt: string;
  horizonDate: string;
  confidence: number;
  leverageScore: number;
  effortLevel: OpportunityEffortLevel;
  priorityScore: number;
  status: 'tracking' | 'evaluated';
  outcome?: OpportunityOutcomeResult;
  actualImpactScore?: number; // 0 to 100
  evaluationDetails?: string;
  recommendationSnapshot?: string[];
  evaluatedAt?: string;
}

export interface OpportunityAccuracyStats {
  totalTracked: number;
  evaluatedCount: number;
  totalEvaluated: number;
  capitalizedCount: number;
  partialCount: number;
  missedCount: number;
  inconclusiveCount: number;
  capitalizationRate: number; // % (capitalized + partial) / conclusive
  averageLeverageRealized: number;
  hasSufficientSample: boolean; // evaluatedCount >= 5
  typeCapitalization: Record<
    OpportunityType,
    { total: number; capitalized: number; rate: number }
  >;
}

// 🧮 Adaptive Calibration Layer: Dynamic Multipliers & Trust State
export interface CalibrationMultiplier {
  type: string;
  historicalReliability: number; // 0 to 100%
  sampleCount: number;
  multiplier: number; // 0.7 to 1.25
  isCalibrated: boolean;
}

export interface AdaptiveCalibrationState {
  riskReliability: Record<string, number>;
  opportunityReliability: Record<string, number>;
  globalTrustScore: number; // 0 to 100
  totalEvaluationsConducted: number;
  multipliers: Record<string, CalibrationMultiplier>;
}

export interface LifeOSBackupStats {
  goalsCount: number;
  habitsCount: number;
  projectsCount: number;
  notesCount: number;
  familyMembersCount: number;
  familyEventsCount: number;
  financeTransactionsCount: number;
  healthMetricsCount: number;
  subjectsCount: number;
  lecturesCount: number;
  tasksCount: number;
  examsCount: number;
  clientsCount: number;
  invoicesCount: number;
  totalSizeBytes?: number;
  payloadSize?: string;
}

export interface LifeOSBackupPayload {
  backupId: string;
  backupType: 'manual' | 'automatic';
  schemaVersion: string; // e.g. "1.0.0"
  lifeOSVersion: string; // e.g. "2.3.0"
  checksum: string; // "sha256-..."
  generatedAt: string;
  stats: LifeOSBackupStats;
  user: {
    id: string;
    name: string;
    email: string;
    persona?: LifePersona;
    googleAccountId?: string;
    googleEmail?: string;
  };
  data: {
    userProfile: UserProfile | null;
    lifeGoals: LifeGoal[];
    lifeHabits: LifeHabit[];
    familyMembers: FamilyMember[];
    familyEvents: FamilyEvent[];
    healthMetrics: HealthMetric[];
    financeTransactions: FinanceTransaction[];
    knowledgeNotes: KnowledgeNote[];
    subjects: any[];
    lectures: any[];
    studentTasks: any[];
    obstacles: any[];
    exams: any[];
    notes: any[];
    projects: any[];
    teamMembers: any[];
    timeLogs: any[];
    clients: any[];
    invoices: any[];
    contentPosts: any[];
    notifications: any[];
    weeklyReviews?: WeeklyReview[];
    predictionOutcomes?: PredictionOutcome[];
    opportunityOutcomes?: OpportunityOutcome[];
  };
}

export interface BackupHealthStatus {
  hasBackup: boolean;
  lastBackupAt?: string;
  backupId?: string;
  backupType?: 'manual' | 'automatic';
  payloadSize?: string;
  totalSizeBytes?: number;
  checksumValid?: boolean;
  stats?: LifeOSBackupStats;
  googleConnected: boolean;
  googleEmail?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  persona?: LifePersona;
  activeDomains: LifeDomainId[];
  hasCompletedOnboarding: boolean;
  googleAccountId?: string;
  googleEmail?: string;
  googleDriveBackup?: {
    isConnected: boolean;
    lastBackupAt?: string;
    lastBackupId?: string;
    lastBackupSize?: string;
    lastBackupType?: 'manual' | 'automatic';
    folderId?: string;
  };
  customQuote?: string;
  createdAt: string;
  updatedAt: string;
}

// 🏛️ All Life Domains Registry
export const LIFE_DOMAINS: Record<LifeDomainId, LifeDomain> = {
  learning: {
    id: 'learning',
    name: 'التعلم والدراسة',
    nameEn: 'Learning & Growth',
    humanIntent: 'أريد التفوق الدراسي واستيعاب المحاضرات وتطوير معارفي',
    icon: 'GraduationCap',
    badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    gradient: 'from-indigo-600 to-blue-600',
    description: 'المواد، كبسولات المحاضرات بالذكاء الاصطناعي، الواجبات، والامتحانات',
    defaultTab: 'student_dashboard',
    availableTabs: [
      'student_dashboard',
      'student_subjects',
      'student_tasks',
      'student_obstacles',
      'student_notes',
      'student_exams'
    ]
  },
  work: {
    id: 'work',
    name: 'العمل والمشاريع',
    nameEn: 'Work & Projects',
    humanIntent: 'أريد تنظيم مشاريعي وقيادة مهامي الوظيفية والمهنية',
    icon: 'Briefcase',
    badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    gradient: 'from-cyan-600 to-blue-600',
    description: 'المشاريع، تسليمات المهام، تتبع ساعات العمل، وفريق العمل',
    defaultTab: 'company_dashboard',
    availableTabs: [
      'company_dashboard',
      'company_projects',
      'company_team',
      'company_time_tracking'
    ]
  },
  family: {
    id: 'family',
    name: 'الأسرة والمنزل',
    nameEn: 'Family & Home',
    humanIntent: 'أريد أن أكون أباً/أماً/ابناً أفضل وأرعى مسؤوليات بيتي',
    icon: 'Users',
    badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    gradient: 'from-rose-600 to-pink-600',
    description: 'الأنشطة العائلية، مسؤوليات المنزل، صحة ومواعيد أفراد الأسرة',
    defaultTab: 'lifeos_family',
    availableTabs: ['lifeos_family']
  },
  health: {
    id: 'health',
    name: 'الصحة واللياقة',
    nameEn: 'Health & Vitality',
    humanIntent: 'أريد بناء جسد قوي، نشاط ذهني متقد، ونمط حياة متوازن',
    icon: 'HeartPulse',
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    gradient: 'from-emerald-600 to-teal-600',
    description: 'تتبع النشاط البدني، النوم، شرب الماء، والعادات الصحية اليومية',
    defaultTab: 'lifeos_health',
    availableTabs: ['lifeos_health']
  },
  finance: {
    id: 'finance',
    name: 'المالية والثروة',
    nameEn: 'Finance & Wealth',
    humanIntent: 'أريد إدارة أموالي بوعي، زيادة مدخراتي، وتتبع التدفقات',
    icon: 'Coins',
    badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    gradient: 'from-amber-600 to-orange-600',
    description: 'الميزانية، الفواتير، المدفوعات، والأهداف المالية الاستراتيجية',
    defaultTab: 'lifeos_finance',
    availableTabs: ['lifeos_finance', 'company_invoices', 'company_clients']
  },
  goals: {
    id: 'goals',
    name: 'بوصلة الأهداف',
    nameEn: 'Life Goals Engine',
    humanIntent: 'أريد تحقيق أهدافي الكبرى ورؤية تقدمي في كل نواحي حياتي',
    icon: 'Target',
    badgeColor: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
    gradient: 'from-violet-600 to-purple-600',
    description: 'النظام المركزي لإدارة ومتابعة الأهداف العابرة لكل دوائر الحياة',
    isCore: true,
    defaultTab: 'lifeos_goals',
    availableTabs: ['lifeos_goals']
  },
  calendar: {
    id: 'calendar',
    name: 'التقويم الموحد',
    nameEn: 'Unified Master Calendar',
    humanIntent: 'أريد رؤية كل مواعيدي، امتحاناتي، ومهامي في جدول واحد منسجم',
    icon: 'CalendarDays',
    badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    gradient: 'from-blue-600 to-indigo-600',
    description: 'يجمع كل المواعيد، الامتحانات، تسليمات العمل، ومناسبات العائلة',
    isCore: true,
    defaultTab: 'lifeos_calendar',
    availableTabs: ['lifeos_calendar', 'student_calendar']
  },
  knowledge: {
    id: 'knowledge',
    name: 'بنك المعرفة الشخصي',
    nameEn: 'Second Brain',
    humanIntent: 'أريد حفظ أفكاري، ملخصاتي، وخبراتي الحياتية والعملية في مكان واحد',
    icon: 'Brain',
    badgeColor: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20',
    gradient: 'from-fuchsia-600 to-pink-600',
    description: 'ملاحظات سريعة، قواعد معرفية، وأرشيف أفكار بأسلوب Notion Lite',
    isCore: true,
    defaultTab: 'lifeos_knowledge',
    availableTabs: ['lifeos_knowledge', 'student_notes']
  },
  content: {
    id: 'content',
    name: 'صناعة المحتوى والأثر',
    nameEn: 'Content & Impact',
    humanIntent: 'أريد نشر أفكاري وبناء جمهوري ومشاركة معارفي للعالم',
    icon: 'Share2',
    badgeColor: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
    gradient: 'from-pink-600 to-rose-600',
    description: 'تقويم النشر، مسار الإنتاج، مساعد الذكاء الاصطناعي للتأليف',
    defaultTab: 'cms_dashboard',
    availableTabs: [
      'cms_dashboard',
      'cms_calendar',
      'cms_workflow',
      'cms_ai_assistant',
      'cms_library'
    ]
  }
};

// 🎭 Personas Registry
export const LIFE_PERSONAS: Record<LifePersona, PersonaConfig> = {
  student: {
    id: 'student',
    title: 'طالب / باحث جامعي',
    titleEn: 'Student & Scholar',
    icon: '🎓',
    tagline: 'التفوق الأكاديمي، كبسولات الامتحانات الذكية، وتطوير المهارات',
    humanDescription: 'طالب يريد تنظيم المحاضرات، حل الواجبات، والاستعداد للامتحانات دون تشتت أو ضياع للوقت.',
    recommendedDomains: ['learning', 'goals', 'calendar', 'health', 'knowledge'],
    defaultGoal: {
      title: 'التخرج بمرتبة الشرف الأولى واجتياز الامتحانات بتفوق',
      domainId: 'learning',
      targetDaysAhead: 120
    },
    defaultHabit: {
      title: 'مراجعة كبسولة المحاضرات والـ Flashcards يومياً',
      domainId: 'learning'
    }
  },
  doctor: {
    id: 'doctor',
    title: 'طبيب / ممارس صحي',
    titleEn: 'Doctor & Healthcare Pro',
    icon: '🩺',
    tagline: 'تنظيم العيادة والمناوبات، الحفاظ على صحتي وموازنة عائلتي',
    humanDescription: 'طبيب أو صيدلي أو ممارس رعاية يحتاج لتنظيم مواعيد العمل الشاقة مع مراعاة صحته ووقته مع أسرته.',
    recommendedDomains: ['work', 'calendar', 'family', 'health', 'finance', 'knowledge'],
    defaultGoal: {
      title: 'تحسين كفاءة جدول المناوبات وقضاء عطلة نهاية أسبوع كاملة مع العائلة',
      domainId: 'family',
      targetDaysAhead: 60
    },
    defaultHabit: {
      title: 'تمارين الاسترخاء والتنفس بعد كل مناوبة طويلة',
      domainId: 'health'
    }
  },
  family_head: {
    id: 'family_head',
    title: 'رب / ربة أسرة',
    titleEn: 'Head of Family',
    icon: '👨‍👩‍👧‍👦',
    tagline: 'رعاية الأبناء، إدارة نفقات المنزل، وتوفير حياة دافئة ومستقرة',
    humanDescription: 'شخص همه الأول سعادة بيته، تنظيم الميزانية الشهرية، ومتابعة دراسة وصحة أفراد الأسرة.',
    recommendedDomains: ['family', 'finance', 'health', 'calendar', 'goals'],
    defaultGoal: {
      title: 'بناء صندوق طوارئ عائلي يكفي 6 أشهر من المصاريف الأساسية',
      domainId: 'finance',
      targetDaysAhead: 180
    },
    defaultHabit: {
      title: 'جلسة عائلية مسائية دون هواتف أو شاشات',
      domainId: 'family'
    }
  },
  engineer: {
    id: 'engineer',
    title: 'مهندس / مطور برمجيات',
    titleEn: 'Software Engineer & Tech Lead',
    icon: '⚙️',
    tagline: 'بناء الأنظمة البرمجية، التعلم التقني المستمر، وإدارة المشاريع',
    humanDescription: 'مهندس يريد تتبع تسليمات الأكواد والمشاريع، ومواكبة أحدث أدوات الذكاء الاصطناعي مع الحفاظ على لياقته.',
    recommendedDomains: ['work', 'learning', 'finance', 'goals', 'knowledge', 'calendar'],
    defaultGoal: {
      title: 'إطلاق المشروع التقني الجديد وتسليمه للإنتاج بنسبة استقرار 99.9%',
      domainId: 'work',
      targetDaysAhead: 90
    },
    defaultHabit: {
      title: 'قراءة ورقة بحثية أو توثيق معماري لمدة 30 دقيقة',
      domainId: 'learning'
    }
  },
  business_owner: {
    id: 'business_owner',
    title: 'رائد أعمال / صاحب شركة',
    titleEn: 'Business Owner & Founder',
    icon: '👨‍💼',
    tagline: 'قيادة الشركة، نمو الإيرادات، بناء العلاقات، وإطلاق المنتجات',
    humanDescription: 'صاحب شركة أو مشروع ناشئ يدير فريق عمل وعملاء وفواتير ويسعى لتعظيم الأرباح والأثر.',
    recommendedDomains: ['work', 'finance', 'content', 'goals', 'calendar', 'knowledge'],
    defaultGoal: {
      title: 'زيادة إيرادات الشركة بنسبة 40% وإغلاق 5 عقود كبرى جديدة',
      domainId: 'finance',
      targetDaysAhead: 90
    },
    defaultHabit: {
      title: 'مراجعة مؤشرات التدفق المالي ونسب تسليم المشاريع أسبوعياً',
      domainId: 'finance'
    }
  },
  freelancer: {
    id: 'freelancer',
    title: 'مستقل / فريلانسر',
    titleEn: 'Freelancer & Independent Pro',
    icon: '🚀',
    tagline: 'الحرية المالية، إدارة مشاريع العملاء، وتطوير المهارات المطلوبة',
    humanDescription: 'محترف مستقل يدير وقته وعملاءه بنفسه، ويبحث عن التوازن بين تدفق الدخل وجودة الحياة.',
    recommendedDomains: ['work', 'finance', 'goals', 'calendar', 'knowledge', 'health'],
    defaultGoal: {
      title: 'الوصول إلى 3 عملاء دائمين بعقود شهرية مستقرة',
      domainId: 'finance',
      targetDaysAhead: 75
    },
    defaultHabit: {
      title: 'تسجيل ساعات العمل وإرسال الفواتير في موعدها فوراً',
      domainId: 'work'
    }
  },
  creator: {
    id: 'creator',
    title: 'صانع محتوى / كاتب',
    titleEn: 'Content Creator & Author',
    icon: '✍️',
    tagline: 'التأثير الإيجابي، تنظيم أفكار النشر، وبناء مجتمع مخلص',
    humanDescription: 'مبدع يشارك معارفه عبر مقاطع وفيديوهات ومقالات، ويهدف لتنظيم أفكاره وجدول النشر الاحترافي.',
    recommendedDomains: ['content', 'work', 'goals', 'finance', 'knowledge'],
    defaultGoal: {
      title: 'نشر سلسلة محتوى تعليمي احترافية والوصول لـ 25,000 متابع مهتم',
      domainId: 'content',
      targetDaysAhead: 60
    },
    defaultHabit: {
      title: 'كتابة وتوليد 3 أفكار محتوى بالذكاء الاصطناعي يومياً',
      domainId: 'content'
    }
  },
  employee: {
    id: 'employee',
    title: 'موظف مهني طموح',
    titleEn: 'Career Professional',
    icon: '💼',
    tagline: 'الترقي الوظيفي، التميز في العمل، والحفاظ على الصحة والأسرة',
    humanDescription: 'موظف يطمح للترقي والتميز المهني مع المحافظة على التوازن الحقيقي بين العمل والحياة الشخصية.',
    recommendedDomains: ['work', 'finance', 'health', 'goals', 'calendar', 'family'],
    defaultGoal: {
      title: 'الحصول على الترقية القادمة من خلال قيادة مبادرة استراتيجية بنجاح',
      domainId: 'work',
      targetDaysAhead: 120
    },
    defaultHabit: {
      title: 'المشي 30 دقيقة يومياً وتجنب رسائل العمل بعد السابعة مساءً',
      domainId: 'health'
    }
  }
};
