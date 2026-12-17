import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  CategorySummary,
  PrintAnswerMode,
  PrintConfig,
  PrintScope,
} from '../types/interview';

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PrintConfig;
  onChangeConfig: (next: PrintConfig) => void;
  categories: CategorySummary[];
  currentViewCount: number;
  currentViewLabel: string;
  totalCount: number;
  bookmarkedCount: number;
  resolvedExportCount: number;
  onTriggerPrint: () => void;
}

export const ExportPdfModal: React.FC<ExportPdfModalProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  categories,
  currentViewCount,
  currentViewLabel,
  totalCount,
  bookmarkedCount,
  resolvedExportCount,
  onTriggerPrint,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scopes: Array<{ id: PrintScope; label: string; count: number }> = [
    { id: 'current-view', label: `Current View (${currentViewLabel})`, count: currentViewCount },
    { id: 'bookmarked', label: 'Bookmarked Only', count: bookmarkedCount },
    { id: 'all', label: 'Full Question Bank', count: totalCount },
    {
      id: 'category',
      label: 'Specific Category',
      count:
        categories.find((c) => c.name === config.selectedCategory)?.totalCount ?? 0,
    },
  ];

  const answerModes: Array<{ id: PrintAnswerMode; title: string; desc: string }> = [
    {
      id: 'with-answers',
      title: 'Study Guide (Questions + Answers)',
      desc: 'Full explanations and code examples formatted for offline reading.',
    },
    {
      id: 'questions-only',
      title: 'Self-Test Worksheet (Questions Only)',
      desc: 'Suppresses answers so you can quiz yourself on paper or tablet.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px] print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Export Printable PDF Study Sheet
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize your study sheet layout, then choose Save as PDF in the print dialog.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Configuration Form */}
        <div className="p-6 space-y-5">
          {/* Document Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="print-sheet-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Study Sheet Title
            </label>
            <input
              id="print-sheet-title"
              type="text"
              value={config.title}
              onChange={(e) => onChangeConfig({ ...config, title: e.target.value })}
              placeholder="Interview Study Sheet"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/25 dark:focus:ring-sky-400/30 focus:border-blue-600 dark:focus:border-sky-400"
            />
          </div>

          {/* Scope Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Questions to Include
            </span>
            <div className="grid grid-cols-1 gap-2">
              {scopes.map((item) => {
                const selected = config.scope === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, scope: item.id })}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left text-sm transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 dark:border-sky-400 dark:bg-sky-950/50 dark:text-sky-100'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="font-medium truncate pr-3">{item.label}</span>
                    <span className="font-mono text-xs tabular-nums opacity-75 shrink-0">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {config.scope === 'category' && categories.length > 0 && (
              <div className="pt-1">
                <select
                  aria-label="Select category for PDF export"
                  value={config.selectedCategory}
                  onChange={(e) =>
                    onChangeConfig({ ...config, selectedCategory: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/25"
                >
                  {categories.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name} ({cat.totalCount})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Study Mode */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Study Format
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {answerModes.map((mode) => {
                const selected = config.answerMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, answerMode: mode.id })}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/70 dark:border-sky-400 dark:bg-sky-950/50'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {mode.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {mode.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex flex-wrap items-center gap-5 pt-1">
            {config.answerMode === 'with-answers' && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.includeCode}
                  onChange={(e) =>
                    onChangeConfig({ ...config, includeCode: e.target.checked })
                  }
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Include code snippets</span>
              </label>
            )}
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.includeMetadata}
                onChange={(e) =>
                  onChangeConfig({ ...config, includeMetadata: e.target.checked })
                }
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Show difficulty & tags</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/40">
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {resolvedExportCount} {resolvedExportCount === 1 ? 'question' : 'questions'} ready
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={resolvedExportCount === 0}
              onClick={onTriggerPrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:pointer-events-none dark:bg-sky-500 dark:hover:bg-sky-400 text-xs sm:text-sm font-medium text-white dark:text-slate-950 transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
