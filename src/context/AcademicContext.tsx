import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Subject, Lecture, StudentTask, Obstacle, StudyNote, Exam } from '../types';
import {
  INITIAL_SUBJECTS,
  INITIAL_LECTURES,
  INITIAL_STUDENT_TASKS,
  INITIAL_OBSTACLES,
  INITIAL_EXAMS,
  INITIAL_STUDENT_NOTES
} from '../data/initialData';
import { useAuth } from './AuthContext';
import { readUserStorage, writeUserStorage, recordTombstone } from './storageHelpers';

export interface AcademicContextType {
  subjects: Subject[];
  addSubject: (subject: Omit<Subject, 'id'>) => void;
  updateSubject: (id: string, updates: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;

  lectures: Lecture[];
  addLecture: (lec: Omit<Lecture, 'id' | 'isAnalyzed'>) => void;
  updateLectureSummary: (lectureId: string, summaryData: any) => void;
  deleteLecture: (id: string) => void;

  studentTasks: StudentTask[];
  addStudentTask: (task: Omit<StudentTask, 'id' | 'createdAt'>) => void;
  updateStudentTaskStatus: (id: string, status: StudentTask['status'], progress?: number) => void;
  deleteStudentTask: (id: string) => void;

  obstacles: Obstacle[];
  addObstacle: (obs: Omit<Obstacle, 'id' | 'date'>) => void;
  resolveObstacle: (id: string, solution?: string) => void;

  notes: StudyNote[];
  addNote: (note: Omit<StudyNote, 'id' | 'updatedAt'>) => void;
  updateNote: (id: string, contentOrUpdates: string | Partial<StudyNote>, title?: string) => void;
  deleteNote: (id: string) => void;

  exams: Exam[];
  addExam: (exam: Omit<Exam, 'id'>) => void;
  deleteExam: (id: string) => void;
}

const AcademicContext = createContext<AcademicContextType | undefined>(undefined);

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

export const AcademicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [subjects, setSubjects] = useState<Subject[]>(() => readUserStorage('subjects', userId));
  const [lectures, setLectures] = useState<Lecture[]>(() => readUserStorage('lectures', userId));
  const [studentTasks, setStudentTasks] = useState<StudentTask[]>(() => readUserStorage('tasks', userId));
  const [obstacles, setObstacles] = useState<Obstacle[]>(() => readUserStorage('obstacles', userId));
  const [notes, setNotes] = useState<StudyNote[]>(() => readUserStorage('notes', userId));
  const [exams, setExams] = useState<Exam[]>(() => readUserStorage('exams', userId));

  // User change handler
  useEffect(() => {
    if (!userId) {
      setSubjects([]);
      setLectures([]);
      setStudentTasks([]);
      setObstacles([]);
      setNotes([]);
      setExams([]);
      return;
    }
    setSubjects(readUserStorage('subjects', userId));
    setLectures(readUserStorage('lectures', userId));
    setStudentTasks(readUserStorage('tasks', userId));
    setObstacles(readUserStorage('obstacles', userId));
    setNotes(readUserStorage('notes', userId));
    setExams(readUserStorage('exams', userId));
  }, [userId]);

  // Scoped storage persistence
  useEffect(() => { if (userId) writeUserStorage('subjects', userId, subjects); }, [subjects, userId]);
  useEffect(() => { if (userId) writeUserStorage('lectures', userId, lectures); }, [lectures, userId]);
  useEffect(() => { if (userId) writeUserStorage('tasks', userId, studentTasks); }, [studentTasks, userId]);
  useEffect(() => { if (userId) writeUserStorage('obstacles', userId, obstacles); }, [obstacles, userId]);
  useEffect(() => { if (userId) writeUserStorage('notes', userId, notes); }, [notes, userId]);
  useEffect(() => { if (userId) writeUserStorage('exams', userId, exams); }, [exams, userId]);

  // SUBJECT ACTIONS
  const addSubject = useCallback((subj: Omit<Subject, 'id'>) => {
    const newSubject: Subject = { ...subj, id: `sub-${Date.now()}` };
    setSubjects(prev => [newSubject, ...prev]);
  }, []);

  const updateSubject = useCallback((id: string, updates: Partial<Subject>) => {
    setSubjects(prev => prev.map(s => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    recordTombstone(userId, 'Subject', id);
    setSubjects(prev => prev.filter(s => s.id !== id));
    setLectures(prev => prev.filter(l => l.subjectId !== id));
  }, [userId]);

  // LECTURE ACTIONS
  const addLecture = useCallback((lec: Omit<Lecture, 'id' | 'isAnalyzed'>) => {
    const newLecture: Lecture = {
      ...lec,
      id: `lec-${Date.now()}`,
      isAnalyzed: false
    };
    setLectures(prev => [newLecture, ...prev]);
  }, []);

  const updateLectureSummary = useCallback((lectureId: string, summaryData: any) => {
    setLectures(prev =>
      prev.map(l => (l.id === lectureId ? { ...l, aiSummary: summaryData, isAnalyzed: true } : l))
    );
    triggerConfetti();
  }, []);

  const deleteLecture = useCallback((id: string) => {
    recordTombstone(userId, 'Lecture', id);
    setLectures(prev => prev.filter(l => l.id !== id));
  }, [userId]);

  // TASK ACTIONS
  const addStudentTask = useCallback((task: Omit<StudentTask, 'id' | 'createdAt'>) => {
    const newTask: StudentTask = {
      ...task,
      id: `st-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setStudentTasks(prev => [newTask, ...prev]);
  }, []);

  const updateStudentTaskStatus = useCallback((id: string, status: StudentTask['status'], progress = 100) => {
    setStudentTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, status, progress: status === 'done' ? 100 : progress } : t))
    );
    if (status === 'done') {
      triggerConfetti();
    }
  }, []);

  const deleteStudentTask = useCallback((id: string) => {
    recordTombstone(userId, 'Task', id);
    setStudentTasks(prev => prev.filter(t => t.id !== id));
  }, [userId]);

  // OBSTACLES ACTIONS
  const addObstacle = useCallback((obs: Omit<Obstacle, 'id' | 'date'>) => {
    const newObstacle: Obstacle = {
      ...obs,
      id: `obs-${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    setObstacles(prev => [newObstacle, ...prev]);
  }, []);

  const resolveObstacle = useCallback((id: string, solution?: string) => {
    setObstacles(prev =>
      prev.map(o =>
        o.id === id
          ? {
              ...o,
              status: 'resolved',
              solution: solution || o.solution || 'تم حل العقبة بنجاح.'
            }
          : o
      )
    );
  }, []);

  // NOTES ACTIONS
  const addNote = useCallback((note: Omit<StudyNote, 'id' | 'updatedAt'>) => {
    const newNote: StudyNote = {
      ...note,
      id: `note-${Date.now()}`,
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setNotes(prev => [newNote, ...prev]);
  }, []);

  const updateNote = useCallback((id: string, contentOrUpdates: string | Partial<StudyNote>, title?: string) => {
    setNotes(prev =>
      prev.map(n => {
        if (n.id !== id) return n;
        if (typeof contentOrUpdates === 'string') {
          return {
            ...n,
            content: contentOrUpdates,
            title: title || n.title,
            updatedAt: new Date().toISOString().split('T')[0]
          };
        }
        return {
          ...n,
          ...contentOrUpdates,
          updatedAt: new Date().toISOString().split('T')[0]
        };
      })
    );
  }, []);

  const deleteNote = useCallback((id: string) => {
    recordTombstone(userId, 'StudentNote', id);
    setNotes(prev => prev.filter(n => n.id !== id));
  }, [userId]);

  // EXAMS ACTIONS
  const addExam = useCallback((exam: Omit<Exam, 'id'>) => {
    const newExam: Exam = {
      ...exam,
      id: `ex-${Date.now()}`
    };
    setExams(prev => [newExam, ...prev]);
  }, []);

  const deleteExam = useCallback((id: string) => {
    recordTombstone(userId, 'Exam', id);
    setExams(prev => prev.filter(e => e.id !== id));
  }, [userId]);

  const value = useMemo<AcademicContextType>(() => ({
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    lectures,
    addLecture,
    updateLectureSummary,
    deleteLecture,
    studentTasks,
    addStudentTask,
    updateStudentTaskStatus,
    deleteStudentTask,
    obstacles,
    addObstacle,
    resolveObstacle,
    notes,
    addNote,
    updateNote,
    deleteNote,
    exams,
    addExam,
    deleteExam
  }), [
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    lectures,
    addLecture,
    updateLectureSummary,
    deleteLecture,
    studentTasks,
    addStudentTask,
    updateStudentTaskStatus,
    deleteStudentTask,
    obstacles,
    addObstacle,
    resolveObstacle,
    notes,
    addNote,
    updateNote,
    deleteNote,
    exams,
    addExam,
    deleteExam
  ]);

  return <AcademicContext.Provider value={value}>{children}</AcademicContext.Provider>;
};

export const useAcademic = (): AcademicContextType => {
  const context = useContext(AcademicContext);
  if (!context) throw new Error('useAcademic must be used within an AcademicProvider');
  return context;
};

// 🎯 Fine-grained Selectors
export const useSubjects = () => {
  const { subjects, addSubject, updateSubject, deleteSubject } = useAcademic();
  return useMemo(() => ({ subjects, addSubject, updateSubject, deleteSubject }), [subjects, addSubject, updateSubject, deleteSubject]);
};

export const useLectures = () => {
  const { lectures, addLecture, updateLectureSummary, deleteLecture } = useAcademic();
  return useMemo(() => ({ lectures, addLecture, updateLectureSummary, deleteLecture }), [lectures, addLecture, updateLectureSummary, deleteLecture]);
};

export const useStudentTasks = () => {
  const { studentTasks, addStudentTask, updateStudentTaskStatus, deleteStudentTask } = useAcademic();
  return useMemo(() => ({ studentTasks, addStudentTask, updateStudentTaskStatus, deleteStudentTask }), [studentTasks, addStudentTask, updateStudentTaskStatus, deleteStudentTask]);
};

export const useObstacles = () => {
  const { obstacles, addObstacle, resolveObstacle } = useAcademic();
  return useMemo(() => ({ obstacles, addObstacle, resolveObstacle }), [obstacles, addObstacle, resolveObstacle]);
};

export const useStudyNotes = () => {
  const { notes, addNote, updateNote, deleteNote } = useAcademic();
  return useMemo(() => ({ notes, addNote, updateNote, deleteNote }), [notes, addNote, updateNote, deleteNote]);
};

export const useExams = () => {
  const { exams, addExam, deleteExam } = useAcademic();
  return useMemo(() => ({ exams, addExam, deleteExam }), [exams, addExam, deleteExam]);
};
