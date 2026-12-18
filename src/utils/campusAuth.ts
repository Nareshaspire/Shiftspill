export interface CampusValidationResult {
  valid: boolean;
  reason?: string;
  domain: string;
  inferredCampus: string;
}

const KNOWN_CAMPUSES: Record<string, string> = {
  'berkeley.edu': 'UC Berkeley',
  'stanford.edu': 'Stanford University',
  'nyu.edu': 'New York University',
  'utexas.edu': 'UT Austin',
  'umich.edu': 'University of Michigan',
  'ucla.edu': 'UCLA',
  'iitb.ac.in': 'IIT Bombay',
  'iitd.ac.in': 'IIT Delhi',
  'du.ac.in': 'Delhi University',
  'ox.ac.uk': 'University of Oxford',
  'utoronto.ca': 'University of Toronto',
};

const HANDLE_PREFIXES = [
  'TiredBarista',
  'NightShiftCoder',
  'QuietLibrarian',
  'OverworkedTA',
  'ClosingShiftLead',
  'EspressoRunner',
  'LabBenchIntern',
  'StockroomGhost',
  'DeskMonitor',
  'MidnightCashier',
  'FinalsSurvivor',
  'CaffeinatedClerk',
];

const ALLOWED_ACADEMIC_SUFFIXES = [
  '.edu',
  '.ac.in',
  '.ac.uk',
  '.edu.au',
  '.edu.sg',
  '.ac.jp',
  '.edu.in',
];

export function validateAcademicEmail(rawEmail: string): CampusValidationResult {
  const email = rawEmail.trim().toLowerCase();
  const atIndex = email.indexOf('@');
  if (!email || atIndex <= 0 || atIndex === email.length - 1) {
    return {
      valid: false,
      reason: 'Enter a valid university email address (e.g. name@campus.edu or name@uni.ac.in).',
      domain: '',
      inferredCampus: '',
    };
  }

  const domain = email.slice(atIndex + 1);
  if (!domain.includes('.') || /\s/.test(email)) {
    return {
      valid: false,
      reason: 'Email domain format looks invalid.',
      domain,
      inferredCampus: '',
    };
  }

  const isAcademic = ALLOWED_ACADEMIC_SUFFIXES.some((suffix) =>
    domain.endsWith(suffix),
  );

  if (!isAcademic) {
    return {
      valid: false,
      reason:
        'Only verified university domains (.edu, .ac.in, .ac.uk, .edu.au) are accepted.',
      domain,
      inferredCampus: '',
    };
  }

  const known = KNOWN_CAMPUSES[domain];
  if (known) {
    return {
      valid: true,
      domain,
      inferredCampus: known,
    };
  }

  // Derive readable campus label from subdomain/root segment
  const parts = domain.split('.');
  const root = parts[0] === 'mail' || parts[0] === 'student' ? parts[1] || parts[0] : parts[0];
  const formatted = root
    ? `${root.charAt(0).toUpperCase()}${root.slice(1)} Campus`
    : 'Verified Campus';

  return {
    valid: true,
    domain,
    inferredCampus: formatted,
  };
}

/**
 * Deterministic one-way hash simulation for identity decoupling preview.
 * Produces a 64-char hex digest from the normalized email + static salt so the
 * UI can clearly demonstrate that the raw email is never stored or linked to posts.
 */
export function hashCampusEmail(rawEmail: string): string {
  const input = `shiftspill-salt-v1:${rawEmail.trim().toLowerCase()}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x243f6a88;
  let h4 = 0xb7e15162;

  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ (c * 31), 0xc2b2ae35) >>> 0;
    h4 = Math.imul(h4 ^ (c ^ 0xa5), 0x27d4eb2f) >>> 0;
  }

  const hex = (n: number) => n.toString(16).padStart(8, '0');
  return `${hex(h1)}${hex(h2)}${hex(h3)}${hex(h4)}${hex(h1 ^ h3)}${hex(h2 ^ h4)}${hex(h1 ^ h4)}${hex(h2 ^ h3)}`;
}

export function generateAnonymousHandle(excludeHandle?: string): string {
  for (let attempt = 0; attempt < 8; attempt++) {
    const prefix =
      HANDLE_PREFIXES[Math.floor(Math.random() * HANDLE_PREFIXES.length)];
    const digits = Math.floor(10 + Math.random() * 890);
    const candidate = `${prefix}_${digits}`;
    if (candidate !== excludeHandle) {
      return candidate;
    }
  }
  return `CampusShift_${Math.floor(100 + Math.random() * 899)}`;
}

export const PRESET_CAMPUSES = [
  { label: 'UC Berkeley', domain: 'berkeley.edu', sampleEmail: 'alex.chen@berkeley.edu' },
  { label: 'IIT Bombay', domain: 'iitb.ac.in', sampleEmail: 'rohan.k@iitb.ac.in' },
  { label: 'UT Austin', domain: 'utexas.edu', sampleEmail: 'maya.p@utexas.edu' },
  { label: 'NYU', domain: 'nyu.edu', sampleEmail: 'jordan.l@nyu.edu' },
];
