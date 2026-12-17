import React from 'react';
import { FileDown, Menu, Moon, Sun, Upload } from 'lucide-react';
import { SidebarSelection } from '../types/interview';

interface TopBarProps {
  selection: SidebarSelection;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenImport: () => void;
  onOpenExport: () => void;
  onOpenMobileSidebar: () => void;
  filteredCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  selection,
  isDark,
  onToggleTheme,
  onOpenImport,
  onOpenExport,
  onOpenMobileSidebar,
  filteredCount,
}) => {
  const currentTitle =
    selection.type === 'all'
      ? 'All Questions'
      : selection.type === 'bookmarked'
        ? 'Bookmarked'
        : selection.type === 'to-review'
          ? 'To Review'
          : selection.category;

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-4 print:hidden">
      {/* Left: Mobile Drawer Button & Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open category navigation"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-400 dark:text-slate-500 hidden sm:inline whitespace-nowrap">
            Question Bank
          </span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
            {currentTitle}
          </span>
          <span className="text-slate-400 dark:text-slate-500 hidden md:inline" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 hidden md:inline whitespace-nowrap">
            {filteredCount} {filteredCount === 1 ? 'item' : 'items'}
          </span>
        </nav>
      </div>

      {/* Right: Primary Workspace Actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 shrink-0"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400"
        >
          <Upload className="w-4 h-4" />
          <span>Import JSON</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-xs sm:text-sm font-medium text-white dark:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400"
        >
          <FileDown className="w-4 h-4" />
          <span>Export PDF</span>
        </button>
      </div>
    </header>
  );
};
