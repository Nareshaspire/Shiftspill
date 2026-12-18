import { useState } from 'react';
import {
  ArrowBigUp,
  Flag,
  MessageSquare,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Employer, Post, UserSession } from '../types/shiftspill';
import { formatRelativeTime } from '../utils/aggregation';
import { FlexTag, PayTag, VibeTag } from './StatusBadge';

interface PostDetailModalProps {
  post: Post | null;
  employer: Employer | null;
  session: UserSession;
  onClose: () => void;
  onToggleUpvote: (postId: string) => void;
  onToggleConfirm: (postId: string) => void;
  onAddComment: (postId: string, body: string) => void;
  onOpenDispute: (post: Post, employer: Employer) => void;
  onOpenEmployer: (employerId: string) => void;
}

export function PostDetailModal({
  post,
  employer,
  session,
  onClose,
  onToggleUpvote,
  onToggleConfirm,
  onAddComment,
  onOpenDispute,
  onOpenEmployer,
}: PostDetailModalProps) {
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  if (!post || !employer) return null;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim().length < 2) {
      setCommentError('Write a brief reply before posting.');
      return;
    }
    onAddComment(post.id, commentText.trim());
    setCommentText('');
    setCommentError('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-2xl bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Bar */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onOpenEmployer(employer.id)}
            className="text-xs font-medium text-zinc-400 hover:text-amber-300 truncate text-left"
          >
            <span className="text-zinc-100 font-semibold">{employer.name}</span> ·{' '}
            {employer.category} · {employer.locationHint}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close thread"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Thread Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="text-xs text-zinc-400 flex items-center gap-2">
                <span className="font-mono text-zinc-200">{post.handle}</span>
                <span aria-hidden="true">·</span>
                <span>{post.campusName}</span>
                <span aria-hidden="true">·</span>
                <span>{formatRelativeTime(post.createdAt)}</span>
              </div>
              {typeof post.reportedPay === 'number' && post.reportedPay > 0 && (
                <span className="font-mono tabular-nums text-xs font-semibold text-zinc-200 bg-zinc-800 px-2.5 py-0.5 rounded">
                  ${post.reportedPay.toFixed(post.payUnit === 'mo' ? 0 : 2)}/{post.payUnit ?? 'hr'}
                </span>
              )}
            </div>

            <h2
              id="post-detail-title"
              className="text-lg sm:text-xl font-bold text-zinc-50 leading-snug"
            >
              {post.title}
            </h2>
            <p className="mt-3 text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
              {post.body}
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-4">
              <PayTag value={post.payReliability} />
              <FlexTag value={post.scheduleFlex} />
              <VibeTag value={post.vibe} />
            </div>
          </div>

          {/* Campus Confirmation Callout + Actions */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-zinc-300">
              <span className="font-mono tabular-nums font-semibold text-emerald-300">
                {post.confirmations}
              </span>{' '}
              verified {post.confirmations === 1 ? 'student' : 'students'} from{' '}
              <strong className="text-zinc-100">{post.campusName}</strong> confirmed
              this report.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleUpvote(post.id)}
                aria-pressed={Boolean(post.upvotedByMe)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  post.upvotedByMe
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <ArrowBigUp
                  className={`w-4 h-4 ${post.upvotedByMe ? 'fill-amber-400 text-amber-400' : ''}`}
                  aria-hidden="true"
                />
                <span className="font-mono tabular-nums">{post.upvotes}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleConfirm(post.id)}
                aria-pressed={Boolean(post.confirmedByMe)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  post.confirmedByMe
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{post.confirmedByMe ? 'Confirmed' : 'Can Confirm'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDispute(post, employer)}
                aria-label="Open employer dispute form"
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-zinc-400 hover:text-rose-300 hover:border-rose-500/40 inline-flex items-center gap-1.5 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dispute</span>
              </button>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <MessageSquare className="w-4 h-4 text-zinc-400" aria-hidden="true" />
              <span>Anonymous Comments ({post.comments.length})</span>
            </div>

            {post.comments.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">
                No comments yet. Add context if you have worked a shift here.
              </p>
            ) : (
              <div className="divide-y divide-zinc-800/80 border-t border-b border-zinc-800/80">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="py-3 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="font-mono text-zinc-200">{comment.handle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{comment.campusTag}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-200 leading-relaxed">{comment.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Comment Composer */}
        <form
          onSubmit={handleCommentSubmit}
          className="p-4 bg-zinc-950 border-t border-zinc-800 space-y-2"
        >
          <div className="flex items-center gap-2">
            <label htmlFor="thread-comment-input" className="sr-only">
              Add anonymous comment
            </label>
            <input
              id="thread-comment-input"
              type="text"
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError('');
              }}
              placeholder={`Reply anonymously as ${session.handle}...`}
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              aria-label="Post comment"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Reply</span>
            </button>
          </div>
          {commentError && (
            <p className="text-xs text-rose-400" role="alert">
              {commentError}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
