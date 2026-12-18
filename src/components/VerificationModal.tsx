import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { UserSession } from '../types/shiftspill';
import {
  generateAnonymousHandle,
  hashCampusEmail,
  PRESET_CAMPUSES,
  validateAcademicEmail,
} from '../utils/campusAuth';

interface VerificationModalProps {
  isOpen: boolean;
  session: UserSession;
  onClose: () => void;
  onUpdateSession: (next: UserSession) => void;
}

type Step = 'email' | 'otp' | 'verified';

export function VerificationModal({
  isOpen,
  session,
  onClose,
  onUpdateSession,
}: VerificationModalProps) {
  const [step, setStep] = useState<Step>(session.isVerified ? 'verified' : 'email');
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState('');
  const [pendingCampus, setPendingCampus] = useState<{
    campusName: string;
    domain: string;
    hash: string;
  } | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  if (!isOpen) return null;

  const previewHash = emailInput.trim()
    ? hashCampusEmail(emailInput)
    : pendingCampus?.hash || session.emailHash;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateAcademicEmail(emailInput);
    if (!result.valid) {
      setEmailError(result.reason ?? 'Invalid university email.');
      return;
    }
    setEmailError('');
    setPendingCampus({
      campusName: result.inferredCampus,
      domain: result.domain,
      hash: hashCampusEmail(emailInput),
    });
    setOtpInput('');
    setOtpError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpInput.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setOtpError('Enter the 6-digit verification code sent to your campus inbox.');
      return;
    }
    setOtpError('');
    const targetCampus = pendingCampus ?? {
      campusName: session.campusName,
      domain: session.campusDomain,
      hash: session.emailHash,
    };

    const mintedHandle = generateAnonymousHandle(session.handle);
    onUpdateSession({
      isVerified: true,
      campusName: targetCampus.campusName,
      campusDomain: targetCampus.domain,
      emailHash: targetCampus.hash,
      handle: mintedHandle,
    });
    setStep('verified');
  };

  const handleRegenerateHandle = () => {
    const nextHandle = generateAnonymousHandle(session.handle);
    onUpdateSession({
      ...session,
      handle: nextHandle,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            <h2 id="verify-modal-title" className="text-base font-semibold text-zinc-50">
              Campus Verification &amp; Anonymity Gate
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close verification modal"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Identity Decoupling Visual Explainer */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Zero-Link Identity Decoupling</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Your university email proves enrollment, then gets reduced to a one-way
              salted hash. Your raw email is discarded and never stored alongside
              your handle or posts.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2 pt-1">
              <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                <div className="text-[11px] text-zinc-500">University Email</div>
                <div className="font-mono text-xs text-zinc-200 truncate">
                  {emailInput.trim() || `verified@${session.campusDomain}`}
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-zinc-500 mx-auto rotate-90 sm:rotate-0"
                aria-hidden="true"
              />
              <div className="p-2.5 rounded-lg bg-zinc-900 border border-emerald-500/30">
                <div className="text-[11px] text-emerald-400">One-Way Hash Token</div>
                <div className="font-mono text-xs text-zinc-300 truncate">
                  0x{previewHash.slice(0, 12)}...{previewHash.slice(-4)}
                </div>
              </div>
            </div>
          </div>

          {step === 'verified' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Verified at {session.campusName}</span>
                  </div>
                  <span className="font-mono text-xs text-zinc-400">
                    @{session.campusDomain}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div>
                    <div className="text-xs text-zinc-400">Active Anonymous Handle</div>
                    <div
                      data-testid="active-anon-handle"
                      className="text-lg font-mono font-semibold text-zinc-50 mt-0.5"
                    >
                      {session.handle}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRegenerateHandle}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-amber-400/60 text-xs font-medium text-zinc-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Regenerate Handle</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEmailInput('');
                    setEmailError('');
                    setStep('email');
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-300 transition-colors"
                >
                  Switch Campus Email
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <div className="text-xs font-medium text-zinc-400 mb-2">
                  Quick campus presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_CAMPUSES.map((preset) => (
                    <button
                      key={preset.domain}
                      type="button"
                      onClick={() => {
                        setEmailInput(preset.sampleEmail);
                        setEmailError('');
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-xs text-zinc-300 transition-colors"
                    >
                      {preset.label} (.{preset.domain.split('.').slice(1).join('.')})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="campus-email-input"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  University Email (.edu or .ac.in)
                </label>
                <input
                  id="campus-email-input"
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  placeholder="you@berkeley.edu or you@iitb.ac.in"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />
                {emailError && (
                  <p className="mt-1.5 text-xs text-rose-400" role="alert">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors"
                >
                  Send 6-Digit Code
                </button>
              </div>
            </form>
          )}

          {step === 'otp' && pendingCampus && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-300">
                  Simulated OTP dispatched for{' '}
                  <strong className="text-zinc-100">{pendingCampus.campusName}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOtpInput('482910');
                    setOtpError('');
                  }}
                  className="font-mono text-amber-400 hover:text-amber-300 underline whitespace-nowrap shrink-0"
                >
                  Autofill 482910
                </button>
              </div>

              <div>
                <label
                  htmlFor="campus-otp-input"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  Enter 6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="campus-otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (otpError) setOtpError('');
                    }}
                    placeholder="482910"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 font-mono tracking-widest text-base text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
                {otpError && (
                  <p className="mt-1.5 text-xs text-rose-400" role="alert">
                    {otpError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors"
                >
                  Verify &amp; Mint Handle
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
