import React, { useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { LifePersona, LifeDomainId } from '../types';
import { purgeLegacyGlobalKeys } from './storageHelpers';
import { recordLifeEvent as recordLifeEventService } from '../services/lifeOSTimelineService';

import { AuthProvider, useAuth } from './AuthContext';
import { UIProvider, useUI } from './UIContext';
import { LifeOSProvider, useLifeOS } from './LifeOSContext';
import { AcademicProvider, useAcademic } from './AcademicContext';
import { BusinessProvider, useBusiness } from './BusinessContext';
import { SyncProvider, useSync } from './SyncContext';

// Helper component to initialize legacy cleanup once
const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    purgeLegacyGlobalKeys();
  }, []);

  return <>{children}</>;
};

/**
 * 🌟 Root Modular Provider Hierarchy
 * Auth -> UI -> LifeOS -> Academic -> Business -> Sync (Infrastructure Coordinator)
 */
export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AuthProvider>
      <UIProvider>
        <LifeOSProvider>
          <AcademicProvider>
            <BusinessProvider>
              <SyncProvider>
                <AppInitializer>
                  {children}
                </AppInitializer>
              </SyncProvider>
            </BusinessProvider>
          </AcademicProvider>
        </LifeOSProvider>
      </UIProvider>
    </AuthProvider>
  );
};

// Backward-compatibility alias
export const AppProvider = AppProviders;

/**
 * 🛡️ Composite Facade: useApp()
 * Protects backward compatibility with 100% of existing components.
 * Wrapped in useMemo to eliminate mass re-renders if domain references remain unchanged.
 */
export const useApp = () => {
  const auth = useAuth();
  const ui = useUI();
  const lifeos = useLifeOS();
  const academic = useAcademic();
  const business = useBusiness();
  const sync = useSync();

  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b']
      });
    } catch {}
  }, []);

  const setPersona = useCallback((persona: LifePersona) => {
    lifeos.updateUserProfile({ persona });
  }, [lifeos]);

  const toggleDomain = useCallback((domainId: LifeDomainId) => {
    if (!lifeos.userProfile) return;
    const current = lifeos.userProfile.activeDomains || [];
    const updated = current.includes(domainId)
      ? current.filter(d => d !== domainId)
      : [...current, domainId];
    lifeos.updateUserProfile({ activeDomains: updated });
  }, [lifeos]);

  const setActiveDomains = useCallback((domains: LifeDomainId[]) => {
    lifeos.updateUserProfile({ activeDomains: domains });
  }, [lifeos]);

  const recordLifeEvent = useCallback((eventData: any) => {
    if (auth.user?.id) {
      return recordLifeEventService(auth.user.id, eventData);
    }
    return eventData;
  }, [auth.user?.id]);

  const resetAllData = useCallback(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
      window.location.reload();
    }
  }, []);

  return useMemo(() => ({
    // Auth & Identity
    ...auth,

    // UI & Routing
    ...ui,

    // LifeOS Core
    ...lifeos,
    toggleGoalMilestone: (goalId: string, milestoneId: string) => {
      // Toggle logic using current milestone state
      const goal = lifeos.lifeGoals.find(g => g.id === goalId);
      const ms = goal?.milestones?.find(m => m.id === milestoneId);
      lifeos.updateGoalMilestoneStatus(goalId, milestoneId, !ms?.isCompleted);
    },
    setPersona,
    toggleDomain,
    setActiveDomains,

    // Academic Domain
    ...academic,
    studentNotes: academic.notes,

    // Business Domain
    ...business,

    // Sync Infrastructure
    ...sync,

    // Utility Helpers
    triggerConfetti,
    resetAllData,
    recordLifeEvent
  }), [
    auth,
    ui,
    lifeos,
    academic,
    business,
    sync,
    setPersona,
    toggleDomain,
    setActiveDomains,
    triggerConfetti,
    resetAllData,
    recordLifeEvent
  ]);
};

// 🌟 Re-export All Domain Contexts, Hooks, and Fine-Grained Selectors
export * from './AuthContext';
export * from './UIContext';
export * from './LifeOSContext';
export * from './AcademicContext';
export * from './BusinessContext';
export * from './SyncContext';
export * from './storageHelpers';
