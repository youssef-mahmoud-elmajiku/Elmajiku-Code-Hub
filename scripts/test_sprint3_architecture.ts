import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  getUserKey,
  readUserStorage,
  writeUserStorage,
  recordTombstone,
  getPendingTombstones,
  clearPendingTombstones,
  purgeLegacyGlobalKeys
} from '../src/context/storageHelpers';

// Mock localStorage in Node environment
const store: Record<string, string> = {};
(global as any).localStorage = {
  getItem: (key: string) => store[key] || null,
  setItem: (key: string, value: string) => { store[key] = value; },
  removeItem: (key: string) => { delete store[key]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); },
  key: (index: number) => Object.keys(store)[index] || null,
  get length() { return Object.keys(store).length; }
};

async function runSprint3ArchitectureTests() {
  console.log('=== SPRINT 3 CONTEXT ARCHITECTURE & SELECTORS TEST SUITE ===\n');

  // TEST 1: Multi-User Scoped Storage Isolation
  console.log('[TEST 1] Verifying User-Scoped Storage Isolation...');
  const userA = 'user_alpha_123';
  const userB = 'user_beta_456';

  const goalsUserA = [{ id: 'g1', title: 'Learn Rust', domainId: 'learning', targetDate: '2026-12-31', progress: 50, status: 'active', createdAt: '2026-01-01' }];
  const goalsUserB = [{ id: 'g2', title: 'Run Marathon', domainId: 'health', targetDate: '2026-11-30', progress: 20, status: 'active', createdAt: '2026-01-01' }];

  writeUserStorage('lifeGoals', userA, goalsUserA as any);
  writeUserStorage('lifeGoals', userB, goalsUserB as any);

  const readA = readUserStorage<any>('lifeGoals', userA);
  const readB = readUserStorage<any>('lifeGoals', userB);

  assert.strictEqual(readA.length, 1, 'User A should have exactly 1 goal');
  assert.strictEqual(readA[0].title, 'Learn Rust', 'User A goal title match');
  assert.strictEqual(readB.length, 1, 'User B should have exactly 1 goal');
  assert.strictEqual(readB[0].title, 'Run Marathon', 'User B goal title match');
  console.log('  -> PASS: User data is strictly isolated by user ID keying.\n');

  // TEST 2: Tombstone Lifecycle in Storage Helpers
  console.log('[TEST 2] Verifying Tombstone Staging & Clear Lifecycle...');
  recordTombstone(userA, 'LifeGoal', 'g1');
  recordTombstone(userA, 'LifeHabit', 'h1');
  recordTombstone(userA, 'LifeGoal', 'g1'); // Duplicate check

  const pending = getPendingTombstones(userA);
  assert.strictEqual(pending.length, 2, 'Pending tombstones should deduplicate records');
  assert.ok(pending.some(t => t.entityType === 'LifeGoal' && t.entityId === 'g1'));
  assert.ok(pending.some(t => t.entityType === 'LifeHabit' && t.entityId === 'h1'));

  clearPendingTombstones(userA);
  const afterClear = getPendingTombstones(userA);
  assert.strictEqual(afterClear.length, 0, 'Tombstones should be empty after clearPendingTombstones');
  console.log('  -> PASS: Tombstone lifecycle verified without memory leaks.\n');

  // TEST 3: Legacy Global Key Purge
  console.log('[TEST 3] Verifying Legacy Global Key Cleanup...');
  (global as any).localStorage.setItem('elmajilu_tasks', '["legacy_global_data"]');
  (global as any).localStorage.setItem('elmajilu_projects', '["legacy_projects"]');
  assert.ok((global as any).localStorage.getItem('elmajilu_tasks') !== null);

  purgeLegacyGlobalKeys();
  assert.strictEqual((global as any).localStorage.getItem('elmajilu_tasks'), null);
  assert.strictEqual((global as any).localStorage.getItem('elmajilu_projects'), null);
  console.log('  -> PASS: Legacy un-scoped storage successfully purged.\n');

  // TEST 4: Context Exports & Fine-Grained Selectors
  console.log('[TEST 4] Verifying Context Index & Fine-Grained Selectors Export Matrix...');
  const AppContext = await import('../src/context/AppContext');

  const requiredExports = [
    'AppProviders',
    'AppProvider',
    'useApp',
    'useAuth',
    'AuthProvider',
    'useUI',
    'UIProvider',
    'useLifeOS',
    'LifeOSProvider',
    'useLifeGoals',
    'useLifeHabits',
    'useFamilyMembers',
    'useFamilyEvents',
    'useHealthMetrics',
    'useFinanceTransactions',
    'useKnowledgeNotes',
    'useUserProfile',
    'useAcademic',
    'AcademicProvider',
    'useSubjects',
    'useLectures',
    'useStudentTasks',
    'useObstacles',
    'useStudyNotes',
    'useExams',
    'useBusiness',
    'BusinessProvider',
    'useProjects',
    'useTeamMembers',
    'useTimeLogs',
    'useClients',
    'useInvoices',
    'useContentPosts',
    'useAppNotifications',
    'useSync',
    'SyncProvider'
  ];

  for (const exp of requiredExports) {
    assert.ok(typeof (AppContext as any)[exp] === 'function', `Expected export ${exp} to be a function`);
  }
  console.log(`  -> PASS: All ${requiredExports.length} Providers and Selectors are cleanly exported.\n`);

  // TEST 5: Verification of Converted Target Components
  console.log('[TEST 5] Checking Target Component Codebase for Granular Decoupling...');
  const targetFiles = [
    'src/components/workspace/LifeOSGoalsView.tsx',
    'src/components/workspace/LifeOSAnalyticsView.tsx',
    'src/components/workspace/LifeTimelineView.tsx',
    'src/components/workspace/LifeOSDashboard.tsx',
    'src/components/company/ProjectsManager.tsx',
    'src/components/student/StudentDashboard.tsx'
  ];

  for (const relPath of targetFiles) {
    const fullPath = path.resolve(process.cwd(), relPath);
    const content = fs.readFileSync(fullPath, 'utf8');
    const hasUseAppImport = content.includes("import { useApp } from '../../context/AppContext'");
    const hasUseAppCall = /\buseApp\(\)/.test(content);

    assert.ok(!hasUseAppImport, `${relPath} must NOT import useApp directly`);
    assert.ok(!hasUseAppCall, `${relPath} must NOT invoke useApp()`);
    console.log(`  -> PASS: ${path.basename(relPath)} fully decoupled from monolithic useApp.`);
  }

  console.log('\n======================================================');
  console.log('✅ ALL SPRINT 3 CONTEXT ARCHITECTURE TESTS PASSED 100%');
  console.log('======================================================\n');
}

runSprint3ArchitectureTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
