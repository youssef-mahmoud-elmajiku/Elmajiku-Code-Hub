import React, { useState } from 'react';
import {
  Users,
  Plus,
  Heart,
  Calendar,
  CheckCircle2,
  Home,
  Baby,
  Smile,
  CheckSquare,
  Trash2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FamilyMember, FamilyEvent } from '../../types/lifeos';

export const LifeOSFamilyView: React.FC = () => {
  const {
    familyMembers,
    familyEvents,
    addFamilyMember,
    deleteFamilyMember,
    addFamilyEvent,
    toggleFamilyEvent,
    deleteFamilyEvent,
    triggerConfetti
  } = useApp();

  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);

  // New member form
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState<FamilyMember['role']>('son');
  const [memberNotes, setMemberNotes] = useState('');

  // New event form
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [eventCategory, setEventCategory] = useState<FamilyEvent['category']>('gathering');

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    addFamilyMember({
      name: memberName.trim(),
      role: memberRole,
      notes: memberNotes.trim()
    });
    setMemberName('');
    setMemberNotes('');
    setIsAddMemberOpen(false);
    triggerConfetti();
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    addFamilyEvent({
      title: eventTitle.trim(),
      date: eventDate,
      category: eventCategory
    });
    setEventTitle('');
    setIsAddEventOpen(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Users className="w-4 h-4" />
            <span>دائرة الأسرة والمنزل • Family & Home Domain</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">دفتر الأسرة ومسؤوليات البيت</h1>
          <p className="text-xs lg:text-sm text-white/60 mt-1">
            لأن النجاح الحقيقي يبدأ من دفء بيتك ورعاية من تحب.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddMemberOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white border border-white/10 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة فرد للأسرة</span>
          </button>

          <button
            onClick={() => setIsAddEventOpen(true)}
            className="px-5 py-2.5 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل مناسبة عائلية</span>
          </button>
        </div>
      </div>

      {/* Family Members Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-white flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500" />
          <span>أفراد الأسرة</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {familyMembers.map(member => (
            <div
              key={member.id}
              className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-3 hover:border-rose-500/40 transition-all shadow-md group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 font-bold">
                    {member.role === 'father' ? '👨' : member.role === 'mother' ? '👩' : member.role === 'son' ? '👦' : '👧'}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{member.name}</h3>
                    <span className="text-[10px] text-white/40 font-mono">
                      {member.role === 'father' ? 'أب' : member.role === 'mother' ? 'أم' : member.role === 'son' ? 'ابن' : 'ابنة'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteFamilyMember(member.id)}
                  className="p-1.5 rounded-xl text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="حذف فرد العائلة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {member.notes && (
                <p className="text-xs text-white/60 leading-relaxed bg-white/5 p-2.5 rounded-xl">
                  {member.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Family Events & Gatherings */}
      <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-rose-400" />
            <span>المناسبات والالتزامات الأسرية القادمة</span>
          </h2>
          <span className="text-xs font-mono text-white/40">{familyEvents.length} مواعيد</span>
        </div>

        <div className="space-y-3">
          {familyEvents.length > 0 ? (
            familyEvents.map(evt => (
              <div
                key={evt.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between select-none ${
                  evt.isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/30 opacity-70'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div
                  onClick={() => toggleFamilyEvent(evt.id)}
                  className="flex items-center gap-3 cursor-pointer flex-1"
                >
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      evt.isCompleted ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-white/30'
                    }`}
                  >
                    {evt.isCompleted && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold text-white ${evt.isCompleted ? 'line-through text-white/50' : ''}`}>
                      {evt.title}
                    </h4>
                    <span className="text-[10px] text-white/40 font-mono">
                      {evt.category === 'gathering' ? 'لقاء عائلي' : evt.category === 'health' ? 'موعد طبي' : 'مدرسة وتعليم'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                    {evt.date}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteFamilyEvent(evt.id);
                    }}
                    className="p-1.5 rounded-xl text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="حذف المناسبة"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-white/40 text-center py-6">لا توجد مناسبات مسجلة حالياً.</p>
          )}
        </div>
      </div>

      {/* Modal: Add Member */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white">إضافة فرد للأسرة</h3>
            <form onSubmit={handleCreateMember} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">الاسم:</label>
                <input
                  type="text"
                  value={memberName}
                  onChange={e => setMemberName(e.target.value)}
                  placeholder="مثال: يوسف، سارة، الوالدة..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">الدور:</label>
                <select
                  value={memberRole}
                  onChange={e => setMemberRole(e.target.value as any)}
                  className="w-full bg-[#1A1A22] border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500"
                >
                  <option value="father">أب</option>
                  <option value="mother">أم</option>
                  <option value="son">ابن</option>
                  <option value="daughter">ابنة</option>
                  <option value="other">صلة رحم / آخر</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">ملاحظات واهتمامات خاصة:</label>
                <input
                  type="text"
                  value={memberNotes}
                  onChange={e => setMemberNotes(e.target.value)}
                  placeholder="مثال: يحب البرمجة، موعد تطعيمه القادم..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white/60"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-500 text-white"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Event */}
      {isAddEventOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white">تسجيل مناسبة عائلية</h3>
            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">عنوان المناسبة:</label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={e => setEventTitle(e.target.value)}
                  placeholder="مثال: غداء الجمعة، شراء مستلزمات المدرسة..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">التاريخ:</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={e => setEventDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1">التصنيف:</label>
                <select
                  value={eventCategory}
                  onChange={e => setEventCategory(e.target.value as any)}
                  className="w-full bg-[#1A1A22] border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-rose-500"
                >
                  <option value="gathering">لقاء عائلي</option>
                  <option value="health">فحص صحي / طبي</option>
                  <option value="school">مدرسة وتعليم</option>
                  <option value="celebration">احتفال ومناسبة خاصة</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddEventOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white/60"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-500 text-white"
                >
                  حفظ المناسبة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
