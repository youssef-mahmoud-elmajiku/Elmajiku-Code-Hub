import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  UserProfile,
  LifeGoal,
  LifeHabit,
  FamilyMember,
  FamilyEvent,
  HealthMetric,
  FinanceTransaction,
  KnowledgeNote,
  LifePersona,
  LifeDomainId
} from '../types';
import {
  getInitialLifeGoalsForPersona,
  getInitialHabitsForPersona,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_FAMILY_EVENTS,
  INITIAL_HEALTH_METRICS,
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_KNOWLEDGE_NOTES
} from '../data/initialLifeOSData';
import {
  recordLifeEvent as recordLifeEventService,
  seedInitialEventHistory
} from '../services/lifeOSTimelineService';
import { useAuth } from './AuthContext';
import {
  readUserStorage,
  readSingleUserStorage,
  writeUserStorage,
  recordTombstone
} from './storageHelpers';

export interface LifeOSContextType {
  userProfile: UserProfile | null;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  completeOnboarding: (persona: LifePersona, selectedDomains: LifeDomainId[], initialGoalTitle?: string) => void;

  lifeGoals: LifeGoal[];
  addLifeGoal: (goal: Omit<LifeGoal, 'id' | 'createdAt'>) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  updateGoalMilestoneStatus: (goalId: string, milestoneId: string, isCompleted: boolean) => void;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  deleteLifeGoal: (id: string) => void;

  lifeHabits: LifeHabit[];
  addHabit: (habit: Omit<LifeHabit, 'id' | 'streak' | 'isCompletedToday'>) => void;
  toggleHabit: (id: string) => void;

  familyMembers: FamilyMember[];
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  deleteFamilyMember: (id: string) => void;

  familyEvents: FamilyEvent[];
  addFamilyEvent: (event: Omit<FamilyEvent, 'id' | 'isCompleted'>) => void;
  toggleFamilyEvent: (id: string) => void;
  deleteFamilyEvent: (id: string) => void;

  healthMetrics: HealthMetric[];
  logHealthMetric: (metric: Omit<HealthMetric, 'id'>) => void;

  financeTransactions: FinanceTransaction[];
  addFinanceTransaction: (tx: Omit<FinanceTransaction, 'id'>) => void;

  knowledgeNotes: KnowledgeNote[];
  addKnowledgeNote: (note: Omit<KnowledgeNote, 'id' | 'updatedAt'>) => void;
  updateKnowledgeNote: (id: string, updates: Partial<KnowledgeNote>) => void;
  deleteKnowledgeNote: (id: string) => void;

  triggerConfetti: () => void;
  recordLifeEvent: (eventData: any) => any;
}

const LifeOSContext = createContext<LifeOSContextType | undefined>(undefined);

export const triggerConfetti = () => {
  try {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b']
    });
  } catch {}
};

export const LifeOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [userProfile, setUserProfile] = useState<UserProfile | null>(() =>
    readSingleUserStorage<UserProfile>('userProfile', userId)
  );

  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    const prof = readSingleUserStorage<UserProfile>('userProfile', userId);
    return !prof || !prof.hasCompletedOnboarding;
  });

  const [lifeGoals, setLifeGoals] = useState<LifeGoal[]>(() => {
    const saved = readUserStorage<LifeGoal>('lifeGoals', userId);
    const prof = readSingleUserStorage<UserProfile>('userProfile', userId);
    return saved.length > 0 ? saved : (prof?.persona ? getInitialLifeGoalsForPersona(prof.persona) : []);
  });

  const [lifeHabits, setLifeHabits] = useState<LifeHabit[]>(() => {
    const saved = readUserStorage<LifeHabit>('lifeHabits', userId);
    const prof = readSingleUserStorage<UserProfile>('userProfile', userId);
    return saved.length > 0 ? saved : (prof?.persona ? getInitialHabitsForPersona(prof.persona) : []);
  });

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() => {
    const saved = readUserStorage<FamilyMember>('familyMembers', userId);
    return saved.length > 0 ? saved : INITIAL_FAMILY_MEMBERS;
  });

  const [familyEvents, setFamilyEvents] = useState<FamilyEvent[]>(() => {
    const saved = readUserStorage<FamilyEvent>('familyEvents', userId);
    return saved.length > 0 ? saved : INITIAL_FAMILY_EVENTS;
  });

  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>(() => {
    const saved = readUserStorage<HealthMetric>('healthMetrics', userId);
    return saved.length > 0 ? saved : INITIAL_HEALTH_METRICS;
  });

  const [financeTransactions, setFinanceTransactions] = useState<FinanceTransaction[]>(() => {
    const saved = readUserStorage<FinanceTransaction>('financeTransactions', userId);
    return saved.length > 0 ? saved : INITIAL_FINANCE_TRANSACTIONS;
  });

  const [knowledgeNotes, setKnowledgeNotes] = useState<KnowledgeNote[]>(() => {
    const saved = readUserStorage<KnowledgeNote>('knowledgeNotes', userId);
    return saved.length > 0 ? saved : INITIAL_KNOWLEDGE_NOTES;
  });

  // Switch collections on user change
  useEffect(() => {
    if (!userId) {
      setUserProfile(null);
      setLifeGoals([]);
      setLifeHabits([]);
      setFamilyMembers([]);
      setFamilyEvents([]);
      setHealthMetrics([]);
      setFinanceTransactions([]);
      setKnowledgeNotes([]);
      return;
    }

    const savedProf = readSingleUserStorage<UserProfile>('userProfile', userId);
    setUserProfile(savedProf);
    setIsOnboardingOpen(!savedProf || !savedProf.hasCompletedOnboarding);

    const goals = readUserStorage<LifeGoal>('lifeGoals', userId);
    setLifeGoals(goals.length > 0 ? goals : (savedProf?.persona ? getInitialLifeGoalsForPersona(savedProf.persona) : []));

    const habits = readUserStorage<LifeHabit>('lifeHabits', userId);
    setLifeHabits(habits.length > 0 ? habits : (savedProf?.persona ? getInitialHabitsForPersona(savedProf.persona) : []));

    const famMem = readUserStorage<FamilyMember>('familyMembers', userId);
    setFamilyMembers(famMem.length > 0 ? famMem : INITIAL_FAMILY_MEMBERS);

    const famEv = readUserStorage<FamilyEvent>('familyEvents', userId);
    setFamilyEvents(famEv.length > 0 ? famEv : INITIAL_FAMILY_EVENTS);

    const health = readUserStorage<HealthMetric>('healthMetrics', userId);
    setHealthMetrics(health.length > 0 ? health : INITIAL_HEALTH_METRICS);

    const fin = readUserStorage<FinanceTransaction>('financeTransactions', userId);
    setFinanceTransactions(fin.length > 0 ? fin : INITIAL_FINANCE_TRANSACTIONS);

    const know = readUserStorage<KnowledgeNote>('knowledgeNotes', userId);
    setKnowledgeNotes(know.length > 0 ? know : INITIAL_KNOWLEDGE_NOTES);
  }, [userId]);

  // Sync to local scoped storage
  useEffect(() => { if (userId) writeUserStorage('userProfile', userId, userProfile); }, [userProfile, userId]);
  useEffect(() => { if (userId) writeUserStorage('lifeGoals', userId, lifeGoals); }, [lifeGoals, userId]);
  useEffect(() => { if (userId) writeUserStorage('lifeHabits', userId, lifeHabits); }, [lifeHabits, userId]);
  useEffect(() => { if (userId) writeUserStorage('familyMembers', userId, familyMembers); }, [familyMembers, userId]);
  useEffect(() => { if (userId) writeUserStorage('familyEvents', userId, familyEvents); }, [familyEvents, userId]);
  useEffect(() => { if (userId) writeUserStorage('healthMetrics', userId, healthMetrics); }, [healthMetrics, userId]);
  useEffect(() => { if (userId) writeUserStorage('financeTransactions', userId, financeTransactions); }, [financeTransactions, userId]);
  useEffect(() => { if (userId) writeUserStorage('knowledgeNotes', userId, knowledgeNotes); }, [knowledgeNotes, userId]);

  // Seed Initial Event History if empty
  useEffect(() => {
    if (userId) {
      seedInitialEventHistory(userId, {
        lifeGoals,
        lifeHabits,
        financeTransactions,
        projects: [],
        familyEvents,
        knowledgeNotes
      });
    }
  }, [userId]);

  const recordLifeEvent = useCallback((event: Parameters<typeof recordLifeEventService>[1]) => {
    if (userId) {
      recordLifeEventService(userId, event);
    }
  }, [userId]);

  const updateUserProfile = useCallback((updates: Partial<UserProfile>) => {
    setUserProfile(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  const completeOnboarding = useCallback((persona: LifePersona, selectedDomains: LifeDomainId[], initialGoalTitle?: string) => {
    const newProfile: UserProfile = {
      id: userId || 'profile',
      name: user?.name || 'مستخدم',
      email: user?.email || '',
      persona,
      activeDomains: selectedDomains,
      hasCompletedOnboarding: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setUserProfile(newProfile);
    setIsOnboardingOpen(false);

    const initialGoals = getInitialLifeGoalsForPersona(persona);
    if (initialGoalTitle && initialGoalTitle.trim()) {
      initialGoals.unshift({
        id: `goal_${Date.now()}`,
        title: initialGoalTitle.trim(),
        domainId: selectedDomains[0] || 'goals',
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'active',
        progress: 0,
        createdAt: new Date().toISOString(),
        milestones: []
      });
    }
    setLifeGoals(initialGoals);
    setLifeHabits(getInitialHabitsForPersona(persona));
    triggerConfetti();

    recordLifeEvent({
      domainId: 'goals',
      type: 'profile_onboarded',
      title: `بدء رحلة الحياة: نمط ${persona === 'student' ? 'طالب' : persona === 'business_owner' ? 'رائد أعمال' : persona === 'doctor' ? 'طبيب' : persona === 'family_head' ? 'رب أسرة' : 'متكامل'}`,
      description: `تم تخصيص مجالات التركيز: ${selectedDomains.join('، ')}`,
      metadata: { persona, targetTab: 'lifeos_dashboard' }
    });
  }, [userId, user?.name, user?.email, recordLifeEvent]);

  const addLifeGoal = useCallback((goal: Omit<LifeGoal, 'id' | 'createdAt'>) => {
    const newGoal: LifeGoal = {
      ...goal,
      id: `goal_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setLifeGoals(prev => [newGoal, ...prev]);

    recordLifeEvent({
      domainId: goal.domainId || 'goals',
      type: 'goal_created',
      title: `صياغة هدف استراتيجي: ${goal.title}`,
      description: goal.description || 'تم إدراج الهدف في خطة التتبع الحياتية',
      metadata: { targetDate: goal.targetDate, targetTab: 'lifeos_goals' }
    });
  }, [recordLifeEvent]);

  const updateGoalProgress = useCallback((id: string, progress: number) => {
    setLifeGoals(prev => prev.map(g => {
      if (g.id === id) {
        const isCompleted = progress >= 100;
        if (isCompleted && g.progress < 100) {
          triggerConfetti();
          recordLifeEvent({
            domainId: g.domainId || 'goals',
            type: 'goal_completed',
            title: `إنجاز هدف استراتيجي: ${g.title} 🎯`,
            description: `تم الوصول لنسبة إنجاز 100% بنجاح!`,
            metadata: { entityId: g.id, targetTab: 'lifeos_goals' }
          });
        }
        return {
          ...g,
          progress: Math.min(100, Math.max(0, progress)),
          status: isCompleted ? 'completed' : g.status === 'completed' ? 'active' : g.status
        };
      }
      return g;
    }));
  }, [recordLifeEvent]);

  const updateGoalMilestoneStatus = useCallback((goalId: string, milestoneId: string, isCompleted: boolean) => {
    setLifeGoals(prev => prev.map(g => {
      if (g.id !== goalId) return g;
      const updatedMilestones = (g.milestones || []).map(m =>
        m.id === milestoneId ? { ...m, isCompleted } : m
      );
      const completedCount = updatedMilestones.filter(m => m.isCompleted).length;
      const totalCount = updatedMilestones.length;
      const autoProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : g.progress;
      const status = autoProgress >= 100 ? 'completed' : (g.status === 'completed' ? 'active' : g.status);

      if (autoProgress >= 100 && g.progress < 100) {
        triggerConfetti();
      }

      recordLifeEvent({
        domainId: g.domainId || 'goals',
        type: isCompleted ? 'milestone_completed' : 'goal_progress_updated',
        title: isCompleted ? `إتمام مرحلة: ${updatedMilestones.find(m => m.id === milestoneId)?.title || ''}` : `تحديث هدف: ${g.title}`,
        description: `التقدم الإجمالي: ${autoProgress}%`,
        metadata: { previousProgress: g.progress, newProgress: autoProgress, entityId: g.id, targetTab: 'lifeos_goals' }
      });

      return {
        ...g,
        milestones: updatedMilestones,
        progress: autoProgress,
        status
      };
    }));
  }, [recordLifeEvent]);

  const toggleGoalMilestone = useCallback((goalId: string, milestoneId: string) => {
    setLifeGoals(prev => {
      const goal = prev.find(g => g.id === goalId);
      const ms = goal?.milestones?.find(m => m.id === milestoneId);
      const nextDone = !ms?.isCompleted;
      return prev.map(g => {
        if (g.id !== goalId) return g;
        const updatedMilestones = (g.milestones || []).map(m =>
          m.id === milestoneId ? { ...m, isCompleted: nextDone } : m
        );
        const completedCount = updatedMilestones.filter(m => m.isCompleted).length;
        const totalCount = updatedMilestones.length;
        const autoProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : g.progress;
        const status = autoProgress >= 100 ? 'completed' : (g.status === 'completed' ? 'active' : g.status);

        if (autoProgress >= 100 && g.progress < 100) {
          triggerConfetti();
        }

        recordLifeEvent({
          domainId: g.domainId || 'goals',
          type: nextDone ? 'milestone_completed' : 'goal_progress_updated',
          title: nextDone ? `إتمام مرحلة: ${updatedMilestones.find(m => m.id === milestoneId)?.title || ''}` : `تحديث هدف: ${g.title}`,
          description: `التقدم الإجمالي: ${autoProgress}%`,
          metadata: { previousProgress: g.progress, newProgress: autoProgress, entityId: g.id, targetTab: 'lifeos_goals' }
        });

        return {
          ...g,
          milestones: updatedMilestones,
          progress: autoProgress,
          status
        };
      });
    });
  }, [recordLifeEvent]);

  const deleteLifeGoal = useCallback((id: string) => {
    recordTombstone(userId, 'LifeGoal', id);
    setLifeGoals(prev => prev.filter(g => g.id !== id));
  }, [userId]);

  const addHabit = useCallback((habit: Omit<LifeHabit, 'id' | 'streak' | 'isCompletedToday'>) => {
    const newHabit: LifeHabit = {
      ...habit,
      id: `habit_${Date.now()}`,
      streak: 0,
      isCompletedToday: false
    };
    setLifeHabits(prev => [...prev, newHabit]);
  }, []);

  const toggleHabit = useCallback((id: string) => {
    setLifeHabits(prev => prev.map(h => {
      if (h.id === id) {
        const nextDone = !h.isCompletedToday;
        const nextStreak = nextDone ? h.streak + 1 : Math.max(0, h.streak - 1);

        if (nextDone) {
          recordLifeEvent({
            domainId: h.domainId || 'health',
            type: 'habit_completed',
            title: `إنجاز عادة يومية: ${h.title}`,
            description: `استمرار سلسلة الإنجاز لمدة ${nextStreak} أيام متتالية 🔥`,
            metadata: { streak: nextStreak, entityId: h.id, targetTab: 'lifeos_dashboard' }
          });
        }

        return {
          ...h,
          isCompletedToday: nextDone,
          streak: nextStreak
        };
      }
      return h;
    }));
  }, [recordLifeEvent]);

  const addFamilyMember = useCallback((member: Omit<FamilyMember, 'id'>) => {
    const newMember: FamilyMember = { ...member, id: `fam_${Date.now()}` };
    setFamilyMembers(prev => [...prev, newMember]);
  }, []);

  const deleteFamilyMember = useCallback((id: string) => {
    recordTombstone(userId, 'FamilyMember', id);
    setFamilyMembers(prev => prev.filter(m => m.id !== id));
  }, [userId]);

  const addFamilyEvent = useCallback((event: Omit<FamilyEvent, 'id' | 'isCompleted'>) => {
    const newEvent: FamilyEvent = { ...event, id: `fe_${Date.now()}`, isCompleted: false };
    setFamilyEvents(prev => [newEvent, ...prev]);

    recordLifeEvent({
      domainId: 'family',
      type: 'family_event_created',
      title: `مناسبة عائلية: ${event.title}`,
      description: `الموعد: ${event.date} (${event.category || 'مناسبة'})`,
      metadata: { targetTab: 'lifeos_family' }
    });
  }, [recordLifeEvent]);

  const toggleFamilyEvent = useCallback((id: string) => {
    setFamilyEvents(prev => prev.map(e => {
      if (e.id === id) {
        const nextCompleted = !e.isCompleted;
        if (nextCompleted) {
          recordLifeEvent({
            domainId: 'family',
            type: 'family_event_completed',
            title: `إنجاز الالتزام العائلي: ${e.title} 👨‍👩‍👧‍👦`,
            metadata: { targetTab: 'lifeos_family' }
          });
        }
        return { ...e, isCompleted: nextCompleted };
      }
      return e;
    }));
  }, [recordLifeEvent]);

  const deleteFamilyEvent = useCallback((id: string) => {
    recordTombstone(userId, 'FamilyEvent', id);
    setFamilyEvents(prev => prev.filter(e => e.id !== id));
  }, [userId]);

  const logHealthMetric = useCallback((metric: Omit<HealthMetric, 'id'>) => {
    const newMetric: HealthMetric = { ...metric, id: `hm_${Date.now()}` };
    setHealthMetrics(prev => [newMetric, ...prev]);

    recordLifeEvent({
      domainId: 'health',
      type: metric.workoutMinutes && metric.workoutMinutes > 0 ? 'health_workout_logged' : 'health_metric_logged',
      title: metric.workoutMinutes && metric.workoutMinutes > 0
        ? `نشاط بدني: ${metric.workoutMinutes} دقيقة تمرين 🏃‍♂️`
        : `تسجيل مؤشرات الصحة والماء (${metric.waterCups || 0} أكواب)`,
      description: `نوم: ${metric.sleepHours || 7} س | مزاج: ${metric.mood || 'جيد'}`,
      metadata: { targetTab: 'lifeos_health' }
    });
  }, [recordLifeEvent]);

  const addFinanceTransaction = useCallback((tx: Omit<FinanceTransaction, 'id'>) => {
    const newTx: FinanceTransaction = { ...tx, id: `tx_${Date.now()}` };
    setFinanceTransactions(prev => [newTx, ...prev]);

    recordLifeEvent({
      domainId: 'finance',
      type: tx.type === 'income' ? 'finance_income_added' : 'finance_expense_added',
      title: tx.type === 'income' ? `إيراد مالي وارد: ${tx.title}` : `مصروف مالي: ${tx.title}`,
      description: `المبلغ: ${tx.amount.toLocaleString()} ر.س (${tx.category})`,
      metadata: { amount: tx.amount, targetTab: 'lifeos_finance' }
    });
  }, [recordLifeEvent]);

  const addKnowledgeNote = useCallback((note: Omit<KnowledgeNote, 'id' | 'updatedAt'>) => {
    const newNote: KnowledgeNote = { ...note, id: `note_${Date.now()}`, updatedAt: new Date().toISOString() };
    setKnowledgeNotes(prev => [newNote, ...prev]);

    recordLifeEvent({
      domainId: 'knowledge',
      type: 'knowledge_note_created',
      title: `تدوين في بنك المعرفة: ${note.title}`,
      description: `التصنيف: ${note.category || 'عام'} | ${note.tags?.join(', ') || ''}`,
      metadata: { targetTab: 'lifeos_knowledge' }
    });
  }, [recordLifeEvent]);

  const updateKnowledgeNote = useCallback((id: string, updates: Partial<KnowledgeNote>) => {
    setKnowledgeNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n));
  }, []);

  const deleteKnowledgeNote = useCallback((id: string) => {
    recordTombstone(userId, 'KnowledgeNote', id);
    setKnowledgeNotes(prev => prev.filter(n => n.id !== id));
  }, [userId]);

  const value = useMemo<LifeOSContextType>(() => ({
    userProfile,
    setUserProfile,
    updateUserProfile,
    isOnboardingOpen,
    setIsOnboardingOpen,
    completeOnboarding,
    lifeGoals,
    addLifeGoal,
    updateGoalProgress,
    updateGoalMilestoneStatus,
    toggleGoalMilestone,
    deleteLifeGoal,
    lifeHabits,
    addHabit,
    toggleHabit,
    familyMembers,
    addFamilyMember,
    deleteFamilyMember,
    familyEvents,
    addFamilyEvent,
    toggleFamilyEvent,
    deleteFamilyEvent,
    healthMetrics,
    logHealthMetric,
    financeTransactions,
    addFinanceTransaction,
    knowledgeNotes,
    addKnowledgeNote,
    updateKnowledgeNote,
    deleteKnowledgeNote,
    triggerConfetti,
    recordLifeEvent
  }), [
    userProfile,
    isOnboardingOpen,
    lifeGoals,
    lifeHabits,
    familyMembers,
    familyEvents,
    healthMetrics,
    financeTransactions,
    knowledgeNotes,
    updateUserProfile,
    completeOnboarding,
    addLifeGoal,
    updateGoalProgress,
    updateGoalMilestoneStatus,
    deleteLifeGoal,
    addHabit,
    toggleHabit,
    addFamilyMember,
    deleteFamilyMember,
    addFamilyEvent,
    toggleFamilyEvent,
    deleteFamilyEvent,
    logHealthMetric,
    addFinanceTransaction,
    addKnowledgeNote,
    updateKnowledgeNote,
    deleteKnowledgeNote,
    recordLifeEvent
  ]);

  return <LifeOSContext.Provider value={value}>{children}</LifeOSContext.Provider>;
};

export const useLifeOS = (): LifeOSContextType => {
  const context = useContext(LifeOSContext);
  if (!context) throw new Error('useLifeOS must be used within a LifeOSProvider');
  return context;
};

// 🎯 Fine-grained Selectors for High-Performance Re-render Isolation
export const useLifeGoals = () => {
  const { lifeGoals, addLifeGoal, updateGoalProgress, updateGoalMilestoneStatus, toggleGoalMilestone, deleteLifeGoal, triggerConfetti } = useLifeOS();
  return useMemo(() => ({
    lifeGoals,
    addLifeGoal,
    updateGoalProgress,
    updateGoalMilestoneStatus,
    toggleGoalMilestone,
    deleteLifeGoal,
    triggerConfetti
  }), [lifeGoals, addLifeGoal, updateGoalProgress, updateGoalMilestoneStatus, toggleGoalMilestone, deleteLifeGoal, triggerConfetti]);
};

export const useLifeHabits = () => {
  const { lifeHabits, addHabit, toggleHabit } = useLifeOS();
  return useMemo(() => ({ lifeHabits, addHabit, toggleHabit }), [lifeHabits, addHabit, toggleHabit]);
};

export const useFamilyMembers = () => {
  const { familyMembers, addFamilyMember, deleteFamilyMember } = useLifeOS();
  return useMemo(() => ({ familyMembers, addFamilyMember, deleteFamilyMember }), [familyMembers, addFamilyMember, deleteFamilyMember]);
};

export const useFamilyEvents = () => {
  const { familyEvents, addFamilyEvent, toggleFamilyEvent, deleteFamilyEvent } = useLifeOS();
  return useMemo(() => ({ familyEvents, addFamilyEvent, toggleFamilyEvent, deleteFamilyEvent }), [familyEvents, addFamilyEvent, toggleFamilyEvent, deleteFamilyEvent]);
};

export const useHealthMetrics = () => {
  const { healthMetrics, logHealthMetric } = useLifeOS();
  return useMemo(() => ({ healthMetrics, logHealthMetric }), [healthMetrics, logHealthMetric]);
};

export const useFinanceTransactions = () => {
  const { financeTransactions, addFinanceTransaction } = useLifeOS();
  return useMemo(() => ({ financeTransactions, addFinanceTransaction }), [financeTransactions, addFinanceTransaction]);
};

export const useKnowledgeNotes = () => {
  const { knowledgeNotes, addKnowledgeNote, updateKnowledgeNote, deleteKnowledgeNote } = useLifeOS();
  return useMemo(() => ({ knowledgeNotes, addKnowledgeNote, updateKnowledgeNote, deleteKnowledgeNote }), [knowledgeNotes, addKnowledgeNote, updateKnowledgeNote, deleteKnowledgeNote]);
};

export const useUserProfile = () => {
  const { userProfile, setUserProfile, updateUserProfile, isOnboardingOpen, setIsOnboardingOpen, completeOnboarding } = useLifeOS();
  return useMemo(() => ({
    userProfile,
    setUserProfile,
    updateUserProfile,
    isOnboardingOpen,
    setIsOnboardingOpen,
    completeOnboarding
  }), [userProfile, setUserProfile, updateUserProfile, isOnboardingOpen, setIsOnboardingOpen, completeOnboarding]);
};
