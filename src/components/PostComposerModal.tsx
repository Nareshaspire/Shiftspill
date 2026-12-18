import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Wand2,
  X,
} from 'lucide-react';
import type {
  Employer,
  EmployerCategory,
  PayReliability,
  Post,
  ScheduleFlex,
  UserSession,
  WorkplaceVibe,
} from '../types/shiftspill';
import { scanPostDraft } from '../utils/piiScanner';

const CATEGORIES: EmployerCategory[] = [
  'Campus Role',
  'Cafe / Food',
  'Retail',
  'Startup',
  'Other',
];

const PAY_OPTIONS: PayReliability[] = [
  'On Time',
  'Delayed',
  'Below Advertised',
  'Unpaid Trial',
];

const FLEX_OPTIONS: ScheduleFlex[] = [
  'Exam-Friendly',
  'Moderate',
  'Rigid',
  'Last-Minute',
];

const VIBE_OPTIONS: WorkplaceVibe[] = ['Chill', 'Mixed', 'Toxic', 'Ghosted'];

interface PostComposerModalProps {
  isOpen: boolean;
  employers: Employer[];
  session: UserSession;
  onClose: () => void;
  onOpenVerify: () => void;
  onSubmitPost: (payload: {
    post: Omit<Post, 'id' | 'createdAt' | 'upvotes' | 'confirmations' | 'comments' | 'status'>;
    newEmployer?: Omit<Employer, 'id'>;
  }) => void;
}

export function PostComposerModal({
  isOpen,
  employers,
  session,
  onClose,
  onOpenVerify,
  onSubmitPost,
}: PostComposerModalProps) {
  const [employerMode, setEmployerMode] = useState<'existing' | 'new'>('existing');
  const [selectedEmployerId, setSelectedEmployerId] = useState<string>(
    employers[0]?.id ?? '',
  );
  const [newEmployerName, setNewEmployerName] = useState('');
  const [newEmployerCategory, setNewEmployerCategory] =
    useState<EmployerCategory>('Cafe / Food');
  const [newEmployerLocation, setNewEmployerLocation] = useState('');

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [payReliability, setPayReliability] = useState<PayReliability>('On Time');
  const [scheduleFlex, setScheduleFlex] = useState<ScheduleFlex>('Exam-Friendly');
  const [vibe, setVibe] = useState<WorkplaceVibe>('Chill');
  const [reportedPay, setReportedPay] = useState('');
  const [payUnit, setPayUnit] = useState<'hr' | 'mo'>('hr');
  const [formError, setFormError] = useState('');

  const activeEmployer = useMemo(
    () => employers.find((e) => e.id === selectedEmployerId),
    [employers, selectedEmployerId],
  );

  const ignoredTerms = useMemo(() => {
    if (employerMode === 'new') {
      return [newEmployerName, newEmployerLocation].filter(Boolean);
    }
    return activeEmployer
      ? [activeEmployer.name, activeEmployer.locationHint]
      : [];
  }, [employerMode, newEmployerName, newEmployerLocation, activeEmployer]);

  const piiScan = useMemo(
    () => scanPostDraft(title, body, ignoredTerms),
    [title, body, ignoredTerms],
  );

  if (!isOpen) return null;

  const handleAutoRedact = () => {
    setTitle(piiScan.redactedTitle);
    setBody(piiScan.redactedBody);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session.isVerified) {
      setFormError('Verify your campus email first to publish anonymously.');
      return;
    }

    if (employerMode === 'existing' && !selectedEmployerId) {
      setFormError('Select an employer from the list or add a new local spot.');
      return;
    }

    if (
      employerMode === 'new' &&
      (!newEmployerName.trim() || !newEmployerLocation.trim())
    ) {
      setFormError('Enter both the new employer name and campus location hint.');
      return;
    }

    if (title.trim().length < 6) {
      setFormError('Write a clear headline (at least 6 characters).');
      return;
    }

    if (body.trim().length < 15) {
      setFormError('Share enough details about pay, policies, or shifts (15+ chars).');
      return;
    }

    if (piiScan.hasPII) {
      setFormError(
        'Personal identifiers detected. Click "Auto-Redact PII" or remove names, emails, and phone numbers before posting.',
      );
      return;
    }

    const parsedPay = Number.parseFloat(reportedPay);

    onSubmitPost({
      post: {
        employerId: employerMode === 'existing' ? selectedEmployerId : '',
        title: title.trim(),
        body: body.trim(),
        payReliability,
        scheduleFlex,
        vibe,
        reportedPay:
          Number.isFinite(parsedPay) && parsedPay > 0 ? parsedPay : undefined,
        payUnit:
          Number.isFinite(parsedPay) && parsedPay > 0 ? payUnit : undefined,
        handle: session.handle,
        campusName: session.campusName,
      },
      newEmployer:
        employerMode === 'new'
          ? {
              name: newEmployerName.trim(),
              category: newEmployerCategory,
              locationHint: newEmployerLocation.trim(),
            }
          : undefined,
    });

    setTitle('');
    setBody('');
    setReportedPay('');
    setNewEmployerName('');
    setNewEmployerLocation('');
    setFormError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-2xl bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <h2 id="composer-modal-title" className="text-base font-semibold text-zinc-50">
              Spill the Tea
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Posting as{' '}
              <span className="font-mono text-amber-300">{session.handle}</span> ·{' '}
              {session.campusName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post composer"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {!session.isVerified && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
              <span className="text-xs text-amber-200">
                Verify your .edu / .ac.in email to unlock posting.
              </span>
              <button
                type="button"
                onClick={onOpenVerify}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-amber-500 text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Verify Now
              </button>
            </div>
          )}

          {/* Employer Picker vs Add New */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-300">Employer</span>
              <button
                type="button"
                onClick={() =>
                  setEmployerMode((m) => (m === 'existing' ? 'new' : 'existing'))
                }
                className="text-xs font-medium text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {employerMode === 'existing'
                    ? 'Add new local employer'
                    : 'Choose existing employer'}
                </span>
              </button>
            </div>

            {employerMode === 'existing' ? (
              <div>
                <label htmlFor="composer-employer-select" className="sr-only">
                  Select employer
                </label>
                <select
                  id="composer-employer-select"
                  value={selectedEmployerId}
                  onChange={(e) => setSelectedEmployerId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                >
                  {employers.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.category} · {emp.locationHint})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <div className="sm:col-span-3">
                  <label
                    htmlFor="new-employer-name"
                    className="block text-[11px] text-zinc-400 mb-1"
                  >
                    Employer Name
                  </label>
                  <input
                    id="new-employer-name"
                    type="text"
                    value={newEmployerName}
                    onChange={(e) => setNewEmployerName(e.target.value)}
                    placeholder="e.g. Boba Guys Southside"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-employer-cat"
                    className="block text-[11px] text-zinc-400 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="new-employer-cat"
                    value={newEmployerCategory}
                    onChange={(e) =>
                      setNewEmployerCategory(e.target.value as EmployerCategory)
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-employer-loc"
                    className="block text-[11px] text-zinc-400 mb-1"
                  >
                    Location Hint
                  </label>
                  <input
                    id="new-employer-loc"
                    type="text"
                    value={newEmployerLocation}
                    onChange={(e) => setNewEmployerLocation(e.target.value)}
                    placeholder="e.g. Near West Gate"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="composer-title"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Headline
            </label>
            <input
              id="composer-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Summarize the policy, pay issue, or perk..."
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Body */}
          <div>
            <label
              htmlFor="composer-body"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Details (focus on pay, scheduling, and working conditions)
            </label>
            <textarea
              id="composer-body"
              rows={4}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="How are tips handled? Do they respect midterms and finals? Avoid naming individuals, phones, or emails."
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500 resize-y"
            />
          </div>

          {/* Live Anti-Doxxing PII Scanner Status */}
          {piiScan.hasPII ? (
            <div
              role="alert"
              data-testid="pii-warning-banner"
              className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Anti-Doxxing Guard: {piiScan.findings.length}{' '}
                    {piiScan.findings.length === 1
                      ? 'personal identifier'
                      : 'personal identifiers'}{' '}
                    detected
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAutoRedact}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Auto-Redact PII</span>
                </button>
              </div>
              <p className="text-xs text-rose-200/90 leading-relaxed">
                Keep reviews focused on pay, policies, and conditions. Remove or redact:{' '}
                <span className="font-mono text-rose-100">
                  {piiScan.findings.map((f) => `${f.label} ("${f.match}")`).join(', ')}
                </span>
              </p>
            </div>
          ) : (
            (title.trim().length > 0 || body.trim().length > 0) && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2 text-xs text-emerald-300">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Anti-Doxxing Scan Clean — no phone, email, or personal names detected.</span>
              </div>
            )
          )}

          {/* Structured Status Selectors & Reported Pay */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="composer-pay-rel"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Pay Reliability
              </label>
              <select
                id="composer-pay-rel"
                value={payReliability}
                onChange={(e) => setPayReliability(e.target.value as PayReliability)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                {PAY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="composer-flex"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Schedule Flex
              </label>
              <select
                id="composer-flex"
                value={scheduleFlex}
                onChange={(e) => setScheduleFlex(e.target.value as ScheduleFlex)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                {FLEX_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="composer-vibe"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Vibe
              </label>
              <select
                id="composer-vibe"
                value={vibe}
                onChange={(e) => setVibe(e.target.value as WorkplaceVibe)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                {VIBE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="composer-reported-pay"
                className="block text-xs font-medium text-zinc-300 mb-1"
              >
                Reported Pay (Optional)
              </label>
              <div className="flex items-center">
                <input
                  id="composer-reported-pay"
                  type="number"
                  min="0"
                  step="0.25"
                  value={reportedPay}
                  onChange={(e) => setReportedPay(e.target.value)}
                  placeholder="18.50"
                  className="w-full min-h-[42px] px-3 py-2 rounded-l-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
                />
                <select
                  aria-label="Pay period unit"
                  value={payUnit}
                  onChange={(e) => setPayUnit(e.target.value as 'hr' | 'mo')}
                  className="min-h-[42px] px-2 py-2 rounded-r-xl bg-zinc-800 border border-l-0 border-zinc-700 font-mono text-xs text-zinc-200 focus:outline-none"
                >
                  <option value="hr">/hr</option>
                  <option value="mo">/mo</option>
                </select>
              </div>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors"
            >
              Publish Anonymously
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
