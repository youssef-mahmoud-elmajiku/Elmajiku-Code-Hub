import React, { createContext, useContext, useState, useMemo } from 'react';
import { TabKey, Lecture } from '../types';

export interface UIContextType {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  isAiAdvisorOpen: boolean;
  setIsAiAdvisorOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  selectedLectureForModal: Lecture | null;
  setSelectedLectureForModal: (lecture: Lecture | null) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<TabKey>(() => {
    try {
      return (localStorage.getItem('elmajilu_tab') as TabKey) || 'lifeos_dashboard';
    } catch {
      return 'lifeos_dashboard';
    }
  });

  const setActiveTab = (tab: TabKey) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem('elmajilu_tab', tab);
    } catch {}
  };

  const [isAiAdvisorOpen, setIsAiAdvisorOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [selectedLectureForModal, setSelectedLectureForModal] = useState<Lecture | null>(null);

  const value = useMemo<UIContextType>(() => ({
    activeTab,
    setActiveTab,
    isAiAdvisorOpen,
    setIsAiAdvisorOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isNotificationsOpen,
    setIsNotificationsOpen,
    selectedLectureForModal,
    setSelectedLectureForModal
  }), [
    activeTab,
    isAiAdvisorOpen,
    isMobileMenuOpen,
    isNotificationsOpen,
    selectedLectureForModal
  ]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

export const useUI = (): UIContextType => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
