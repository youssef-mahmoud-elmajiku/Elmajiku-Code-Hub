import React from 'react';
import {
  Building2,
  FolderKanban,
  Users,
  DollarSign,
  Clock,
  TrendingUp,
  Briefcase,
  Receipt,
  Plus,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CompanyDashboard: React.FC = () => {
  const {
    user,
    projects,
    teamMembers,
    clients,
    invoices,
    timeLogs,
    setActiveTab,
    setIsAiAdvisorOpen
  } = useApp();

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
  const pendingRevenue = invoices.filter(i => i.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0);
  const activeProjects = projects.filter(p => p.status !== 'completed');
  const onlineMembersCount = teamMembers.filter(m => m.status === 'online').length;

  return (
    <div className="space-y-8">
      {/* Bold Display Header & Key Metrics */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase">
              ELMAJILU CODE HQ • ENTERPRISE OPS
            </span>
            {user?.name && (
              <span className="text-xs text-indigo-300 font-bold bg-indigo-500/20 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                مرحباً بك، {user.name} 👋
              </span>
            )}
          </div>
          <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter leading-none text-white font-display">
            Company <br className="hidden sm:inline" />
            <span className="text-indigo-500">Command</span>
          </h1>
          <p className="text-white/40 font-mono text-xs mt-2 uppercase tracking-widest">
            ACTIVE PIPELINE • CLIENT HEALTH • SPRINT TRACKER
          </p>
        </div>

        <div className="flex items-center gap-8 md:gap-12">
          <div className="text-right">
            <div className="text-4xl lg:text-5xl font-black text-white font-mono">${totalRevenue.toLocaleString()}</div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/40">COLLECTED REVENUE</div>
          </div>
          <div className="text-right">
            <div className="text-4xl lg:text-5xl font-black text-indigo-500 font-mono">{activeProjects.length}</div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/40">ACTIVE PROJECTS</div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('company_projects')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider border border-indigo-400 shadow-lg shadow-indigo-600/25 transition-all"
          >
            + مشروع جديد
          </button>
          <button
            onClick={() => setIsAiAdvisorOpen(true)}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider border border-white/10 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>استشارة استراتيجية (Gemini)</span>
          </button>
        </div>

        <div className="text-xs font-mono text-white/40 uppercase tracking-widest">
          ONLINE ENGINEERS: <span className="text-emerald-400 font-bold">{onlineMembersCount} AVAILABLE NOW</span>
        </div>
      </div>

      {/* Top KPI 4-Card Hero Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue KPI */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#C-01</div>
            <div className="text-[10px] bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30 font-bold uppercase font-mono">
              REVENUE
            </div>
          </div>
          <h3 className="text-3xl font-black text-emerald-400 font-mono mb-1">${totalRevenue.toLocaleString()}</h3>
          <p className="text-white/40 text-xs font-mono uppercase">قيد التحصيل: ${pendingRevenue.toLocaleString()}</p>
        </div>

        {/* Active Projects */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#C-02</div>
            <div className="text-[10px] bg-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/30 font-bold uppercase font-mono">
              PROJECTS
            </div>
          </div>
          <h3 className="text-3xl font-black text-white font-mono mb-1">{activeProjects.length} مشاريع</h3>
          <p className="text-white/40 text-xs font-mono uppercase">إجمالي المشاريع: {projects.length}</p>
        </div>

        {/* Team KPI */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#C-03</div>
            <div className="text-[10px] bg-cyan-500/20 text-cyan-400 px-3 py-1 rounded-full border border-cyan-500/30 font-bold uppercase font-mono">
              TEAM
            </div>
          </div>
          <h3 className="text-3xl font-black text-white font-mono mb-1">{teamMembers.length} مهندسين</h3>
          <p className="text-white/40 text-xs font-mono uppercase">{onlineMembersCount} متصلين بالمهام الآن</p>
        </div>

        {/* Clients CRM KPI */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-white/60">#C-04</div>
            <div className="text-[10px] bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full border border-amber-500/30 font-bold uppercase font-mono">
              CLIENTS
            </div>
          </div>
          <h3 className="text-3xl font-black text-amber-400 font-mono mb-1">{clients.length} عملاء</h3>
          <p className="text-white/40 text-xs font-mono uppercase">معدل الرضا: 98.5% ★</p>
        </div>
      </div>

      {/* Main Grid: Projects & Team Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Active Projects List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold uppercase italic tracking-tight text-white font-display">
                  Active Projects • المشاريع الحية
                </h2>
                <span className="text-xs text-white/30 font-mono">SPRINT PROGRESS & MILESTONES</span>
              </div>
              <button
                onClick={() => setActiveTab('company_projects')}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1"
              >
                <span>VIEW ALL ({projects.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {projects.map((project, idx) => {
                const client = clients.find(c => c.id === project.clientId);
                return (
                  <div
                    key={project.id}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/50 transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-white/40">#PRJ-0{idx + 1}</span>
                          <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            project.status === 'in_progress'
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              : project.status === 'review'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}>
                            {project.status === 'in_progress' ? 'IN PROGRESS' : project.status === 'review' ? 'REVIEW' : 'COMPLETED'}
                          </span>
                          <span className="text-xs text-white/60 font-bold">{client?.company || 'عميل'}</span>
                        </div>
                        <h4 className="font-bold text-base text-white">{project.name}</h4>
                      </div>

                      <div className="text-left font-mono text-xs">
                        <span className="text-white/40">BUDGET: </span>
                        <span className="text-emerald-400 font-bold">${project.budget.toLocaleString()}</span>
                      </div>
                    </div>

                    <p className="text-xs text-white/40 line-clamp-2 leading-relaxed">{project.description}</p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-white/40">DELIVERY PROGRESS</span>
                        <span className="text-indigo-400 font-bold">{project.progress}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Tech Stack Pills & Deadline */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {project.techStack.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white/60"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="text-xs font-mono text-white/40 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-white/30" />
                        <span>DEADLINE: {project.deadline}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Team Presence & Quick Invoices */}
        <div className="lg:col-span-4 space-y-6">
          {/* Team Attendance Card */}
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold uppercase italic tracking-tight text-white font-display">
                Engineers
              </h2>
              <button
                onClick={() => setActiveTab('company_team')}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-bold uppercase"
              >
                ALL TEAM
              </button>
            </div>

            <div className="space-y-3">
              {teamMembers.map(member => (
                <div
                  key={member.id}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center font-mono font-bold text-xs text-indigo-200">
                      {member.name.split(' ')[0][0]}
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0F0F12] ${
                        member.status === 'online' ? 'bg-emerald-400' : member.status === 'busy' ? 'bg-amber-400' : 'bg-white/20'
                      }`} />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-white">{member.name}</h4>
                      <p className="text-[10px] font-mono text-white/40 uppercase">{member.role}</p>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 uppercase">
                    {member.status === 'online' ? 'ONLINE' : member.status === 'busy' ? 'BUSY' : 'OFFLINE'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Invoices Summary */}
          <div className="bg-[#0F0F12] border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold uppercase italic tracking-tight text-white font-display">
                Invoices
              </h2>
              <button
                onClick={() => setActiveTab('company_invoices')}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-bold uppercase"
              >
                FINANCES
              </button>
            </div>

            <div className="space-y-2.5">
              {invoices.slice(0, 3).map(inv => (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs font-mono"
                >
                  <div>
                    <span className="text-white font-bold">{inv.invoiceNumber}</span>
                    <p className="text-[10px] text-white/40">{inv.clientName}</p>
                  </div>

                  <div className="text-left">
                    <span className="text-emerald-400 font-bold">${inv.amount.toLocaleString()}</span>
                    <p className={`text-[10px] font-bold uppercase ${inv.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {inv.status === 'paid' ? 'PAID ✓' : 'PENDING ⏳'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
