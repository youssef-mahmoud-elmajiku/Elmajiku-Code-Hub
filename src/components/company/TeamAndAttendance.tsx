import React, { useState } from 'react';
import {
  Users,
  Clock,
  Plus,
  Play,
  Square,
  DollarSign,
  UserCheck,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Trash2,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TimeLog } from '../../types';

export const TeamAndAttendance: React.FC = () => {
  const { user: currentUser, teamMembers, timeLogs, projects, addTimeLog, addTeamMember, deleteTeamMember } = useApp();

  const [activeTab, setActiveTab] = useState<'team' | 'timetracking'>('team');

  // Team Member Add Modal State
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberHourlyRate, setMemberHourlyRate] = useState<number>(30);
  const [memberStatus, setMemberStatus] = useState<'online' | 'busy' | 'offline'>('online');

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberRole.trim()) return;
    addTeamMember({
      name: memberName.trim(),
      role: memberRole.trim(),
      email: memberEmail.trim() || `${memberName.trim().toLowerCase().replace(/\s+/g, '')}@company.local`,
      status: memberStatus,
      totalHours: 0,
      hourlyRate: Number(memberHourlyRate) || 30
    });
    setMemberName('');
    setMemberRole('');
    setMemberEmail('');
    setIsAddMemberOpen(false);
  };

  // Time tracking interactive state
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [taskDescription, setTaskDescription] = useState('');
  const [loggedHours, setLoggedHours] = useState<number>(3.5);
  const [hourlyRate, setHourlyRate] = useState<number>(30);

  const totalLoggedHours = timeLogs.reduce((acc, curr) => acc + curr.hours, 0);
  const totalCost = timeLogs.reduce((acc, curr) => acc + (curr.hours * (curr.hourlyRate || 30)), 0);

  const handleLogTime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDescription.trim() || !selectedProjectId) return;

    addTimeLog({
      projectId: selectedProjectId,
      userId: currentUser?.id || teamMembers[0]?.id || 'tm-1',
      taskDescription: taskDescription.trim(),
      hours: Number(loggedHours) || 1,
      date: new Date().toISOString().split('T')[0],
      hourlyRate: Number(hourlyRate) || 30
    });

    setTaskDescription('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            <span>فريق العمل وتتبع ساعات التطوير (Time Tracking)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            إدارة أعضاء الفريق، الحضور والغياب، وساعات العمل المنفذة في كل مشروع لحساب التكاليف بدقة.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('team')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'team' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            فريق العمل ({teamMembers.length})
          </button>
          <button
            onClick={() => setActiveTab('timetracking')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'timetracking' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            ساعات العمل ({totalLoggedHours} ساعة)
          </button>
        </div>
      </div>

      {/* TAB 1: TEAM MEMBERS */}
      {activeTab === 'team' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400 font-medium">قائمة أعضاء الفريق وصلاحياتهم وتوزيع ساعات العمل</p>
            <button
              onClick={() => setIsAddMemberOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عضو جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {teamMembers.map(member => (
              <div
                key={member.id}
                className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between gap-4 group relative"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="relative w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-300 font-bold text-base flex items-center justify-center border border-indigo-500/30">
                      {member.name.split(' ')[0][0]}
                      <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                        member.status === 'online' ? 'bg-emerald-400' : member.status === 'busy' ? 'bg-amber-400' : 'bg-slate-500'
                      }`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        member.status === 'online'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : member.status === 'busy'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {member.status === 'online' ? 'متصل 🟢' : member.status === 'busy' ? 'مشغول 🟡' : 'غير متصل ⚪'}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteTeamMember(member.id)}
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="حذف عضو الفريق"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-100">{member.name}</h3>
                    <p className="text-xs text-indigo-400 font-medium">{member.role}</p>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">{member.email}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">ساعات العمل:</span>
                  <span className="text-cyan-400 font-bold">{member.totalHours} ساعة</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TIME TRACKING */}
      {activeTab === 'timetracking' && (
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400">إجمالي الساعات المسجلة</span>
                <div className="text-2xl font-black text-cyan-400 font-mono">{totalLoggedHours} ساعة</div>
              </div>
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400">تكلفة ساعات العمل المحتسبة</span>
                <div className="text-2xl font-black text-emerald-400 font-mono">${totalCost.toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Log Time Form */}
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>تسجيل ساعات عمل جديدة (Manual Time Entry)</span>
            </h3>

            <form onSubmit={handleLogTime} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">المشروع</label>
                <select
                  value={selectedProjectId}
                  onChange={e => setSelectedProjectId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] text-slate-400 mb-1">وصف العمل المنجز</label>
                <input
                  type="text"
                  required
                  value={taskDescription}
                  onChange={e => setTaskDescription(e.target.value)}
                  placeholder="مثال: بناء شاشات الدفع وربط الـ Webhooks في Stripe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">الساعات (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={loggedHours}
                  onChange={e => setLoggedHours(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-600/20"
              >
                تسجيل الوقت ✓
              </button>
            </form>
          </div>

          {/* Time Logs Table */}
          <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="font-bold text-sm text-slate-100">سجل النشاط وساعات العمل الأخيرة</h3>

            <div className="space-y-2">
              {timeLogs.map(log => {
                const project = projects.find(p => p.id === log.projectId);
                const user = teamMembers.find(u => u.id === log.userId);

                return (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-cyan-400">{project?.name || 'مشروع'}</span>
                        <span className="text-slate-400">• {user?.name || currentUser?.name || 'عضو الفريق'}</span>
                      </div>
                      <p className="text-slate-200 font-medium">{log.taskDescription}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 font-mono">
                      <span className="text-slate-400">{log.date}</span>
                      <span className="text-cyan-400 font-bold bg-cyan-500/10 px-2.5 py-1 rounded-lg">
                        {log.hours} ساعات
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Team Member */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                <span>إضافة عضو جديد للفريق</span>
              </h3>
              <button
                onClick={() => setIsAddMemberOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">الاسم الكامل:</label>
                <input
                  type="text"
                  value={memberName}
                  onChange={e => setMemberName(e.target.value)}
                  placeholder="مثال: أحمد عبد الله"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">المسمى الوظيفي / الدور:</label>
                <input
                  type="text"
                  value={memberRole}
                  onChange={e => setMemberRole(e.target.value)}
                  placeholder="مثال: Senior Full-Stack Developer"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">البريد الإلكتروني:</label>
                <input
                  type="email"
                  value={memberEmail}
                  onChange={e => setMemberEmail(e.target.value)}
                  placeholder="ahmed@example.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">الأجر بالساعة ($):</label>
                  <input
                    type="number"
                    value={memberHourlyRate}
                    onChange={e => setMemberHourlyRate(Number(e.target.value))}
                    min={0}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">الحالة:</label>
                  <select
                    value={memberStatus}
                    onChange={e => setMemberStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="online">متصل 🟢</option>
                    <option value="busy">مشغول 🟡</option>
                    <option value="offline">غير متصل ⚪</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all"
                >
                  حفظ العضو ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
