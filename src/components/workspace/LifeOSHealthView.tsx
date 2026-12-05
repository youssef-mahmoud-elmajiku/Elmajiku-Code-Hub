import React, { useState } from 'react';
import {
  HeartPulse,
  Plus,
  Droplets,
  Flame,
  Moon,
  Smile,
  Activity,
  Award,
  Calendar
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HealthMetric } from '../../types/lifeos';

export const LifeOSHealthView: React.FC = () => {
  const { healthMetrics, logHealthMetric, lifeHabits, toggleHabit, triggerConfetti } = useApp();

  const latest = healthMetrics[0] || {
    waterCups: 5,
    workoutMinutes: 45,
    sleepHours: 7.5,
    mood: 'great'
  };

  const [waterCups, setWaterCups] = useState(latest.waterCups || 4);
  const [workoutMinutes, setWorkoutMinutes] = useState(latest.workoutMinutes || 30);
  const [sleepHours, setSleepHours] = useState(latest.sleepHours || 7);
  const [mood, setMood] = useState<HealthMetric['mood']>(latest.mood || 'good');
  const [notes, setNotes] = useState('');

  const healthHabits = lifeHabits.filter(h => h.domainId === 'health');

  const handleSaveMetric = (e: React.FormEvent) => {
    e.preventDefault();
    logHealthMetric({
      date: new Date().toISOString().split('T')[0],
      waterCups,
      workoutMinutes,
      sleepHours,
      mood,
      notes: notes.trim()
    });
    setNotes('');
    triggerConfetti();
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider">
            <HeartPulse className="w-4 h-4" />
            <span>دائرة الصحة واللياقة • Health & Vitality Domain</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">مؤشرات الجسد والنشاط الحيوي</h1>
          <p className="text-xs lg:text-sm text-white/60 mt-1">
            جسدك هو وسيلتك لتحقيق كل أهدافك؛ تتبع الماء، والنوم، والرياضة لبناء طاقة مستدامة.
          </p>
        </div>
      </div>

      {/* Vital Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Water */}
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">شرب الماء اليوم</span>
            <Droplets className="w-5 h-5 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-white font-mono">{waterCups}</span>
            <span className="text-xs text-white/40">/ 8 أكواب</span>
          </div>
          <div className="flex items-center gap-1.5 pt-1">
            <button
              onClick={() => setWaterCups(Math.max(0, waterCups - 1))}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white/70"
            >
              -1
            </button>
            <button
              onClick={() => setWaterCups(waterCups + 1)}
              className="flex-1 py-1 rounded-lg text-xs font-bold bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30"
            >
              + كوب ماء 💧
            </button>
          </div>
        </div>

        {/* Workout */}
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">النشاط البدني</span>
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-emerald-400 font-mono">{workoutMinutes}</span>
            <span className="text-xs text-white/40">دقيقة اليوم</span>
          </div>
          <div className="flex items-center gap-1.5 pt-1">
            <button
              onClick={() => setWorkoutMinutes(prev => prev + 15)}
              className="w-full py-1 rounded-lg text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30"
            >
              +15 دقيقة تمرين 🏃
            </button>
          </div>
        </div>

        {/* Sleep */}
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">ساعات النوم</span>
            <Moon className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-indigo-400 font-mono">{sleepHours}</span>
            <span className="text-xs text-white/40">ساعات هادئة</span>
          </div>
          <span className="text-[11px] text-white/40 block">معدل ممتاز للاستشفاء الذهني</span>
        </div>

        {/* Mood */}
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">المزاج والطاقة</span>
            <Smile className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {mood === 'great' ? 'ممتاز ومتقد ⚡' : mood === 'good' ? 'هادئ ومتوازن 😊' : mood === 'tired' ? 'مرهق 🥱' : 'مضغوط 🤯'}
          </div>
          <span className="text-[11px] text-white/40 block">مؤشر الصفاء النفسي</span>
        </div>
      </div>

      {/* Quick Daily Health Check-in Form */}
      <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 lg:p-8 space-y-6">
        <h2 className="text-base font-black text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          <span>تسجيل اليوم الصحي السريع</span>
        </h2>

        <form onSubmit={handleSaveMetric} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">الحالة المزاجية:</label>
            <select
              value={mood}
              onChange={e => setMood(e.target.value as any)}
              className="w-full bg-[#1A1A22] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
            >
              <option value="great">ممتاز ومتقد (Great)</option>
              <option value="good">هادئ ومتوازن (Good)</option>
              <option value="tired">مرهق وبحاجة للراحة (Tired)</option>
              <option value="stressed">مضغوط (Stressed)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/70 mb-1">ملاحظة عن تمرينك أو غذائك:</label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="مثال: ركض 3 كم صباحاً، وجبة خفيفة وصحية..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-all"
            >
              حفظ وتثبيت مؤشرات اليوم
            </button>
          </div>
        </form>
      </div>

      {/* Past Health Log History */}
      <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 space-y-4">
        <h2 className="text-base font-black text-white">سجل القياسات السابقة</h2>
        <div className="space-y-2">
          {healthMetrics.map(m => (
            <div key={m.id} className="p-3 rounded-2xl bg-white/5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-4">
                <span className="font-mono text-emerald-400 font-bold">{m.date}</span>
                <span className="text-white/80">{m.workoutMinutes} دقيقة رياضة</span>
                <span className="text-white/60">{m.waterCups} أكواب ماء</span>
                {m.notes && <span className="text-white/40 italic">"{m.notes}"</span>}
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-white/70">
                {m.mood}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
