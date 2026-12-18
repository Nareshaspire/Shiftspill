export interface PiiFinding {
  type: 'phone' | 'email' | 'handle' | 'personal_name' | 'id_number';
  match: string;
  label: string;
}

export interface PiiScanResult {
  hasPII: boolean;
  findings: PiiFinding[];
  redactedTitle: string;
  redactedBody: string;
}

const PHONE_REGEX =
  /(?:\+?\d{1,3}[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\d{5}[-.\s]\d{5}\b/g;

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

const SOCIAL_HANDLE_REGEX = /(?:^|\s)(@[A-Za-z0-9_]{3,24})\b/g;

// Role-prefixed first name or first+last name (e.g. "Manager Sarah", "Supervisor John Miller")
const ROLE_NAME_REGEX =
  /\b(?:manager|supervisor|boss|owner|lead|shift\s*lead|director|professor|prof\.?|dr\.?)\s+([A-Z][a-z]{2,18}(?:\s+[A-Z][a-z]{2,18})?)\b/g;

// Explicit full name patterns ("First Last") that are not common campus or generic phrases
const FULL_NAME_REGEX = /\b([A-Z][a-z]{2,15}\s+[A-Z][a-z]{2,15})\b/g;

// SSN or 8-10 digit student ID pattern
const ID_NUMBER_REGEX = /\b(?:\d{3}-\d{2}-\d{4}|(?:ID|SID|badge)\s*#?\s*\d{5,10})\b/gi;

const SAFE_CAPITALIZED_PHRASES = new Set([
  'North Gate',
  'South Gate',
  'West Gate',
  'East Gate',
  'Main Library',
  'Doe Library',
  'Student Union',
  'Coffee Co',
  'Campus Role',
  'On Time',
  'Below Advertised',
  'Unpaid Trial',
  'Exam Friendly',
  'Last Minute',
  'Night Shift',
  'Minimum Wage',
  'Spring Break',
  'Finals Week',
  'Black Friday',
  'Direct Deposit',
  'Hourly Pay',
  'Pay Stub',
  'Shift Lead',
  'Teaching Assistant',
  'Research Lab',
  'Tech Barn',
  'Campus Grounds',
  'Bean Counter',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function redactMatches(
  text: string,
  findings: PiiFinding[],
): string {
  let updated = text;
  // Sort longest match first to avoid partial replacement overlaps
  const uniqueMatches = Array.from(new Set(findings.map((f) => f.match))).sort(
    (a, b) => b.length - a.length,
  );
  for (const token of uniqueMatches) {
    const trimmed = token.trim();
    if (!trimmed) continue;
    const regex = new RegExp(escapeRegExp(trimmed), 'g');
    updated = updated.replace(regex, '[REDACTED]');
  }
  return updated;
}

export function scanTextForPII(
  text: string,
  ignoredTerms: string[] = [],
): { findings: PiiFinding[]; redacted: string } {
  if (!text.trim()) {
    return { findings: [], redacted: text };
  }

  const normalizedIgnored = ignoredTerms
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const findings: PiiFinding[] = [];
  const seen = new Set<string>();

  const pushFinding = (type: PiiFinding['type'], match: string, label: string) => {
    const clean = match.trim();
    if (!clean) return;
    if (normalizedIgnored.some((term) => term.includes(clean.toLowerCase()) || clean.toLowerCase().includes(term))) {
      return;
    }
    const key = `${type}:${clean.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      findings.push({ type, match: clean, label });
    }
  };

  for (const match of text.matchAll(PHONE_REGEX)) {
    pushFinding('phone', match[0], 'Phone number');
  }

  for (const match of text.matchAll(EMAIL_REGEX)) {
    pushFinding('email', match[0], 'Email address');
  }

  for (const match of text.matchAll(ID_NUMBER_REGEX)) {
    pushFinding('id_number', match[0], 'ID / badge number');
  }

  for (const match of text.matchAll(SOCIAL_HANDLE_REGEX)) {
    if (match[1]) {
      pushFinding('handle', match[1], 'Social handle');
    }
  }

  for (const match of text.matchAll(ROLE_NAME_REGEX)) {
    if (match[1]) {
      pushFinding('personal_name', match[1], 'Personal name');
    }
  }

  for (const match of text.matchAll(FULL_NAME_REGEX)) {
    const candidate = match[1];
    if (!candidate) continue;
    if (SAFE_CAPITALIZED_PHRASES.has(candidate)) continue;
    // Skip sentence-initial "First Second" only if first word is a common sentence starter
    const firstWord = candidate.split(' ')[0];
    const commonStarters = new Set([
      'They',
      'Every',
      'During',
      'When',
      'After',
      'Before',
      'Never',
      'Always',
      'Avoid',
      'Working',
      'Getting',
      'Pay',
      'Shifts',
      'Hours',
      'Tips',
      'Breaks',
      'Management',
      'Scheduling',
      'Training',
      'Students',
      'Campus',
      'Finals',
    ]);
    if (commonStarters.has(firstWord)) continue;
    pushFinding('personal_name', candidate, 'Full name');
  }

  const redacted = redactMatches(text, findings);
  return { findings, redacted };
}

export function scanPostDraft(
  title: string,
  body: string,
  ignoredTerms: string[] = [],
): PiiScanResult {
  const titleResult = scanTextForPII(title, ignoredTerms);
  const bodyResult = scanTextForPII(body, ignoredTerms);

  const mergedMap = new Map<string, PiiFinding>();
  for (const f of [...titleResult.findings, ...bodyResult.findings]) {
    mergedMap.set(`${f.type}:${f.match.toLowerCase()}`, f);
  }
  const findings = Array.from(mergedMap.values());

  return {
    hasPII: findings.length > 0,
    findings,
    redactedTitle: titleResult.redacted,
    redactedBody: bodyResult.redacted,
  };
}
