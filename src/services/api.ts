import { Capacitor } from '@capacitor/core';

const STORAGE_KEY_SERVER_URL = 'elmajilu_api_server_url';
const STORAGE_KEY_LOCAL_USERS = 'elmajilu_local_accounts';

export interface LocalUserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Simple hash for offline local security
  role: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

/**
 * Checks if the current app is running as a native mobile app (Android/iOS)
 */
export const isNativeApp = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

/**
 * Retrieves the configured backend server URL.
 * Order of priority:
 * 1. User-configured URL in localStorage
 * 2. Vite environment variable VITE_API_URL
 * 3. Default: empty string (relative paths for web)
 */
export const getServerUrl = (): string => {
  const customUrl = localStorage.getItem(STORAGE_KEY_SERVER_URL);
  if (customUrl && customUrl.trim()) {
    return customUrl.trim().replace(/\/+$/, '');
  }
  
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  return '';
};

/**
 * Updates the backend server URL in local storage
 */
export const setServerUrl = (url: string): void => {
  const cleaned = url.trim().replace(/\/+$/, '');
  if (cleaned) {
    localStorage.setItem(STORAGE_KEY_SERVER_URL, cleaned);
  } else {
    localStorage.removeItem(STORAGE_KEY_SERVER_URL);
  }
};

/**
 * Builds a full API URL given a relative endpoint
 */
export const getApiUrl = (endpoint: string): string => {
  const base = getServerUrl();
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (!base) {
    return path;
  }
  return `${base}${path}`;
};

/**
 * Tests connection to a given server URL
 */
export const testServerHealth = async (baseUrl: string): Promise<{ ok: boolean; message: string }> => {
  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  const testUrl = `${cleanBase}/api/health`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(testUrl, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeoutId);

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        message: 'تم الوصول للعنوان لكنه لم يرجع بيانات JSON صالحة (ربما مسار غير متطابق).'
      };
    }

    const data = await res.json();
    if (res.ok && (data.status === 'ok' || data.appName)) {
      return { ok: true, message: 'الاتصال بالسيرفر ناجح بنسبة 100%!' };
    }

    return { ok: true, message: 'تم الاتصال بالسيرفر بنجاح.' };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return { ok: false, message: 'انتهت مهلة الاتصال بالسيرفر (Timeout بعد 6 ثوانٍ).' };
    }
    return { ok: false, message: `فشل الاتصال: ${err.message || 'تعذر الوصول إلى الخادم'}` };
  }
};

/**
 * Safe fetch wrapper that handles:
 * 1. Automatic base URL prefixing
 * 2. Proper Content-Type detection to prevent "<!doctype" JSON parse errors
 * 3. Human-readable Arabic & English errors
 */
export const safeApiFetch = async <T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data?: T; error?: string; isHtmlFallback?: boolean }> => {
  const fullUrl = getApiUrl(endpoint);

  const reqHeaders: Record<string, string> = {
    'Accept': 'application/json',
    ...(options?.headers as Record<string, string> || {})
  };

  // Automatically attach stored token if Authorization header is omitted
  if (!reqHeaders['Authorization'] && !reqHeaders['authorization']) {
    try {
      const storedToken = typeof localStorage !== 'undefined' ? localStorage.getItem('elmajilu_token') : null;
      if (storedToken && !storedToken.startsWith('local_token_')) {
        reqHeaders['Authorization'] = `Bearer ${storedToken}`;
      }
    } catch {
      // Storage access safety guard
    }
  }

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers: reqHeaders
    });

    const contentType = response.headers.get('content-type') || '';
    const rawText = await response.text();

    // Check if the response is actually an HTML page (like index.html fallback)
    const isHtml = contentType.includes('text/html') || rawText.trim().startsWith('<!doctype') || rawText.trim().startsWith('<html');

    if (isHtml) {
      return {
        ok: false,
        status: response.status,
        isHtmlFallback: true,
        error: isNativeApp()
          ? 'تعذر الوصول إلى خادم الـ API على الهاتف (تم استلام صفحة HTML بدلاً من السيرفر). يمكنك التبديل للوضع المحلي أو ضبط عنوان السيرفر.'
          : 'خادم الـ API غير متاح على هذا المسار (تم إرجاع صفحة HTML).'
      };
    }

    let parsedData: any = null;
    if (rawText.trim()) {
      try {
        parsedData = JSON.parse(rawText);
      } catch {
        return {
          ok: false,
          status: response.status,
          error: 'فشل في قراءة بيانات السيرفر (استجابة غير متوافقة).'
        };
      }
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data: parsedData,
        error: parsedData?.error || `خطأ في الخادم (كود: ${response.status})`
      };
    }

    return {
      ok: true,
      status: response.status,
      data: parsedData as T
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      error: err.message || 'تعذر الاتصال بالخادم، يرجى التحقق من الشبكة أو استخدام الوضع المحلي.'
    };
  }
};

/**
 * Simple offline hashing for local credentials
 */
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `hash_${Math.abs(hash).toString(36)}_${str.length}`;
};

/**
 * Local-First Offline Authentication Engine
 * Enables 100% standalone functionality on Android devices without requiring a remote server.
 */
export const localAuthService = {
  getAccounts(): LocalUserAccount[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LOCAL_USERS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveAccounts(accounts: LocalUserAccount[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_LOCAL_USERS, JSON.stringify(accounts));
    } catch {}
  },

  registerLocal(name: string, email: string, password: string, role = 'OWNER'): AuthResponse {
    const cleanEmail = email.trim().toLowerCase();
    const accounts = this.getAccounts();

    const existing = accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (existing) {
      throw new Error('هذا البريد مسجل بالفعل في الوضع المحلي على هذا الجهاز.');
    }

    const newAccount: LocalUserAccount = {
      id: `local_u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim() || 'مستخدم النظام',
      email: cleanEmail,
      passwordHash: simpleHash(password),
      role: role || 'OWNER',
      createdAt: new Date().toISOString()
    };

    accounts.push(newAccount);
    this.saveAccounts(accounts);

    return {
      token: `local_token_${newAccount.id}_${Date.now()}`,
      user: {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        role: newAccount.role
      }
    };
  },

  loginLocal(email: string, password: string): AuthResponse {
    const cleanEmail = email.trim().toLowerCase();
    const accounts = this.getAccounts();

    // Find account
    const account = accounts.find(a => a.email.toLowerCase() === cleanEmail);

    if (account) {
      if (account.passwordHash !== simpleHash(password)) {
        throw new Error('كلمة المرور غير صحيحة للحساب المحلي.');
      }
      return {
        token: `local_token_${account.id}_${Date.now()}`,
        user: {
          id: account.id,
          name: account.name,
          email: account.email,
          role: account.role
        }
      };
    }

    // If no local account exists yet and user attempted login on mobile, auto-create local profile!
    const autoCreated: LocalUserAccount = {
      id: `local_u_${Date.now()}`,
      name: cleanEmail.split('@')[0] || 'المستخدم الرئيسي',
      email: cleanEmail,
      passwordHash: simpleHash(password),
      role: 'OWNER',
      createdAt: new Date().toISOString()
    };

    accounts.push(autoCreated);
    this.saveAccounts(accounts);

    return {
      token: `local_token_${autoCreated.id}_${Date.now()}`,
      user: {
        id: autoCreated.id,
        name: autoCreated.name,
        email: autoCreated.email,
        role: autoCreated.role
      }
    };
  },

  quickGuestLogin(): AuthResponse {
    const defaultEmail = 'owner@elmajilu.local';
    const accounts = this.getAccounts();
    let account = accounts.find(a => a.email === defaultEmail);

    if (!account) {
      account = {
        id: 'local_master_owner',
        name: 'يوسف أحمد (المالك)',
        email: defaultEmail,
        passwordHash: simpleHash('elmajilu123'),
        role: 'OWNER',
        createdAt: new Date().toISOString()
      };
      accounts.push(account);
      this.saveAccounts(accounts);
    }

    return {
      token: `local_token_${account.id}_${Date.now()}`,
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role
      }
    };
  }
};
