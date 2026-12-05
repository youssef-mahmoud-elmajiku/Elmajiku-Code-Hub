import React, { useState } from 'react';
import {
  Briefcase,
  FolderKanban,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  MessageSquare,
  FileCheck2,
  Mic,
  Play,
  Pause,
  AlertCircle,
  ThumbsUp,
  Send,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ClientPortalView: React.FC = () => {
  const { user, projects, clients, toggleMilestoneStatus, role } = useApp();

  // Pick first project for demo
  const client = clients[0];
  const project = projects[0];

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setFeedbackSuccess(true);
    setFeedbackText('');
    setTimeout(() => setFeedbackSuccess(false), 4000);
  };

  if (!project || !client) {
    return <div className="p-8 text-center text-slate-400">لا يوجد مشروع متاح حالياً.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Client Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 p-6 lg:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              <Briefcase className="w-3.5 h-3.5" />
              <span>بوابة العميل الرسمية • Elmajilu Code Hub</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white">
              أهلاً بك، {client.contactPerson} ({client.company}) 🤝
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              هذه بوابتك المباشرة لمتابعة تقدم مشروع <strong>"{project.name}"</strong> لحظياً، مراجعة التسليمات، اعتماد المراحل، والاستماع إلى التحديثات الصوتية من الفريق التقني.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950/80 border border-amber-500/30 text-center space-y-1.5 shrink-0">
            <span className="text-xs text-slate-400 font-medium">النسبة الإجمالية لإنجاز المشروع</span>
            <div className="text-3xl font-black font-mono text-amber-400">{project.progress}%</div>
            <span className="text-[11px] text-emerald-400 font-semibold">التسليم المتوقع: {project.deadline}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Project Milestones & Live Deliverables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col: Milestones & Approvals (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-slate-100">مراحل المشروع واعتمادات العميل</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {project.milestones.filter(m => m.clientApproved).length} / {project.milestones.length} معتمد
              </span>
            </div>

            <div className="space-y-3">
              {project.milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    ms.clientApproved
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : ms.status === 'completed'
                      ? 'bg-amber-950/20 border-amber-500/40'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 font-bold text-xs flex items-center justify-center font-mono shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="font-bold text-sm text-slate-100">{ms.title}</h4>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed pr-8">{ms.description}</p>
                    </div>

                    <div className="text-left font-mono text-xs shrink-0">
                      <span className="text-slate-400">{ms.dueDate}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      حالة الإنجاز البرمجي: <strong className="text-slate-200">{ms.status === 'completed' ? 'مكتمل' : 'قيد التطوير'}</strong>
                    </span>

                    {ms.clientApproved ? (
                      <span className="px-3 py-1 rounded-xl bg-emerald-600/20 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>تم الاعتماد رسمياً ✓</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => toggleMilestoneStatus(project.id, ms.id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>اعتماد هذه المرحلة ✓</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Voice Updates from Team / CTO */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-sm text-slate-100">التحديث الصوتي من قائد الفريق (Voice Update)</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">اليوم 11:30 ص</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                  className="w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 transition-all shrink-0"
                >
                  {isPlayingAudio ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-white">
                    تحديث مرحلة الربط مع بوابات الدفع وتطبيق التوصيل
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    المهندس: {user?.name || 'فريق التطوير'} (الرئيس التقني) • المدة: 1:45 دقيقة
                  </p>
                </div>
              </div>

              {/* Simulated Audio Waveform */}
              <div className="hidden sm:flex items-center gap-1">
                {[40, 70, 90, 60, 30, 80, 100, 50, 60, 40, 80, 30, 70, 90, 50].map((h, i) => (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      isPlayingAudio ? 'bg-indigo-400 animate-pulse' : 'bg-slate-700'
                    }`}
                    style={{ height: `${h * 0.3}px` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Live Deliverables & Direct Feedback (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Deliverables Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Download className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-sm text-slate-100">ملفات وروابط التسليم المباشرة</h3>
            </div>

            <div className="space-y-3">
              {[
                {
                  title: 'رابط النسخة التجريبية (Staging Web App)',
                  desc: 'معاينة تجربة المستخدم على الويب مباشرة',
                  icon: ExternalLink,
                  url: 'https://staging.elmajilu-code.app',
                  badge: 'Live Preview'
                },
                {
                  title: 'تحميل ملف التطبيق التجريبي (Android APK v0.8)',
                  desc: 'ملف تثبيت مباشر لتجربة التطبيق على هاتفك',
                  icon: Download,
                  url: '#',
                  badge: '28.4 MB'
                },
                {
                  title: 'مخططات التصميم التفاعلي (Figma Prototypes)',
                  desc: 'تصفح كافة الشاشات وواجهات المستخدم',
                  icon: ExternalLink,
                  url: 'https://figma.com/file/elmajilu-demo',
                  badge: 'Figma UI'
                }
              ].map((del, idx) => {
                const Icon = del.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 transition-all flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-xs text-white">{del.title}</h4>
                        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.2 rounded-md">
                          {del.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{del.desc}</p>
                    </div>

                    <a
                      href={del.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white transition-colors shrink-0"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Direct Feedback Form */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-sm text-slate-100">إرسال ملاحظة أو طلب تعديل لفريق التطوير</h3>
            </div>
            <p className="text-xs text-slate-400">
              تصل ملاحظتك مباشرة إلى المهندس المسؤول لتعديلها في التسليم القادم.
            </p>

            <form onSubmit={handleSendFeedback} className="space-y-3 pt-1">
              <textarea
                rows={3}
                required
                value={feedbackText}
                onChange={e => setFeedbackText(e.target.value)}
                placeholder="اكتب ملاحظاتك على الشاشات أو التسليمات هنا..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
              />

              {feedbackSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>تم استلام ملاحظتك بنجاح وإشعار فريق العمل!</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال الملاحظة</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
