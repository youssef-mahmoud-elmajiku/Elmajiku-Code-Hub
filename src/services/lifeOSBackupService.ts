import { LifeOSBackupPayload, LifeOSBackupStats, BackupHealthStatus, UserProfile } from '../types/lifeos';
import { getStoredEvents } from './lifeOSTimelineService';
import { getPastWeeklyReviews } from './lifeOSReviewService';
import { getStoredPredictionOutcomes } from './lifeOSPredictionTrackingService';
import { getStoredOpportunityOutcomes } from './lifeOSOpportunityTrackingService';

// Configurable Google Client ID from env or local config
export const GOOGLE_CLIENT_ID_KEY = 'lifeos_google_client_id';
export const GOOGLE_ACCESS_TOKEN_KEY = 'lifeos_google_access_token';

export const getGoogleClientId = (): string => {
  return (
    localStorage.getItem(GOOGLE_CLIENT_ID_KEY) ||
    (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
    ''
  );
};

export const setGoogleClientId = (clientId: string) => {
  if (clientId.trim()) {
    localStorage.setItem(GOOGLE_CLIENT_ID_KEY, clientId.trim());
  } else {
    localStorage.removeItem(GOOGLE_CLIENT_ID_KEY);
  }
};

/**
 * 🔒 Compute SHA-256 Checksum of JSON payload for tamper & corruption detection
 */
export async function computeChecksum(dataString: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(dataString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return 'sha256-' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    // Fallback simple checksum if Web Crypto is unavailable
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
      hash = (hash << 5) - hash + dataString.charCodeAt(i);
      hash |= 0;
    }
    return 'sha256-fallback-' + Math.abs(hash).toString(16);
  }
}

/**
 * 📊 Format byte count to human-readable string
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * 🏗️ Build Complete LifeOS Backup Payload with Dual Versioning, Stats, and Checksum
 */
export async function buildBackupPayload(params: {
  user: any;
  userProfile: UserProfile | null;
  lifeGoals: any[];
  lifeHabits: any[];
  familyMembers: any[];
  familyEvents: any[];
  healthMetrics: any[];
  financeTransactions: any[];
  knowledgeNotes: any[];
  subjects: any[];
  lectures: any[];
  studentTasks: any[];
  obstacles: any[];
  exams: any[];
  notes: any[];
  projects: any[];
  teamMembers: any[];
  timeLogs: any[];
  clients: any[];
  invoices: any[];
  contentPosts: any[];
  notifications: any[];
  backupType?: 'manual' | 'automatic';
}): Promise<{ payload: LifeOSBackupPayload; jsonString: string; sizeBytes: number; sizeFormatted: string }> {
  const {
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
    backupType = 'manual'
  } = params;

  const backupId = `bkp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const generatedAt = new Date().toISOString();

  const rawData = {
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
    timelineEvents: user?.id ? getStoredEvents(user.id) : [],
    weeklyReviews: user?.id ? getPastWeeklyReviews(user.id) : [],
    predictionOutcomes: user?.id ? getStoredPredictionOutcomes(user.id) : [],
    opportunityOutcomes: user?.id ? getStoredOpportunityOutcomes(user.id) : []
  };

  const rawDataJson = JSON.stringify(rawData);
  const sizeBytes = new Blob([rawDataJson]).size;
  const sizeFormatted = formatBytes(sizeBytes);
  const checksum = await computeChecksum(rawDataJson);

  const stats: LifeOSBackupStats = {
    goalsCount: lifeGoals.length,
    habitsCount: lifeHabits.length,
    projectsCount: projects.length,
    notesCount: (notes?.length || 0) + (knowledgeNotes?.length || 0),
    familyMembersCount: familyMembers.length,
    familyEventsCount: familyEvents.length,
    financeTransactionsCount: financeTransactions.length,
    healthMetricsCount: healthMetrics.length,
    subjectsCount: subjects.length,
    lecturesCount: lectures.length,
    tasksCount: studentTasks.length,
    examsCount: exams.length,
    clientsCount: clients.length,
    invoicesCount: invoices.length,
    totalSizeBytes: sizeBytes,
    payloadSize: sizeFormatted
  };

  const payload: LifeOSBackupPayload = {
    backupId,
    backupType,
    schemaVersion: '1.0.0',
    lifeOSVersion: '2.3.0',
    checksum,
    generatedAt,
    stats,
    user: {
      id: user?.id || 'anonymous',
      name: user?.name || 'مستخدم LifeOS',
      email: user?.email || '',
      persona: userProfile?.persona,
      googleAccountId: userProfile?.googleAccountId,
      googleEmail: userProfile?.googleEmail
    },
    data: rawData
  };

  const jsonString = JSON.stringify(payload, null, 2);
  return { payload, jsonString, sizeBytes, sizeFormatted };
}

/**
 * 💾 Download local JSON file (Offline Fallback)
 */
export function downloadLocalBackupFile(payload: LifeOSBackupPayload, jsonString: string) {
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `lifeos-backup-${dateStr}-${payload.backupId}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * ☁️ Google Drive Directory Manager
 * Ensures the following hierarchy exists:
 * LifeOS/
 *  ├── backups/
 *  ├── snapshots/
 *  ├── weekly/
 *  ├── exports/
 *  └── attachments/
 */
export interface DriveFolderTree {
  rootId: string;
  backupsId: string;
  snapshotsId: string;
  weeklyId: string;
  exportsId: string;
  attachmentsId: string;
}

export async function ensureDriveHierarchy(accessToken: string): Promise<DriveFolderTree> {
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  };

  // Helper to find or create a folder
  async function findOrCreateFolder(name: string, parentId?: string): Promise<string> {
    const parentQuery = parentId ? `'${parentId}' in parents and ` : `'root' in parents and `;
    const q = `${parentQuery}mimeType = 'application/vnd.google-apps.folder' and name = '${name}' and trashed = false`;
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)`, {
      headers
    });

    if (!searchRes.ok) {
      throw new Error(`تعذر الاتصال بـ Google Drive API: ${searchRes.statusText}`);
    }

    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    // Create folder
    const createBody: any = {
      name,
      mimeType: 'application/vnd.google-apps.folder'
    };
    if (parentId) {
      createBody.parents = [parentId];
    }

    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers,
      body: JSON.stringify(createBody)
    });

    if (!createRes.ok) {
      throw new Error(`تعذر إنشاء مجلد ${name} في Google Drive`);
    }

    const created = await createRes.json();
    return created.id;
  }

  // 1. Root: LifeOS/
  const rootId = await findOrCreateFolder('LifeOS');

  // 2. Subfolders inside LifeOS/
  const [backupsId, snapshotsId, weeklyId, exportsId, attachmentsId] = await Promise.all([
    findOrCreateFolder('backups', rootId),
    findOrCreateFolder('snapshots', rootId),
    findOrCreateFolder('weekly', rootId),
    findOrCreateFolder('exports', rootId),
    findOrCreateFolder('attachments', rootId)
  ]);

  return {
    rootId,
    backupsId,
    snapshotsId,
    weeklyId,
    exportsId,
    attachmentsId
  };
}

/**
 * ☁️ Upload Backup JSON to Google Drive
 */
export async function uploadBackupToDrive(params: {
  accessToken: string;
  jsonString: string;
  payload: LifeOSBackupPayload;
  onProgress?: (status: string) => void;
}): Promise<{ fileId: string; snapshotFileId: string; folderTree: DriveFolderTree }> {
  const { accessToken, jsonString, payload, onProgress } = params;

  // Handle Demo / Sandbox mode without triggering real Google API network errors
  if (!accessToken || accessToken.startsWith('lifeos_demo_token_')) {
    onProgress?.('التحقق من مجلدات LifeOS (وضع تجريبي محاكي)...');
    await new Promise(r => setTimeout(r, 400));
    onProgress?.('حفظ النسخة في الذاكرة التجريبية المحلية...');
    try {
      localStorage.setItem('lifeos_demo_drive_backup', jsonString);
    } catch {}
    await new Promise(r => setTimeout(r, 400));
    onProgress?.('أرشفة لقطة مؤرخة في مجلد snapshots التجريبي...');
    return {
      fileId: `demo-file-${Date.now()}`,
      snapshotFileId: `demo-snapshot-${Date.now()}`,
      folderTree: {
        rootId: 'demo-root-lifeos',
        backupsId: 'demo-folder-backups',
        snapshotsId: 'demo-folder-snapshots',
        weeklyId: 'demo-folder-weekly',
        exportsId: 'demo-folder-exports',
        attachmentsId: 'demo-folder-attachments'
      }
    };
  }

  onProgress?.('التحقق من مجلدات LifeOS على Google Drive...');
  const tree = await ensureDriveHierarchy(accessToken);

  // Helper for multipart upload of a JSON file
  async function uploadFile(fileName: string, folderId: string, description: string): Promise<string> {
    const metadata = {
      name: fileName,
      description,
      parents: [folderId],
      mimeType: 'application/json'
    };

    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelim = `\r\n--${boundary}--`;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: application/json\r\n\r\n' +
      jsonString +
      closeDelim;

    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartRequestBody
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`فشل رفع النسخة إلى Google Drive: ${errText}`);
    }

    const data = await res.json();
    return data.id;
  }

  // 1. Upload main active backup: lifeos-backup.json
  onProgress?.('رفع النسخة الأساسية (lifeos-backup.json)...');
  const fileId = await uploadFile(
    'lifeos-backup.json',
    tree.backupsId,
    `LifeOS Active Backup - Generated ${payload.generatedAt} - Checksum: ${payload.checksum}`
  );

  // 2. Upload timestamped snapshot: lifeos-snapshot-YYYY-MM-DD-HHmm.json
  const timeStampStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
  onProgress?.('أرشفة لقطة مؤرخة في مجلد snapshots...');
  const snapshotFileId = await uploadFile(
    `lifeos-snapshot-${timeStampStr}.json`,
    tree.snapshotsId,
    `LifeOS Snapshot Archive - ID: ${payload.backupId}`
  );

  return { fileId, snapshotFileId, folderTree: tree };
}

/**
 * 💾 Save and Load Backup Health Status in LocalStorage
 */
export function saveBackupHealthStatus(userId: string, status: BackupHealthStatus) {
  try {
    localStorage.setItem(`elmajilu_u_${userId}_backup_health`, JSON.stringify(status));
  } catch {}
}

export function loadBackupHealthStatus(userId: string): BackupHealthStatus | null {
  try {
    const raw = localStorage.getItem(`elmajilu_u_${userId}_backup_health`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
