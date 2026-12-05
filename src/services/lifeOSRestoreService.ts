import { LifeOSBackupPayload } from '../types/lifeos';
import { computeChecksum } from './lifeOSBackupService';
import { saveStoredEvents } from './lifeOSTimelineService';
import { safeApiFetch } from './api';

export interface RestorePreviewResult {
  isValid: boolean;
  error?: string;
  checksumValid: boolean;
  computedChecksum?: string;
  payload?: LifeOSBackupPayload;
}

/**
 * 🔍 Inspect and Preview a Backup JSON string without applying it
 * Strictly checks JSON format, checksum validity, and schema version
 */
export async function previewBackupContent(jsonString: string): Promise<RestorePreviewResult> {
  try {
    const parsed = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== 'object') {
      return { isValid: false, checksumValid: false, error: 'الملف لا يحتوي على كائن JSON صالح.' };
    }

    if (!parsed.schemaVersion || !parsed.data) {
      return {
        isValid: false,
        checksumValid: false,
        error: 'هيكل الملف غير متوافق مع نظام نسخ LifeOS (مفقود schemaVersion أو data).'
      };
    }

    // Verify Checksum
    let checksumValid = false;
    let computedChecksum = '';
    try {
      const rawDataString = JSON.stringify(parsed.data);
      computedChecksum = await computeChecksum(rawDataString);
      checksumValid = computedChecksum === parsed.checksum;
    } catch (e) {
      checksumValid = false;
    }

    return {
      isValid: true,
      checksumValid,
      computedChecksum,
      payload: parsed as LifeOSBackupPayload
    };
  } catch (err: any) {
    return {
      isValid: false,
      checksumValid: false,
      error: `فشل قراءة الملف كـ JSON: ${err?.message || 'خطأ غير معروف'}`
    };
  }
}

/**
 * ☁️ Download latest backup file from Google Drive
 */
export async function fetchLatestDriveBackup(accessToken: string): Promise<{ fileId: string; jsonString: string; name: string }> {
  if (!accessToken || accessToken.startsWith('lifeos_demo_token_')) {
    const jsonString = localStorage.getItem('lifeos_demo_drive_backup');
    if (!jsonString) {
      throw new Error('لم يتم العثور على نسخة احتياطية في الوضع التجريبي. يرجى أخذ نسخة تجريبية أولاً.');
    }
    return {
      fileId: 'demo-backup-file-id',
      name: 'lifeos-backup.json (وضع تجريبي محلي)',
      jsonString
    };
  }

  const headers = {
    Authorization: `Bearer ${accessToken}`
  };

  // Find 'LifeOS' root folder
  const rootRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      "mimeType = 'application/vnd.google-apps.folder' and name = 'LifeOS' and trashed = false"
    )}&fields=files(id,name)`,
    { headers }
  );
  const rootData = await rootRes.json();
  if (!rootData.files || rootData.files.length === 0) {
    throw new Error('لم يتم العثور على مجلد LifeOS في Google Drive. يرجى أخذ نسخة احتياطية أولاً.');
  }
  const rootId = rootData.files[0].id;

  // Find 'backups' folder
  const backupsRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `'${rootId}' in parents and mimeType = 'application/vnd.google-apps.folder' and name = 'backups' and trashed = false`
    )}&fields=files(id,name)`,
    { headers }
  );
  const backupsData = await backupsRes.json();
  if (!backupsData.files || backupsData.files.length === 0) {
    throw new Error('لم يتم العثور على مجلد backups داخل LifeOS.');
  }
  const backupsId = backupsData.files[0].id;

  // Find 'lifeos-backup.json' file
  const fileRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `'${backupsId}' in parents and name = 'lifeos-backup.json' and trashed = false`
    )}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc`,
    { headers }
  );
  const fileData = await fileRes.json();
  if (!fileData.files || fileData.files.length === 0) {
    throw new Error('لا توجد نسخة احتياطية (lifeos-backup.json) في مجلد backups.');
  }

  const targetFile = fileData.files[0];

  // Download media content
  const contentRes = await fetch(`https://www.googleapis.com/drive/v3/files/${targetFile.id}?alt=media`, { headers });
  if (!contentRes.ok) {
    throw new Error(`تعذر تنزيل محتوى النسخة من Google Drive: ${contentRes.statusText}`);
  }

  const jsonString = await contentRes.text();
  return {
    fileId: targetFile.id,
    jsonString,
    name: targetFile.name
  };
}

/**
 * ⚡ Apply Restored Payload to React State, LocalStorage, and SQLite DB
 */
export async function applyRestorePayload(params: {
  payload: LifeOSBackupPayload;
  userId: string;
  token?: string | null;
  stateSetters?: {
    setUserProfile?: (v: any) => void;
    setLifeGoals?: (v: any) => void;
    setLifeHabits?: (v: any) => void;
    setFamilyMembers?: (v: any) => void;
    setFamilyEvents?: (v: any) => void;
    setHealthMetrics?: (v: any) => void;
    setFinanceTransactions?: (v: any) => void;
    setKnowledgeNotes?: (v: any) => void;
    setSubjects?: (v: any) => void;
    setLectures?: (v: any) => void;
    setStudentTasks?: (v: any) => void;
    setObstacles?: (v: any) => void;
    setExams?: (v: any) => void;
    setNotes?: (v: any) => void;
    setProjects?: (v: any) => void;
    setTeamMembers?: (v: any) => void;
    setTimeLogs?: (v: any) => void;
    setClients?: (v: any) => void;
    setInvoices?: (v: any) => void;
    setContentPosts?: (v: any) => void;
    setNotifications?: (v: any) => void;
  };
}): Promise<void> {
  const { payload, userId, token, stateSetters } = params;
  const data = payload.data;

  // 1. Helper to save to user-scoped LocalStorage
  const writeScoped = (collection: string, val: any) => {
    try {
      localStorage.setItem(`elmajilu_u_${userId}_${collection}`, JSON.stringify(val));
    } catch {}
  };

  // 2. Hydrate React State & LocalStorage
  if (data.userProfile !== undefined) {
    stateSetters?.setUserProfile?.(data.userProfile);
    writeScoped('userProfile', data.userProfile);
  }
  if (Array.isArray(data.lifeGoals)) {
    stateSetters?.setLifeGoals?.(data.lifeGoals);
    writeScoped('lifeGoals', data.lifeGoals);
  }
  if (Array.isArray(data.lifeHabits)) {
    stateSetters?.setLifeHabits?.(data.lifeHabits);
    writeScoped('lifeHabits', data.lifeHabits);
  }
  if (Array.isArray(data.familyMembers)) {
    stateSetters?.setFamilyMembers?.(data.familyMembers);
    writeScoped('familyMembers', data.familyMembers);
  }
  if (Array.isArray(data.familyEvents)) {
    stateSetters?.setFamilyEvents?.(data.familyEvents);
    writeScoped('familyEvents', data.familyEvents);
  }
  if (Array.isArray(data.healthMetrics)) {
    stateSetters?.setHealthMetrics?.(data.healthMetrics);
    writeScoped('healthMetrics', data.healthMetrics);
  }
  if (Array.isArray(data.financeTransactions)) {
    stateSetters?.setFinanceTransactions?.(data.financeTransactions);
    writeScoped('financeTransactions', data.financeTransactions);
  }
  if (Array.isArray(data.knowledgeNotes)) {
    stateSetters?.setKnowledgeNotes?.(data.knowledgeNotes);
    writeScoped('knowledgeNotes', data.knowledgeNotes);
  }
  if (Array.isArray(data.subjects)) {
    stateSetters?.setSubjects?.(data.subjects);
    writeScoped('subjects', data.subjects);
  }
  if (Array.isArray(data.lectures)) {
    stateSetters?.setLectures?.(data.lectures);
    writeScoped('lectures', data.lectures);
  }
  if (Array.isArray(data.studentTasks)) {
    stateSetters?.setStudentTasks?.(data.studentTasks);
    writeScoped('tasks', data.studentTasks);
  }
  if (Array.isArray(data.obstacles)) {
    stateSetters?.setObstacles?.(data.obstacles);
    writeScoped('obstacles', data.obstacles);
  }
  if (Array.isArray(data.exams)) {
    stateSetters?.setExams?.(data.exams);
    writeScoped('exams', data.exams);
  }
  if (Array.isArray(data.notes)) {
    stateSetters?.setNotes?.(data.notes);
    writeScoped('notes', data.notes);
  }
  if (Array.isArray(data.projects)) {
    stateSetters?.setProjects?.(data.projects);
    writeScoped('projects', data.projects);
  }
  if (Array.isArray(data.teamMembers)) {
    stateSetters?.setTeamMembers?.(data.teamMembers);
    writeScoped('teamMembers', data.teamMembers);
  }
  if (Array.isArray(data.timeLogs)) {
    stateSetters?.setTimeLogs?.(data.timeLogs);
    writeScoped('timeLogs', data.timeLogs);
  }
  if (Array.isArray(data.clients)) {
    stateSetters?.setClients?.(data.clients);
    writeScoped('clients', data.clients);
  }
  if (Array.isArray(data.invoices)) {
    stateSetters?.setInvoices?.(data.invoices);
    writeScoped('invoices', data.invoices);
  }
  if (Array.isArray(data.contentPosts)) {
    stateSetters?.setContentPosts?.(data.contentPosts);
    writeScoped('contentPosts', data.contentPosts);
  }
  if (Array.isArray(data.notifications)) {
    stateSetters?.setNotifications?.(data.notifications);
    writeScoped('notifications', data.notifications);
  }

  // Restore Event Store history
  if (Array.isArray((data as any).timelineEvents)) {
    saveStoredEvents(userId, (data as any).timelineEvents);
  }

  // Restore Weekly Reviews history
  if (Array.isArray((data as any).weeklyReviews)) {
    localStorage.setItem(`elmajilu_u_${userId}_weekly_reviews`, JSON.stringify((data as any).weeklyReviews));
  }

  // Restore Prediction Tracking history
  if (Array.isArray((data as any).predictionOutcomes)) {
    localStorage.setItem(`elmajilu_u_${userId}_prediction_tracking`, JSON.stringify((data as any).predictionOutcomes));
  }

  // Restore Opportunity Tracking history
  if (Array.isArray((data as any).opportunityOutcomes)) {
    localStorage.setItem(`elmajilu_u_${userId}_opportunity_tracking`, JSON.stringify((data as any).opportunityOutcomes));
  }

  // 3. Sync to SQLite Backend (if using a remote server account)
  if (token && !token.startsWith('local_token_')) {
    try {
      await safeApiFetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          subjects: data.subjects || [],
          lectures: data.lectures || [],
          tasks: data.studentTasks || [],
          obstacles: data.obstacles || [],
          exams: data.exams || [],
          studentNotes: data.notes || [],
          projects: data.projects || [],
          timeLogs: data.timeLogs || [],
          clients: data.clients || [],
          invoices: data.invoices || [],
          contentPosts: data.contentPosts || [],
          notifications: data.notifications || []
        })
      });
    } catch (e) {
      console.warn('SQLite backend sync after restore skipped or failed silently:', e);
    }
  }
}
