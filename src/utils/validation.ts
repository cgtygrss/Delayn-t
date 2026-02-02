/**
 * Input Validation & Sanitization Utilities
 * 
 * ⚠️ SECURITY: All user inputs should be validated before use.
 * These utilities help prevent injection attacks and ensure data integrity.
 */

// Maximum lengths to prevent DoS via large payloads
export const MAX_LENGTHS = {
  EMAIL: 254, // RFC 5321
  PASSWORD: 128,
  DISPLAY_NAME: 50,
  GOAL_TITLE: 100,
  GOAL_DESCRIPTION: 500,
  MESSAGE: 1000,
  NOTE: 500,
} as const;

// Minimum lengths for security
export const MIN_LENGTHS = {
  PASSWORD: 8, // NIST recommends 8+
  DISPLAY_NAME: 2,
} as const;

/**
 * Email validation using RFC 5322 simplified pattern
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  if (email.length > MAX_LENGTHS.EMAIL) return false;
  
  // RFC 5322 simplified regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.toLowerCase().trim());
};

/**
 * Password strength validation
 * Requirements: 8+ chars, at least 1 uppercase, 1 lowercase, 1 number
 */
export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!password || typeof password !== 'string') {
    return { valid: false, errors: ['Password is required'] };
  }
  
  if (password.length < MIN_LENGTHS.PASSWORD) {
    errors.push(`Password must be at least ${MIN_LENGTHS.PASSWORD} characters`);
  }
  
  if (password.length > MAX_LENGTHS.PASSWORD) {
    errors.push('Password is too long');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain a lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain an uppercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain a number');
  }
  
  // Check for common weak passwords
  const weakPasswords = ['password', '12345678', 'qwerty123', 'password1'];
  if (weakPasswords.includes(password.toLowerCase())) {
    errors.push('Password is too common');
  }
  
  return { valid: errors.length === 0, errors };
};

/**
 * Sanitize string input - removes potentially dangerous characters
 * Does NOT modify the display, just prevents injection
 */
export const sanitizeString = (input: string, maxLength?: number): string => {
  if (!input || typeof input !== 'string') return '';
  
  let sanitized = input
    .trim()
    // Remove null bytes
    .replace(/\0/g, '')
    // Limit consecutive whitespace
    .replace(/\s+/g, ' ');
  
  // Truncate to max length if specified
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }
  
  return sanitized;
};

/**
 * Validate display name
 */
export const validateDisplayName = (name: string): { valid: boolean; error?: string } => {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Name is required' };
  }
  
  const trimmed = name.trim();
  
  if (trimmed.length < MIN_LENGTHS.DISPLAY_NAME) {
    return { valid: false, error: `Name must be at least ${MIN_LENGTHS.DISPLAY_NAME} characters` };
  }
  
  if (trimmed.length > MAX_LENGTHS.DISPLAY_NAME) {
    return { valid: false, error: `Name must be less than ${MAX_LENGTHS.DISPLAY_NAME} characters` };
  }
  
  // Check for potentially problematic characters (but allow unicode)
  if (/[\x00-\x1F\x7F]/.test(trimmed)) {
    return { valid: false, error: 'Name contains invalid characters' };
  }
  
  return { valid: true };
};

/**
 * Validate goal title
 */
export const validateGoalTitle = (title: string): { valid: boolean; error?: string } => {
  if (!title || typeof title !== 'string') {
    return { valid: false, error: 'Goal title is required' };
  }
  
  const trimmed = title.trim();
  
  if (trimmed.length < 3) {
    return { valid: false, error: 'Goal title must be at least 3 characters' };
  }
  
  if (trimmed.length > MAX_LENGTHS.GOAL_TITLE) {
    return { valid: false, error: `Goal title must be less than ${MAX_LENGTHS.GOAL_TITLE} characters` };
  }
  
  return { valid: true };
};

/**
 * Validate chat message
 */
export const validateMessage = (message: string): { valid: boolean; error?: string } => {
  if (!message || typeof message !== 'string') {
    return { valid: false, error: 'Message is required' };
  }
  
  const trimmed = message.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: 'Message cannot be empty' };
  }
  
  if (trimmed.length > MAX_LENGTHS.MESSAGE) {
    return { valid: false, error: `Message must be less than ${MAX_LENGTHS.MESSAGE} characters` };
  }
  
  return { valid: true };
};

/**
 * Check if string is safe for display (no control characters)
 */
export const isSafeForDisplay = (str: string): boolean => {
  if (!str || typeof str !== 'string') return false;
  // Check for control characters (except newline, tab)
  return !/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(str);
};

/**
 * Rate limiting helper - tracks action counts
 */
const actionCounts: Map<string, { count: number; resetAt: number }> = new Map();

export const checkRateLimit = (action: string, maxPerMinute: number): boolean => {
  const now = Date.now();
  const key = action;
  const entry = actionCounts.get(key);
  
  if (!entry || now > entry.resetAt) {
    actionCounts.set(key, { count: 1, resetAt: now + 60000 });
    return true;
  }
  
  if (entry.count >= maxPerMinute) {
    return false; // Rate limited
  }
  
  entry.count++;
  return true;
};
