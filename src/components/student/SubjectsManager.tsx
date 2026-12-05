import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  FileText,
  Upload,
  Sparkles,
  Trash2,
  Calendar,
  Smartphone,
  Cpu,
  Network,
  Database,
  Layers,
  ChevronDown,
  ChevronUp,
  FileCode,
  CheckCircle2,
  Play
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Subject, Lecture } from '../../types';

export const SubjectsManager: React.FC = () => {
  const { subjects, lectures, addSubject, deleteSubject, addLecture, deleteLecture, setSelectedLectureForModal } = useApp();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [isAddLectureOpen, setIsAddLectureOpen] = useState(false);

  // New Subject form state
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subInstructor, setSubInstructor] = useState('');
  const [subDescription, setSubDescription] = useState('');
  const [subIcon, setSubIcon] = useState('BookOpen');

  // New Lecture form state
  const [lecTitle, setLecTitle] = useState('');
  const [lecNumber, setLecNumber] = useState<number>(1);
  const [lecFileType, setLecFileType] = useState<'pdf' | 'docx' | 'pptx' | 'image' | 'audio' | 'text'>('pdf');
  const [lecFileName, setLecFileName] = useState('');
  const [lecContentText, setLecContentText] = useState('');

  const activeSubject = subjects.find(s => s.id === selectedSubjectId) || subjects[0];
  const activeLectures = lectures.filter(l => l.subjectId === activeSubject?.id).sort((a, b) => a.lectureNumber - b.lectureNumber);

  const getSubjectIcon = (iconName: string) => {
    switch (iconName) {
      case 'Smartphone':
        return Smartphone;
      case 'Cpu':
        return Cpu;
      case 'Network':
        return Network;
      case 'Database':
        return Database;
      case 'Layers':
        return Layers;
      default:
        return BookOpen;
    }
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;

    addSubject({
      name: subName.trim(),
      code: subCode.trim() || 'CS101',
      instructor: subInstructor.trim() || 'أستاذ المادة',
      color: 'from-indigo-600 to-cyan-500',
      iconName: subIcon,
      semester: 'الفصل الدراسي الثاني 2026',
      description: subDescription.trim() || 'مقرر دراسي جامعي تخصصي.'
    });

    setSubName('');
    setSubCode('');
    setSubInstructor('');
    setSubDescription('');
    setIsAddSubjectOpen(false);
  };

  const handleCreateLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lecTitle.trim() || !activeSubject) return;

    addLecture({
      subjectId: activeSubject.id,
      lectureNumber: Number(lecNumber) || activeLectures.length + 1,
      title: lecTitle.trim(),
      date: new Date().toISOString().split('T')[0],
      fileType: lecFileType,
      fileName: lecFileName.trim() || `${lecTitle.trim().replace(/\s+/g, '_')}.${lecFileType}`,
      fileSize: '3.5 MB',
      contentText: lecContentText.trim()
    });

    setLecTitle('');
    setLecFileName('');
    setLecContentText('');
    setIsAddLectureOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-indigo-400" />
            <span>المواد والمحاضرات الجامعية</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            إدارة المناهج، رفع ملفات المحاضرات، وتوليد الملخصات والاختبارات التفاعلية بنقرة واحدة بواسطة Gemini AI.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsAddLectureOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>رفع محاضرة جديدة</span>
          </button>
          <button
            onClick={() => setIsAddSubjectOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مادة</span>
          </button>
        </div>
      </div>

      {/* Subjects Horizontal Picker Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {subjects.map(sub => {
          const Icon = getSubjectIcon(sub.iconName);
          const isSelected = sub.id === activeSubject?.id;
          const subLecturesCount = lectures.filter(l => l.subjectId === sub.id).length;

          return (
            <button
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-gradient-to-br from-indigo-900/80 to-slate-900 border-indigo-500 shadow-lg shadow-indigo-600/20 ring-1 ring-indigo-400'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded-full">
                  {sub.code}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-xs sm:text-sm text-slate-100 line-clamp-1">{sub.name}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{subLecturesCount} محاضرات</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Subject Details & Lectures View */}
      {activeSubject && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-6">
          {/* Subject Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 border border-indigo-500/20">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-400 font-mono bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                  {activeSubject.code}
                </span>
                <span className="text-xs text-slate-400">المحاضر: {activeSubject.instructor}</span>
                <span className="text-xs text-slate-500">| {activeSubject.semester}</span>
              </div>
              <h3 className="text-lg lg:text-xl font-black text-white">{activeSubject.name}</h3>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">{activeSubject.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setLecNumber(activeLectures.length + 1);
                  setIsAddLectureOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة محاضرة لهذه المادة</span>
              </button>
            </div>
          </div>

          {/* Lectures List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                <span>محاضرات المادة ({activeLectures.length})</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeLectures.map(lec => (
                <div
                  key={lec.id}
                  className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-indigo-500/50 transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-400 font-mono">
                        المحاضرة رقم #{lec.lectureNumber}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono">{lec.date}</span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-100 line-clamp-2">{lec.title}</h4>
                    
                    {lec.contentText && (
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {lec.contentText}
                      </p>
                    )}

                    <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono uppercase font-bold text-cyan-400">
                        {lec.fileType}
                      </span>
                      <span className="truncate text-slate-400">{lec.fileName}</span>
                      {lec.fileSize && <span className="text-[10px] text-slate-500 font-mono">({lec.fileSize})</span>}
                    </div>
                  </div>

                  {/* Lecture Footer CTA */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {lec.isAnalyzed ? (
                        <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>الملخص الذكي جاهز</span>
                        </span>
                      ) : (
                        <span className="text-xs text-amber-400 font-medium flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                          <span>جاهز للتحليل</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedLectureForModal(lec)}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>فتح الكبسولة والاختبار</span>
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف محاضرة "${lec.title}"؟`)) {
                            deleteLecture(lec.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors"
                        title="حذف المحاضرة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {activeLectures.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-400 space-y-3 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
                  <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm">لا توجد محاضرات مرفوعة لهذه المادة بعد.</p>
                  <button
                    onClick={() => setIsAddLectureOpen(true)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                  >
                    رفع أول محاضرة الآن
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Subject */}
      {isAddSubjectOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <span>إضافة مادة دراسية جديدة</span>
            </h3>

            <form onSubmit={handleCreateSubject} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">اسم المادة</label>
                <input
                  type="text"
                  required
                  value={subName}
                  onChange={e => setSubName(e.target.value)}
                  placeholder="مثال: Mobile Computing & Cloud Architecture"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">رمز المادة</label>
                  <input
                    type="text"
                    value={subCode}
                    onChange={e => setSubCode(e.target.value)}
                    placeholder="مثال: CS402"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">أستاذ المادة</label>
                  <input
                    type="text"
                    value={subInstructor}
                    onChange={e => setSubInstructor(e.target.value)}
                    placeholder="مثال: د. سمير عبد الرؤوف"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">الأيقونة المناسبة</label>
                <select
                  value={subIcon}
                  onChange={e => setSubIcon(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Smartphone">Smartphone (تطبيقات الموبايل)</option>
                  <option value="Cpu">Cpu (الذكاء الاصطناعي وهندسة الحواسب)</option>
                  <option value="Network">Network (الشبكات والاتصالات)</option>
                  <option value="Database">Database (قواعد البيانات والـ SQL)</option>
                  <option value="Layers">Layers (هندسة البرمجيات والتصميم)</option>
                  <option value="BookOpen">BookOpen (عام)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">وصف المادة وأهدافها</label>
                <textarea
                  rows={2}
                  value={subDescription}
                  onChange={e => setSubDescription(e.target.value)}
                  placeholder="وصف مختصر لمحتويات المنهج..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddSubjectOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  حفظ المادة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Lecture with File Upload */}
      {isAddLectureOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              <span>رفع وإضافة محاضرة جديدة ({activeSubject?.name})</span>
            </h3>

            <form onSubmit={handleCreateLecture} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">عنوان المحاضرة</label>
                  <input
                    type="text"
                    required
                    value={lecTitle}
                    onChange={e => setLecTitle(e.target.value)}
                    placeholder="مثال: Clean Architecture and State Management in Flutter"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">رقم المحاضرة</label>
                  <input
                    type="number"
                    min={1}
                    value={lecNumber}
                    onChange={e => setLecNumber(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">نوع الملف المرفوع</label>
                  <select
                    value={lecFileType}
                    onChange={e => setLecFileType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="pptx">PowerPoint (PPTX)</option>
                    <option value="docx">Word (DOCX)</option>
                    <option value="image">Image / Slides (JPG/PNG)</option>
                    <option value="audio">Audio Recording (MP3/M4A)</option>
                    <option value="text">Text Notes (Markdown)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">اسم الملف</label>
                  <input
                    type="text"
                    value={lecFileName}
                    onChange={e => setLecFileName(e.target.value)}
                    placeholder="Lecture_Slides.pdf"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">محتوى أو تفريغ نصي للمحاضرة (اختياري لتحليل Gemini)</label>
                <textarea
                  rows={4}
                  value={lecContentText}
                  onChange={e => setLecContentText(e.target.value)}
                  placeholder="الصق نص المحاضرة، الأفكار الأساسية، أو كود التمارين ليتم تلخيصها بدقة عالية مع الذكاء الاصطناعي..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>بعد الحفظ، ستتمكن فوراً من النقر على "توليد كبسولة Gemini" لإنشاء ملخص شامل وبطاقات مراجعة!</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddLectureOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20"
                >
                  حفظ ورفع المحاضرة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
