import React, { useState } from 'react';
import {
  Brain,
  Plus,
  Search,
  Tag,
  BookOpen,
  Sparkles,
  Trash2,
  Calendar,
  Layers
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KnowledgeNote, LifeDomainId, LIFE_DOMAINS } from '../../types/lifeos';

export const LifeOSKnowledgeView: React.FC = () => {
  const { knowledgeNotes, addKnowledgeNote, deleteKnowledgeNote, triggerConfetti } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | 'all'>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New Note State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('تطوير الذات والتفكير');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [domainId, setDomainId] = useState<LifeDomainId>('knowledge');

  // Collect all unique tags
  const allTags = Array.from(new Set(knowledgeNotes.flatMap(n => n.tags || [])));

  const filteredNotes = knowledgeNotes.filter(n => {
    const matchSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTag = selectedTag === 'all' || n.tags.includes(selectedTag);
    return matchSearch && matchTag;
  });

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    addKnowledgeNote({
      title: title.trim(),
      category: category.trim(),
      tags: tags.length > 0 ? tags : ['حكمة', 'أفكار'],
      content: content.trim(),
      domainId
    });

    setTitle('');
    setContent('');
    setTagsInput('');
    setIsAddOpen(false);
    triggerConfetti();
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-fuchsia-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Brain className="w-4 h-4" />
            <span>بنك المعرفة والعقل الثاني • Personal Second Brain</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">المفكرة وخزينة الحكمة الشخصية</h1>
          <p className="text-xs lg:text-sm text-white/60 mt-1">
            لا تترك أفكارك وقراءاتك الثمينة تتلاشى؛ دوّن ملخصات الكتب، الدروس المستفادة، وتجارب حياتك.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-5 py-3 rounded-2xl text-xs font-black bg-fuchsia-600 hover:bg-fuchsia-500 text-white shadow-xl shadow-fuchsia-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>تدوين فكرة أو حكمة جديدة</span>
        </button>
      </div>

      {/* Search & Tags Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#121217] border border-white/10 rounded-3xl p-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="ابحث في بنك المعرفة..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pr-10 pl-4 py-2 text-white text-xs focus:outline-none focus:border-fuchsia-500"
          />
        </div>

        {/* Tags */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setSelectedTag('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all whitespace-nowrap ${
              selectedTag === 'all'
                ? 'bg-fuchsia-600 text-white border-fuchsia-500'
                : 'bg-white/5 text-white/60 border-white/10'
            }`}
          >
            الكل
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all whitespace-nowrap ${
                selectedTag === tag
                  ? 'bg-fuchsia-600 text-white border-fuchsia-500'
                  : 'bg-white/5 text-white/60 border-white/10'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNotes.length > 0 ? (
          filteredNotes.map(note => {
            const domain = note.domainId ? LIFE_DOMAINS[note.domainId] : null;

            return (
              <div
                key={note.id}
                className="bg-[#121217] border border-white/10 rounded-3xl p-6 flex flex-col justify-between space-y-4 hover:border-fuchsia-500/40 transition-all shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/20">
                      {note.category}
                    </span>
                    <button
                      onClick={() => deleteKnowledgeNote(note.id)}
                      className="text-white/30 hover:text-rose-400 transition-colors p-1"
                      title="حذف الملاحظة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-black text-base text-white leading-relaxed">
                    {note.title}
                  </h3>

                  <p className="text-xs text-white/70 leading-relaxed whitespace-pre-line bg-white/[0.02] p-3 rounded-2xl border border-white/5">
                    {note.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[10px]">
                  <div className="flex flex-wrap gap-1">
                    {note.tags.map((t, idx) => (
                      <span key={idx} className="text-white/40">#{t}</span>
                    ))}
                  </div>

                  {domain && (
                    <span className="text-white/40 font-mono">
                      {domain.name}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12 text-white/40 space-y-2 bg-[#121217] rounded-3xl border border-white/10">
            <Brain className="w-10 h-10 mx-auto opacity-30" />
            <p className="text-sm">لا توجد ملاحظات تطابق بحثك حالياً.</p>
          </div>
        )}
      </div>

      {/* Modal: Add Note */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-[#121217] border border-white/10 rounded-3xl p-6 lg:p-8 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-fuchsia-400" />
              <span>تدوين في بنك المعرفة</span>
            </h3>

            <form onSubmit={handleCreateNote} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">عنوان الفكرة / الخلاصة:</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: مبدأ التركيز العميق، خلاصة كتاب، حكمة اليوم..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-fuchsia-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">التصنيف:</label>
                  <input
                    type="text"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    placeholder="مثال: قيادة، صحة، برمجة..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-fuchsia-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/70 mb-1">دائرة الحياة المرتبطة:</label>
                  <select
                    value={domainId}
                    onChange={e => setDomainId(e.target.value as any)}
                    className="w-full bg-[#1A1A22] border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-fuchsia-500"
                  >
                    {Object.keys(LIFE_DOMAINS).map(k => (
                      <option key={k} value={k}>{LIFE_DOMAINS[k as LifeDomainId].name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">الوسوم (مفصولة بفواصل):</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="مثال: عادات, إنتاجية, قراءة"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-fuchsia-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">نص الفكرة أو الملاحظة:</label>
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  rows={4}
                  placeholder="اكتب المعرفة، النقاط الجوهرية، والأفكار التي تريد تذكرها دائماً..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-fuchsia-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white/60"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl text-xs font-black bg-fuchsia-600 hover:bg-fuchsia-500 text-white"
                >
                  حفظ في المعرفة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
