/**
 * Secure Logger Utility
 * 
 * ⚠️ SECURITY: This logger prevents sensitive data from being logged in production.
 * All logs are suppressed in production builds to prevent information leakage.
 * 
 * Usage:
 *   import { Logger } from '../utils/logger';
 *   Logger.log('Safe message');
 *   Logger.error('Error occurred', error);
 */

// List of patterns that should never be logged (even in DEV)
const SENSITIVE_PATTERNS = [
  /password/i,
  /secret/i,
  /token/i,
  /apikey/i,
  /api_key/i,
  /bearer/i,
  /authorization/i,
  /credential/i,
  /private/i,
];

/**
 * Check if a string contains sensitive data
 */
const containsSensitiveData = (str: string): boolean => {
  if (typeof str !== 'string') return false;
  return SENSITIVE_PATTERNS.some(pattern => pattern.test(str));
};

/**
 * Sanitize arguments to prevent accidental logging of sensitive data
 */
const sanitizeArgs = (args: any[]): any[] => {
  return args.map(arg => {
    if (typeof arg === 'string' && containsSensitiveData(arg)) {
      return '[REDACTED - Sensitive Data]';
    }
    if (typeof arg === 'object' && arg !== null) {
      // Don't stringify errors - just get the message
      if (arg instanceof Error) {
        return `Error: ${arg.message}`;
      }
      // Check object keys for sensitive names
      try {
        const sanitized: Record<string, any> = {};
        for (const key of Object.keys(arg)) {
          if (containsSensitiveData(key)) {
            sanitized[key] = '[REDACTED]';
          } else {
            sanitized[key] = arg[key];
          }
        }
        return sanitized;
      } catch {
        return '[Object]';
      }
    }
    return arg;
  });
};

export const Logger = {
  /**
   * Log informational messages (DEV only)
   */
  log: (...args: any[]): void => {
    if (__DEV__) {
      console.log(...sanitizeArgs(args));
    }
  },

  /**
   * Log debug messages (DEV only)
   */
  debug: (...args: any[]): void => {
    if (__DEV__) {
      console.debug(...sanitizeArgs(args));
    }
  },

  /**
   * Log warnings (DEV only)
   */
  warn: (...args: any[]): void => {
    if (__DEV__) {
      console.warn(...sanitizeArgs(args));
    }
  },

  /**
   * Log errors (DEV only, sanitized)
   * In production, consider sending to a crash reporting service
   */
  error: (...args: any[]): void => {
    if (__DEV__) {
      console.error(...sanitizeArgs(args));
    }
    // TODO: In production, send to crash reporting service (e.g., Sentry, Crashlytics)
    // if (!__DEV__) {
    //   Sentry.captureException(args[0] instanceof Error ? args[0] : new Error(String(args[0])));
    // }
  },

  /**
   * Log analytics events (can be enabled in production if needed)
   */
  analytics: (event: string, params?: Record<string, any>): void => {
    if (__DEV__) {
      console.log(`[Analytics] ${event}`, sanitizeArgs([params || {}])[0]);
    }
    // TODO: Send to analytics service in production
  },
};

export default Logger;
