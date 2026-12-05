import React, { useState } from 'react';
import {
  X,
  Sparkles,
  BookOpen,
  ListChecks,
  BookmarkCheck,
  HelpCircle,
  Layers,
  FileText,
  MessageSquare,
  Send,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Download,
  Rotate3d,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { Lecture, Subject } from '../../types';
import { useApp } from '../../context/AppContext';
import { pdfService } from '../../services/pdfService';
import { safeApiFetch } from '../../services/api';

interface LectureDetailsModalProps {
  lecture: Lecture;
  subject?: Subject;
  onClose: () => void;
}

type TabType = 'summary' | 'key_points' | 'terms' | 'exam_questions' | 'flashcards' | 'notes' | 'chat';

export const LectureDetailsModal: React.FC<LectureDetailsModalProps> = ({ lecture, subject, onClose }) => {
  const { updateLectureSummary, user } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Flashcards state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Exam questions revealed answers state
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  // AI Chat state inside modal
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `مرحباً! أنا جاهز للإجابة عن أي استفسار يخص محاضرة "${lecture.title}" في مادة ${subject?.name || ''}. يمكنك أن تطلب مني شرح أي مفهوم، إعطاء أمثلة كود، أو حل مسائل الاختبار!`
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Trigger Gemini AI Lecture Analysis
  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await safeApiFetch<{ success: boolean; data: any }>('/api/ai/lecture-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subject?.name || 'Computer Science',
          lectureTitle: lecture.title,
          content: lecture.contentText || `المحاضرة رقم ${lecture.lectureNumber}: ${lecture.title}`,
          fileDetails: `${lecture.fileName} (${lecture.fileType})`
        })
      });

      if (!response.ok || !response.data?.data) {
        throw new Error(response.error || 'فشل في استلام التحليل الذكي من Gemini.');
      }

      updateLectureSummary(lecture.id, response.data.data);
    } catch (err: any) {
      console.error('Failed to generate summary:', err);
      setError(err.message || 'حدث خطأ أثناء معالجة المحاضرة.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle AI Chat inside lecture
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userText = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsChatLoading(true);

    try {
      const res = await safeApiFetch<{ reply?: string }>('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatMessages.map(m => ({ role: m.role, content: m.text })).concat([{ role: 'user', content: userText }]),
          context: `مادة ${subject?.name} - محاضرة: ${lecture.title}. محتوى المحاضرة: ${lecture.contentText || ''}`
        })
      });

      const reply = res.data?.reply || (res.ok ? 'تم استلام سؤالك بنجاح.' : (res.error || 'تعذر الاتصال بالسيرفر حالياً.'));
      setChatMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        { role: 'assistant', text: 'حدث خطأ في الاتصال بالذكاء الاصطناعي، يرجى المحاولة ثانية.' }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const toggleAnswer = (idx: number) => {
    setRevealedAnswers(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const aiData = lecture.aiSummary;
  const flashcards = aiData?.flashcards || [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-4">
          <div className="space-y-1 overflow-hidden">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {subject?.name || 'مادة دراسية'}
              </span>
              <span className="text-xs text-slate-400 font-mono">محاضرة #{lecture.lectureNumber}</span>
              <span className="text-xs text-slate-500">({lecture.date})</span>
            </div>
            <h2 className="text-lg lg:text-xl font-bold text-white truncate">{lecture.title}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleGenerateSummary}
              disabled={isGenerating}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>جارِ التحليل مع Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{lecture.isAnalyzed ? 'إعادة التلخيص الذكي' : 'توليد كبسولة Gemini AI'}</span>
                </>
              )}
            </button>

            {lecture.isAnalyzed && (
              <button
                onClick={() => pdfService.exportLectureCapsule(lecture, subject, user?.name)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 hover:border-slate-600 transition-all shadow-sm"
                title="تصدير كبسولة المحاضرة والأسئلة كـ PDF"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">طباعة / PDF</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-5 border-b border-slate-800 bg-slate-900 overflow-x-auto">
          {[
            { key: 'summary', label: 'الملخص الذكي', icon: BookOpen },
            { key: 'key_points', label: 'أهم النقاط', icon: ListChecks },
            { key: 'terms', label: 'المصطلحات', icon: BookmarkCheck },
            { key: 'exam_questions', label: 'أسئلة متوقعة', icon: HelpCircle },
            { key: 'flashcards', label: 'بطاقات المراجعة (Flashcards)', icon: Layers },
            { key: 'notes', label: 'ملاحظات دراسية', icon: FileText },
            { key: 'chat', label: 'محادثة المساعد (Gemini Chat)', icon: MessageSquare }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabType)}
                className={`flex items-center gap-2 px-3 py-3 border-b-2 text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Not analyzed prompt */}
          {!lecture.isAnalyzed && !isGenerating && activeTab !== 'chat' && (
            <div className="p-8 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-amber-300 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
              <h3 className="text-base font-bold text-white">المحاضرة بانتظار التحليل بالذكاء الاصطناعي</h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                انقر على الزر بالأسفل ليقوم نموذج Gemini 3.7 Flash باستخراج الملخص، أهم النقاط، المصطلحات، أسئلة الامتحانات، وبطاقات المراجعة فوراً!
              </p>
              <button
                onClick={handleGenerateSummary}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all"
              >
                بدء التلخيص والتحليل الذكي الآن ⚡
              </button>
            </div>
          )}

          {/* TAB 1: SUMMARY */}
          {activeTab === 'summary' && aiData && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>الملخص التنفيذي للمحاضرة</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {aiData.summary}
                </p>
              </div>

              {/* Raw file details */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <span>الملف المرفق: <strong className="text-slate-200">{lecture.fileName}</strong></span>
                  {lecture.fileSize && <span className="font-mono text-slate-500">({lecture.fileSize})</span>}
                </div>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  تمت المعالجة
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: KEY POINTS */}
          {activeTab === 'key_points' && aiData && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <h3 className="font-bold text-sm text-slate-200">النقاط والمفاهيم الرئيسية المستفادة:</h3>
              <div className="grid grid-cols-1 gap-2.5">
                {(aiData.keyPoints || []).map((pt, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 flex items-start gap-3 transition-all"
                  >
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0 font-mono">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{pt}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: IMPORTANT TERMS */}
          {activeTab === 'terms' && aiData && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <h3 className="font-bold text-sm text-slate-200">أهم المصطلحات والتعريفات (Glossary):</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(aiData.importantTerms || []).map((termItem, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs sm:text-sm font-mono">
                      <BookmarkCheck className="w-4 h-4 text-cyan-400" />
                      <span>{termItem.term}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{termItem.definition}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: EXAM QUESTIONS */}
          {activeTab === 'exam_questions' && aiData && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-200">أسئلة الامتحانات المتوقعة ونماذج الإجابة:</h3>
                <span className="text-xs text-slate-400">{aiData.examQuestions?.length || 0} أسئلة مقترحة</span>
              </div>

              <div className="space-y-3">
                {(aiData.examQuestions || []).map((q, idx) => {
                  const isRevealed = revealedAnswers[idx];
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 font-bold text-xs flex items-center justify-center font-mono shrink-0">
                            س{idx + 1}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            q.type === 'mcq' ? 'bg-cyan-500/20 text-cyan-300' : q.type === 'practical' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-purple-500/20 text-purple-300'
                          }`}>
                            {q.type === 'mcq' ? 'اختيار من متعدد' : q.type === 'practical' ? 'تطبيقي/برمجي' : 'مقالي نظري'}
                          </span>
                        </div>
                        <button
                          onClick={() => toggleAnswer(idx)}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                        >
                          {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{isRevealed ? 'إخفاء الإجابة' : 'كشف الحل النموذجي'}</span>
                        </button>
                      </div>

                      <h4 className="font-semibold text-xs sm:text-sm text-slate-100">{q.question}</h4>

                      {/* If MCQ options */}
                      {q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {q.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`p-2.5 rounded-xl border text-xs transition-colors ${
                                isRevealed && opt === q.correctAnswer
                                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200 font-bold'
                                  : 'bg-slate-900/60 border-slate-800 text-slate-300'
                              }`}
                            >
                              {opt}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Model Answer Drawer */}
                      {isRevealed && (
                        <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
                          <span className="font-bold flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            الإجابة النموذجية والشرح:
                          </span>
                          <p className="text-slate-200 leading-relaxed font-mono whitespace-pre-line">
                            {q.modelAnswer || q.explanation || q.correctAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: FLASHCARDS */}
          {activeTab === 'flashcards' && aiData && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-200">بطاقات المراجعة التفاعلية (Active Recall Flashcards)</h3>
                <span className="text-xs font-mono text-slate-400">
                  {currentCardIndex + 1} / {flashcards.length}
                </span>
              </div>

              {flashcards.length > 0 ? (
                <div className="space-y-4">
                  {/* Interactive Card */}
                  <div
                    onClick={() => setIsCardFlipped(!isCardFlipped)}
                    className="relative w-full h-64 rounded-3xl cursor-pointer select-none perspective-1000 group transition-all"
                  >
                    <div
                      className={`w-full h-full rounded-3xl p-8 flex flex-col justify-between transition-all duration-500 transform-style-3d border shadow-xl ${
                        isCardFlipped
                          ? 'bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 border-emerald-500/40'
                          : 'bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 border-indigo-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold uppercase tracking-wider text-slate-400">
                          {isCardFlipped ? 'الإجابة والتوضيح 💡' : 'السؤال / المفهوم 🤔'}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Rotate3d className="w-3.5 h-3.5" />
                          انقر لقلب البطاقة
                        </span>
                      </div>

                      <div className="text-center my-auto">
                        <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                          {isCardFlipped ? flashcards[currentCardIndex].back : flashcards[currentCardIndex].front}
                        </p>
                      </div>

                      <div className="text-center text-[11px] text-slate-500">
                        {isCardFlipped ? 'انقر للعودة للسؤال' : 'انقر لكشف الإجابة'}
                      </div>
                    </div>
                  </div>

                  {/* Card Navigation Controls */}
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={() => {
                        setIsCardFlipped(false);
                        setCurrentCardIndex(prev => (prev > 0 ? prev - 1 : flashcards.length - 1));
                      }}
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                      title="البطاقة السابقة"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setIsCardFlipped(!isCardFlipped)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Rotate3d className="w-4 h-4" />
                      <span>قلب البطاقة</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsCardFlipped(false);
                        setCurrentCardIndex(prev => (prev < flashcards.length - 1 ? prev + 1 : 0));
                      }}
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                      title="البطاقة التالية"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">لا توجد بطاقات flashcards متاحة.</div>
              )}
            </div>
          )}

          {/* TAB 6: STUDY NOTES */}
          {activeTab === 'notes' && aiData && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                  <FileText className="w-4 h-4" />
                  <span>الملخص الدراسي المنظم (Study Notes)</span>
                </div>
                <div className="text-xs sm:text-sm text-slate-200 leading-relaxed font-mono whitespace-pre-line bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                  {aiData.studyNotes}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: AI CHAT TUTOR */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[420px] space-y-3 animate-in fade-in duration-200">
              <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-slate-950/70 rounded-2xl border border-slate-800">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-slate-900 text-slate-200 border border-slate-700/80 rounded-bl-none shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold opacity-75">
                        {msg.role === 'user' ? 'أنت' : 'Gemini AI Tutor'}
                      </div>
                      <p className="whitespace-pre-line font-sans">{msg.text}</p>
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-end">
                    <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      <span>المعلم الذكي يكتب الرد...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendChatMessage} className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="اسأل المعلم الذكي: اشرح النقطة 2، ما الفرق بين Stateless و Stateful، أو حل هذا السؤال..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatLoading}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال</span>
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>مدعوم بـ Google Gemini 3.7 Flash</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    </div>
  );
};
