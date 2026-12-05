import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Users,
  Code2,
  DollarSign,
  Calendar,
  Sparkles,
  GitPullRequest,
  CheckSquare,
  FileCheck2,
  MessageSquare,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useBusiness } from '../../context/BusinessContext';
import { Project, ProjectMilestone, ProjectTask } from '../../types';
import { pdfService } from '../../services/pdfService';

export const ProjectsManager: React.FC = () => {
  const { user } = useAuth();
  const { setIsAiAdvisorOpen } = useUI();
  const {
    projects,
    clients,
    teamMembers,
    addProject,
    updateProjectProgress,
    addProjectMilestone,
    toggleMilestoneStatus
  } = useBusiness();

  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [isAddMilestoneOpen, setIsAddMilestoneOpen] = useState(false);

  // New Project Form
  const [projName, setProjName] = useState('');
  const [projClientId, setProjClientId] = useState(clients[0]?.id || '');
  const [projDesc, setProjDesc] = useState('');
  const [projBudget, setProjBudget] = useState(5000);
  const [projDeadline, setProjDeadline] = useState('');
  const [projTechStack, setProjTechStack] = useState('Flutter, Dart, Firebase, Node.js');

  // New Milestone Form
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msDueDate, setMsDueDate] = useState('');

  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0];
  const activeClient = clients.find(c => c.id === activeProject?.clientId);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;

    const stack = projTechStack.split(',').map(s => s.trim()).filter(Boolean);
    addProject({
      name: projName.trim(),
      clientId: projClientId,
      description: projDesc.trim() || 'مشروع برمجي متكامل لعميل شركة Elmajilu Code',
      techStack: stack.length > 0 ? stack : ['Flutter', 'Node.js'],
      status: 'in_progress',
      progress: 10,
      deadline: projDeadline || '2026-05-30',
      budget: Number(projBudget) || 5000,
      milestones: [
        {
          id: `ms-${Date.now()}-1`,
          title: 'تحليل المتطلبات وهندسة النظام (System Architecture)',
          description: 'تصميم الـ ERD والـ API Specs وهيكلة الواجهات في Figma',
          dueDate: '2026-03-10',
          status: 'completed',
          clientApproved: true
        },
        {
          id: `ms-${Date.now()}-2`,
          title: 'تطوير النسخة التجريبية (MVP Frontend & Backend)',
          description: 'برمجة الشاشات الأساسية وربط قواعد البيانات',
          dueDate: '2026-04-15',
          status: 'in_progress',
          clientApproved: false
        }
      ],
      tasks: [
        {
          id: `pt-${Date.now()}-1`,
          title: 'إعداد واجهات Flutter مع State Management',
          assigneeId: teamMembers[0]?.id || 'tm-1',
          status: 'in_progress',
          dueDate: '2026-03-25'
        }
      ]
    });

    setProjName('');
    setProjDesc('');
    setIsAddProjectOpen(false);
  };

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim() || !activeProject) return;

    addProjectMilestone(activeProject.id, {
      title: msTitle.trim(),
      description: msDesc.trim() || 'مرحلة تسليم أساسية في المشروع',
      dueDate: msDueDate || '2026-04-30',
      status: 'pending',
      clientApproved: false
    });

    setMsTitle('');
    setMsDesc('');
    setIsAddMilestoneOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <FolderKanban className="w-6 h-6 text-cyan-400" />
            <span>إدارة مشاريع شركة Elmajilu Code</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            متابعة مراحل التسليم (Milestones)، المهام البرمجية، واعتمادات العملاء لحظياً.
          </p>
        </div>

        <button
          onClick={() => setIsAddProjectOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>بدء مشروع جديد</span>
        </button>
      </div>

      {/* Projects Tabs / Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {projects.map(proj => {
          const client = clients.find(c => c.id === proj.clientId);
          const isSelected = activeProject?.id === proj.id;

          return (
            <button
              key={proj.id}
              onClick={() => setSelectedProjectId(proj.id)}
              className={`p-5 rounded-2xl border text-right transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-gradient-to-br from-cyan-950/60 to-slate-900 border-cyan-500 shadow-lg shadow-cyan-600/15 ring-1 ring-cyan-400'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400">{client?.company || 'عميل'}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    proj.status === 'in_progress'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : proj.status === 'review'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {proj.status === 'in_progress' ? 'قيد التطوير' : proj.status === 'review' ? 'مراجعة العميل' : 'مكتمل'}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-slate-100 line-clamp-1">{proj.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{proj.description}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">الإنجاز: {proj.progress}%</span>
                  <span className="text-emerald-400 font-bold">${proj.budget.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Project Full Details View */}
      {activeProject && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-6">
          {/* Project Details Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-cyan-950/40 to-slate-950 border border-cyan-500/20">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-cyan-300 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                  العميل: {activeClient?.company || 'مجموعة الفارس'} ({activeClient?.contactPerson})
                </span>
                <span className="text-xs text-slate-400">📅 الموعد النهائي للتسليم: {activeProject.deadline}</span>
              </div>
              <h3 className="text-xl lg:text-2xl font-black text-white">{activeProject.name}</h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">{activeProject.description}</p>

              {/* Tech Stack Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {activeProject.techStack.map((tech, idx) => (
                  <span key={idx} className="text-xs font-mono px-2.5 py-0.5 rounded-lg bg-slate-900 text-cyan-300 border border-slate-800">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Live Progress adjuster */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2 shrink-0">
              <span className="text-xs text-slate-400 font-medium">التقدم الإجمالي للمشروع</span>
              <div className="text-3xl font-black font-mono text-cyan-400">{activeProject.progress}%</div>
              <div className="flex items-center gap-1 justify-center">
                {[25, 50, 75, 100].map(val => (
                  <button
                    key={val}
                    onClick={() => updateProjectProgress(activeProject.id, val)}
                    className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold transition-colors ${
                      activeProject.progress === val ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
              <button
                onClick={() => pdfService.exportProjectReport(activeProject, activeClient, user?.name)}
                className="w-full mt-2 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold transition-all"
                title="تصدير تقرير حالة المشروع كـ PDF"
              >
                <Download className="w-3 h-3 text-cyan-400" />
                <span>تصدير تقرير PDF</span>
              </button>
            </div>
          </div>

          {/* Milestones & Tasks Sections Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Milestones Timeline (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GitPullRequest className="w-5 h-5 text-cyan-400" />
                  <h4 className="font-bold text-sm text-slate-100">مراحل المشروع والتسليمات (Milestones)</h4>
                </div>
                <button
                  onClick={() => setIsAddMilestoneOpen(true)}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة مرحلة</span>
                </button>
              </div>

              <div className="space-y-3">
                {activeProject.milestones.map((ms, idx) => (
                  <div
                    key={ms.id}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-xs flex items-center justify-center font-mono">
                          M{idx + 1}
                        </span>
                        <h5 className="font-bold text-sm text-slate-100">{ms.title}</h5>
                      </div>

                      <div className="flex items-center gap-2">
                        {ms.clientApproved ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            معتمد من العميل ✓
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                            بانتظار الاعتماد
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{ms.description}</p>

                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        موعد التسليم: {ms.dueDate}
                      </span>

                      <button
                        onClick={() => toggleMilestoneStatus(activeProject.id, ms.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          ms.status === 'completed'
                            ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600 hover:text-white'
                            : 'bg-cyan-600/20 text-cyan-300 hover:bg-cyan-600 hover:text-white'
                        }`}
                      >
                        {ms.status === 'completed' ? 'مكتمل ✓' : 'تعليم كمكتمل'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Tasks inside Project (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-indigo-400" />
                  <h4 className="font-bold text-sm text-slate-100">مهام فريق التطوير ({activeProject.tasks.length})</h4>
                </div>
              </div>

              <div className="space-y-2.5">
                {activeProject.tasks.map(task => {
                  const assignee = teamMembers.find(m => m.id === task.assigneeId);
                  return (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <h5 className="font-bold text-slate-200">{task.title}</h5>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span>👤 {assignee?.name || 'عضو الفريق'}</span>
                          <span>•</span>
                          <span className="font-mono">📅 {task.dueDate}</span>
                        </div>
                      </div>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        task.status === 'done' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-500/20 text-indigo-300'
                      }`}>
                        {task.status === 'done' ? 'منجز' : 'قيد التنفيذ'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: New Project */}
      {isAddProjectOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-cyan-400" />
              <span>إطلاق مشروع برمجي جديد</span>
            </h3>

            <form onSubmit={handleCreateProject} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">اسم المشروع</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={e => setProjName(e.target.value)}
                  placeholder="مثال: تطبيق توصيل الطلبات السريعة (Delivery Fast)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">العميل المرتبط</label>
                  <select
                    value={projClientId}
                    onChange={e => setProjClientId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.company} ({c.contactPerson})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">الميزانية الإجمالية ($)</label>
                  <input
                    type="number"
                    value={projBudget}
                    onChange={e => setProjBudget(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">تاريخ التسليم المتوقع</label>
                  <input
                    type="date"
                    value={projDeadline}
                    onChange={e => setProjDeadline(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">التقنيات المستخدمة (Tech Stack)</label>
                  <input
                    type="text"
                    value={projTechStack}
                    onChange={e => setProjTechStack(e.target.value)}
                    placeholder="Flutter, Node.js, PostgreSQL"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">نطاق العمل ومواصفات المشروع</label>
                <textarea
                  rows={3}
                  value={projDesc}
                  onChange={e => setProjDesc(e.target.value)}
                  placeholder="وصف متطلبات ومميزات المشروع..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddProjectOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-md shadow-cyan-600/20"
                >
                  إنشاء المشروع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Milestone */}
      {isAddMilestoneOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <GitPullRequest className="w-5 h-5 text-cyan-400" />
              <span>إضافة مرحلة تسليم (Milestone)</span>
            </h3>

            <form onSubmit={handleCreateMilestone} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">عنوان المرحلة</label>
                <input
                  type="text"
                  required
                  value={msTitle}
                  onChange={e => setMsTitle(e.target.value)}
                  placeholder="مثال: تسليم واجهات الدفع وبوابة الربط البنكي"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">موعد التسليم المتوقع</label>
                <input
                  type="date"
                  value={msDueDate}
                  onChange={e => setMsDueDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">تفاصيل التسليم</label>
                <textarea
                  rows={2}
                  value={msDesc}
                  onChange={e => setMsDesc(e.target.value)}
                  placeholder="ما الذي سيتم تقديمه للعميل في هذه المرحلة..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddMilestoneOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
                >
                  إضافة المرحلة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
