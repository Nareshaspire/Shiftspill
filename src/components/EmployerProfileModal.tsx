import { Building2, Flag, MapPin, X } from 'lucide-react';
import type { Employer, Post } from '../types/shiftspill';
import { computeEmployerStats } from '../utils/aggregation';
import { PostCard } from './PostCard';
import { VibeTag } from './StatusBadge';

interface EmployerProfileModalProps {
  employer: Employer | null;
  posts: Post[];
  onClose: () => void;
  onToggleUpvote: (postId: string) => void;
  onToggleConfirm: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onOpenDispute: (post: Post | undefined, employer: Employer) => void;
}

export function EmployerProfileModal({
  employer,
  posts,
  onClose,
  onToggleUpvote,
  onToggleConfirm,
  onOpenComments,
  onOpenDispute,
}: EmployerProfileModalProps) {
  if (!employer) return null;

  const relatedPosts = posts
    .filter((p) => p.employerId === employer.id)
    .sort((a, b) => b.createdAt - a.createdAt);
  const stats = computeEmployerStats(employer, posts);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="employer-profile-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-2xl bg-zinc-950 border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-zinc-900 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
              <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{employer.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                {employer.locationHint}
              </span>
            </div>
            <h2
              id="employer-profile-title"
              className="text-lg sm:text-xl font-bold text-zinc-50 truncate"
            >
              {employer.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close employer profile"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Dynamic Summary Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-zinc-900 border border-zinc-800">
            <div>
              <div className="text-xs text-zinc-500">Total Reviews</div>
              <div className="font-mono tabular-nums text-lg font-bold text-zinc-50 mt-0.5">
                {stats.totalReviews}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">Avg Hourly Pay</div>
              <div className="font-mono tabular-nums text-lg font-bold text-zinc-50 mt-0.5">
                {stats.avgHourlyPay !== null
                  ? `$${stats.avgHourlyPay.toFixed(2)}`
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">On-Time Pay</div>
              <div className="font-mono tabular-nums text-lg font-bold text-emerald-400 mt-0.5">
                {stats.totalReviews > 0 ? `${stats.onTimePayPct}%` : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 mb-1">Common Vibe</div>
              {stats.mostCommonVibe ? (
                <VibeTag value={stats.mostCommonVibe} />
              ) : (
                <span className="text-sm text-zinc-500">—</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-200">
              Student Reports ({relatedPosts.length})
            </h3>
            <button
              type="button"
              onClick={() => onOpenDispute(undefined, employer)}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-zinc-700 hover:border-amber-400/60 bg-zinc-900 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 transition-colors"
            >
              <Flag className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Claim / Dispute Info</span>
            </button>
          </div>

          {relatedPosts.length === 0 ? (
            <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 text-center text-sm text-zinc-400">
              No spills recorded for this employer yet.
            </div>
          ) : (
            <div className="space-y-4">
              {relatedPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  employer={employer}
                  onToggleUpvote={onToggleUpvote}
                  onToggleConfirm={onToggleConfirm}
                  onOpenComments={onOpenComments}
                  onOpenDispute={(p, emp) => onOpenDispute(p, emp)}
                  onOpenEmployer={() => {}}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
