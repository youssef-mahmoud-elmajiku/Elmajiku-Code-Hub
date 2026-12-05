import assert from 'assert';
import {
  generateWeeklyReviewDraft,
  publishWeeklyReview,
  getPastWeeklyReviews,
  isWeeklyReviewDue,
  getISOWeek
} from '../src/services/lifeOSReviewService';
import { getStoredEvents, recordLifeEvent } from '../src/services/lifeOSTimelineService';
import {
  LifeEvent,
  LifeMetrics,
  LifeGoal,
  LifeHabit,
  HealthMetric,
  FinanceTransaction,
  FamilyMember,
  FamilyEvent
} from '../src/types/lifeos';

// Setup Mock localStorage for Node environment
const mockStore: Record<string, string> = {};
(global as any).localStorage = {
  getItem: (key: string) => mockStore[key] || null,
  setItem: (key: string, value: string) => { mockStore[key] = value; },
  removeItem: (key: string) => { delete mockStore[key]; },
  clear: () => { Object.keys(mockStore).forEach(k => delete mockStore[k]); },
  key: (i: number) => Object.keys(mockStore)[i] || null,
  get length() { return Object.keys(mockStore).length; }
};

// Mock CustomEvent
(global as any).window = {
  dispatchEvent: () => true
};
(global as any).CustomEvent = class {
  constructor(public type: string, public detail: any) {}
};

async function runWeeklyReviewEngineTests() {
  console.log('=== WEEKLY LIFE REVIEW ENGINE V1 TEST SUITE ===\n');

  const testUserId = 'user_test_review_777';
  const now = new Date();
  const sevenDaysAgoStr = new Date(Date.now() - 3 * 86400000).toISOString();

  // 1. Prepare Realistic Multi-Domain Data
  const syntheticEvents: LifeEvent[] = [
    {
      id: 'evt_goal_1',
      domainId: 'goals',
      type: 'goal_milestone_completed',
      title: 'إطلاق النسخة التجريبية الأولى بنجاح',
      timestamp: sevenDaysAgoStr
    },
    {
      id: 'evt_health_1',
      domainId: 'health',
      type: 'health_workout_logged',
      title: 'تمرين لياقة وقوة عضلي مكثف',
      timestamp: sevenDaysAgoStr
    },
    {
      id: 'evt_work_1',
      domainId: 'work',
      type: 'work_task_completed',
      title: 'حسم هيكلية الـ Contexts',
      timestamp: sevenDaysAgoStr
    }
  ];

  const syntheticMetrics: LifeMetrics = {
    goalVelocity: 82,
    healthConsistency: 78,
    workBalanceIndex: 65,
    financialStability: 85,
    familyEngagement: 80
  };

  const syntheticGoals: LifeGoal[] = [
    {
      id: 'g_1',
      title: 'بناء نظام التشغيل الشخصي LifeOS',
      domainId: 'goals',
      targetDate: '2026-12-31',
      progress: 75,
      status: 'active',
      milestones: [
        { id: 'm_1', title: 'إطلاق محرك المراجعة الأسبوعية', isCompleted: true },
        { id: 'm_2', title: 'بناء محرك التخطيط التنفيذي', isCompleted: false }
      ],
      createdAt: '2026-01-01'
    }
  ];

  const syntheticHabits: LifeHabit[] = [
    {
      id: 'h_1',
      name: 'القراءة اليومية في العمارة البرمجية',
      streak: 6,
      isCompletedToday: true,
      domainId: 'goals'
    },
    {
      id: 'h_2',
      name: 'شرب 3 لتر ماء',
      streak: 5,
      isCompletedToday: true,
      domainId: 'health'
    }
  ];

  const syntheticHealth: HealthMetric[] = [
    { id: 'hl_1', date: '2026-09-10', sleepHours: 7.5, workoutMinutes: 45, waterCups: 6, mood: 'great' },
    { id: 'hl_2', date: '2026-09-11', sleepHours: 8.0, workoutMinutes: 30, waterCups: 5, mood: 'good' },
    { id: 'hl_3', date: '2026-09-12', sleepHours: 7.0, workoutMinutes: 50, waterCups: 6, mood: 'great' }
  ];

  const syntheticFinance: FinanceTransaction[] = [
    { id: 'tx_1', type: 'income', amount: 15000, category: 'استشارات برمجية', date: '2026-09-10', description: 'دفعة مشروع' },
    { id: 'tx_2', type: 'expense', amount: 3500, category: 'أدوات وسيرفرات', date: '2026-09-11', description: 'اشتراكات سحابية' },
    { id: 'tx_3', type: 'expense', amount: 1500, category: 'صحة وغذاء', date: '2026-09-12', description: 'مكملات وتغذية' }
  ];

  const syntheticFamilyMembers: FamilyMember[] = [
    { id: 'fm_1', name: 'سارة', relation: 'زوجة', priority: 'high' } as any
  ];

  const syntheticFamilyEvents: FamilyEvent[] = [
    { id: 'fe_1', title: 'عشاء العائلة الأسبوعي', date: '2026-09-11', isCompleted: true, memberIds: ['fm_1'] }
  ];

  // ========================================================
  // TEST 1: Generate 5-Section Draft
  // ========================================================
  console.log('[TEST 1] Generating Weekly Review Draft across all 5 Domains...');
  const draft = generateWeeklyReviewDraft(
    testUserId,
    syntheticEvents,
    syntheticMetrics,
    syntheticGoals,
    syntheticHabits,
    syntheticHealth,
    syntheticFinance,
    syntheticFamilyMembers,
    syntheticFamilyEvents
  );

  assert.ok(draft, 'Draft review must be generated');
  assert.ok(draft.id.startsWith('rev-'), 'Review ID must have rev- prefix');
  assert.strictEqual(typeof draft.weekNumber, 'number', 'Week number must be numeric');
  assert.strictEqual(typeof draft.year, 'number', 'Year must be numeric');
  console.log(`  -> Generated Review: ${draft.id} (Week ${draft.weekNumber}, ${draft.year})`);

  // ========================================================
  // TEST 2: Goals Section Verification
  // ========================================================
  console.log('\n[TEST 2] Verifying Goals Section...');
  const goalsSec = draft.goalsSection;
  assert.ok(goalsSec, 'Goals section must exist');
  assert.ok(goalsSec.completedMilestonesCount >= 1, 'Should record at least 1 completed milestone');
  assert.strictEqual(goalsSec.goalVelocity, 82, 'Goal velocity must match metric');
  assert.strictEqual(goalsSec.activeGoalsCount, 1, 'Active goals count match');
  assert.ok(goalsSec.confidence >= 70, 'Goals confidence should be high with real goals data');
  console.log(`  -> Milestones Completed: ${goalsSec.completedMilestonesCount}`);
  console.log(`  -> Goal Velocity: ${goalsSec.goalVelocity}% (Confidence: ${goalsSec.confidence}%)`);

  // ========================================================
  // TEST 3: Health Section Verification
  // ========================================================
  console.log('\n[TEST 3] Verifying Health Section...');
  const healthSec = draft.healthSection;
  assert.ok(healthSec, 'Health section must exist');
  assert.ok(healthSec.avgSleepHours >= 7.0, 'Average sleep hours should be calculated accurately');
  assert.ok(healthSec.workoutSessionsCount >= 3, 'Workout sessions count should be accurate');
  assert.strictEqual(healthSec.totalWorkoutMinutes, 125, 'Total workout minutes: 45 + 30 + 50 = 125');
  assert.strictEqual(healthSec.avgWaterCups, 5.7, 'Avg water cups: (6+5+6)/3 = 5.7');
  assert.ok(healthSec.confidence >= 70, 'Health confidence should reflect 3 days sample');
  console.log(`  -> Avg Sleep: ${healthSec.avgSleepHours}h | Workouts: ${healthSec.workoutSessionsCount} (${healthSec.totalWorkoutMinutes} mins) | Water: ${healthSec.avgWaterCups} cups`);
  console.log(`  -> Health Consistency: ${healthSec.healthConsistency}% (Confidence: ${healthSec.confidence}%)`);

  // ========================================================
  // TEST 4: Finance Section Verification
  // ========================================================
  console.log('\n[TEST 4] Verifying Finance Section...');
  const finSec = draft.financeSection;
  assert.ok(finSec, 'Finance section must exist');
  assert.strictEqual(finSec.totalIncome, 15000, 'Income sum: 15,000');
  assert.strictEqual(finSec.totalExpenses, 5000, 'Expense sum: 3,500 + 1,500 = 5,000');
  assert.strictEqual(finSec.netCashflow, 10000, 'Net cashflow: 15,000 - 5,000 = 10,000');
  assert.strictEqual(finSec.savingsRate, 67, 'Savings rate: (10000 / 15000) * 100 = 67%');
  assert.strictEqual(finSec.largestExpenseCategory, 'أدوات وسيرفرات', 'Largest category: أدوات وسيرفرات (3,500)');
  assert.ok(finSec.confidence >= 80, 'Finance confidence should be high with multiple transactions');
  console.log(`  -> Income: +${finSec.totalIncome} | Expenses: -${finSec.totalExpenses} | Net Cashflow: +${finSec.netCashflow} (${finSec.savingsRate}% savings)`);

  // ========================================================
  // TEST 5: Family Section Verification
  // ========================================================
  console.log('\n[TEST 5] Verifying Family Section...');
  const famSec = draft.familySection;
  assert.ok(famSec, 'Family section must exist');
  assert.strictEqual(famSec.completedEventsCount, 1, 'Completed events: 1');
  assert.strictEqual(famSec.delayedOrPendingCount, 0, 'Delayed/pending: 0');
  assert.strictEqual(famSec.familyEngagement, 80, 'Family engagement: 80%');
  console.log(`  -> Completed Events: ${famSec.completedEventsCount} | Pending: ${famSec.delayedOrPendingCount}`);

  // ========================================================
  // TEST 6: Strategic Section, Week Theme & AI Priorities
  // ========================================================
  console.log('\n[TEST 6] Verifying Strategic Insight, Week Theme & Structured Priorities...');
  const stratSec = draft.strategicSection;
  assert.ok(stratSec, 'Strategic section must exist');
  assert.ok(typeof draft.weekTheme === 'string' && draft.weekTheme.length > 5, 'Week theme must be set');
  assert.ok(typeof stratSec.bestDecision === 'string' && stratSec.bestDecision.length > 5, 'Best decision must be populated');
  assert.ok(typeof stratSec.biggestRisk === 'string' && stratSec.biggestRisk.length > 5, 'Biggest risk must be populated');
  assert.ok(typeof stratSec.nextWeekTopPriority === 'string', 'Next week top priority must be populated');

  // Verify The 3 AI-Suggested Structured Priorities
  assert.strictEqual(stratSec.structuredPriorities.length, 3, 'Must have exactly 3 structured priorities');
  assert.strictEqual(stratSec.structuredPriorities[0].type, 'goal', 'Priority 1 must be goal-derived');
  assert.strictEqual(stratSec.structuredPriorities[1].type, 'risk', 'Priority 2 must be risk-mitigation');
  assert.strictEqual(stratSec.structuredPriorities[2].type, 'opportunity', 'Priority 3 must be opportunity-driven');

  console.log(`  -> Week Theme: "${draft.weekTheme}"`);
  console.log(`  -> Best Decision: "${stratSec.bestDecision}"`);
  console.log(`  -> Biggest Risk: "${stratSec.biggestRisk}"`);
  console.log(`  -> Priority 1 [🎯 Goal]: "${stratSec.structuredPriorities[0].title}"`);
  console.log(`  -> Priority 2 [⚠️ Risk]: "${stratSec.structuredPriorities[1].title}"`);
  console.log(`  -> Priority 3 [🚀 Opportunity]: "${stratSec.structuredPriorities[2].title}"`);

  // Verify Overall Review Confidence
  assert.ok(draft.reviewConfidence >= 70, `Review confidence should be high with rich data (${draft.reviewConfidence}%)`);
  console.log(`  -> Overall Review Confidence: ${draft.reviewConfidence}%`);

  // ========================================================
  // TEST 7: Publish Review & Timeline Event Recording
  // ========================================================
  console.log('\n[TEST 7] Verifying Publish Review & Timeline Integration...');
  publishWeeklyReview(testUserId, draft);

  const pastReviews = getPastWeeklyReviews(testUserId);
  assert.strictEqual(pastReviews.length, 1, 'Past reviews should contain the published review');
  assert.strictEqual(pastReviews[0].id, draft.id, 'Published review ID must match');
  assert.strictEqual(pastReviews[0].weekTheme, draft.weekTheme, 'Published review week theme must match');

  // Verify Timeline Event recorded
  const timelineEvents = getStoredEvents(testUserId);
  const reviewTimelineEvent = timelineEvents.find(e => e.type === 'weekly_review_published');
  assert.ok(reviewTimelineEvent, 'Timeline must contain weekly_review_published event');
  assert.strictEqual(reviewTimelineEvent.metadata?.reviewId, draft.id, 'Timeline event must link to review ID');
  console.log(`  -> Review successfully persisted to Local Storage.`);
  console.log(`  -> Milestone event officially recorded in Life Timeline: "${reviewTimelineEvent.title}"`);

  console.log('\n=============================================================');
  console.log('✅ ALL 7 WEEKLY LIFE REVIEW ENGINE V1 TESTS PASSED WITH 100%!');
  console.log('=============================================================\n');
}

runWeeklyReviewEngineTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
