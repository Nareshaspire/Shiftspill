import { CheckCircle2, Clock, Flag, X } from 'lucide-react';
import type { DisputeReport } from '../types/shiftspill';
import { formatRelativeTime } from '../utils/aggregation';

interface ModerationQueueModalProps {
  isOpen: boolean;
  disputes: DisputeReport[];
  onClose: () => void;
  onToggleDisputeStatus: (disputeId: string) => void;
}

export function ModerationQueueModal({
  isOpen,
  disputes,
  onClose,
  onToggleDisputeStatus,
}: ModerationQueueModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mod-queue-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-xl bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <h2 id="mod-queue-title" className="text-base font-semibold text-zinc-50">
              Moderation Queue ({disputes.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close moderation queue"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {disputes.length === 0 ? (
            <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 text-center text-sm text-zinc-400">
              No employer disputes or PII flags in the queue.
            </div>
          ) : (
            disputes.map((item) => {
              const resolved = item.status === 'Resolved';
              return (
                <div
                  key={item.id}
                  data-testid={`dispute-item-${item.id}`}
                  className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-zinc-400">
                      <span className="font-semibold text-zinc-100">
                        {item.employerName}
                      </span>{' '}
                      · <span className="text-rose-300">{item.reason}</span> ·{' '}
                      <span className="tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleDisputeStatus(item.id)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                        resolved
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      }`}
                    >
                      {resolved ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{item.status}</span>
                    </button>
                  </div>

                  {item.postTitle && (
                    <div className="text-xs text-zinc-400">
                      Ref: <span className="text-zinc-200">{item.postTitle}</span>
                    </div>
                  )}

                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {item.statement}
                  </p>
                  <div className="text-[11px] font-mono text-zinc-500">
                    Contact: {item.businessEmail}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
