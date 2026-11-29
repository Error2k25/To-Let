/** Bangladeshi mobile: 01[3-9]XXXXXXXX, optionally prefixed with +880 / 880. Spaces and dashes ignored. */
export function isBdMobile(raw: string) {
  return /^(?:\+?880|0)1[3-9]\d{8}$/.test(raw.replace(/[\s-]/g, ""));
}

/** Validates BD mobile or international E.164 phone number */
export function isPhone(raw: string) {
  const clean = raw.replace(/[\s-]/g, "");
  return isBdMobile(clean) || /^\+[1-9]\d{6,14}$/.test(clean);
}

/** Formats a mobile number to E.164 with country code (+880 for BD by default if local 01...) */
export function formatPhoneForApi(raw: string) {
  const clean = raw.replace(/[\s-]/g, "");
  if (/^01[3-9]\d{8}$/.test(clean)) {
    return `+88${clean}`;
  }
  if (/^8801[3-9]\d{8}$/.test(clean)) {
    return `+${clean}`;
  }
  return clean;
}

export function isEmail(raw: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

/** Returns field → message for every problem; empty object means valid. */
export function validate(values: Record<string, string>, rules: Record<string, (v: string) => string | null>) {
  const errors: Record<string, string> = {};
  for (const [field, rule] of Object.entries(rules)) {
    const msg = rule((values[field] ?? "").trim());
    if (msg) errors[field] = msg;
  }
  return errors;
}

/** "+880 1712-345678" → "01712345678" so one person can't register the same number twice. */
export function normalizeBdMobile(raw: string) {
  return raw.replace(/[\s-]/g, "").replace(/^\+?880/, "0");
}

/** 0–4: length ≥ 8, ≥ 12, mixed case, digit + symbol. Used for the strength meter only. */
export function passwordScore(pw: string) {
  if (pw.length < 8) return 0;
  return 1 + Number(pw.length >= 12) + Number(/[a-z]/.test(pw) && /[A-Z]/.test(pw)) + Number(/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw));
}

/** Minimum rule enforced on sign-up: 8+ characters with at least one letter and one number. */
export function passwordProblem(pw: string) {
  if (pw.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Include at least one letter and one number.";
  return null;
}

/** Only allow same-site relative redirects after sign-in (blocks //evil.com and absolute URLs). */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
