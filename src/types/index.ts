export type UserRole = 'admin' | 'team_member' | 'client';

export type TabKey =
  | 'lifeos_dashboard'
  | 'lifeos_goals'
  | 'lifeos_calendar'
  | 'lifeos_timeline'
  | 'lifeos_analytics'
  | 'lifeos_family'
  | 'lifeos_health'
  | 'lifeos_finance'
  | 'lifeos_knowledge'
  | 'lifeos_settings'
  | 'student_dashboard'
  | 'student_subjects'
  | 'student_tasks'
  | 'student_obstacles'
  | 'student_notes'
  | 'student_calendar'
  | 'student_exams'
  | 'company_dashboard'
  | 'company_projects'
  | 'company_team'
  | 'company_time_tracking'
  | 'company_clients'
  | 'company_invoices'
  | 'cms_dashboard'
  | 'cms_calendar'
  | 'cms_workflow'
  | 'cms_library'
  | 'cms_ai_assistant'
  | 'client_portal'
  | 'ai_unified_advisor';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subject {
  id: string;
  name: string;
  code: string;
  instructor: string;
  color: string;
  iconName: string;
  semester: string;
  description: string;
}

export interface ExamQuestion {
  question: string;
  type: 'essay' | 'mcq' | 'practical';
  options?: string[];
  correctAnswer?: string;
  modelAnswer?: string;
  explanation?: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface ImportantTerm {
  term: string;
  definition: string;
}

export interface LectureAISummary {
  summary: string;
  keyPoints: string[];
  importantTerms: ImportantTerm[];
  examQuestions: ExamQuestion[];
  flashcards: Flashcard[];
  studyNotes: string;
}

export interface Lecture {
  id: string;
  subjectId: string;
  lectureNumber: number;
  title: string;
  date: string;
  fileType: 'pdf' | 'docx' | 'pptx' | 'image' | 'audio' | 'text';
  fileName: string;
  fileSize?: string;
  fileUrl?: string;
  contentText?: string;
  aiSummary?: LectureAISummary;
  isAnalyzed: boolean;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'late';

export interface StudentTask {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  deadline: string;
  priority: Priority;
  progress: number;
  status: TaskStatus;
  createdAt: string;
}

export interface Obstacle {
  id: string;
  taskId?: string;
  subjectId?: string;
  problem: string;
  solution: string;
  aiSuggestedSolution?: string;
  status: 'open' | 'resolved';
  date: string;
}

export interface StudyNote {
  id: string;
  subjectId: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export type StudentNote = StudyNote;

export interface Exam {
  id: string;
  subjectId: string;
  title: string;
  date: string;
  time: string;
  location: string;
  notes?: string;
  type?: 'midterm' | 'final' | 'quiz';
  countdownDays?: number;
  totalMarks?: number;
  priority?: Priority;
}

export type ProjectStatus = 'in_progress' | 'review' | 'completed' | 'planning' | 'design' | 'development' | 'testing';

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed';
  clientApproved: boolean;
}

export interface ProjectTask {
  id: string;
  title?: string;
  name?: string;
  projectId?: string;
  assigneeId?: string;
  assignedToMemberId?: string;
  assignedToMemberName?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dueDate?: string;
  deadline?: string;
  priority?: Priority;
}

export interface Project {
  id: string;
  name: string;
  clientId: string;
  clientName?: string;
  description: string;
  techStack: string[];
  status: ProjectStatus;
  progress: number;
  startDate?: string;
  deadline: string;
  budget: number;
  githubRepo?: string;
  liveUrl?: string;
  milestones?: ProjectMilestone[];
  tasks?: ProjectTask[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone?: string;
  status?: 'online' | 'busy' | 'offline';
  totalHours?: number;
  avatar?: string;
  skills?: string[];
  activeTasksCount?: number;
  performanceScore?: number;
  attendanceStatus?: 'checked_in' | 'checked_out' | 'break';
  hourlyRate?: number;
}

export interface TimeLog {
  id: string;
  projectId: string;
  userId?: string;
  memberId?: string;
  memberName?: string;
  projectName?: string;
  taskDescription?: string;
  description?: string;
  hours: number;
  date: string;
  hourlyRate?: number;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'present' | 'late' | 'excused';
}

export interface Client {
  id: string;
  company: string;
  name?: string;
  contactPerson?: string;
  email: string;
  phone: string;
  activeProjects?: string[];
  activeProjectsCount?: number;
  contractValue?: number;
  totalPaid?: number;
  totalDue?: number;
  notes?: string;
  avatar?: string;
}

export interface Contract {
  id: string;
  clientId: string;
  clientName: string;
  projectId: string;
  projectName: string;
  title: string;
  amount: number;
  fileName?: string;
  fileUrl?: string;
  signedDate: string;
  status: 'draft' | 'pending_signature' | 'signed' | 'expired';
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice?: number;
  rate?: number;
  total?: number;
  amount?: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  projectId?: string;
  projectName?: string;
  issueDate?: string;
  amount?: number;
  totalAmount?: number;
  paidAmount?: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'sent' | 'draft';
  items: InvoiceItem[];
  notes?: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  amount: number;
  date: string;
  paymentMethod: string;
  status: 'completed' | 'pending';
}

export type PostPlatform = 'linkedin' | 'twitter' | 'instagram' | 'youtube' | 'blog' | 'facebook' | 'website' | 'tiktok';
export type ContentPlatform = PostPlatform;

export type PostStatus = 'draft' | 'scheduled' | 'published' | 'idea' | 'writing' | 'design' | 'review';
export type ContentWorkflowStatus = PostStatus;

export interface ContentPost {
  id: string;
  title: string;
  platform: PostPlatform;
  content?: string;
  caption?: string;
  hashtags: string[];
  scheduledDate: string;
  scheduledTime?: string;
  status: PostStatus;
  aiAssisted?: boolean;
  aiGenerated?: boolean;
  mediaType?: string;
  mediaUrl?: string;
  author?: string;
  likesEstimated?: number;
}

export interface ContentLibraryItem {
  id: string;
  title: string;
  type: string;
  category: string;
  fileUrl: string;
  size: string;
  uploadedAt: string;
}

export interface ClientUpdate {
  id: string;
  projectId: string;
  title: string;
  message: string;
  date: string;
  author: string;
  voiceAudioUrl?: string;
  attachments?: string[];
}

export interface ClientApproval {
  id: string;
  projectId: string;
  title: string;
  type: string;
  description: string;
  status: 'pending' | 'approved' | 'changes_requested';
  feedback?: string;
  previewUrl?: string;
  requestedDate: string;
  respondedDate?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'exam' | 'task' | 'deadline' | 'client' | 'general' | 'lecture' | 'project' | 'content' | 'client_message' | 'approval';
  time?: string;
  date?: string;
  isRead: boolean;
  targetTab?: TabKey;
  linkTab?: TabKey;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachedContext?: string;
}

export interface TombstoneRecord {
  entityType: string;
  entityId: string;
  deletedAt: string;
}

export * from './lifeos';

