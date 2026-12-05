import prisma from '../server/config/db';
import { saveSyncData, getSyncData } from '../server/controllers/sync.controller';

async function runSprint2IntegrityTests() {
  console.log("=== SPRINT 2 INTEGRITY & ANTI-RESURRECTION TEST SUITE ===\n");

  const testEmail = `test_integrity_${Date.now()}@elmajilu.com`;

  // 1. Create Test User
  console.log("[TEST 1] Creating test user and multi-layer entities...");
  const user = await prisma.user.create({
    data: {
      name: "Integrity Test User",
      email: testEmail,
      password: "hashed_dummy_password",
      role: "CLIENT"
    }
  });
  console.log(`  -> User created with ID: ${user.id}`);

  // Create child entities
  const goal = await prisma.lifeGoal.create({
    data: {
      id: `goal_test_${Date.now()}`,
      title: "Master Quantum Physics",
      userId: user.id
    }
  });

  const member = await prisma.familyMember.create({
    data: {
      id: `fam_test_${Date.now()}`,
      name: "Beloved Sister",
      role: "daughter",
      userId: user.id
    }
  });

  const note = await prisma.knowledgeNote.create({
    data: {
      id: `know_test_${Date.now()}`,
      title: "System Architecture Notes",
      category: "Tech",
      content: "Tombstones eliminate resurrection bugs.",
      userId: user.id
    }
  });

  const task = await prisma.task.create({
    data: {
      title: "Integrity Task",
      userId: user.id
    }
  });

  console.log("  -> Entities created in DB: 1 LifeGoal, 1 FamilyMember, 1 KnowledgeNote, 1 Task.\n");

  // 2. Test Tombstone Processing via Sync API
  console.log("[TEST 2] Simulating client sync with TOMBSTONES for Goal and FamilyMember...");
  const mockReqSave = {
    user: { userId: user.id },
    body: {
      tombstones: [
        { entityType: 'LifeGoal', entityId: goal.id, deletedAt: new Date().toISOString() },
        { entityType: 'FamilyMember', entityId: member.id, deletedAt: new Date().toISOString() }
      ]
    }
  } as any;

  let saveStatusCode = 200;
  let saveResponseBody: any = null;
  const mockResSave = {
    status: (code: number) => {
      saveStatusCode = code;
      return {
        json: (b: any) => { saveResponseBody = b; }
      };
    },
    json: (b: any) => { saveResponseBody = b; }
  } as any;

  await saveSyncData(mockReqSave, mockResSave);
  console.log(`  -> saveSyncData returned status: ${saveStatusCode}`);

  // 3. Verify SQLite DB State after Tombstones
  console.log("[TEST 3] Verifying soft-delete in SQLite database...");
  const dbGoal = await prisma.lifeGoal.findUnique({ where: { id: goal.id } });
  const dbMember = await prisma.familyMember.findUnique({ where: { id: member.id } });
  const dbNote = await prisma.knowledgeNote.findUnique({ where: { id: note.id } });

  console.log(`  -> Goal deletedAt in DB:`, dbGoal?.deletedAt);
  console.log(`  -> FamilyMember deletedAt in DB:`, dbMember?.deletedAt);
  console.log(`  -> KnowledgeNote deletedAt in DB (untouched):`, dbNote?.deletedAt);

  if (!dbGoal?.deletedAt || !dbMember?.deletedAt) {
    throw new Error("FAIL: Tombstones did not set deletedAt in SQLite!");
  }
  if (dbNote?.deletedAt !== null) {
    throw new Error("FAIL: Untouched entity received deletedAt!");
  }
  console.log("  -> PASSED: SQLite correctly recorded soft-deletes via tombstones.\n");

  // 4. Test Anti-Resurrection via GET /api/sync
  console.log("[TEST 4] Simulating GET /api/sync from a second device (Anti-Resurrection Test)...");
  let syncData: any = null;
  const mockReqGet = {
    user: { userId: user.id }
  } as any;
  const mockResGet = {
    json: (data: any) => { syncData = data; },
    status: (code: number) => ({ json: (data: any) => { syncData = data; } })
  } as any;

  await getSyncData(mockReqGet, mockResGet);

  const goalReturned = syncData.lifeGoals.find((g: any) => g.id === goal.id);
  const memberReturned = syncData.familyMembers.find((m: any) => m.id === member.id);
  const noteReturned = syncData.knowledgeNotes.find((n: any) => n.id === note.id);

  console.log(`  -> Deleted Goal returned in GET sync: ${!!goalReturned} (Expected: false)`);
  console.log(`  -> Deleted FamilyMember returned in GET sync: ${!!memberReturned} (Expected: false)`);
  console.log(`  -> Active KnowledgeNote returned in GET sync: ${!!noteReturned} (Expected: true)`);

  if (goalReturned || memberReturned) {
    throw new Error("FAIL: Deleted entities resurrected in sync data!");
  }
  if (!noteReturned) {
    throw new Error("FAIL: Active knowledge note was not returned in sync data!");
  }
  console.log("  -> PASSED: 100% Anti-Resurrection verified. Deleted items never resurrect.\n");

  // 5. Test Cascade Deletion on User Delete
  console.log("[TEST 5] Testing CASCADE DELETION when User is deleted...");
  await prisma.user.delete({ where: { id: user.id } });

  // Verify all child records were cascade-deleted
  const remainingGoal = await prisma.lifeGoal.findUnique({ where: { id: goal.id } });
  const remainingMember = await prisma.familyMember.findUnique({ where: { id: member.id } });
  const remainingNote = await prisma.knowledgeNote.findUnique({ where: { id: note.id } });
  const remainingTask = await prisma.task.findUnique({ where: { id: task.id } });

  console.log(`  -> Remaining Goal: ${!!remainingGoal}`);
  console.log(`  -> Remaining Member: ${!!remainingMember}`);
  console.log(`  -> Remaining Note: ${!!remainingNote}`);
  console.log(`  -> Remaining Task: ${!!remainingTask}`);

  if (remainingGoal || remainingMember || remainingNote || remainingTask) {
    throw new Error("FAIL: Cascade delete did not purge child entities!");
  }
  console.log("  -> PASSED: Cascade delete successfully cleaned up all child records.\n");

  console.log("=========================================");
  console.log("ALL SPRINT 2 INTEGRITY TESTS PASSED (5/5)!");
  console.log("=========================================");
}

runSprint2IntegrityTests()
  .catch(err => {
    console.error("TEST FAILED:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
