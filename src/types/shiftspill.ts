export type EmployerCategory =
  | 'Campus Role'
  | 'Cafe / Food'
  | 'Retail'
  | 'Startup'
  | 'Other';

export type PayReliability =
  | 'On Time'
  | 'Delayed'
  | 'Below Advertised'
  | 'Unpaid Trial';

export type ScheduleFlex =
  | 'Exam-Friendly'
  | 'Moderate'
  | 'Rigid'
  | 'Last-Minute';

export type WorkplaceVibe =
  | 'Chill'
  | 'Mixed'
  | 'Toxic'
  | 'Ghosted';

export type SortOption = 'recent' | 'confirmed' | 'upvoted';

export type DisputeReason =
  | 'PII / Doxxing'
  | 'Defamation'
  | 'Wrong Employer'
  | 'Resolved';

export type ActiveTab = 'feed' | 'employers';

export interface Employer {
  id: string;
  name: string;
  category: EmployerCategory;
  locationHint: string;
  claimed?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  handle: string;
  campusTag: string;
  body: string;
  createdAt: number;
}

export interface Post {
  id: string;
  employerId: string;
  title: string;
  body: string;
  payReliability: PayReliability;
  scheduleFlex: ScheduleFlex;
  vibe: WorkplaceVibe;
  reportedPay?: number;
  payUnit?: 'hr' | 'mo';
  handle: string;
  campusName: string;
  createdAt: number;
  upvotes: number;
  confirmations: number;
  upvotedByMe?: boolean;
  confirmedByMe?: boolean;
  comments: Comment[];
  status: 'pending_mod' | 'published';
}

export interface DisputeReport {
  id: string;
  postId?: string;
  employerId: string;
  employerName: string;
  postTitle?: string;
  reason: DisputeReason;
  businessEmail: string;
  statement: string;
  createdAt: number;
  status: 'In Review' | 'Resolved';
}

export interface UserSession {
  isVerified: boolean;
  campusName: string;
  campusDomain: string;
  emailHash: string;
  handle: string;
}

export interface EmployerStats {
  totalReviews: number;
  avgHourlyPay: number | null;
  payReportCount: number;
  onTimePayPct: number;
  mostCommonVibe: WorkplaceVibe | null;
  totalConfirmations: number;
}

export interface AppState {
  session: UserSession;
  employers: Employer[];
  posts: Post[];
  disputes: DisputeReport[];
}
