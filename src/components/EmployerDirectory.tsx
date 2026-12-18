import { useMemo, useState } from 'react';
import { ChevronRight, MapPin, Search, X } from 'lucide-react';
import type { Employer, EmployerCategory, Post } from '../types/shiftspill';
import { computeEmployerStats } from '../utils/aggregation';
import { VibeTag } from './StatusBadge';

const CATEGORIES: Array<EmployerCategory | 'All'> = [
  'All',
  'Campus Role',
  'Cafe / Food',
  'Retail',
  'Startup',
  'Other',
];

interface EmployerDirectoryProps {
  employers: Employer[];
  posts: Post[];
  onSelectEmployer: (employerId: string) => void;
}

export function EmployerDirectory({
  employers,
  posts,
  onSelectEmployer,
}: EmployerDirectoryProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<EmployerCategory | 'All'>('All');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employers
      .filter((emp) => {
        if (category !== 'All' && emp.category !== category) return false;
        if (
          q &&
          !emp.name.toLowerCase().includes(q) &&
          !emp.locationHint.toLowerCase().includes(q) &&
          !emp.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((employer) => ({
        employer,
        stats: computeEmployerStats(employer, posts),
      }))
      .sort((a, b) => b.stats.totalReviews - a.stats.totalReviews);
  }, [employers, posts, search, category]);

  return (
    <section aria-label="Local Employer Directory" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-50 tracking-tight">
            Local Employer Directory
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Aggregated pay reliability, average hourly rates, and workplace vibes from
            student reports.
          </p>
        </div>
      </div>

      {/* Directory Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="employer-directory-search" className="sr-only">
            Search employers
          </label>
          <input
            id="employer-directory-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter employers by name or gate location..."
            className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear employer search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                    : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Employer Cards Grid */}
      {rows.length === 0 ? (
        <div className="p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center space-y-3">
          <p className="text-sm text-zinc-300">
            No local employers match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map(({ employer, stats }) => (
            <button
              key={employer.id}
              type="button"
              onClick={() => onSelectEmployer(employer.id)}
              data-testid={`employer-card-${employer.id}`}
              className="text-left p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/40 transition-colors group flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                    <span>{employer.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {employer.locationHint}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-zinc-50 group-hover:text-amber-300 transition-colors truncate">
                    {employer.name}
                  </h2>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-zinc-500 group-hover:text-amber-400 shrink-0 mt-1"
                  aria-hidden="true"
                />
              </div>

              {/* Aggregated Stats Row */}
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-zinc-800/80">
                <div>
                  <div className="text-[11px] text-zinc-500">Reviews</div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-zinc-100 mt-0.5">
                    {stats.totalReviews}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Avg Pay</div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-zinc-100 mt-0.5">
                    {stats.avgHourlyPay !== null
                      ? `$${stats.avgHourlyPay.toFixed(2)}/hr`
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">On-Time Pay</div>
                  <div
                    className={`font-mono tabular-nums text-sm font-semibold mt-0.5 ${
                      stats.onTimePayPct >= 75
                        ? 'text-emerald-400'
                        : stats.onTimePayPct >= 40
                          ? 'text-amber-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {stats.totalReviews > 0 ? `${stats.onTimePayPct}%` : '—'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                {stats.mostCommonVibe ? (
                  <VibeTag value={stats.mostCommonVibe} />
                ) : (
                  <span className="text-xs text-zinc-500">No vibe consensus yet</span>
                )}
                <span className="text-xs font-mono tabular-nums text-zinc-400">
                  {stats.totalConfirmations} confirmations
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
