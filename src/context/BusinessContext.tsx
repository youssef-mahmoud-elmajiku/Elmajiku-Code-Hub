import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Project,
  ProjectMilestone,
  TeamMember,
  TimeLog,
  Client,
  Invoice,
  ContentPost,
  AppNotification
} from '../types';
import {
  INITIAL_PROJECTS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_TIME_LOGS,
  INITIAL_CLIENTS,
  INITIAL_INVOICES,
  INITIAL_CONTENT_POSTS,
  INITIAL_NOTIFICATIONS
} from '../data/initialData';
import { useAuth } from './AuthContext';
import { readUserStorage, writeUserStorage, recordTombstone } from './storageHelpers';

export interface BusinessContextType {
  projects: Project[];
  addProject: (proj: Omit<Project, 'id'>) => void;
  updateProjectProgress: (id: string, progress: number) => void;
  addProjectMilestone: (projectId: string, milestone: Omit<ProjectMilestone, 'id'> | (Omit<ProjectMilestone, 'id' | 'status' | 'clientApproved'> & { status?: ProjectMilestone['status']; clientApproved?: boolean })) => void;
  toggleMilestoneStatus: (projectId: string, milestoneId: string) => void;

  teamMembers: TeamMember[];
  addTeamMember: (member: Omit<TeamMember, 'id'>) => void;
  deleteTeamMember: (id: string) => void;

  timeLogs: TimeLog[];
  addTimeLog: (log: Omit<TimeLog, 'id'>) => void;

  clients: Client[];
  addClient: (client: Omit<Client, 'id'>) => void;

  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status']) => void;

  contentPosts: ContentPost[];
  addContentPost: (post: Omit<ContentPost, 'id'>) => void;
  updateContentPostStatus: (id: string, status: ContentPost['status']) => void;
  deleteContentPost: (id: string) => void;

  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, 'id' | 'isRead'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const triggerConfetti = () => {
  try {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b']
    });
  } catch {}
};

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [projects, setProjects] = useState<Project[]>(() => readUserStorage('projects', userId));
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => readUserStorage('teamMembers', userId));
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>(() => readUserStorage('timeLogs', userId));
  const [clients, setClients] = useState<Client[]>(() => readUserStorage('clients', userId));
  const [invoices, setInvoices] = useState<Invoice[]>(() => readUserStorage('invoices', userId));
  const [contentPosts, setContentPosts] = useState<ContentPost[]>(() => readUserStorage('contentPosts', userId));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => readUserStorage('notifications', userId));

  // User change handler
  useEffect(() => {
    if (!userId) {
      setProjects([]);
      setTeamMembers([]);
      setTimeLogs([]);
      setClients([]);
      setInvoices([]);
      setContentPosts([]);
      setNotifications([]);
      return;
    }
    setProjects(readUserStorage('projects', userId));
    setTeamMembers(readUserStorage('teamMembers', userId));
    setTimeLogs(readUserStorage('timeLogs', userId));
    setClients(readUserStorage('clients', userId));
    setInvoices(readUserStorage('invoices', userId));
    setContentPosts(readUserStorage('contentPosts', userId));
    setNotifications(readUserStorage('notifications', userId));
  }, [userId]);

  // Scoped storage persistence
  useEffect(() => { if (userId) writeUserStorage('projects', userId, projects); }, [projects, userId]);
  useEffect(() => { if (userId) writeUserStorage('teamMembers', userId, teamMembers); }, [teamMembers, userId]);
  useEffect(() => { if (userId) writeUserStorage('timeLogs', userId, timeLogs); }, [timeLogs, userId]);
  useEffect(() => { if (userId) writeUserStorage('clients', userId, clients); }, [clients, userId]);
  useEffect(() => { if (userId) writeUserStorage('invoices', userId, invoices); }, [invoices, userId]);
  useEffect(() => { if (userId) writeUserStorage('contentPosts', userId, contentPosts); }, [contentPosts, userId]);
  useEffect(() => { if (userId) writeUserStorage('notifications', userId, notifications); }, [notifications, userId]);

  // PROJECTS
  const addProject = useCallback((proj: Omit<Project, 'id'>) => {
    const newProj: Project = {
      ...proj,
      id: `proj-${Date.now()}`,
      milestones: proj.milestones || [],
      tasks: proj.tasks || []
    };
    setProjects(prev => [newProj, ...prev]);
  }, []);

  const updateProjectProgress = useCallback((id: string, progress: number) => {
    setProjects(prev =>
      prev.map(p => (p.id === id ? { ...p, progress: Math.min(100, Math.max(0, progress)) } : p))
    );
  }, []);

  const addProjectMilestone = useCallback((projectId: string, milestone: Omit<ProjectMilestone, 'id'> | (Omit<ProjectMilestone, 'id' | 'status' | 'clientApproved'> & { status?: ProjectMilestone['status']; clientApproved?: boolean })) => {
    const newMs: ProjectMilestone = {
      status: 'pending',
      clientApproved: false,
      ...milestone,
      id: `ms-${Date.now()}`
    };

    setProjects(prev =>
      prev.map(p => {
        if (p.id === projectId) {
          return {
            ...p,
            milestones: [...(p.milestones || []), newMs]
          };
        }
        return p;
      })
    );
  }, []);

  const toggleMilestoneStatus = useCallback((projectId: string, milestoneId: string) => {
    setProjects(prev =>
      prev.map(p => {
        if (p.id === projectId) {
          const updatedMilestones = (p.milestones || []).map(m => {
            if (m.id === milestoneId) {
              const newApproved = !m.clientApproved;
              return {
                ...m,
                clientApproved: newApproved,
                status: newApproved ? ('completed' as const) : m.status
              };
            }
            return m;
          });

          const approvedCount = updatedMilestones.filter(m => m.clientApproved).length;
          const newProg = updatedMilestones.length > 0
            ? Math.round((approvedCount / updatedMilestones.length) * 100)
            : p.progress;

          return {
            ...p,
            progress: newProg,
            milestones: updatedMilestones
          };
        }
        return p;
      })
    );
    triggerConfetti();
  }, []);

  // TEAM MEMBERS
  const addTeamMember = useCallback((member: Omit<TeamMember, 'id'>) => {
    const newMember: TeamMember = {
      ...member,
      id: `tm-${Date.now()}`
    };
    setTeamMembers(prev => [...prev, newMember]);
  }, []);

  const deleteTeamMember = useCallback((id: string) => {
    recordTombstone(userId, 'TeamMember', id);
    setTeamMembers(prev => prev.filter(m => m.id !== id));
  }, [userId]);

  // TIME LOGS
  const addTimeLog = useCallback((log: Omit<TimeLog, 'id'>) => {
    const newLog: TimeLog = {
      ...log,
      id: `tl-${Date.now()}`
    };
    setTimeLogs(prev => [newLog, ...prev]);
  }, []);

  // CLIENTS
  const addClient = useCallback((client: Omit<Client, 'id'>) => {
    const newClient: Client = {
      ...client,
      id: `client-${Date.now()}`
    };
    setClients(prev => [newClient, ...prev]);
  }, []);

  // INVOICES
  const addInvoice = useCallback((invoice: Omit<Invoice, 'id'>) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`
    };
    setInvoices(prev => [newInvoice, ...prev]);
  }, []);

  const updateInvoiceStatus = useCallback((id: string, status: Invoice['status']) => {
    setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status } : inv));
  }, []);

  // CONTENT POSTS
  const addContentPost = useCallback((post: Omit<ContentPost, 'id'>) => {
    const newPost: ContentPost = {
      ...post,
      id: `cp-${Date.now()}`
    };
    setContentPosts(prev => [newPost, ...prev]);
  }, []);

  const updateContentPostStatus = useCallback((id: string, status: ContentPost['status']) => {
    setContentPosts(prev => prev.map(cp => cp.id === id ? { ...cp, status } : cp));
  }, []);

  const deleteContentPost = useCallback((id: string) => {
    recordTombstone(userId, 'ContentPost', id);
    setContentPosts(prev => prev.filter(cp => cp.id !== id));
  }, [userId]);

  // NOTIFICATIONS
  const addNotification = useCallback((notif: Omit<AppNotification, 'id' | 'isRead'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  }, []);

  const value = useMemo<BusinessContextType>(() => ({
    projects,
    addProject,
    updateProjectProgress,
    addProjectMilestone,
    toggleMilestoneStatus,
    teamMembers,
    addTeamMember,
    deleteTeamMember,
    timeLogs,
    addTimeLog,
    clients,
    addClient,
    invoices,
    addInvoice,
    updateInvoiceStatus,
    contentPosts,
    addContentPost,
    updateContentPostStatus,
    deleteContentPost,
    notifications,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead
  }), [
    projects,
    addProject,
    updateProjectProgress,
    addProjectMilestone,
    toggleMilestoneStatus,
    teamMembers,
    addTeamMember,
    deleteTeamMember,
    timeLogs,
    addTimeLog,
    clients,
    addClient,
    invoices,
    addInvoice,
    updateInvoiceStatus,
    contentPosts,
    addContentPost,
    updateContentPostStatus,
    deleteContentPost,
    notifications,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead
  ]);

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
};

export const useBusiness = (): BusinessContextType => {
  const context = useContext(BusinessContext);
  if (!context) throw new Error('useBusiness must be used within a BusinessProvider');
  return context;
};

// 🎯 Fine-grained Selectors
export const useProjects = () => {
  const { projects, addProject, updateProjectProgress, addProjectMilestone, toggleMilestoneStatus } = useBusiness();
  return useMemo(() => ({
    projects,
    addProject,
    updateProjectProgress,
    addProjectMilestone,
    toggleMilestoneStatus
  }), [projects, addProject, updateProjectProgress, addProjectMilestone, toggleMilestoneStatus]);
};

export const useTeamMembers = () => {
  const { teamMembers, addTeamMember, deleteTeamMember } = useBusiness();
  return useMemo(() => ({ teamMembers, addTeamMember, deleteTeamMember }), [teamMembers, addTeamMember, deleteTeamMember]);
};

export const useTimeLogs = () => {
  const { timeLogs, addTimeLog } = useBusiness();
  return useMemo(() => ({ timeLogs, addTimeLog }), [timeLogs, addTimeLog]);
};

export const useClients = () => {
  const { clients, addClient } = useBusiness();
  return useMemo(() => ({ clients, addClient }), [clients, addClient]);
};

export const useInvoices = () => {
  const { invoices, addInvoice } = useBusiness();
  return useMemo(() => ({ invoices, addInvoice }), [invoices, addInvoice]);
};

export const useContentPosts = () => {
  const { contentPosts, addContentPost } = useBusiness();
  return useMemo(() => ({ contentPosts, addContentPost }), [contentPosts, addContentPost]);
};

export const useAppNotifications = () => {
  const { notifications, addNotification, markNotificationAsRead } = useBusiness();
  return useMemo(() => ({ notifications, addNotification, markNotificationAsRead }), [notifications, addNotification, markNotificationAsRead]);
};
