import { Search, X } from 'lucide-react';
import type { EmployerCategory, SortOption } from '../types/shiftspill';

const CATEGORIES: Array<EmployerCategory | 'All'> = [
  'All',
  'Campus Role',
  'Cafe / Food',
  'Retail',
  'Startup',
  'Other',
];

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'recent', label: 'Recent' },
  { value: 'confirmed', label: 'Most Confirmed' },
  { value: 'upvoted', label: 'Highest Upvoted' },
];

interface FeedToolbarProps {
  selectedCategory: EmployerCategory | 'All';
  onCategoryChange: (category: EmployerCategory | 'All') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  resultCount: number;
}

export function FeedToolbar({
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  searchQuery,
  onSearchChange,
  resultCount,
}: FeedToolbarProps) {
  return (
    <section aria-label="Feed filters and search" className="space-y-3">
      {/* Search + Sort Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="feed-search" className="sr-only">
            Search employers, pay, or shift reviews
          </label>
          <input
            id="feed-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cafe, library, pay, or shift policy..."
            className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-md text-zinc-400 hover:text-zinc-100"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sort Segmented Control */}
        <div
          role="group"
          aria-label="Sort posts"
          className="inline-flex items-center p-1 rounded-xl bg-zinc-900 border border-zinc-800 overflow-x-auto"
        >
          {SORT_OPTIONS.map((option) => {
            const active = sortBy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onSortChange(option.value)}
                aria-pressed={active}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-zinc-800 text-amber-300 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Chips + Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filter by employer category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                aria-pressed={active}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                    : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-zinc-500 font-mono tabular-nums whitespace-nowrap shrink-0">
          {resultCount} {resultCount === 1 ? 'spill' : 'spills'}
        </span>
      </div>
    </section>
  );
}
