import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Award,
  Clock,
  MapPin,
  AlertCircle,
  Plus,
  Trash2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Exam } from '../../types';

export const CalendarAndExams: React.FC = () => {
  const { exams, subjects, studentTasks, addExam, deleteExam, setIsAiAdvisorOpen } = useApp();
  const [isAddExamOpen, setIsAddExamOpen] = useState(false);

  // New exam form
  const [examTitle, setExamTitle] = useState('');
  const [examSubId, setExamSubId] = useState(subjects[0]?.id || '');
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('09:00 ص');
  const [examLocation, setExamLocation] = useState('القاعة الكبرى - مبنى الحاسبات');
  const [examType, setExamType] = useState<'midterm' | 'final' | 'quiz'>('midterm');

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examDate) return;

    addExam({
      subjectId: examSubId,
      title: examTitle.trim(),
      date: examDate,
      time: examTime,
      location: examLocation,
      type: examType,
      countdownDays: Math.ceil((new Date(examDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
    });

    setExamTitle('');
    setIsAddExamOpen(false);
  };

  const sortedExams = [...exams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <Award className="w-6 h-6 text-amber-400" />
            <span>جدول الامتحانات والتقويم الأكاديمي</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            متابعة المواعيد الحاسمة، العد التنازلي للاختبارات النصفية والنهائية، وتوليد خطط مراجعة ذكية.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsAiAdvisorOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>خطة المراجعة الذكية</span>
          </button>
          <button
            onClick={() => setIsAddExamOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة امتحان للجدول</span>
          </button>
        </div>
      </div>

      {/* Countdown Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedExams.map(exam => {
          const sub = subjects.find(s => s.id === exam.subjectId);
          const daysLeft = Math.ceil((new Date(exam.date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
          const isUrgent = daysLeft <= 7;

          return (
            <div
              key={exam.id}
              className={`p-6 rounded-3xl border transition-all flex flex-col justify-between gap-4 ${
                isUrgent
                  ? 'bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border-amber-500/40 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400">{sub?.name || 'مادة عامة'}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase font-mono ${
                    exam.type === 'final'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : exam.type === 'midterm'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-cyan-500/20 text-cyan-300'
                  }`}>
                    {exam.type === 'final' ? 'امتحان نهائي (Final)' : exam.type === 'midterm' ? 'نصفي (Midterm)' : 'كويز (Quiz)'}
                  </span>
                </div>

                <h3 className="font-bold text-base text-white">{exam.title}</h3>

                {/* Big Days Countdown Pill */}
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-center space-y-1">
                  <div className="text-3xl font-black font-mono text-amber-400">
                    {daysLeft > 0 ? daysLeft : daysLeft === 0 ? 'اليوم!' : 'انتهى'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {daysLeft > 0 ? 'أيام متبقية على موعد الاختبار' : daysLeft === 0 ? 'موعد الامتحان هو اليوم!' : 'انقضى موعد الامتحان'}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center justify-between font-mono text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 text-slate-500" />
                      <span>{exam.date}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{exam.time}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{exam.location}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <button
                  onClick={() => setIsAiAdvisorOpen(true)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>توليد أسئلة مراجعة</span>
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`هل أنت متأكد من حذف ${exam.title} من الجدول؟`)) {
                      deleteExam(exam.id);
                    }
                  }}
                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add Exam */}
      {isAddExamOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span>إضافة موعد امتحان جديد</span>
            </h3>

            <form onSubmit={handleCreateExam} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">المادة</label>
                <select
                  value={examSubId}
                  onChange={e => setExamSubId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">عنوان الامتحان</label>
                <input
                  type="text"
                  required
                  value={examTitle}
                  onChange={e => setExamTitle(e.target.value)}
                  placeholder="مثال: Final Comprehensive Exam (Part 1)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">تاريخ الامتحان</label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    onChange={e => setExamDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">وقت الامتحان</label>
                  <input
                    type="text"
                    value={examTime}
                    onChange={e => setExamTime(e.target.value)}
                    placeholder="10:00 ص"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">نوع الاختبار</label>
                  <select
                    value={examType}
                    onChange={e => setExamType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="midterm">نصفي (Midterm)</option>
                    <option value="final">نهائي (Final)</option>
                    <option value="quiz">كويز (Quiz)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المكان / القاعة</label>
                  <input
                    type="text"
                    value={examLocation}
                    onChange={e => setExamLocation(e.target.value)}
                    placeholder="قاعة 204"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddExamOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-600/20"
                >
                  إضافة للجدول
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
