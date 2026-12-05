import { Request, Response, NextFunction } from 'express';

interface RateLimitOptions {
  windowMs: number; // Time frame in ms (e.g. 15 * 60 * 1000)
  maxRequests: number; // Max requests in window
  message?: string;
}

interface ClientRecord {
  timestamps: number[];
}

const clientStore = new Map<string, ClientRecord>();

// Periodic cleanup of stale IPs every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of clientStore.entries()) {
    record.timestamps = record.timestamps.filter(ts => now - ts < 60 * 60 * 1000);
    if (record.timestamps.length === 0) {
      clientStore.delete(ip);
    }
  }
}, 5 * 60 * 1000);

export function rateLimiter(options: RateLimitOptions) {
  const { windowMs, maxRequests, message = 'لقد تجاوزت الحد المسموح به من الطلبات. يرجى الانتظار والمحاولة لاحقاً.' } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown-client';

    // In development mode or on localhost, bypass rate limiting so local users/tests are never locked out
    if (
      process.env.NODE_ENV !== 'production' ||
      clientIp === '127.0.0.1' ||
      clientIp === '::1' ||
      clientIp.includes('127.0.0.1')
    ) {
      return next();
    }

    const now = Date.now();

    let record = clientStore.get(clientIp);
    if (!record) {
      record = { timestamps: [] };
      clientStore.set(clientIp, record);
    }

    // Keep only timestamps within current sliding window
    record.timestamps = record.timestamps.filter(ts => now - ts < windowMs);

    if (record.timestamps.length >= maxRequests) {
      const oldest = record.timestamps[0];
      const retryAfterSec = Math.ceil((oldest + windowMs - now) / 1000);
      res.setHeader('Retry-After', retryAfterSec);
      return res.status(429).json({
        error: message,
        retryAfter: retryAfterSec
      });
    }

    record.timestamps.push(now);
    next();
  };
}

// Pre-configured limiters
export const authRateLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 30, // 30 attempts per 15 minutes
  message: 'تم تجاوز محاولات تسجيل الدخول/الإنشاء المسموح بها. يرجى الانتظار 15 دقيقة.'
});

export const aiRateLimiter = rateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  maxRequests: 40, // 40 AI queries per 5 minutes
  message: 'تم الوصول إلى الحد الأقصى لاستعلامات الذكاء الاصطناعي حالياً لحماية الحصة (Quota). يرجى الانتظار دقائق قليلة.'
});
