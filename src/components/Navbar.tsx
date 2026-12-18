import {
  Building2,
  Flag,
  MessageSquareText,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import type { ActiveTab, UserSession } from '../types/shiftspill';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  session: UserSession;
  disputeCount: number;
  onOpenVerify: () => void;
  onOpenComposer: () => void;
  onOpenModeration: () => void;
}

export function Navbar({
  activeTab,
  onTabChange,
  session,
  disputeCount,
  onOpenVerify,
  onOpenComposer,
  onOpenModeration,
}: NavbarProps) {
  return (
    <>
      {/* Desktop & Mobile Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/90">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('feed')}
            className="text-lg sm:text-xl font-bold tracking-tight text-zinc-50 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md px-1"
          >
            ShiftSpill
          </button>

          {/* Zone 2: Single-line Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => onTabChange('feed')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'feed'
                  ? 'border-amber-400 text-zinc-50'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Spill Feed
            </button>
            <button
              type="button"
              onClick={() => onTabChange('employers')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'employers'
                  ? 'border-amber-400 text-zinc-50'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Employers
            </button>
            <button
              type="button"
              onClick={onOpenVerify}
              className="py-1.5 border-b-2 border-transparent text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              {session.isVerified ? 'Campus Gate' : 'Verify Campus'}
            </button>
            <button
              type="button"
              onClick={onOpenModeration}
              className="py-1.5 border-b-2 border-transparent text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <span>Moderation Queue</span>
              <span
                data-testid="moderation-queue-count"
                className="font-mono tabular-nums text-xs px-1.5 py-0.5 rounded bg-zinc-800 text-amber-300"
              >
                {disputeCount}
              </span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenComposer}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-zinc-950 font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Spill the Tea</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (4 destinations, 64px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800 grid grid-cols-4 items-center px-1"
      >
        <button
          type="button"
          onClick={() => onTabChange('feed')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-lg transition-colors ${
            activeTab === 'feed'
              ? 'text-amber-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <MessageSquareText className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium leading-none">Feed</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('employers')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-lg transition-colors ${
            activeTab === 'employers'
              ? 'text-amber-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Building2 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium leading-none">Employers</span>
        </button>

        <button
          type="button"
          onClick={onOpenVerify}
          className="min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-lg text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ShieldCheck
            className={`w-5 h-5 ${session.isVerified ? 'text-emerald-400' : 'text-zinc-400'}`}
            aria-hidden="true"
          />
          <span className="text-[11px] font-medium leading-none">Verify</span>
        </button>

        <button
          type="button"
          onClick={onOpenModeration}
          className="min-h-[44px] relative flex flex-col items-center justify-center gap-1 rounded-lg text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <div className="relative">
            <Flag className="w-5 h-5" aria-hidden="true" />
            {disputeCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded bg-amber-500 text-zinc-950 font-mono tabular-nums text-[10px] font-semibold flex items-center justify-center">
                {disputeCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium leading-none">Queue</span>
        </button>
      </nav>
    </>
  );
}
