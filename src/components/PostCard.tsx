import { useState } from 'react';
import {
  ArrowBigUp,
  Flag,
  HelpCircle,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import type { Employer, Post } from '../types/shiftspill';
import { formatRelativeTime } from '../utils/aggregation';
import { FlexTag, PayTag, VibeTag } from './StatusBadge';

interface PostCardProps {
  post: Post;
  employer: Employer;
  onToggleUpvote: (postId: string) => void;
  onToggleConfirm: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onOpenDispute: (post: Post, employer: Employer) => void;
  onOpenEmployer: (employerId: string) => void;
}

export function PostCard({
  post,
  employer,
  onToggleUpvote,
  onToggleConfirm,
  onOpenComments,
  onOpenDispute,
  onOpenEmployer,
}: PostCardProps) {
  const [showConfirmHint, setShowConfirmHint] = useState(false);

  return (
    <article
      data-testid={`post-card-${post.id}`}
      className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 hover:border-zinc-700/90 transition-colors"
    >
      {/* Unboxed Employer Kicker */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400 min-w-0">
          <button
            type="button"
            onClick={() => onOpenEmployer(employer.id)}
            className="font-semibold text-zinc-200 hover:text-amber-300 transition-colors text-left truncate max-w-[230px] sm:max-w-none"
          >
            {employer.name}
          </button>
          <div className="flex items-center gap-1.5 min-w-0">
            <span aria-hidden="true" className="text-zinc-600 hidden sm:inline">
              ·
            </span>
            <span className="text-zinc-400 whitespace-nowrap">{employer.category}</span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="text-zinc-500 truncate">{employer.locationHint}</span>
          </div>
        </div>

        {typeof post.reportedPay === 'number' && post.reportedPay > 0 && (
          <span className="font-mono tabular-nums text-xs font-semibold text-zinc-200 bg-zinc-800/90 border border-zinc-700/70 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
            ${post.reportedPay.toFixed(post.payUnit === 'mo' ? 0 : 2)}/{post.payUnit ?? 'hr'}
          </span>
        )}
      </div>

      {/* Title & Body (Clickable to open full thread) */}
      <button
        type="button"
        onClick={() => onOpenComments(post.id)}
        className="block w-full text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
      >
        <h2 className="text-base sm:text-lg font-semibold text-zinc-50 group-hover:text-amber-300 transition-colors leading-snug mb-2">
          {post.title}
        </h2>
        <p className="text-sm text-zinc-300 leading-relaxed line-clamp-4">
          {post.body}
        </p>
      </button>

      {/* Structured Spill Tags */}
      <div className="flex flex-wrap items-center gap-2 mt-4">
        <PayTag value={post.payReliability} />
        <FlexTag value={post.scheduleFlex} />
        <VibeTag value={post.vibe} />
      </div>

      {/* Unboxed Author + Timestamp */}
      <div className="mt-4 pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="font-mono text-zinc-300">{post.handle}</span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span>{post.campusName}</span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span className="tabular-nums">{formatRelativeTime(post.createdAt)}</span>
        </div>

        {/* Interactive Action Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onToggleUpvote(post.id)}
            aria-label={`Upvote "${post.title}"`}
            aria-pressed={Boolean(post.upvotedByMe)}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              post.upvotedByMe
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100'
            }`}
          >
            <ArrowBigUp
              className={`w-4 h-4 ${post.upvotedByMe ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
            <span className="font-mono tabular-nums">{post.upvotes}</span>
          </button>

          <div className="relative inline-flex items-center">
            <button
              type="button"
              onClick={() => onToggleConfirm(post.id)}
              aria-label={`Can Confirm "${post.title}"`}
              aria-pressed={Boolean(post.confirmedByMe)}
              className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                post.confirmedByMe
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                  : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Can Confirm</span>
              <span className="font-mono tabular-nums">{post.confirmations}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowConfirmHint((prev) => !prev)}
              onMouseEnter={() => setShowConfirmHint(true)}
              onMouseLeave={() => setShowConfirmHint(false)}
              aria-label="What does Can Confirm mean?"
              className="ml-0.5 min-w-[28px] min-h-[40px] flex items-center justify-center text-zinc-500 hover:text-zinc-300"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {showConfirmHint && (
              <div
                role="tooltip"
                className="absolute bottom-full right-0 mb-2 w-64 p-2.5 rounded-lg bg-zinc-950 border border-zinc-700 text-[11px] leading-relaxed text-zinc-200 shadow-xl z-20"
              >
                <strong className="text-emerald-300 font-semibold">Can Confirm</strong>{' '}
                means you also worked here or witnessed this exact policy at{' '}
                {post.campusName} — separate from a general upvote.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenComments(post.id)}
            aria-label={`Comments for "${post.title}" (${post.comments.length})`}
            className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">{post.comments.length}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDispute(post, employer)}
            aria-label={`Dispute or report "${post.title}"`}
            title="Employer Right-of-Reply / Dispute"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-rose-300 hover:border-rose-500/40 transition-colors shrink-0"
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
