/**
 * Shared storage helpers for scoped multi-user local persistence.
 * Prevents key collision between users and isolates guest sessions.
 */

export const getUserKey = (collection: string, userId?: string | null): string | null => {
  if (!userId) return null;
  return `elmajilu_u_${userId}_${collection}`;
};

export const readUserStorage = <T>(collection: string, userId?: string | null): T[] => {
  const key = getUserKey(collection, userId);
  if (!key) return [];
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const readSingleUserStorage = <T>(collection: string, userId?: string | null): T | null => {
  const key = getUserKey(collection, userId);
  if (!key) return null;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const writeUserStorage = (collection: string, userId: string | null | undefined, data: any): void => {
  const key = getUserKey(collection, userId);
  if (!key) return;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data));
    }
  } catch {
    // Gracefully handle storage quota or privacy mode errors
  }
};

export const purgeLegacyGlobalKeys = (): void => {
  if (typeof localStorage === 'undefined') return;
  const legacyKeys = [
    'elmajilu_subjects', 'elmajilu_lectures', 'elmajilu_tasks', 'elmajilu_obstacles',
    'elmajilu_notes', 'elmajilu_exams', 'elmajilu_projects', 'elmajilu_teamMembers',
    'elmajilu_timeLogs', 'elmajilu_clients', 'elmajilu_invoices', 'elmajilu_contentPosts',
    'elmajilu_notifications'
  ];
  legacyKeys.forEach(k => {
    try {
      localStorage.removeItem(k);
    } catch {}
  });
};

export interface TombstoneRecord {
  entityType: string;
  entityId: string;
  deletedAt: string;
}

export const recordTombstone = (userId: string | null | undefined, entityType: string, entityId: string): void => {
  const current = readUserStorage<TombstoneRecord>('tombstones', userId);
  const filtered = current.filter(t => !(t.entityType.toLowerCase() === entityType.toLowerCase() && t.entityId === entityId));
  const newRecord: TombstoneRecord = {
    entityType,
    entityId,
    deletedAt: new Date().toISOString()
  };
  writeUserStorage('tombstones', userId, [...filtered, newRecord]);
};

export const getPendingTombstones = (userId: string | null | undefined): TombstoneRecord[] => {
  return readUserStorage<TombstoneRecord>('tombstones', userId);
};

export const clearPendingTombstones = (userId: string | null | undefined): void => {
  writeUserStorage('tombstones', userId, []);
};
