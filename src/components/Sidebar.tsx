import React from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Folder,
  Layers,
  RotateCcw,
  X,
} from 'lucide-react';
import { CategorySummary, SidebarSelection } from '../types/interview';

interface SidebarProps {
  categories: CategorySummary[];
  selection: SidebarSelection;
  onSelect: (selection: SidebarSelection) => void;
  totalQuestions: number;
  totalMastered: number;
  totalBookmarked: number;
  isCustomBank: boolean;
  onResetProgress: () => void;
  onRestoreSampleBank: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  categories,
  selection,
  onSelect,
  totalQuestions,
  totalMastered,
  totalBookmarked,
  isCustomBank,
  onResetProgress,
  onRestoreSampleBank,
  mobileOpen,
  onCloseMobile,
}) => {
  const totalToReview = Math.max(0, totalQuestions - totalMastered);
  const progressPercent =
    totalQuestions > 0 ? Math.round((totalMastered / totalQuestions) * 100) : 0;

  const handleSelect = (next: SidebarSelection) => {
    onSelect(next);
    onCloseMobile();
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 ${
      active
        ? 'bg-blue-50 text-blue-700 font-medium dark:bg-sky-950/60 dark:text-sky-300'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
    }`;

  const content = (
    <div className="flex flex-col h-full bg-slate-50/90 dark:bg-[#0F1629] border-r border-slate-200 dark:border-slate-800">
      {/* Brand Wordmark */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect({ type: 'all' })}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <span className="w-7 h-7 rounded-md bg-blue-600 dark:bg-sky-500 text-white dark:text-slate-950 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            PrepDocs
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Navigation Lists */}
      <nav aria-label="Question Categories" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Library
          </p>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => handleSelect({ type: 'all' })}
                className={navItemClass(selection.type === 'all')}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Layers className="w-4 h-4 shrink-0 opacity-75" />
                  <span className="truncate">All Questions</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                  {totalQuestions}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleSelect({ type: 'to-review' })}
                className={navItemClass(selection.type === 'to-review')}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0 opacity-75" />
                  <span className="truncate">To Review</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                  {totalToReview}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleSelect({ type: 'bookmarked' })}
                className={navItemClass(selection.type === 'bookmarked')}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Bookmark className="w-4 h-4 shrink-0 opacity-75" />
                  <span className="truncate">Bookmarked</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                  {totalBookmarked}
                </span>
              </button>
            </li>
          </ul>
        </div>

        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Categories
            </p>
            <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
              {categories.length}
            </span>
          </div>
          <ul className="space-y-1">
            {categories.map((cat) => {
              const isActive =
                selection.type === 'category' && selection.category === cat.name;
              return (
                <li key={cat.name}>
                  <button
                    type="button"
                    onClick={() => handleSelect({ type: 'category', category: cat.name })}
                    className={navItemClass(isActive)}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Folder className="w-4 h-4 shrink-0 opacity-75" />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                      {cat.masteredCount > 0
                        ? `${cat.masteredCount}/${cat.totalCount}`
                        : cat.totalCount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Study Progress Summary Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Study Progress
            </span>
            <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {totalMastered} / {totalQuestions} ({progressPercent}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-sky-400 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {(totalMastered > 0 || isCustomBank) && (
          <div className="flex items-center justify-between gap-2 pt-1">
            {totalMastered > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset progress
              </button>
            )}
            {isCustomBank && (
              <button
                type="button"
                onClick={onRestoreSampleBank}
                className="text-xs text-blue-600 hover:text-blue-700 dark:text-sky-400 dark:hover:text-sky-300 transition-colors whitespace-nowrap ml-auto"
              >
                Restore sample bank
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {content}
      </aside>

      {/* Mobile Drawer Backdrop + Panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10 shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
