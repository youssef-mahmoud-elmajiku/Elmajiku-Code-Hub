import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Target,
  Layers,
  HeartHandshake,
  BookOpen,
  Briefcase,
  Users,
  HeartPulse,
  Coins,
  CalendarDays,
  Brain,
  Share2,
  LucideIcon
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  LifePersona,
  LifeDomainId,
  LIFE_PERSONAS,
  LIFE_DOMAINS
} from '../../types/lifeos';

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  GraduationCap: BookOpen,
  Briefcase: Briefcase,
  Users: Users,
  HeartPulse: HeartPulse,
  Coins: Coins,
  Target: Target,
  CalendarDays: CalendarDays,
  Brain: Brain,
  Share2: Share2
};

interface LifeOSSetupWizardProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const LifeOSSetupWizard: React.FC<LifeOSSetupWizardProps> = ({ isOpen, onClose }) => {
  const { userProfile, completeOnboarding, user } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedPersona, setSelectedPersona] = useState<LifePersona>(userProfile?.persona || 'student');
  const [selectedDomains, setSelectedDomains] = useState<LifeDomainId[]>(
    userProfile?.activeDomains || LIFE_PERSONAS['student'].recommendedDomains
  );
  const [initialGoalTitle, setInitialGoalTitle] = useState<string>(
    LIFE_PERSONAS['student'].defaultGoal.title
  );

  useEffect(() => {
    if (userProfile?.persona) {
      setSelectedPersona(userProfile.persona);
      setSelectedDomains(userProfile.activeDomains || LIFE_PERSONAS[userProfile.persona].recommendedDomains);
    }
  }, [userProfile]);

  if (!isOpen) return null;

  const handleSelectPersona = (persona: LifePersona) => {
    setSelectedPersona(persona);
    const config = LIFE_PERSONAS[persona];
    setSelectedDomains(config.recommendedDomains);
    setInitialGoalTitle(config.defaultGoal.title);
  };

  const handleToggleDomain = (domainId: LifeDomainId) => {
    if (selectedDomains.includes(domainId)) {
      if (selectedDomains.length <= 1) return; // Keep at least one domain
      setSelectedDomains(selectedDomains.filter(d => d !== domainId));
    } else {
      setSelectedDomains([...selectedDomains, domainId]);
    }
  };

  const handleComplete = () => {
    completeOnboarding(selectedPersona, selectedDomains, initialGoalTitle);
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0F0F13] border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-8">
        {/* Glow Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />

        {/* Top bar with close option if already onboarded */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">تخصيص نظام تشغيل حياتك (LifeOS Core)</h2>
              <p className="text-xs text-white/50">أنت لست مجرد مستخدم لموديولات منفصلة... أنت إنسان تدير أبعاد حياتك بتناغم.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Step Indicators */}
            <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 text-xs font-mono">
              <span className={step === 1 ? 'text-indigo-400 font-bold' : 'text-white/40'}>1. الهوية</span>
              <span className="text-white/20">•</span>
              <span className={step === 2 ? 'text-indigo-400 font-bold' : 'text-white/40'}>2. الدوائر</span>
              <span className="text-white/20">•</span>
              <span className={step === 3 ? 'text-indigo-400 font-bold' : 'text-white/40'}>3. الهدف الأهم</span>
            </div>

            {userProfile?.hasCompletedOnboarding && onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Wizard Content */}
        <div className="p-6 lg:p-8 max-h-[75vh] overflow-y-auto">
          {/* STEP 1: Choose Persona */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-right">
                <span className="text-indigo-400 text-xs font-black tracking-widest uppercase font-mono">الخطوة الأولى • من أنت؟</span>
                <h3 className="text-2xl font-black text-white mt-1">ما هو دورك الأساسي في الحياة الآن؟</h3>
                <p className="text-sm text-white/60 mt-1">
                  اختر هويتك وسيقوم النظام بتفصيل الواجهات والدوائر الأنسب لك فوراً. (يمكنك تعديل الدوائر بحرية في الخطوة القادمة).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(Object.keys(LIFE_PERSONAS) as LifePersona[]).map(pKey => {
                  const persona = LIFE_PERSONAS[pKey];
                  const isSelected = selectedPersona === pKey;
                  return (
                    <button
                      key={pKey}
                      onClick={() => handleSelectPersona(pKey)}
                      className={`relative p-5 rounded-2xl text-right transition-all duration-200 border flex flex-col justify-between min-h-[160px] ${
                        isSelected
                          ? 'bg-gradient-to-b from-indigo-950/60 to-indigo-900/30 border-indigo-500 shadow-lg shadow-indigo-500/20'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-3 left-3 w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      )}
                      <div className="text-3xl mb-2">{persona.icon}</div>
                      <div>
                        <h4 className="font-black text-base text-white">{persona.title}</h4>
                        <p className="text-xs text-white/50 line-clamp-2 mt-1 leading-relaxed">
                          {persona.tagline}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Persona preview summary */}
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-start gap-3">
                <div className="text-2xl">{LIFE_PERSONAS[selectedPersona].icon}</div>
                <div>
                  <h4 className="font-bold text-sm text-indigo-300">
                    رؤية النظام لشخصية: {LIFE_PERSONAS[selectedPersona].title}
                  </h4>
                  <p className="text-xs text-white/70 mt-0.5 leading-relaxed">
                    {LIFE_PERSONAS[selectedPersona].humanDescription}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Configure Life Domains */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-right">
                <span className="text-purple-400 text-xs font-black tracking-widest uppercase font-mono">الخطوة الثانية • دوائر حياتك</span>
                <h3 className="text-2xl font-black text-white mt-1">ما هي الجوانب التي تريد إدارتها في المنصة؟</h3>
                <p className="text-sm text-white/60 mt-1">
                  حدد الدوائر النشطة في مساحة عملك. ما لا تحتاجه لن يظهر لك لتجنب التشتت والازدحام.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(Object.keys(LIFE_DOMAINS) as LifeDomainId[]).map(dKey => {
                  const domain = LIFE_DOMAINS[dKey];
                  const isChecked = selectedDomains.includes(dKey);
                  const IconComp = DOMAIN_ICONS[domain.icon] || Layers;

                  return (
                    <div
                      key={dKey}
                      onClick={() => handleToggleDomain(dKey)}
                      className={`cursor-pointer p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between min-h-[140px] text-right select-none ${
                        isChecked
                          ? 'bg-white/10 border-indigo-500/50 shadow-md shadow-indigo-500/10'
                          : 'bg-white/[0.02] border-white/5 opacity-50 hover:opacity-80'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${domain.badgeColor}`}>
                          <IconComp className="w-5 h-5" />
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                            isChecked ? 'bg-indigo-600 text-white' : 'border border-white/20'
                          }`}
                        >
                          {isChecked && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-sm text-white">{domain.name}</h4>
                          {domain.isCore && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                              ركن مركزي
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/50 line-clamp-2 mt-1 leading-relaxed">
                          {domain.humanIntent}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-white/50 bg-white/5 p-3 rounded-xl">
                <span>تم تفعيل <strong>{selectedDomains.length}</strong> من أصل 9 دوائر للحياة.</span>
                <span>يمكنك تفعيل أو إيقاف أي دائرة في أي وقت لاحقاً بنقرة زر.</span>
              </div>
            </div>
          )}

          {/* STEP 3: The Primary Strategic Goal */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-right">
                <span className="text-emerald-400 text-xs font-black tracking-widest uppercase font-mono">الخطوة الثالثة • بوصلة الإنجاز</span>
                <h3 className="text-2xl font-black text-white mt-1">ما هو هدفك الاستراتيجي الأهم خلال الـ 90 يوماً القادمة؟</h3>
                <p className="text-sm text-white/60 mt-1">
                  الهدف يربط دوائر حياتك معاً. اكتب ما تريد تحقيقه بوضوح ليبدأ محرك الإنجاز بالعمل معك.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-2">عنوان الهدف الأهم:</label>
                  <input
                    type="text"
                    value={initialGoalTitle}
                    onChange={e => setInitialGoalTitle(e.target.value)}
                    placeholder="مثال: التخرج بمرتبة الشرف، بناء صندوق طوارئ، أو مضاعفة إيرادات الشركة"
                    className="w-full bg-white/5 border border-white/20 rounded-2xl px-5 py-4 text-white text-base focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                    <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">الشخصية المختارة:</span>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{LIFE_PERSONAS[selectedPersona].icon}</span>
                      <span className="font-bold text-white text-sm">{LIFE_PERSONAS[selectedPersona].title}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                    <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">الدوائر المفعلة:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedDomains.map(dId => (
                        <span
                          key={dId}
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/80"
                        >
                          {LIFE_DOMAINS[dId]?.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation */}
        <div className="p-6 border-t border-white/10 bg-white/[0.02] flex items-center justify-between">
          <div>
            {step > 1 ? (
              <button
                onClick={() => setStep((step - 1) as 1 | 2)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                <span>الخطوة السابقة</span>
              </button>
            ) : (
              <div />
            )}
          </div>

          <div className="flex items-center gap-3">
            {step < 3 ? (
              <button
                onClick={() => setStep((step + 1) as 2 | 3)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-lg shadow-indigo-600/30"
              >
                <span>المتابعة</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600 hover:opacity-90 text-white transition-all shadow-xl shadow-indigo-600/40"
              >
                <Sparkles className="w-4 h-4" />
                <span>إطلاق مساحة تشغيل حياتي الآن 🚀</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
