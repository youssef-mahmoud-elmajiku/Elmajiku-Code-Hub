import React, { useState } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  Trash2,
  Award,
  TrendingUp,
  Filter
} from 'lucide-react';
import { useLifeGoals, useUserProfile } from '../../context/AppContext';
import { LifeDomainId, LifeGoal, LIFE_DOMAINS } from '../../types/lifeos';

export const LifeOSGoalsView: React.FC = () => {
  const {
    lifeGoals,
    addLifeGoal,
    updateGoalProgress,
    toggleGoalMilestone,
    deleteLifeGoal,
    triggerConfetti
  } = useLifeGoals();
  const { userProfile } = useUserProfile();

  const [selectedDomainFilter, setSelectedDomainFilter] = useState<LifeDomainId | 'all'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New goal form state
  const [title, setTitle] = useState('');
  const [domainId, setDomainId] = useState<LifeDomainId>('goals');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().split('T')[0];
  });
  const [milestonesText, setMilestonesText] = useState('');

  const activeDomains = userProfile?.activeDomains || ['learning', 'work', 'goals'];

  const filteredGoals = lifeGoals.filter(goal => {
    if (selectedDomainFilter === 'all') return true;
    return goal.domainId === selectedDomainFilter;
  });

  const totalGoals = lifeGoals.length;
  const completedGoals = lifeGoals.filter(g => g.progress >= 100).length;
  const overallProgress = totalGoals > 0
    ? Math.round(lifeGoals.reduce((acc, g) => acc + g.progress, 0) / totalGoals)
    : 0;

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const milestones = milestonesText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map((t, idx) => ({
        id: `m_${Date.now()}_${idx}`,
        title: t,
        isCompleted: false
      }));

    addLifeGoal({
      title: title.trim(),
      domainId,
      description: description.trim(),
      targetDate,
      progress: 0,
      status: 'active',
      milestones
    });

    setTitle('');
    setDescription('');
    setMilestonesText('');
    setIsAddModalOpen(false);
    triggerConfetti();
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header & Life Velocity */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-violet-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Target className="w-4 h-4" />
            <span>نظام الأهداف المركزي • LifeOS Core Goals</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">بوصلة الأهداف والإنجاز الكبرى</h1>
          <p className="text-xs lg:text-sm text-white/60 mt-1">
            الأهداف ليست حكراً على موديول واحد؛ هنا تتلاقى أهدافك في الصحة، والأسرة، والمال، والدراسة، والعمل في بوصلة واحدة.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-3 rounded-2xl text-xs font-black bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 text-white shadow-xl shadow-violet-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>إضافة هدف استراتيجي جديد</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-white/50 block">إجمالي الأهداف</span>
            <span className="text-2xl font-black text-white font-mono">{totalGoals}</span>
          </div>
        </div>

        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-white/50 block">الأهداف المحققة</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">{completedGoals}</span>
          </div>
        </div>

        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-white/50 block">متوسط سرعة الإنجاز</span>
            <span className="text-2xl font-black text-indigo-400 font-mono">{overallProgress}%</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs by Life Domain */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedDomainFilter('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${
            selectedDomainFilter === 'all'
              ? 'bg-white text-black border-white shadow-lg'
              : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
          }`}
        >
          كل الدوائر ({lifeGoals.length})
        </button>

        {activeDomains.map(dId => {
          const domain = LIFE_DOMAINS[dId];
          if (!domain) return null;
          const count = lifeGoals.filter(g => g.domainId === dId).length;
          const isSelected = selectedDomainFilter === dId;
          return (
            <button
              key={dId}
              onClick={() => setSelectedDomainFilter(dId)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap flex items-center gap-2 ${
                isSelected
                  ? 'bg-violet-600 text-white border-violet-500 shadow-lg shadow-violet-600/30'
                  : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
              }`}
            >
              <span>{domain.name}</span>
              <span className="text-[10px] opacity-60 font-mono">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Goals Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredGoals.length > 0 ? (
          filteredGoals.map(goal => {
            const domain = LIFE_DOMAINS[goal.domainId];
            const isCompleted = goal.progress >= 100;

            return (
              <div
                key={goal.id}
                className={`bg-[#121217] border rounded-3xl p-6 flex flex-col justify-between space-y-6 transition-all hover:border-white/20 shadow-xl ${
                  isCompleted ? 'border-emerald-500/40 bg-emerald-950/5' : 'border-white/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${domain?.badgeColor || 'text-white bg-white/10'}`}>
                      {domain?.name || 'عام'}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-white/50 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{goal.targetDate}</span>
                      </span>
                      <button
                        onClick={() => deleteLifeGoal(goal.id)}
                        className="text-white/30 hover:text-rose-400 transition-colors p-1"
                        title="حذف الهدف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-lg font-black text-white leading-relaxed">
                    {goal.title}
                  </h3>

                  {goal.description && (
                    <p className="text-xs text-white/60 leading-relaxed">
                      {goal.description}
                    </p>
                  )}

                  {/* Milestones */}
                  {goal.milestones && goal.milestones.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white/50 uppercase tracking-wider">المحطات المرحلية:</span>
                        <span className="font-mono text-violet-400 font-bold">
                          {goal.milestones.filter(m => m.isCompleted).length} / {goal.milestones.length} محطات مكتملة
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {goal.milestones.map((ms, idx) => (
                          <button
                            key={ms.id || idx}
                            type="button"
                            onClick={() => toggleGoalMilestone(goal.id, ms.id)}
                            className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs text-right transition-all border ${
                              ms.isCompleted
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                                : 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-all ${
                              ms.isCompleted ? 'bg-emerald-500 text-black' : 'border border-white/30'
                            }`}>
                              {ms.isCompleted && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                            <span className={`flex-1 ${ms.isCompleted ? 'line-through opacity-60' : 'font-medium'}`}>{ms.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Control */}
                <div className="space-y-2 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white/50">مستوى الإنجاز الحالي:</span>
                    <span className="font-bold text-violet-400">{goal.progress}%</span>
                  </div>

                  <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted
                          ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50'
                          : 'bg-gradient-to-r from-violet-500 to-indigo-500'
                      }`}
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateGoalProgress(goal.id, Math.max(0, goal.progress - 10))}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
                      >
                        -10%
                      </button>
                      <button
                        onClick={() => updateGoalProgress(goal.id, Math.min(100, goal.progress + 10))}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30"
                      >
                        +10%
                      </button>
                      <button
                        onClick={() => updateGoalProgress(goal.id, 100)}
                        className="px-3 py-1 rounded-lg text-xs font-black bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30"
                      >
                        اكتمال 🎯
                      </button>
                    </div>

                    {isCompleted && (
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-bounce">
                        <Sparkles className="w-4 h-4" />
                        تم بلوغ الهدف!
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full p-12 text-center bg-[#121217] border border-white/10 rounded-3xl space-y-3">
            <Target className="w-12 h-12 text-white/20 mx-auto" />
            <h3 className="text-base font-bold text-white">لا توجد أهداف مسجلة في هذه الدائرة حالياً</h3>
            <p className="text-xs text-white/50 max-w-md mx-auto">
              اضغط على "إضافة هدف استراتيجي جديد" لتحديد بوصلتك ومتابعة خطواتك نحو النجاح.
            </p>
          </div>
        )}
      </div>

      {/* Modal: Add Goal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-[#121217] border border-white/10 rounded-3xl p-6 lg:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-violet-400" />
                <h3 className="text-lg font-black text-white">إضافة هدف استراتيجي جديد</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-white/40 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">عنوان الهدف:</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: خسارة 10 كجم، إتقان معمارية السحابة، قضاء وقت عائلي أسبوعي"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">دائرة الحياة المستهدفة:</label>
                <select
                  value={domainId}
                  onChange={e => setDomainId(e.target.value as LifeDomainId)}
                  className="w-full bg-[#1A1A22] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                >
                  {Object.keys(LIFE_DOMAINS).map(k => (
                    <option key={k} value={k}>
                      {LIFE_DOMAINS[k as LifeDomainId].name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">تاريخ الإنجاز المستهدف:</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={e => setTargetDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">الوصف والدافع (لماذا هذا الهدف مهم؟):</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                  placeholder="اكتب أسباب رغبتك في تحقيق هذا الهدف والأثر المتوقع على حياتك..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">محطات الوصول (محطة في كل سطر):</label>
                <textarea
                  value={milestonesText}
                  onChange={e => setMilestonesText(e.target.value)}
                  rows={3}
                  placeholder={`الخطوة الأولى...\nالخطوة الثانية...\nالمراجعة النهائية...`}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 resize-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-black bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/30 transition-all"
                >
                  حفظ وتفعيل الهدف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
