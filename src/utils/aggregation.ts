import type {
  Employer,
  EmployerCategory,
  EmployerStats,
  Post,
  SortOption,
  WorkplaceVibe,
} from '../types/shiftspill';

export interface FeedFilterOptions {
  category: EmployerCategory | 'All';
  sort: SortOption;
  searchQuery: string;
}

export function filterAndSortPosts(
  posts: Post[],
  employers: Employer[],
  options: FeedFilterOptions,
): Post[] {
  const employerMap = new Map<string, Employer>(
    employers.map((emp) => [emp.id, emp]),
  );

  const query = options.searchQuery.trim().toLowerCase();

  const filtered = posts.filter((post) => {
    const employer = employerMap.get(post.employerId);
    if (!employer) return false;

    if (options.category !== 'All' && employer.category !== options.category) {
      return false;
    }

    if (query) {
      const searchable = [
        post.title,
        post.body,
        post.handle,
        post.payReliability,
        post.scheduleFlex,
        post.vibe,
        employer.name,
        employer.category,
        employer.locationHint,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sort === 'confirmed') {
      if (b.confirmations !== a.confirmations) {
        return b.confirmations - a.confirmations;
      }
      return b.createdAt - a.createdAt;
    }
    if (options.sort === 'upvoted') {
      if (b.upvotes !== a.upvotes) {
        return b.upvotes - a.upvotes;
      }
      return b.createdAt - a.createdAt;
    }
    return b.createdAt - a.createdAt;
  });
}

export function computeEmployerStats(
  employer: Employer,
  posts: Post[],
): EmployerStats {
  const employerPosts = posts.filter((p) => p.employerId === employer.id);
  const totalReviews = employerPosts.length;

  if (totalReviews === 0) {
    return {
      totalReviews: 0,
      avgHourlyPay: null,
      payReportCount: 0,
      onTimePayPct: 0,
      mostCommonVibe: null,
      totalConfirmations: 0,
    };
  }

  let paySum = 0;
  let payCount = 0;
  let onTimeCount = 0;
  let totalConfirmations = 0;

  const vibeCounts = new Map<WorkplaceVibe, number>();

  for (const post of employerPosts) {
    if (post.payReliability === 'On Time') {
      onTimeCount += 1;
    }

    totalConfirmations += post.confirmations;

    if (typeof post.reportedPay === 'number' && post.reportedPay > 0) {
      // Convert monthly stipend reports (assume ~80h/month part-time) or use hourly directly
      const normalizedHourly =
        post.payUnit === 'mo' ? post.reportedPay / 80 : post.reportedPay;
      paySum += normalizedHourly;
      payCount += 1;
    }

    vibeCounts.set(post.vibe, (vibeCounts.get(post.vibe) ?? 0) + 1);
  }

  let mostCommonVibe: WorkplaceVibe | null = null;
  let highestVibeCount = -1;
  for (const [vibe, count] of vibeCounts.entries()) {
    if (count > highestVibeCount) {
      highestVibeCount = count;
      mostCommonVibe = vibe;
    }
  }

  return {
    totalReviews,
    avgHourlyPay: payCount > 0 ? Math.round((paySum / payCount) * 100) / 100 : null,
    payReportCount: payCount,
    onTimePayPct: Math.round((onTimeCount / totalReviews) * 100),
    mostCommonVibe,
    totalConfirmations,
  };
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
