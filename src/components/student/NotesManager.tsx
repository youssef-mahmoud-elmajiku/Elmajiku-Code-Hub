import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Search,
  Tag,
  Loader2,
  BookOpen
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StudyNote } from '../../types';
import { safeApiFetch } from '../../services/api';

export const NotesManager: React.FC = () => {
  const { notes, subjects, addNote, updateNote, deleteNote } = useApp();
  const [selectedNoteId, setSelectedNoteId] = useState<string>(notes[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);

  // New Note modal
  const [isNewNoteOpen, setIsNewNoteOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(subjects[0]?.id || '');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('Flutter, Architecture, CleanCode');

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeNote = notes.find(n => n.id === selectedNoteId) || filteredNotes[0];

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const tagsArray = newTags.split(',').map(t => t.trim()).filter(Boolean);
    addNote({
      title: newTitle.trim(),
      subjectId: newSubjectId,
      content: newContent.trim() || 'ملاحظات وتفريغ أفكار...',
      tags: tagsArray.length > 0 ? tagsArray : ['ملاحظة']
    });

    setNewTitle('');
    setNewContent('');
    setIsNewNoteOpen(false);
  };

  const handleAIEnhanceNote = async () => {
    if (!activeNote || isEnhancing) return;
    setIsEnhancing(true);

    try {
      const res = await safeApiFetch<{ reply?: string }>('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `قم بإعادة صياغة وتنظيم الملاحظة الدراسية التالية بنقاط واضحة ومخطط دراسي أنيق وبسيط واحترافي:\n\nعنوان الملاحظة: ${activeNote.title}\nالمحتوى الحالي:\n${activeNote.content}`
            }
          ],
          context: 'أنت مساعد دراسي لتنظيم الملاحظات وتنسيقها بأفضل صيغة قابلة للمراجعة السريعة.'
        })
      });

      if (res.ok && res.data?.reply) {
        updateNote(activeNote.id, {
          content: `${activeNote.content}\n\n---\n✨ **تنظيم وتلخيص ذكي (Gemini AI):**\n${res.data.reply}`
        });
      }
    } catch (err) {
      console.error('Failed to enhance note:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-indigo-400" />
            <span>دفتر الملاحظات والأفكار الذكي</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            تدوين الأفكار والملاحظات الجامعية مع تنسيق وتلخيص مدعوم بالذكاء الاصطناعي.
          </p>
        </div>

        <button
          onClick={() => setIsNewNoteOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ملاحظة جديدة</span>
        </button>
      </div>

      {/* Main Split Layout: Notes List (Left) + Note Editor (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
        {/* Left Col: Notes List & Search (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-3xl p-4 space-y-4 flex flex-col">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="بحث في الملاحظات أو الوسوم..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Notes items */}
          <div className="space-y-2 overflow-y-auto flex-1 max-h-[480px]">
            {filteredNotes.map(note => {
              const isSelected = activeNote?.id === note.id;
              const sub = subjects.find(s => s.id === note.subjectId);

              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`p-3.5 rounded-2xl cursor-pointer border text-right transition-all space-y-1.5 ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-600/10'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-indigo-400">{sub?.name || 'عام'}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{note.updatedAt}</span>
                  </div>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-100 line-clamp-1">{note.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{note.content}</p>

                  <div className="flex flex-wrap items-center gap-1 pt-1">
                    {note.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.2 rounded-md font-mono"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            {filteredNotes.length === 0 && (
              <div className="text-center py-10 text-slate-500 text-xs">لا توجد ملاحظات تطابق البحث.</div>
            )}
          </div>
        </div>

        {/* Right Col: Note Viewer / Live Editor (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between gap-4">
          {activeNote ? (
            <div className="space-y-4 flex-1 flex flex-col">
              {/* Note Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg lg:text-xl font-bold text-white">{activeNote.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                    <span>آخر تعديل: {activeNote.updatedAt}</span>
                    <span>•</span>
                    <span className="text-indigo-400">{subjects.find(s => s.id === activeNote.subjectId)?.name || 'ملاحظة عامة'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAIEnhanceNote}
                    disabled={isEnhancing}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 disabled:opacity-50 transition-all"
                  >
                    {isEnhancing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>جارِ التنسيق مع Gemini...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>تحسين وتنسيق ذكي</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('هل ترغب في حذف هذه الملاحظة؟')) {
                        deleteNote(activeNote.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Note Live Textarea */}
              <div className="flex-1 flex flex-col">
                <textarea
                  value={activeNote.content}
                  onChange={e => updateNote(activeNote.id, { content: e.target.value })}
                  rows={14}
                  className="w-full flex-1 bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed resize-none"
                />
              </div>

              {/* Tags & Subject metadata */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-slate-500" />
                  <div className="flex flex-wrap gap-1">
                    {activeNote.tags.map((t, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300 font-mono text-[11px]">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-[11px] text-emerald-400 font-mono">الحفظ التلقائي مفعّل ✓</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 text-sm">
              اختر ملاحظة من القائمة أو أنشئ ملاحظة جديدة.
            </div>
          )}
        </div>
      </div>

      {/* Modal: New Note */}
      {isNewNoteOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              <span>إنشاء ملاحظة جديدة</span>
            </h3>

            <form onSubmit={handleCreateNote} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">عنوان الملاحظة</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="مثال: هندسة استدعاء الدوال (RPC vs REST APIs)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">المادة المرتبطة</label>
                <select
                  value={newSubjectId}
                  onChange={e => setNewSubjectId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">الوسوم (مفصولة بفواصل)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={e => setNewTags(e.target.value)}
                  placeholder="Flutter, Riverpod, Tips"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">نص الملاحظة</label>
                <textarea
                  rows={4}
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  placeholder="اكتب ملاحظاتك بحرية..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewNoteOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  حفظ الملاحظة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
