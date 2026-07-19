const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,18}$/;

export function isValidEmailOrPhone(value: string): boolean {
  const v = value.trim();
  return EMAIL_RE.test(v) || PHONE_RE.test(v);
}

export function isValidPassword(value: string): boolean {
  return value.length >= 8;
}

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}
