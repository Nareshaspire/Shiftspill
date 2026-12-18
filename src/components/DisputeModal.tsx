import { useState } from 'react';
import { Flag, X } from 'lucide-react';
import type { DisputeReason, DisputeReport, Employer, Post } from '../types/shiftspill';

const REASONS: DisputeReason[] = [
  'PII / Doxxing',
  'Defamation',
  'Wrong Employer',
  'Resolved',
];

interface DisputeModalProps {
  target: { post?: Post; employer: Employer } | null;
  onClose: () => void;
  onSubmitDispute: (
    report: Omit<DisputeReport, 'id' | 'createdAt' | 'status'>,
  ) => void;
}

export function DisputeModal({
  target,
  onClose,
  onSubmitDispute,
}: DisputeModalProps) {
  const [reason, setReason] = useState<DisputeReason>('PII / Doxxing');
  const [businessEmail, setBusinessEmail] = useState('');
  const [statement, setStatement] = useState('');
  const [error, setError] = useState('');

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = businessEmail.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Provide a valid business or campus HR email for verification.');
      return;
    }
    if (statement.trim().length < 10) {
      setError('Include a brief statement explaining your dispute or resolution.');
      return;
    }

    onSubmitDispute({
      postId: target.post?.id,
      employerId: target.employer.id,
      employerName: target.employer.name,
      postTitle: target.post?.title,
      reason,
      businessEmail: email,
      statement: statement.trim(),
    });

    setBusinessEmail('');
    setStatement('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispute-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
            <h2 id="dispute-modal-title" className="text-base font-semibold text-zinc-50">
              Right-of-Reply &amp; Employer Dispute
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dispute modal"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1">
            <div className="text-zinc-400">
              Employer:{' '}
              <span className="text-zinc-100 font-semibold">
                {target.employer.name}
              </span>
            </div>
            {target.post && (
              <div className="text-zinc-400 truncate">
                Post: <span className="text-zinc-200">{target.post.title}</span>
              </div>
            )}
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-300 mb-2">
              Dispute Reason
            </span>
            <div className="grid grid-cols-2 gap-2">
              {REASONS.map((opt) => {
                const active = reason === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setReason(opt)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium text-left transition-colors ${
                      active
                        ? 'bg-rose-500/15 border-rose-500/50 text-rose-200'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="dispute-business-email"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Business / Department Email
            </label>
            <input
              id="dispute-business-email"
              type="email"
              value={businessEmail}
              onChange={(e) => {
                setBusinessEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="hr@employer.com"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="dispute-statement"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Brief Statement / Right-of-Reply
            </label>
            <textarea
              id="dispute-statement"
              rows={3}
              value={statement}
              onChange={(e) => {
                setStatement(e.target.value);
                if (error) setError('');
              }}
              placeholder="Explain what policy changed, or specify the PII / factual error to review..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-zinc-950 font-semibold text-sm transition-colors"
            >
              Log to Moderation Queue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
