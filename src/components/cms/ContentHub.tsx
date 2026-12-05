import React, { useState } from 'react';
import {
  Share2,
  CalendarDays,
  Sparkles,
  Plus,
  Trash2,
  Image,
  Send,
  Loader2,
  Linkedin,
  Twitter,
  Instagram,
  Youtube,
  Globe,
  CheckCircle2,
  Clock,
  Edit3,
  Copy
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ContentPost, PostPlatform, PostStatus } from '../../types';
import { safeApiFetch } from '../../services/api';

export const ContentHub: React.FC = () => {
  const { contentPosts, addContentPost, updateContentPostStatus, deleteContentPost } = useApp();

  const [activeTab, setActiveTab] = useState<'calendar' | 'workflow' | 'ai_creator' | 'media'>('calendar');

  // AI Content Generator State
  const [aiTopic, setAiTopic] = useState('');
  const [aiPlatform, setAiPlatform] = useState<PostPlatform>('linkedin');
  const [aiAudience, setAiAudience] = useState('أصحاب الشركات ورواد الأعمال التقنيين والطلاب');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<any>(null);

  // New Post Form
  const [isNewPostOpen, setIsNewPostOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postPlatform, setPostPlatform] = useState<PostPlatform>('linkedin');
  const [postScheduledDate, setPostScheduledDate] = useState('');
  const [postTags, setPostTags] = useState('Flutter, CleanCode, ElmajiluCode');

  const getPlatformIcon = (platform: PostPlatform) => {
    switch (platform) {
      case 'linkedin':
        return Linkedin;
      case 'twitter':
        return Twitter;
      case 'instagram':
        return Instagram;
      case 'youtube':
        return Youtube;
      default:
        return Globe;
    }
  };

  const handleGenerateContentWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim() || isGenerating) return;

    setIsGenerating(true);
    setGeneratedDraft(null);

    try {
      const res = await safeApiFetch<{ success: boolean; data: any }>('/api/ai/content-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          platform: aiPlatform,
          targetAudience: aiAudience,
          brandTone: 'احترافي، تقني، ملهم، عملي وموثوق'
        })
      });

      if (res.ok && res.data?.data) {
        setGeneratedDraft(res.data.data);
      } else {
        // High quality offline fallback draft
        setGeneratedDraft({
          headline: `إتقان وتطوير: ${aiTopic.trim()}`,
          body: `في ظل التطور المتسارع، يشكل التركيز على ${aiTopic.trim()} ركيزة أساسية لتحقيق أفضل النتائج.\n\nأهم 3 ركائز عملية:\n1. التخطيط المسبق وتحديد الأهداف بوضوح.\n2. التطبيق العملي المستمر وقياس التقدم دورياً.\n3. التطوير المستمر والاستفادة من أفضل الممارسات.`,
          hashtags: ['#تطوير_ذاتي', '#برمجة', '#إنتاجية', '#ELMAJILU_HUB'],
          callToAction: 'شاركنا تجربتك ورأيك في التعليقات!'
        });
      }
    } catch (err) {
      console.error('Failed to generate AI content:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGeneratedToPosts = () => {
    if (!generatedDraft) return;

    addContentPost({
      title: generatedDraft.headline || aiTopic,
      platform: aiPlatform,
      content: `${generatedDraft.body}\n\n${(generatedDraft.hashtags || []).join(' ')}`,
      hashtags: generatedDraft.hashtags || [],
      scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      status: 'scheduled',
      aiAssisted: true
    });

    setGeneratedDraft(null);
    setAiTopic('');
    setActiveTab('calendar');
  };

  const handleCreateManualPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) return;

    const tags = postTags.split(',').map(t => t.trim()).filter(Boolean);
    addContentPost({
      title: postTitle.trim(),
      platform: postPlatform,
      content: postContent.trim(),
      hashtags: tags,
      scheduledDate: postScheduledDate || new Date().toISOString().split('T')[0],
      status: 'scheduled',
      aiAssisted: false
    });

    setPostTitle('');
    setPostContent('');
    setIsNewPostOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-white flex items-center gap-2.5">
            <Share2 className="w-6 h-6 text-emerald-400" />
            <span>إدارة المحتوى والتسويق (Content & CMS)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            جدولة المنشورات، صياغة محتوى تقني وتسويقي احترافي لشركة Elmajilu Code مع Gemini AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {[
            { key: 'calendar', label: 'تقويم النشر', icon: CalendarDays },
            { key: 'workflow', label: 'مسار الإنتاج', icon: Edit3 },
            { key: 'ai_creator', label: 'صانع المحتوى الذكي (AI)', icon: Sparkles },
            { key: 'media', label: 'مكتبة الوسائط', icon: Image }
          ].map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isSelected ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: CALENDAR & POSTS LIST */}
      {activeTab === 'calendar' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-200">المنشورات المجدولة والقادمة</h3>
            <button
              onClick={() => setIsNewPostOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة منشور جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contentPosts.map(post => {
              const PlatformIcon = getPlatformIcon(post.platform);

              return (
                <div
                  key={post.id}
                  className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center border border-slate-700">
                          <PlatformIcon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-slate-200 uppercase font-mono">{post.platform}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {post.aiAssisted && (
                          <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            AI Draft
                          </span>
                        )}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          post.status === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : post.status === 'scheduled'
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {post.status === 'published' ? 'منشور ✓' : post.status === 'scheduled' ? 'مجدول 📅' : 'مسودة 📝'}
                        </span>
                      </div>
                    </div>

                    <h4 className="font-bold text-sm text-slate-100 line-clamp-1">{post.title}</h4>
                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed whitespace-pre-line bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 font-mono">
                      {post.content}
                    </p>

                    <div className="flex flex-wrap items-center gap-1">
                      {post.hashtags.map((tag, idx) => (
                        <span key={idx} className="text-[10px] text-emerald-400 font-mono">
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {post.scheduledDate}
                    </span>

                    <div className="flex items-center gap-1">
                      {post.status !== 'published' && (
                        <button
                          onClick={() => updateContentPostStatus(post.id, 'published')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-[11px] font-bold transition-all"
                        >
                          نشر الآن ✓
                        </button>
                      )}
                      <button
                        onClick={() => deleteContentPost(post.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: AI CONTENT CREATOR */}
      {activeTab === 'ai_creator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Sparkles className="w-5 h-5 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
              <span>مساعد صناعة المحتوى الذكي (Gemini Copywriter)</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              اختر الفكرة والمنصة ليقوم Gemini بصياغة منشور جذاب، خطاف ذهبي (Hook)، ووسوم قوية لزيادة التفاعل وبناء المصداقية.
            </p>

            <form onSubmit={handleGenerateContentWithAI} className="space-y-3.5 pt-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">موضوع أو فكرة المنشور</label>
                <textarea
                  rows={3}
                  required
                  value={aiTopic}
                  onChange={e => setAiTopic(e.target.value)}
                  placeholder="مثال: كيف ساعدنا عميلاً على تقليل استهلاك ذاكرة تطبيق Flutter بنسبة 40% واستخدام Riverpod..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المنصة المستهدفة</label>
                  <select
                    value={aiPlatform}
                    onChange={e => setAiPlatform(e.target.value as PostPlatform)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="linkedin">LinkedIn (مهني وتقني)</option>
                    <option value="twitter">X / Twitter (سريع وثريد)</option>
                    <option value="instagram">Instagram (كاروسيل/كابشن)</option>
                    <option value="youtube">YouTube (عنوان ووصف)</option>
                    <option value="blog">Blog (مقال مفصل)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">الجمهور المستهدف</label>
                  <input
                    type="text"
                    value={aiAudience}
                    onChange={e => setAiAudience(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!aiTopic.trim() || isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gemini يكتب المنشور الآن...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>توليد المحتوى التسويقي ⚡</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Result / Output Showcase (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
            {generatedDraft ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>مسودة المحتوى المجهزة من Gemini AI</span>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${generatedDraft.headline}\n\n${generatedDraft.body}\n\n${(generatedDraft.hashtags || []).join(' ')}`);
                      alert('تم نسخ المنشور إلى الحافظة!');
                    }}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-mono"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ النص</span>
                  </button>
                </div>

                {/* Headline / Hook */}
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400">العنوان / الخطاف (Hook):</span>
                  <div className="p-3 rounded-xl bg-slate-950 text-sm font-bold text-white border border-slate-800">
                    {generatedDraft.headline}
                  </div>
                </div>

                {/* Body Content */}
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400">نص المنشور (Post Body):</span>
                  <div className="p-4 rounded-xl bg-slate-950 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-line border border-slate-800 max-h-60 overflow-y-auto">
                    {generatedDraft.body}
                  </div>
                </div>

                {/* Hashtags & CTA */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400">الوسوم المقترحة:</span>
                    <div className="flex flex-wrap gap-1">
                      {(generatedDraft.hashtags || []).map((h: string, idx: number) => (
                        <span key={idx} className="text-xs font-mono text-emerald-400 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800">
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-400">الدعوة لاتخاذ إجراء (CTA):</span>
                    <div className="text-xs text-slate-300 bg-slate-950 p-2 rounded-lg border border-slate-800">
                      {generatedDraft.callToAction || 'تواصل معنا لحجز استشارتك التقنية!'}
                    </div>
                  </div>
                </div>

                {/* Save CTA */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                  <button
                    onClick={handleSaveGeneratedToPosts}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 flex items-center gap-1.5 transition-all"
                  >
                    <CalendarDays className="w-4 h-4" />
                    <span>إضافة إلى جدول النشر المجدول</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center my-auto py-16 space-y-3">
                <Sparkles className="w-10 h-10 text-emerald-500/40 animate-pulse" />
                <h4 className="text-sm font-bold text-slate-300">في انتظار مدخلاتك</h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  اكتب موضوع المنشور في الجانب الأيمن واضغط "توليد المحتوى التسويقي" لترى النتيجة فوراً.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WORKFLOW */}
      {activeTab === 'workflow' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['draft', 'scheduled', 'published'].map(st => {
            const list = contentPosts.filter(p => p.status === st);
            return (
              <div key={st} className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h4 className="font-bold text-sm text-slate-100">
                    {st === 'draft' ? '📝 المسودات (Drafts)' : st === 'scheduled' ? '📅 المجدولة (Scheduled)' : '🚀 المنشورة (Published)'}
                  </h4>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-slate-950 px-2 py-0.5 rounded-full">
                    {list.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {list.map(post => (
                    <div key={post.id} className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400 font-mono uppercase">{post.platform}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{post.scheduledDate}</span>
                      </div>
                      <h5 className="font-bold text-xs text-slate-200 line-clamp-1">{post.title}</h5>
                      <p className="text-[11px] text-slate-400 line-clamp-2">{post.content}</p>
                    </div>
                  ))}
                  {list.length === 0 && (
                    <div className="text-center py-6 text-slate-500 text-xs">فارغ حالياً</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: MEDIA LIBRARY */}
      {activeTab === 'media' && (
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-200">مكتبة التصاميم والوسائط الجاهزة</h3>
            <span className="text-xs text-slate-400">4 أصول وسائط جاهزة للنشر</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { title: 'غلاف إطلاق تطبيق الطقس', ext: 'PNG • 1920x1080', cat: 'Mockups' },
              { title: 'مخطط مقارنة Riverpod vs Bloc', ext: 'SVG • Vector', cat: 'Infographics' },
              { title: 'شهادة ثقة عميل الفارس', ext: 'JPG • 1080x1080', cat: 'Testimonials' },
              { title: 'شعار Elmajilu Code ثلاثي الأبعاد', ext: 'WEBP • Logo', cat: 'Brand Assets' }
            ].map((media, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 text-right">
                <div className="w-full h-28 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                  <Image className="w-8 h-8 text-slate-500" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-100 truncate">{media.title}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{media.ext}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: New Manual Post */}
      {isNewPostOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Share2 className="w-5 h-5 text-emerald-400" />
              <span>إضافة منشور يدوي إلى الجدول</span>
            </h3>

            <form onSubmit={handleCreateManualPost} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">عنوان أو فكرة المنشور</label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={e => setPostTitle(e.target.value)}
                  placeholder="مثال: 5 أسباب لاختيار Flutter في مشاريع الشركات الناشئة"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المنصة</label>
                  <select
                    value={postPlatform}
                    onChange={e => setPostPlatform(e.target.value as PostPlatform)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="linkedin">LinkedIn</option>
                    <option value="twitter">X / Twitter</option>
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="blog">Blog</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">تاريخ النشر المجدول</label>
                  <input
                    type="date"
                    value={postScheduledDate}
                    onChange={e => setPostScheduledDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">الوسوم (Hashtags)</label>
                <input
                  type="text"
                  value={postTags}
                  onChange={e => setPostTags(e.target.value)}
                  placeholder="Flutter, Dart, CleanArchitecture"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">محتوى المنشور بالكامل</label>
                <textarea
                  rows={4}
                  required
                  value={postContent}
                  onChange={e => setPostContent(e.target.value)}
                  placeholder="اكتب المنشور هنا..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewPostOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
                >
                  جدولة المنشور
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
