import React, { useState } from 'react';
import {
  CheckSquare,
  AlertCircle,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  Loader2,
  HelpCircle,
  Code
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Priority, TaskStatus } from '../../types';
import { safeApiFetch } from '../../services/api';

export const TasksAndObstacles: React.FC = () => {
  const {
    studentTasks,
    obstacles,
    subjects,
    addStudentTask,
    updateStudentTaskStatus,
    deleteStudentTask,
    addObstacle,
    resolveObstacle
  } = useApp();

  const [activeTab, setActiveTab] = useState<'tasks' | 'obstacles'>('tasks');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // New Task Form
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskSubId, setTaskSubId] = useState(subjects[0]?.id || '');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');

  // New Obstacle Form
  const [isAddObsOpen, setIsAddObsOpen] = useState(false);
  const [obsProblem, setObsProblem] = useState('');
  const [obsSolution, setObsSolution] = useState('');
  const [obsSubId, setObsSubId] = useState(subjects[0]?.id || '');
  const [solvingObsId, setSolvingObsId] = useState<string | null>(null);

  const filteredTasks = studentTasks.filter(t => {
    if (filterSubject !== 'all' && t.subjectId !== filterSubject) return false;
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    return true;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    addStudentTask({
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      subjectId: taskSubId || subjects[0]?.id || 'sub-1',
      deadline: taskDeadline || new Date().toISOString().split('T')[0],
      priority: taskPriority,
      progress: 0,
      status: 'todo'
    });

    setTaskTitle('');
    setTaskDesc('');
    setIsAddTaskOpen(false);
  };

  const handleCreateObstacle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsProblem.trim()) return;

    addObstacle({
      problem: obsProblem.trim(),
      solution: obsSolution.trim(),
      subjectId: obsSubId,
      status: 'open'
    });

    setObsProblem('');
    setObsSolution('');
    setIsAddObsOpen(false);
  };

  const handleAISolveObstacle = async (obsId: string, problemText: string, subId?: string) => {
    setSolvingObsId(obsId);
    try {
      const sub = subjects.find(s => s.id === subId);
      const res = await safeApiFetch<{ success: boolean; data: any }>('/api/ai/solve-obstacle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: problemText,
          context: `مادة ${sub?.name || 'برمجة وهندسة حواسب'}`
        })
      });

      if (res.ok && res.data?.data) {
        const d = res.data.data;
        const solutionText = `💡 تشخيص AI: ${d.summary || ''}\nخطوات الحل:\n${(d.steps || []).map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}${d.codeSnippet ? `\n\nكود مقترح:\n${d.codeSnippet}` : ''}`;
        resolveObstacle(obsId, solutionText);
      } else {
        const fallbackMsg = `💡 اقتراح حل تقني (محلي):\n1. تأكد من مراجعة المفاهيم الأساسية وتتبع الخطوات خطوة بخطوة.\n2. قم بعزل المشكلة في بيئة تجريبية مبسطة.\n3. راجع التوثيق الرسمي ومصادر المادة.`;
        resolveObstacle(obsId, fallbackMsg);
      }
    } catch (err) {
      console.error('Failed to solve obstacle with AI:', err);
    } finally {
      setSolvingObsId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <CheckSquare className="w-6 h-6 text-indigo-400" />
            <span>إدارة التسكات وتتبع العقبات الدراسية</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            تنظيم تسكات الواجبات والمشاريع الجامعية وحل المشكلات التقنية بواسطة مساعد الذكاء الاصطناعي.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'tasks' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            التسكات ({studentTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('obstacles')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'obstacles' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            العقبات والحلول ({obstacles.length})
          </button>
        </div>
      </div>

      {/* TAB 1: TASKS MANAGEMENT */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {/* Controls bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span>تصفية حسب:</span>
              </div>
              <select
                value={filterSubject}
                onChange={e => setFilterSubject(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">جميع المواد</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">جميع الحالات</option>
                <option value="todo">قيد الانتظار (Todo)</option>
                <option value="in_progress">قيد التنفيذ (In Progress)</option>
                <option value="done">مكتملة (Done)</option>
                <option value="late">متأخرة (Late)</option>
              </select>
            </div>

            <button
              onClick={() => setIsAddTaskOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة تسك جديد</span>
            </button>
          </div>

          {/* Tasks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredTasks.map(task => {
              const sub = subjects.find(s => s.id === task.subjectId);
              const isDone = task.status === 'done';

              return (
                <div
                  key={task.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                    isDone
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-80'
                      : 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-indigo-400">{sub?.name || 'مادة عامة'}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        task.priority === 'urgent'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : task.priority === 'high'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {task.priority === 'urgent' ? 'عاجل' : task.priority === 'high' ? 'أولوية عالية' : 'عادي'}
                      </span>
                    </div>

                    <h3 className={`font-bold text-sm text-slate-100 ${isDone ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{task.description}</p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {task.deadline}
                      </span>
                      <span className="text-cyan-400 font-bold">{task.progress}%</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDone ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                        }`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center justify-between pt-1">
                      <select
                        value={task.status}
                        onChange={e => updateStudentTaskStatus(task.id, e.target.value as TaskStatus)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="todo">قيد الانتظار</option>
                        <option value="in_progress">قيد التنفيذ</option>
                        <option value="done">مكتمل ✓</option>
                        <option value="late">متأخر ⚠️</option>
                      </select>

                      <div className="flex items-center gap-1">
                        {!isDone && (
                          <button
                            onClick={() => updateStudentTaskStatus(task.id, 'done')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-[11px] font-bold transition-all"
                          >
                            إنهاء ✓
                          </button>
                        )}
                        <button
                          onClick={() => deleteStudentTask(task.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredTasks.length === 0 && (
              <div className="col-span-full text-center py-12 text-slate-400 bg-slate-900/40 rounded-2xl border border-dashed border-slate-800">
                لا توجد تسكات مطابقة للفلاتر المحددة.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: OBSTACLES & PROBLEMS TRACKER */}
      {activeTab === 'obstacles' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-bold text-sm text-slate-100">سجل العقبات والمشاكل البرمجية (Obstacles Log)</h3>
                <p className="text-xs text-slate-400">سجل أي صعوبة تواجهك ودع Gemini يقترح لك مسار الحل والمصادر</p>
              </div>
            </div>

            <button
              onClick={() => setIsAddObsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>تسجيل عقبة جديدة</span>
            </button>
          </div>

          <div className="space-y-3">
            {obstacles.map(obs => {
              const sub = subjects.find(s => s.id === obs.subjectId);
              const isResolved = obs.status === 'resolved';
              const isSolvingThis = solvingObsId === obs.id;

              return (
                <div
                  key={obs.id}
                  className={`p-5 rounded-2xl border transition-all space-y-3 ${
                    isResolved
                      ? 'bg-slate-950/40 border-emerald-500/20'
                      : 'bg-slate-900/80 border-amber-500/30 shadow-lg shadow-amber-500/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isResolved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {isResolved ? 'تم الحل ✓' : 'عقبة قائمة ⚠️'}
                      </span>
                      {sub && <span className="text-xs text-indigo-400 font-semibold">{sub.name}</span>}
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">{obs.date}</span>
                  </div>

                  {/* Problem Description */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      المشكلة / العائق:
                    </span>
                    <p className="text-sm font-semibold text-slate-100 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                      {obs.problem}
                    </p>
                  </div>

                  {/* Solution section */}
                  {(obs.solution || obs.aiSuggestedSolution) && (
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        الحل والمصادر الموصى بها:
                      </span>
                      <p className="text-xs sm:text-sm text-slate-200 bg-emerald-950/20 border border-emerald-500/30 p-3.5 rounded-xl leading-relaxed whitespace-pre-line font-mono">
                        {obs.solution || obs.aiSuggestedSolution}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-2 flex items-center justify-between">
                    {!isResolved ? (
                      <button
                        onClick={() => handleAISolveObstacle(obs.id, obs.problem, obs.subjectId)}
                        disabled={isSolvingThis}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-md shadow-indigo-600/20 hover:from-indigo-500 disabled:opacity-50 transition-all"
                      >
                        {isSolvingThis ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>جارِ التشخيص مع Gemini...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            <span>توليد حل ذكي مع Gemini AI</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        تم تجاوز هذا العائق بنجاح
                      </span>
                    )}

                    {!isResolved && (
                      <button
                        onClick={() => resolveObstacle(obs.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                      >
                        تعليم كمحلولة ✓
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {obstacles.length === 0 && (
              <div className="text-center py-12 text-slate-400 bg-slate-900/40 rounded-2xl border border-dashed border-slate-800">
                لا توجد عقبات مسجلة حالياً! كل شيء يسير بسلاسة.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Add Task */}
      {isAddTaskOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              <span>إضافة تسك أو واجب جامعي جديد</span>
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">عنوان المهمة / التسك</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={e => setTaskTitle(e.target.value)}
                  placeholder="مثال: بناء تطبيق الطقس وربطه بـ REST API"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المادة المرتبطة</label>
                  <select
                    value={taskSubId}
                    onChange={e => setTaskSubId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">الأولوية</label>
                  <select
                    value={taskPriority}
                    onChange={e => setTaskPriority(e.target.value as Priority)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="low">منخفضة (Low)</option>
                    <option value="medium">متوسطة (Medium)</option>
                    <option value="high">عالية (High)</option>
                    <option value="urgent">عاجل جداً (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">الموعد النهائي للتسليم (Deadline)</label>
                <input
                  type="date"
                  value={taskDeadline}
                  onChange={e => setTaskDeadline(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">تفاصيل ومتطلبات التسك</label>
                <textarea
                  rows={3}
                  value={taskDesc}
                  onChange={e => setTaskDesc(e.target.value)}
                  placeholder="اكتب المعايير والمتطلبات البرمجية المطلوبة..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddTaskOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  إضافة التسك
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Obstacle */}
      {isAddObsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <span>تسجيل عقبة أو مشكلة دراسية/برمجية</span>
            </h3>

            <form onSubmit={handleCreateObstacle} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">المادة المرتبطة</label>
                <select
                  value={obsSubId}
                  onChange={e => setObsSubId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">ما هي المشكلة أو النقطة الصعبة؟</label>
                <textarea
                  rows={3}
                  required
                  value={obsProblem}
                  onChange={e => setObsProblem(e.target.value)}
                  placeholder="مثال: لا أفهم REST APIs أو كيفية معالجة CancelToken في Riverpod..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">الحل المقترح مبدئياً (اختياري)</label>
                <input
                  type="text"
                  value={obsSolution}
                  onChange={e => setObsSolution(e.target.value)}
                  placeholder="مثال: مشاهدة كورس أو سؤال المساعد الذكي..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddObsOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20"
                >
                  تسجيل العقبة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
