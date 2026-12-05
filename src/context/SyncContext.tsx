import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { safeApiFetch } from '../services/api';
import { useAuth } from './AuthContext';
import { useLifeOS } from './LifeOSContext';
import { useAcademic } from './AcademicContext';
import { useBusiness } from './BusinessContext';
import { getPendingTombstones, clearPendingTombstones } from './storageHelpers';

export interface SyncContextType {
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  forceSync: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const userId = user?.id;

  const {
    lifeGoals,
    lifeHabits,
    healthMetrics,
    financeTransactions,
    familyMembers,
    familyEvents,
    knowledgeNotes,
    userProfile
  } = useLifeOS();

  const {
    subjects,
    lectures,
    studentTasks,
    obstacles,
    notes,
    exams
  } = useAcademic();

  const {
    projects,
    teamMembers,
    timeLogs,
    clients,
    invoices,
    contentPosts,
    notifications
  } = useBusiness();

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const executeSync = useCallback(async () => {
    if (!userId || !token || token.startsWith('local_token_')) return;

    setIsSyncing(true);
    setSyncError(null);

    const pendingTombstones = getPendingTombstones(userId);

    try {
      const res = await safeApiFetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          subjects,
          lectures,
          tasks: studentTasks,
          obstacles,
          exams,
          studentNotes: notes,
          projects,
          teamMembers,
          timeLogs,
          clients,
          invoices,
          contentPosts,
          notifications,
          // LifeOS Persistence Payload
          lifeGoals,
          lifeHabits,
          healthMetrics,
          financeTransactions,
          familyMembers,
          familyEvents,
          knowledgeNotes,
          userProfile,
          // Synchronized deletions
          tombstones: pendingTombstones
        })
      });

      if (res.ok) {
        if (pendingTombstones.length > 0) {
          clearPendingTombstones(userId);
        }
        const now = new Date().toISOString();
        setLastSyncedAt(now);
      } else {
        setSyncError(res.error || 'فشلت المزامنة مع الخادم');
      }
    } catch (err: any) {
      setSyncError(err.message || 'خطأ في الاتصال بالخادم أثناء المزامنة');
    } finally {
      setIsSyncing(false);
    }
  }, [
    userId,
    token,
    subjects,
    lectures,
    studentTasks,
    obstacles,
    notes,
    exams,
    projects,
    teamMembers,
    timeLogs,
    clients,
    invoices,
    contentPosts,
    notifications,
    lifeGoals,
    lifeHabits,
    healthMetrics,
    financeTransactions,
    familyMembers,
    familyEvents,
    knowledgeNotes,
    userProfile
  ]);

  // Periodic Debounced Server Sync
  useEffect(() => {
    if (!userId || !token || token.startsWith('local_token_')) return;

    const timer = setTimeout(() => {
      executeSync();
    }, 2000);

    return () => clearTimeout(timer);
  }, [executeSync, userId, token]);

  const value = useMemo<SyncContextType>(() => ({
    isSyncing,
    lastSyncedAt,
    syncError,
    forceSync: executeSync
  }), [isSyncing, lastSyncedAt, syncError, executeSync]);

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

export const useSync = (): SyncContextType => {
  const context = useContext(SyncContext);
  if (!context) throw new Error('useSync must be used within a SyncProvider');
  return context;
};
