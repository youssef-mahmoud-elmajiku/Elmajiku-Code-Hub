import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { LifeOSDashboard } from './components/workspace/LifeOSDashboard';
import { LifeOSGoalsView } from './components/workspace/LifeOSGoalsView';
import { LifeOSCalendarView } from './components/workspace/LifeOSCalendarView';
import { LifeOSFamilyView } from './components/workspace/LifeOSFamilyView';
import { LifeOSHealthView } from './components/workspace/LifeOSHealthView';
import { LifeOSFinanceView } from './components/workspace/LifeOSFinanceView';
import { LifeOSKnowledgeView } from './components/workspace/LifeOSKnowledgeView';
import { LifeTimelineView } from './components/workspace/LifeTimelineView';
import { LifeOSAnalyticsView } from './components/workspace/LifeOSAnalyticsView';
import { LifeOSSettingsView } from './components/workspace/LifeOSSettingsView';
import { LifeOSSetupWizard } from './components/onboarding/LifeOSSetupWizard';
import { StudentDashboard } from './components/student/StudentDashboard';
import { SubjectsManager } from './components/student/SubjectsManager';
import { TasksAndObstacles } from './components/student/TasksAndObstacles';
import { CalendarAndExams } from './components/student/CalendarAndExams';
import { NotesManager } from './components/student/NotesManager';
import { CompanyDashboard } from './components/company/CompanyDashboard';
import { ProjectsManager } from './components/company/ProjectsManager';
import { TeamAndAttendance } from './components/company/TeamAndAttendance';
import { ClientsAndInvoices } from './components/company/ClientsAndInvoices';
import { ContentHub } from './components/cms/ContentHub';
import { ClientPortalView } from './components/client_portal/ClientPortalView';
import { LectureDetailsModal } from './components/student/LectureDetailsModal';
import { UnifiedAIAssistantModal } from './components/ai/UnifiedAIAssistantModal';
import { NotificationsDrawer } from './components/notifications/NotificationsDrawer';
import { CommandPalette } from './components/common/CommandPalette';
import { AuthScreen } from './components/auth/AuthScreen';

const MainContent: React.FC = () => {
  const {
    activeTab,
    selectedLectureForModal,
    setSelectedLectureForModal,
    subjects,
    token,
    isOnboardingOpen,
    setIsOnboardingOpen
  } = useApp();
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Global Ctrl + K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!token) {
    return <AuthScreen />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      // LifeOS Core Views
      case 'lifeos_dashboard':
        return <LifeOSDashboard />;
      case 'lifeos_goals':
        return <LifeOSGoalsView />;
      case 'lifeos_calendar':
        return <LifeOSCalendarView />;
      case 'lifeos_timeline':
        return <LifeTimelineView />;
      case 'lifeos_analytics':
        return <LifeOSAnalyticsView />;
      case 'lifeos_family':
        return <LifeOSFamilyView />;
      case 'lifeos_health':
        return <LifeOSHealthView />;
      case 'lifeos_finance':
        return <LifeOSFinanceView />;
      case 'lifeos_knowledge':
        return <LifeOSKnowledgeView />;
      case 'lifeos_settings':
        return <LifeOSSettingsView />;

      // Student Hub Views
      case 'student_dashboard':
        return <StudentDashboard />;
      case 'student_subjects':
        return <SubjectsManager />;
      case 'student_tasks':
      case 'student_obstacles':
        return <TasksAndObstacles />;
      case 'student_notes':
        return <NotesManager />;
      case 'student_calendar':
      case 'student_exams':
        return <CalendarAndExams />;

      // Company Hub Views
      case 'company_dashboard':
        return <CompanyDashboard />;
      case 'company_projects':
        return <ProjectsManager />;
      case 'company_team':
      case 'company_time_tracking':
        return <TeamAndAttendance />;
      case 'company_clients':
      case 'company_invoices':
        return <ClientsAndInvoices />;

      // Content & Marketing Views
      case 'cms_dashboard':
      case 'cms_calendar':
      case 'cms_workflow':
      case 'cms_ai_assistant':
      case 'cms_library':
        return <ContentHub />;

      // Client Portal View
      case 'client_portal':
        return <ClientPortalView />;

      default:
        return <LifeOSDashboard />;
    }
  };

  const activeSubject = selectedLectureForModal
    ? subjects.find(s => s.id === selectedLectureForModal.subjectId)
    : undefined;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Top Header */}
      <Header onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row w-full max-w-[1440px] mx-auto">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic View Canvas with mobile bottom nav safe padding */}
        <main className="flex-1 p-3 sm:p-4 lg:p-8 pb-28 lg:pb-8 overflow-y-auto max-w-full">
          {renderActiveView()}
        </main>
      </div>

      {/* Modern Mobile Bottom Navigation (Visible only on mobile/tablet) */}
      <MobileBottomNav />

      {/* Modal: Universal Command Palette (Ctrl + K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />

      {/* Modal: Lecture Details and AI Capsule */}
      {selectedLectureForModal && (
        <LectureDetailsModal
          lecture={selectedLectureForModal}
          subject={activeSubject}
          onClose={() => setSelectedLectureForModal(null)}
        />
      )}

      {/* Modal: Unified AI Assistant (Gemini) */}
      <UnifiedAIAssistantModal />

      {/* Drawer: Notifications Center */}
      <NotificationsDrawer />

      {/* Modal: LifeOS Setup Wizard (Persona & Domains Onboarding) */}
      <LifeOSSetupWizard
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
