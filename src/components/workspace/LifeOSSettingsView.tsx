import React, { useState, useEffect, useRef } from 'react';
import {
  Cloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Upload,
  HardDrive,
  ShieldCheck,
  FileCheck,
  Clock,
  Database,
  Target,
  Flame,
  Briefcase,
  BookOpen,
  Coins,
  Users,
  GraduationCap,
  ExternalLink,
  Settings,
  FolderTree,
  ChevronRight,
  Info,
  Check,
  X,
  Server,
  Wifi,
  Smartphone,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import {
  buildBackupPayload,
  downloadLocalBackupFile,
  uploadBackupToDrive,
  ensureDriveHierarchy,
  saveBackupHealthStatus,
  loadBackupHealthStatus,
  getGoogleClientId,
  setGoogleClientId,
  GOOGLE_ACCESS_TOKEN_KEY
} from '../../services/lifeOSBackupService';
import {
  previewBackupContent,
  fetchLatestDriveBackup,
  applyRestorePayload,
  RestorePreviewResult
} from '../../services/lifeOSRestoreService';
import { BackupHealthStatus } from '../../types/lifeos';
import { getServerUrl, setServerUrl, testServerHealth, isNativeApp } from '../../services/api';

export const LifeOSSettingsView: React.FC = () => {
  const {
    user,
    token,
    userProfile,
    setUserProfile,
    lifeGoals,
    lifeHabits,
    familyMembers,
    familyEvents,
    healthMetrics,
    financeTransactions,
    knowledgeNotes,
    subjects,
    lectures,
    studentTasks,
    obstacles,
    exams,
    notes,
    projects,
    teamMembers,
    timeLogs,
    clients,
    invoices,
    contentPosts,
    notifications
  } = useApp();

  const [clientIdInput, setClientIdInput] = useState(getGoogleClientId());
  const [isSavedClientId, setIsSavedClientId] = useState(false);
  const [serverUrlInput, setServerUrlInput] = useState(getServerUrl());
  const [isSavedServerUrl, setIsSavedServerUrl] = useState(false);
  const [serverTestStatus, setServerTestStatus] = useState<{ testing: boolean; result?: { ok: boolean; message: string } }>({ testing: false });
  const [googleAccessToken, setGoogleAccessToken] = useState<string>(() => {
    return localStorage.getItem(GOOGLE_ACCESS_TOKEN_KEY) || '';
  });

  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupStepText, setBackupStepText] = useState('');
  const [backupSuccessMsg, setBackupSuccessMsg] = useState('');
  const [backupErrorMsg, setBackupErrorMsg] = useState('');

  const [healthStatus, setHealthStatus] = useState<BackupHealthStatus | null>(() => {
    return user?.id ? loadBackupHealthStatus(user.id) : null;
  });

  // Preview Restore Modal State
  const [previewResult, setPreviewResult] = useState<RestorePreviewResult | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState('');
  const [restoreErrorMsg, setRestoreErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.id) {
      const loaded = loadBackupHealthStatus(user.id);
      if (loaded) setHealthStatus(loaded);
    }
  }, [user?.id]);

  const handleSaveClientId = () => {
    setGoogleClientId(clientIdInput);
    setIsSavedClientId(true);
    setTimeout(() => setIsSavedClientId(false), 2500);
  };

  // Google OAuth Connection Flow
  const handleConnectGoogle = () => {
    const activeClientId = getGoogleClientId();
    if (!activeClientId) {
      // In Sandbox/Demo mode: simulate connection with demo token so user can test the complete UI & Flow!
      const demoToken = `lifeos_demo_token_${Date.now()}`;
      setGoogleAccessToken(demoToken);
      localStorage.setItem(GOOGLE_ACCESS_TOKEN_KEY, demoToken);
      if (user?.id) {
        const updatedProfile = {
          ...(userProfile || { id: user.id, name: user.name, email: user.email, activeDomains: [], hasCompletedOnboarding: true, createdAt: '', updatedAt: '' }),
          googleAccountId: 'demo-google-id',
          googleEmail: user.email || 'demo@gmail.com',
          googleDriveBackup: {
            isConnected: true,
            folderId: 'demo-folder-lifeos'
          }
        };
        setUserProfile(updatedProfile as any);
      }
      return;
    }

    // Standard Google Identity Services (GIS) TokenClient
    if (typeof (window as any).google?.accounts?.oauth2 !== 'undefined') {
      const client = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: activeClientId,
        scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
        callback: (tokenResponse: any) => {
          if (tokenResponse.access_token) {
            setGoogleAccessToken(tokenResponse.access_token);
            localStorage.setItem(GOOGLE_ACCESS_TOKEN_KEY, tokenResponse.access_token);

            // Fetch user info from Google
            fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
            })
              .then(res => res.json())
              .then(info => {
                if (user?.id) {
                  const updatedProfile = {
                    ...(userProfile || { id: user.id, name: user.name, email: user.email, activeDomains: [], hasCompletedOnboarding: true, createdAt: '', updatedAt: '' }),
                    googleAccountId: info.id || 'connected',
                    googleEmail: info.email || user.email,
                    googleDriveBackup: {
                      isConnected: true
                    }
                  };
                  setUserProfile(updatedProfile as any);
                }
              })
              .catch(() => {});
          }
        }
      });
      client.requestAccessToken();
    } else {
      // If GIS script not yet loaded, dynamically inject it
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => handleConnectGoogle();
      document.body.appendChild(script);
    }
  };

  const handleDisconnectGoogle = () => {
    setGoogleAccessToken('');
    localStorage.removeItem(GOOGLE_ACCESS_TOKEN_KEY);
    if (userProfile && user?.id) {
      setUserProfile({
        ...userProfile,
        googleAccountId: undefined,
        googleEmail: undefined,
        googleDriveBackup: undefined
      });
    }
  };

  // 1. Perform Backup to Google Drive (or Local simulation if Demo)
  const handleBackupNow = async () => {
    setIsBackingUp(true);
    setBackupSuccessMsg('');
    setBackupErrorMsg('');
    setBackupStepText('تجميع عناصر LifeOS وحساب بصمة SHA-256 Checksum...');

    try {
      const { payload, jsonString, sizeBytes, sizeFormatted } = await buildBackupPayload({
        user,
        userProfile,
        lifeGoals,
        lifeHabits,
        familyMembers,
        familyEvents,
        healthMetrics,
        financeTransactions,
        knowledgeNotes,
        subjects,
        lectures,
        studentTasks,
        obstacles,
        exams,
        notes,
        projects,
        teamMembers,
        timeLogs,
        clients,
        invoices,
        contentPosts,
        notifications,
        backupType: 'manual'
      });

      if (googleAccessToken && !googleAccessToken.startsWith('lifeos_demo_token_')) {
        // Real Google Drive API Upload
        await uploadBackupToDrive({
          accessToken: googleAccessToken,
          jsonString,
          payload,
          onProgress: step => setBackupStepText(step)
        });
      } else {
        // Sandbox/Simulated Drive Upload
        await new Promise(r => setTimeout(r, 600));
        setBackupStepText('فحص مجلدات LifeOS (backups, snapshots, weekly, exports)...');
        await new Promise(r => setTimeout(r, 700));
        setBackupStepText('أرشفة لقطة مؤرخة في مجلد snapshots...');
        await new Promise(r => setTimeout(r, 600));
        // Also save in local mock store for demo restore
        localStorage.setItem('lifeos_demo_drive_backup', jsonString);
      }

      // Record Backup Health Status
      const newHealth: BackupHealthStatus = {
        hasBackup: true,
        lastBackupAt: new Date().toISOString(),
        backupId: payload.backupId,
        backupType: 'manual',
        payloadSize: sizeFormatted,
        totalSizeBytes: sizeBytes,
        checksumValid: true,
        stats: payload.stats,
        googleConnected: !!googleAccessToken,
        googleEmail: userProfile?.googleEmail || user?.email
      };

      if (user?.id) {
        saveBackupHealthStatus(user.id, newHealth);
        setHealthStatus(newHealth);
      }

      setBackupSuccessMsg(`تم إنشاء النسخة الاحتياطية بنجاح وحفظها بحجم ${sizeFormatted}!`);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      console.error(err);
      setBackupErrorMsg(err?.message || 'حدث خطأ غير متوقع أثناء أخذ النسخة الاحتياطية.');
    } finally {
      setIsBackingUp(false);
      setBackupStepText('');
    }
  };

  // 2. Download JSON File Locally
  const handleDownloadLocalJson = async () => {
    try {
      const { payload, jsonString, sizeBytes, sizeFormatted } = await buildBackupPayload({
        user,
        userProfile,
        lifeGoals,
        lifeHabits,
        familyMembers,
        familyEvents,
        healthMetrics,
        financeTransactions,
        knowledgeNotes,
        subjects,
        lectures,
        studentTasks,
        obstacles,
        exams,
        notes,
        projects,
        teamMembers,
        timeLogs,
        clients,
        invoices,
        contentPosts,
        notifications,
        backupType: 'manual'
      });

      downloadLocalBackupFile(payload, jsonString);

      if (user?.id) {
        const newHealth: BackupHealthStatus = {
          hasBackup: true,
          lastBackupAt: new Date().toISOString(),
          backupId: payload.backupId,
          backupType: 'manual',
          payloadSize: sizeFormatted,
          totalSizeBytes: sizeBytes,
          checksumValid: true,
          stats: payload.stats,
          googleConnected: !!googleAccessToken,
          googleEmail: userProfile?.googleEmail || user?.email
        };
        saveBackupHealthStatus(user.id, newHealth);
        setHealthStatus(newHealth);
      }
    } catch (err) {
      alert('تعذر تنزيل ملف النسخة الاحتياطية.');
    }
  };

  // 3. Initiate Restore from Drive
  const handleFetchDriveBackupForRestore = async () => {
    setRestoreErrorMsg('');
    setRestoreSuccessMsg('');

    try {
      let jsonString = '';
      if (googleAccessToken && !googleAccessToken.startsWith('lifeos_demo_token_')) {
        const driveResult = await fetchLatestDriveBackup(googleAccessToken);
        jsonString = driveResult.jsonString;
      } else {
        // Retrieve simulated drive backup
        jsonString = localStorage.getItem('lifeos_demo_drive_backup') || '';
        if (!jsonString) {
          throw new Error('لم يتم العثور على نسخة في Google Drive التجريبي. يرجى أخذ نسخة احتياطية أولاً.');
        }
      }

      const preview = await previewBackupContent(jsonString);
      setPreviewResult(preview);
      setIsPreviewModalOpen(true);
    } catch (err: any) {
      setRestoreErrorMsg(err?.message || 'تعذر جلب النسخة من Google Drive.');
    }
  };

  // 4. File input for Local JSON Restore
  const handleLocalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async event => {
      const content = event.target?.result as string;
      const preview = await previewBackupContent(content);
      setPreviewResult(preview);
      setIsPreviewModalOpen(true);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  // 5. Confirm and Apply Restore
  const handleConfirmRestore = async () => {
    if (!previewResult?.payload || !user?.id) return;
    setIsRestoring(true);

    try {
      await applyRestorePayload({
        payload: previewResult.payload,
        userId: user.id,
        token,
        stateSetters: {
          setUserProfile
        }
      });

      // Update Health status to reflect restored version
      const newHealth: BackupHealthStatus = {
        hasBackup: true,
        lastBackupAt: previewResult.payload.generatedAt,
        backupId: previewResult.payload.backupId,
        backupType: previewResult.payload.backupType,
        payloadSize: previewResult.payload.stats.payloadSize || '150 KB',
        totalSizeBytes: previewResult.payload.stats.totalSizeBytes,
        checksumValid: previewResult.checksumValid,
        stats: previewResult.payload.stats,
        googleConnected: !!googleAccessToken,
        googleEmail: previewResult.payload.user.googleEmail || user.email
      };
      saveBackupHealthStatus(user.id, newHealth);
      setHealthStatus(newHealth);

      setIsPreviewModalOpen(false);
      setRestoreSuccessMsg('تم استرجاع كافة بيانات LifeOS وتحديثها بنجاح تام! 🎯');
      confetti({
        particleCount: 100,
        spread: 90,
        origin: { y: 0.5 }
      });
    } catch (err: any) {
      setRestoreErrorMsg(`فشل تطبيق الاسترجاع: ${err?.message || 'خطأ غير معروف'}`);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* View Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              LIFEOS FOUNDATION
            </span>
            <span className="text-white/40 text-xs font-mono">v2.3.0</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <span>الإعدادات والنسخ الاحتياطي (Backup & Restore)</span>
            <HardDrive className="w-7 h-7 text-indigo-400" />
          </h1>
          <p className="text-white/60 text-sm mt-1">
            حماية بيانات حياتك ومشاريعك عبر التصدير المشفر لـ Google Drive مع التخزين المحلي الآمن.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadLocalJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/10 transition-all"
            title="حفظ ملف JSON أوفلاين على جهازك"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>تنزيل نسخة JSON محلياً</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/10 transition-all"
            title="استرجاع من ملف JSON موجود على جهازك"
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            <span>استرجاع من ملف محلي</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleLocalFileSelect}
            accept=".json,application/json"
            className="hidden"
          />
        </div>
      </div>

      {/* Success / Error Alerts */}
      {backupSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{backupSuccessMsg}</span>
          </div>
          <button onClick={() => setBackupSuccessMsg('')} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {backupErrorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{backupErrorMsg}</span>
          </div>
          <button onClick={() => setBackupErrorMsg('')} className="text-rose-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {restoreSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{restoreSuccessMsg}</span>
          </div>
          <button onClick={() => setRestoreSuccessMsg('')} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {restoreErrorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{restoreErrorMsg}</span>
          </div>
          <button onClick={() => setRestoreErrorMsg('')} className="text-rose-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 🛡️ SECTION 1: Backup Health Status Card (الاطمئنان وزرع الثقة) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#121217] to-[#181820] border border-white/10 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-black text-white">مؤشر صحة النسخ الاحتياطي (Backup Health Status)</h2>
              {healthStatus?.hasBackup && healthStatus?.checksumValid && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  نسخة سليمة ومحققة
                </span>
              )}
            </div>
            <p className="text-white/60 text-xs max-w-xl">
              يوضح هذا التقرير حالة آخر نسخة معتمدة لضمان استرجاع آمن ومحمي من التلف عبر بصمة الـ SHA-256 الرقمية.
            </p>
          </div>

          {/* Key Metrics Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block text-[10px] font-mono text-white/40 uppercase">آخر نسخة</span>
              <span className="font-bold text-xs text-white">
                {healthStatus?.lastBackupAt ? new Date(healthStatus.lastBackupAt).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }) : 'لا توجد نسخة بعد'}
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block text-[10px] font-mono text-white/40 uppercase">حجم الملف</span>
              <span className="font-bold text-xs text-indigo-300">
                {healthStatus?.payloadSize || '0 KB'}
              </span>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span className="block text-[10px] font-mono text-white/40 uppercase">فحص Checksum</span>
              <span className="font-bold text-xs text-emerald-400">
                {healthStatus?.checksumValid ? 'SHA-256 Valid ✅' : 'قيد الانتظار'}
              </span>
            </div>
          </div>
        </div>

        {/* Content Item Breakdown */}
        {healthStatus?.stats && (
          <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <Target className="w-4 h-4 text-violet-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.goalsCount}</span>
                <span className="text-[10px] text-white/40">أهداف كبرى</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <Flame className="w-4 h-4 text-orange-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.habitsCount}</span>
                <span className="text-[10px] text-white/40">عادات يومية</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <Briefcase className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.projectsCount}</span>
                <span className="text-[10px] text-white/40">مشاريع عمل</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-fuchsia-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.notesCount}</span>
                <span className="text-[10px] text-white/40">ملاحظات ومعارف</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.financeTransactionsCount}</span>
                <span className="text-[10px] text-white/40">معاملات مالية</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <Users className="w-4 h-4 text-rose-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.familyMembersCount}</span>
                <span className="text-[10px] text-white/40">أفراد الأسرة</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-2.5">
              <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <span className="block text-xs font-bold text-white">{healthStatus.stats.subjectsCount}</span>
                <span className="text-[10px] text-white/40">مقررات دراسية</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ☁️ SECTION 2: Google Drive Foundation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Connection & Drive Actions (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#121217] border border-white/10 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-emerald-500 to-amber-500 p-[2px]">
                <div className="w-full h-full bg-[#0F0F12] rounded-[14px] flex items-center justify-center">
                  <Cloud className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-base text-white">Google Drive Backup & Restore</h3>
                <p className="text-white/40 text-xs">
                  تخزين مشفر في مجلد <span className="text-indigo-400 font-mono">LifeOS/</span> على مساحتك الخاصة
                </p>
              </div>
            </div>

            {/* Connection Toggle */}
            {googleAccessToken ? (
              <div className="flex items-center gap-3">
                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  googleAccessToken.startsWith('lifeos_demo_token_')
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${
                    googleAccessToken.startsWith('lifeos_demo_token_') ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
                  }`} />
                  {googleAccessToken.startsWith('lifeos_demo_token_') ? 'وضع تجريبي (Demo Mode)' : `متصل (${userProfile?.googleEmail || 'Google Drive'})`}
                </span>
                <button
                  onClick={handleDisconnectGoogle}
                  className="px-3 py-1 rounded-xl text-xs text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
                >
                  إلغاء الربط
                </button>
              </div>
            ) : (
              <button
                onClick={handleConnectGoogle}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Cloud className="w-4 h-4" />
                <span>ربط حساب Google</span>
              </button>
            )}
          </div>

          {/* Demo Backup Mode Notification Banner */}
          {googleAccessToken?.startsWith('lifeos_demo_token_') && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-amber-200">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-amber-300">وضع النسخ التجريبي (Demo Backup Mode)</div>
                <p className="text-amber-200/80 leading-relaxed">
                  النظام يعمل حالياً في وضع العرض التجريبي المحاكي. تُحفظ النسخ محلياً في ذاكرة المتصفح لاختبار دورة النسخ والاسترجاع دون رفعها لسحابة Google Drive الحقيقية. لربط حساب سحابي حقيقي، قم بإدخال Google Client ID المعتمد من لوحة التحكم أدناه.
                </p>
              </div>
            </div>
          )}

          {/* Action Trigger Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              onClick={handleBackupNow}
              disabled={isBackingUp}
              className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 border border-indigo-400/30 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isBackingUp ? 'animate-spin' : ''}`} />
              <span>{isBackingUp ? 'جارٍ رفع النسخة...' : 'أخذ نسخة احتياطية الآن (Backup Now)'}</span>
            </button>

            <button
              onClick={handleFetchDriveBackupForRestore}
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm border border-white/10 flex items-center justify-center gap-3 transition-all"
            >
              <Cloud className="w-4 h-4 text-cyan-400" />
              <span>استرجاع من Google Drive</span>
            </button>
          </div>

          {/* Progress Indicator */}
          {isBackingUp && (
            <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between text-xs">
                <span className="text-indigo-300 font-bold">{backupStepText || 'جارٍ معالجة البيانات...'}</span>
                <span className="font-mono text-indigo-400">v2.3.0</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full animate-pulse w-3/4" />
              </div>
            </div>
          )}

          {/* Drive Directory Architecture Map */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white/80">
              <FolderTree className="w-4 h-4 text-indigo-400" />
              <span>هيكل المجلدات المنشأ تلقائياً في Google Drive:</span>
            </div>
            <div className="font-mono text-[11px] text-white/60 pl-4 space-y-1">
              <div>📁 LifeOS/</div>
              <div className="pl-4">├── 📁 backups/ <span className="text-indigo-300">(lifeos-backup.json)</span></div>
              <div className="pl-4">├── 📁 snapshots/ <span className="text-white/40">(أرشيف لقطات التاريخ)</span></div>
              <div className="pl-4">├── 📁 weekly/ <span className="text-white/40">(لقطات أسبوعية لمسيرة الحياة)</span></div>
              <div className="pl-4">├── 📁 exports/ <span className="text-white/40">(تصديرات PDF والتقارير)</span></div>
              <div className="pl-4">└── 📁 attachments/ <span className="text-white/40">(الملفات والمرفقات)</span></div>
            </div>
          </div>
        </div>

        {/* Configuration & Security Guarantees (1 col) */}
        <div className="p-6 rounded-3xl bg-[#121217] border border-white/10 space-y-5">
          <div className="flex items-center gap-2 font-bold text-sm text-white">
            <Settings className="w-4 h-4 text-indigo-400" />
            <span>إعداد Google Client ID</span>
          </div>

          <p className="text-white/50 text-xs leading-relaxed">
            يمكنك ترك الحقل فارغاً للاستفادة من وضع الـ <span className="text-indigo-300 font-bold">Sandbox المدمج</span> فوراً، أو إدخال Client ID من Google Cloud Console:
          </p>

          <div className="space-y-2">
            <input
              type="text"
              value={clientIdInput}
              onChange={e => setClientIdInput(e.target.value)}
              placeholder="مثال: 123456789-abc.apps.googleusercontent.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-indigo-500 transition-all"
            />
            <button
              onClick={handleSaveClientId}
              className="w-full py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-all flex items-center justify-center gap-2"
            >
              {isSavedClientId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تم الحفظ بنجاح</span>
                </>
              ) : (
                <span>حفظ المعرف</span>
              )}
            </button>
          </div>

          {/* Privacy & Architecture Principles */}
          <div className="pt-4 border-t border-white/5 space-y-3">
            <div className="flex items-start gap-2 text-xs text-white/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>SQLite هو الأساس:</strong> يعمل التطبيق بسرعة محلية تامة دون توقف.</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-white/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>صلاحية drive.file فقط:</strong> التطبيق لا يرى ولا يلمس إلا ملفاته الخاصة.</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-white/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>لا استعلامات حية على الدرايف:</strong> استهلاك الكوته صفر أثناء استخدام التطبيق اليومي.</span>
            </div>
          </div>
        </div>

        {/* 🌐 BACKEND SERVER API CARD */}
        <div className="p-6 rounded-3xl bg-[#13131A] border border-white/5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">إعدادات سيرفر المزامنة والـ API</h3>
                <p className="text-xs text-white/40">ربط التطبيق بسيرفر الباك إند أو الاستمرار في الوضع المحلي للأندرويد</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border ${
                getServerUrl()
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}>
                {getServerUrl() ? <Wifi className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
                <span>{getServerUrl() ? 'متصل بسيرفر خارجي' : 'الوضع المحلي المستقل'}</span>
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs text-white/70 text-right">
              رابط السيرفر الأساسي (Server Base URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={serverUrlInput}
                onChange={(e) => {
                  setServerUrlInput(e.target.value);
                  setServerTestStatus({ testing: false });
                }}
                placeholder="مثال: http://192.168.1.15:3000 أو https://api.mysite.com"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-500 font-mono text-left"
                dir="ltr"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!serverUrlInput.trim()) {
                    setServerTestStatus({ testing: false, result: { ok: false, message: 'يرجى إدخال عنوان السيرفر أولاً.' } });
                    return;
                  }
                  setServerTestStatus({ testing: true });
                  const res = await testServerHealth(serverUrlInput);
                  setServerTestStatus({ testing: false, result: res });
                }}
                disabled={serverTestStatus.testing || !serverUrlInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all"
              >
                {serverTestStatus.testing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>فحص...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-indigo-400" />
                    <span>فحص السيرفر</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setServerUrl(serverUrlInput);
                  setIsSavedServerUrl(true);
                  setTimeout(() => setIsSavedServerUrl(false), 3000);
                }}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/25 flex items-center justify-center gap-1.5"
              >
                {isSavedServerUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>تم الحفظ</span>
                  </>
                ) : (
                  <span>حفظ وتطبيق</span>
                )}
              </button>
            </div>

            {/* Status Feedback */}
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

            <p className="text-[11px] text-white/40 text-right leading-relaxed">
              💡 ملاحظة: عند تشغيل التطبيق على الهاتف (Android APK)، اترك الحقل فارغاً للاعتماد التام على الوضع المحلي وحفظ بياناتك محلياً في جهازك، أو أدخل عنوان السيرفر إذا كنت تستضيف الباك إند على سيرفر سحابي أو شبكة محلية.
            </p>
          </div>
        </div>
      </div>

      {/* 🔍 PREVIEW RESTORE MODAL (Dry Run Safety Check) */}
      {isPreviewModalOpen && previewResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-xl bg-[#13131A] rounded-3xl border border-white/10 shadow-2xl p-6 space-y-6 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-6 h-6 text-indigo-400" />
                <h3 className="font-bold text-lg text-white">معاينة النسخة الاحتياطية قبل الاسترجاع</h3>
              </div>
              <button
                onClick={() => setIsPreviewModalOpen(false)}
                className="text-white/40 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {previewResult.isValid && previewResult.payload ? (
              <div className="space-y-4">
                {/* Checksum Status */}
                <div className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
                  previewResult.checksumValid
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                }`}>
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold block">
                      {previewResult.checksumValid ? 'بصمة Checksum مطابقة تماماً (SHA-256 Valid ✅)' : 'تنبيه: عدم تطابق البصمة أو نسخة قديمة'}
                    </span>
                    <span className="opacity-80">
                      معرف النسخة: {previewResult.payload.backupId} ({previewResult.payload.backupType})
                    </span>
                  </div>
                </div>

                {/* Metadata & Versions */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40">تاريخ التوليد</span>
                    <span className="text-xs font-bold text-white">
                      {new Date(previewResult.payload.generatedAt).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40">إصدار LifeOS</span>
                    <span className="text-xs font-bold text-indigo-300">
                      v{previewResult.payload.lifeOSVersion}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <span className="block text-[10px] text-white/40">الحجم التقديري</span>
                    <span className="text-xs font-bold text-emerald-400">
                      {previewResult.payload.stats?.payloadSize || '145 KB'}
                    </span>
                  </div>
                </div>

                {/* Content Inventory Checklist */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                  <span className="text-xs font-bold text-white/80 block">العناصر التي سيتم استرجاعها:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs text-white/70">
                    <div>🎯 الأهداف: <strong>{previewResult.payload.stats?.goalsCount ?? 0}</strong></div>
                    <div>🔥 العادات: <strong>{previewResult.payload.stats?.habitsCount ?? 0}</strong></div>
                    <div>💼 المشاريع: <strong>{previewResult.payload.stats?.projectsCount ?? 0}</strong></div>
                    <div>📚 الملاحظات: <strong>{previewResult.payload.stats?.notesCount ?? 0}</strong></div>
                    <div>💰 المعاملات: <strong>{previewResult.payload.stats?.financeTransactionsCount ?? 0}</strong></div>
                    <div>👨‍👩‍👧‍👦 العائلة: <strong>{previewResult.payload.stats?.familyMembersCount ?? 0}</strong></div>
                  </div>
                </div>

                {/* Warning note */}
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-white/60 flex items-start gap-2">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span>تأكيد الاسترجاع سيقوم بتحديث حالتك الحالية واستبدال السجلات المعنية بقاعدة البيانات.</span>
                </div>

                {/* Modal Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setIsPreviewModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white transition-all"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleConfirmRestore}
                    disabled={isRestoring}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
                    <span>{isRestoring ? 'جارٍ الاسترجاع والتحديث...' : 'تأكيد الاسترجاع الآن (Restore)'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{previewResult.error || 'الملف المحدد غير صالح كنسخة احتياطية لـ LifeOS.'}</span>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => setIsPreviewModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
