import React, { useEffect, useRef } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { DifficultyFilter, StatusFilter } from '../types/interview';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  difficultyFilter: DifficultyFilter;
  onDifficultyChange: (value: DifficultyFilter) => void;
  statusFilter: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  allRevealed: boolean;
  onToggleRevealAll: () => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const DIFFICULTIES: DifficultyFilter[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const STATUSES: StatusFilter[] = ['All', 'To Review', 'Mastered', 'Bookmarked'];

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  searchQuery,
  onSearchChange,
  difficultyFilter,
  onDifficultyChange,
  statusFilter,
  onStatusChange,
  allRevealed,
  onToggleRevealAll,
  hasActiveFilters,
  onClearFilters,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section aria-label="Search and filter questions" className="space-y-3">
      {/* Row 1: Search Input + Reveal All Toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search questions, answers, or tags (press /)"
            aria-label="Search interview questions"
            className="w-full h-10 pl-10 pr-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/25 dark:focus:ring-sky-400/30 focus:border-blue-600 dark:focus:border-sky-400 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleRevealAll}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400"
        >
          {allRevealed ? (
            <>
              <EyeOff className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Hide all answers</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 text-blue-600 dark:text-sky-400" />
              <span>Reveal all answers</span>
            </>
          )}
        </button>
      </div>

      {/* Row 2: Segmented Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Difficulty Segmented Filter */}
          <div
            role="group"
            aria-label="Filter by difficulty"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 overflow-x-auto max-w-full"
          >
            {DIFFICULTIES.map((level) => {
              const active = difficultyFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onDifficultyChange(level)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {level === 'All' ? 'All Levels' : level}
                </button>
              );
            })}
          </div>

          {/* Study Status Segmented Filter */}
          <div
            role="group"
            aria-label="Filter by study status"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 overflow-x-auto max-w-full"
          >
            {STATUSES.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onStatusChange(status)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {status === 'All' ? 'All Status' : status}
                </button>
              );
            })}
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-sky-400 dark:hover:text-sky-300 whitespace-nowrap"
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
};
