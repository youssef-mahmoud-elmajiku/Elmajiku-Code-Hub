import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Mail,
  Lock,
  User,
  Loader2,
  Server,
  Settings,
  Wifi,
  WifiOff,
  Zap,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  X
} from 'lucide-react';
import {
  getServerUrl,
  setServerUrl,
  testServerHealth,
  isNativeApp
} from '../../services/api';

export const AuthScreen: React.FC = () => {
  const { login, register, loginAsGuest } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Server Settings Modal State
  const [showServerModal, setShowServerModal] = useState(false);
  const [currentServerUrl, setCurrentServerUrl] = useState(getServerUrl());
  const [serverTestStatus, setServerTestStatus] = useState<{
    testing: boolean;
    result?: { ok: boolean; message: string };
  }>({ testing: false });

  const isNative = isNativeApp();

  useEffect(() => {
    setCurrentServerUrl(getServerUrl());
  }, [showServerModal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
    } catch (err: any) {
      setError(err.message || 'فشلت عملية المصادقة، يرجى المحاولة مرة أخرى أو استخدام الوضع المحلي.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLocalLogin = () => {
    setError('');
    try {
      loginAsGuest();
    } catch (err: any) {
      setError(err.message || 'تعذر الدخول بالوضع المحلي.');
    }
  };

  const handleTestConnection = async () => {
    if (!currentServerUrl.trim()) {
      setServerTestStatus({
        testing: false,
        result: { ok: false, message: 'يرجى إدخال عنوان السيرفر أولاً (مثال: http://192.168.1.15:3000)' }
      });
      return;
    }
    setServerTestStatus({ testing: true });
    const res = await testServerHealth(currentServerUrl);
    setServerTestStatus({ testing: false, result: res });
  };

  const handleSaveServerConfig = () => {
    setServerUrl(currentServerUrl);
    setShowServerModal(false);
    setServerTestStatus({ testing: false });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0D] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar for Native Status & Server Settings */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 max-w-md mx-auto">
        <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800 text-xs text-slate-300">
          {isNative ? (
            <>
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>تطبيق الهاتف (Android)</span>
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span>نسخة الويب (Web OS)</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowServerModal(true)}
          className="flex items-center gap-1.5 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800 text-xs text-slate-300 hover:text-white transition-all shadow-sm"
        >
          <Settings className="w-3.5 h-3.5 text-slate-400" />
          <span>{getServerUrl() ? 'السيرفر متصل' : 'الوضع المحلي'}</span>
          {getServerUrl() ? (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-amber-400" />
          )}
        </button>
      </div>

      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative z-10 my-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-500/20 ring-1 ring-white/20">
            <span className="text-3xl font-black text-white tracking-wider">E</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isLogin ? 'تسجيل الدخول • Welcome Back' : 'إنشاء حساب جديد • Create Account'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">ELMAJILU HUB - Life & Business OS</p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-[11px] text-indigo-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>يعمل محلياً على جهازك مباشرة (Offline-Ready)</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-300 p-3.5 rounded-xl mb-5 text-xs text-right leading-relaxed flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div>{error}</div>
              <div className="mt-2 text-[11px] text-slate-400 border-t border-red-500/20 pt-1.5">
                💡 تلميح: يمكنك الضغط على زر <strong className="text-indigo-300">"الدخول في الوضع المحلي"</strong> بالأسفل للمتابعة فوراً على الهاتف.
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
                الاسم بالكامل / Full Name
              </label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder:text-slate-600 transition-colors text-right"
                  placeholder="مثال: يوسف أحمد / Your Name"
                  dir="auto"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              البريد الإلكتروني / Email Address
            </label>
            <div className="relative">
              <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder:text-slate-600 transition-colors text-right"
                placeholder="you@example.com"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 text-right">
              كلمة المرور / Password
            </label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder:text-slate-600 transition-colors text-right"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.99] text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جارِ المعالجة...</span>
              </>
            ) : (
              <span>{isLogin ? 'تسجيل الدخول / Sign In' : 'إنشاء الحساب والبدء / Create Account'}</span>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px bg-slate-800 flex-1" />
          <span className="text-[11px] text-slate-500 font-medium">أو خيارات الدخول السريع</span>
          <div className="h-px bg-slate-800 flex-1" />
        </div>

        {/* Quick Local Offline Login Button */}
        <button
          type="button"
          onClick={handleQuickLocalLogin}
          className="w-full bg-slate-800/80 hover:bg-slate-700/80 active:scale-[0.99] text-slate-200 border border-slate-700/60 font-semibold py-2.5 rounded-xl transition-all text-xs flex items-center justify-center gap-2"
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span>الدخول المباشر (الوضع المحلي على الهاتف / Local Mode)</span>
        </button>

        <div className="mt-5 text-center text-xs text-slate-400">
          {isLogin ? 'ليس لديك حساب؟ ' : 'لديك حساب بالفعل؟ '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4 ml-1"
          >
            {isLogin ? 'إنشاء حساب جديد (Sign Up)' : 'تسجيل الدخول (Sign In)'}
          </button>
        </div>
      </div>

      {/* Server Settings Modal */}
      {showServerModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setShowServerModal(false)}
              className="absolute left-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">إعدادات سيرفر المزامنة (Server API)</h3>
                <p className="text-xs text-slate-400">ربط التطبيق بسيرفر الباك إند الخارجي للمزامنة السحابية</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5 text-right font-medium">
                  عنوان السيرفر (Backend Server Base URL)
                </label>
                <input
                  type="text"
                  value={currentServerUrl}
                  onChange={(e) => {
                    setCurrentServerUrl(e.target.value);
                    setServerTestStatus({ testing: false });
                  }}
                  placeholder="مثال: http://192.168.1.5:3000 أو https://api.mysite.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 text-left font-mono"
                  dir="ltr"
                />
                <p className="text-[11px] text-slate-500 mt-1.5 text-right leading-relaxed">
                  اترك الحقل فارغاً للاعتماد على <strong>الوضع المحلي المستقل (Local Offline)</strong> على هاتفك مباشرة دون الحاجة لسيرفر.
                </p>
              </div>

              {/* Server Test Feedback */}
              {serverTestStatus.result && (
                <div
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${
                    serverTestStatus.result.ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  {serverTestStatus.result.message}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={serverTestStatus.testing || !currentServerUrl.trim()}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
                >
                  {serverTestStatus.testing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>جارِ الفحص...</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3.5 h-3.5" />
                      <span>فحص الاتصال بالسيرفر</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSaveServerConfig}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-bold transition-colors shadow-md shadow-indigo-600/30"
                >
                  حفظ وتطبيق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
