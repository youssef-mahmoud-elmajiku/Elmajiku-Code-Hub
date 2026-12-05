import React from 'react';
import {
  GraduationCap,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  BookOpen,
  Plus,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileText,
  FileCheck2,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useAcademic } from '../../context/AcademicContext';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { setActiveTab, setSelectedLectureForModal, setIsAiAdvisorOpen } = useUI();
  const {
    subjects,
    lectures,
    studentTasks,
    obstacles,
    exams,
    updateStudentTaskStatus
  } = useAcademic();

  const totalTasks = studentTasks.length;
  const completedTasks = studentTasks.filter(t => t.status === 'done').length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const lateTasks = studentTasks.filter(t => t.status === 'late');
  const activeTasks = studentTasks.filter(t => t.status !== 'done');
  const upcomingExams = [...exams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 3);
  const recentLectures = [...lectures].slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Top Bold Header & Key Metrics */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase">
              STUDENT OS • ACADEMIC PULSE
            </span>
            {user?.name && (
              <span className="text-xs text-indigo-300 font-bold bg-indigo-500/20 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                مرحباً بك، {user.name} 👋
              </span>
            )}
          </div>
          <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter leading-none text-white font-display">
            Academic <br className="hidden sm:inline" />
            <span className="text-indigo-500">Pulse</span>
          </h1>
          <p className="text-white/40 font-mono text-xs mt-2 uppercase tracking-widest">
            LIVE SEMESTER OVERVIEW • COMPUTER SCIENCE
          </p>
        </div>

        <div className="flex items-center gap-8 md:gap-12">
          <div className="text-right">
            <div className="text-4xl lg:text-5xl font-black text-white font-mono">{progressPercentage}%</div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/40">TASKS COMPLETED</div>
          </div>
          <div className="text-right">
            <div className="text-4xl lg:text-5xl font-black text-indigo-500 font-mono">{exams.length}</div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/40">UPCOMING EXAMS</div>
          </div>
        </div>
      </div>

      {/* Action Buttons & Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('student_subjects')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider border border-indigo-400 shadow-lg shadow-indigo-600/25 transition-all"
          >
            + إضافة مادة / محاضرة
          </button>
          <button
            onClick={() => setIsAiAdvisorOpen(true)}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider border border-white/10 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>تحليل الأولويات بالذكاء الاصطناعي</span>
          </button>
        </div>

        <div className="text-xs font-mono text-white/40 uppercase tracking-widest">
          ACTIVE TASKS: <span className="text-white font-bold">{activeTasks.length}</span>
        </div>
      </div>

      {/* KPI 4-Card Hero Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Progress Card */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-28 h-28 bg-indigo-600/10 blur-3xl group-hover:bg-indigo-600/20 transition-colors pointer-events-none" />
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#K-01</div>
            <div className="text-[10px] bg-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/30 font-bold uppercase font-mono">
              PROGRESS
            </div>
          </div>
          <h3 className="text-3xl font-black text-white font-mono mb-1">{progressPercentage}%</h3>
          <p className="text-white/40 text-xs font-mono mb-4 uppercase">({completedTasks} من {totalTasks} مهام منجزة)</p>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
          </div>
        </div>

        {/* Subjects Card */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#K-02</div>
            <div className="text-[10px] bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30 font-bold uppercase font-mono">
              SUBJECTS
            </div>
          </div>
          <h3 className="text-3xl font-black text-white font-mono mb-1">{subjects.length} مواد</h3>
          <p className="text-white/40 text-xs font-mono uppercase">{lectures.length} محاضرات مرفوعة</p>
        </div>

        {/* Upcoming Exams Card */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#K-03</div>
            <div className="text-[10px] bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full border border-amber-500/30 font-bold uppercase font-mono">
              EXAMS
            </div>
          </div>
          <h3 className="text-3xl font-black text-amber-400 font-mono mb-1">{exams.length} اختبارات</h3>
          <p className="text-white/40 text-xs font-mono uppercase truncate">
            أقرب اختبار: {upcomingExams[0]?.title.split(' ')[0] || 'لا يوجد'}
          </p>
        </div>

        {/* Obstacles Card */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#K-04</div>
            <div className="text-[10px] bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full border border-rose-500/30 font-bold uppercase font-mono">
              OBSTACLES
            </div>
          </div>
          <h3 className="text-3xl font-black text-rose-400 font-mono mb-1">{obstacles.filter(o => o.status === 'open').length} عقبة</h3>
          <p className="text-white/40 text-xs font-mono uppercase">{lateTasks.length} مهام متأخرة</p>
        </div>
      </div>

      {/* Main Grid: Tasks & Lectures */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 8 Cols: Tasks & Lectures */}
        <div className="lg:col-span-8 space-y-8">
          {/* Active Tasks Widget */}
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold uppercase italic tracking-tight text-white font-display">
                  Active Tasks • المهام الحالية
                </h2>
                <span className="text-xs text-white/30 font-mono">TRACKING DAILY MILESTONES</span>
              </div>
              <button
                onClick={() => setActiveTab('student_tasks')}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1"
              >
                <span>VIEW ALL ({studentTasks.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {activeTasks.slice(0, 4).map((task, idx) => {
                const subject = subjects.find(s => s.id === task.subjectId);
                return (
                  <div
                    key={task.id}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-white/40">#TSK-{idx + 1}</span>
                        <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          task.priority === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : task.priority === 'high'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-white/10 text-white/70'
                        }`}>
                          {task.priority === 'urgent' ? 'URGENT' : task.priority === 'high' ? 'HIGH' : 'NORMAL'}
                        </span>
                        <span className="text-xs text-indigo-400 font-bold">{subject?.name || 'عام'}</span>
                      </div>
                      <h4 className="font-bold text-sm text-white">{task.title}</h4>
                      <p className="text-xs text-white/40 line-clamp-1">{task.description}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="text-left font-mono text-xs">
                        <div className="text-white/40 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-white/30" />
                          <span>{task.deadline}</span>
                        </div>
                        <span className="text-[11px] text-indigo-400 font-bold">{task.progress}%</span>
                      </div>

                      <button
                        onClick={() => updateStudentTaskStatus(task.id, 'done')}
                        className="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider transition-all border border-indigo-400/40"
                      >
                        إنجاز ✓
                      </button>
                    </div>
                  </div>
                );
              })}

              {activeTasks.length === 0 && (
                <div className="text-center py-10 text-white/40 text-sm font-mono uppercase">
                  🎉 ALL TASKS ARE UP TO DATE!
                </div>
              )}
            </div>
          </div>

          {/* Recent Lectures & Summaries */}
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold uppercase italic tracking-tight text-white font-display">
                  Recent Lectures • المحاضرات الذكية
                </h2>
                <span className="text-xs text-white/30 font-mono">GEMINI CAPSULE & FLASHCARDS</span>
              </div>
              <button
                onClick={() => setActiveTab('student_subjects')}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1"
              >
                <span>ALL LECTURES</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentLectures.map((lec, idx) => {
                const sub = subjects.find(s => s.id === lec.subjectId);
                return (
                  <div
                    key={lec.id}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="p-2 bg-white/5 rounded-lg border border-white/10 font-mono text-[10px] text-white/60">
                          #LEC-0{idx + 1}
                        </span>
                        <span className="text-[10px] text-white/40 font-mono">{lec.date}</span>
                      </div>
                      <span className="text-xs font-bold text-indigo-400 block">{sub?.name || 'مادة'}</span>
                      <h4 className="font-bold text-sm text-white line-clamp-1">{lec.title}</h4>
                      <p className="text-xs text-white/40 font-mono truncate">{lec.fileName}</p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                      {lec.isAnalyzed ? (
                        <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                          ● AI READY
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                          ○ PENDING
                        </span>
                      )}

                      <button
                        onClick={() => setSelectedLectureForModal(lec)}
                        className="px-3 py-1.5 rounded-full bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-400/30 text-xs font-bold uppercase tracking-tight transition-all flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3 h-3 text-amber-300" />
                        <span>فتح الملخص</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Exams & AI Insight Panel */}
        <div className="lg:col-span-4 space-y-6">
          {/* Upcoming Exams Card */}
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold uppercase italic tracking-tight text-white font-display">
                Exams Countdown
              </h2>
              <button
                onClick={() => setActiveTab('student_exams')}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-bold uppercase"
              >
                SCHEDULE
              </button>
            </div>

            <div className="space-y-3">
              {upcomingExams.map((ex, idx) => {
                const sub = subjects.find(s => s.id === ex.subjectId);
                const daysDiff = Math.ceil((new Date(ex.date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                return (
                  <div
                    key={ex.id}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400">{sub?.name || 'مادة'}</span>
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {daysDiff > 0 ? `${daysDiff} DAYS LEFT` : 'TODAY'}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-white">{ex.title}</h4>
                    <div className="text-[11px] font-mono text-white/40 flex items-center justify-between">
                      <span>{ex.date}</span>
                      <span>{ex.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Intelligent AI Summary Module */}
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-5 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono">
                GEMINI AI ENGINE
              </span>
            </div>
            <h2 className="text-2xl font-black leading-none text-white font-display uppercase tracking-tight">
              Intelligent <br />Summary
            </h2>

            <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-2xl">
              <div className="text-[10px] font-mono font-bold text-indigo-400 mb-1 uppercase tracking-wider">
                ACTIONABLE ALERT
              </div>
              <p className="text-xs leading-relaxed text-indigo-100">
                لديك اختبار <strong>"{upcomingExams[0]?.title || 'قريب'}"</strong> ومهمة برمجية في نفس الأسبوع. نوصي بتخصيص ساعتين صباحاً للمذاكرة وساعة مساءً لإنهاء التسك.
              </p>
            </div>

            <button
              onClick={() => setIsAiAdvisorOpen(true)}
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 border border-indigo-400"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              <span>استشر المساعد الذكي</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
