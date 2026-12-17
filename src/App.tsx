/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, FolderOpen, SearchX, Upload } from 'lucide-react';
import { ExportPdfModal } from './components/ExportPdfModal';
import { FilterToolbar } from './components/FilterToolbar';
import { ImportJsonModal } from './components/ImportJsonModal';
import { PrintStudySheet } from './components/PrintStudySheet';
import { QuestionCard } from './components/QuestionCard';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { SAMPLE_QUESTIONS } from './data/sampleQuestions';
import {
  CategorySummary,
  DifficultyFilter,
  InterviewQuestion,
  PrintConfig,
  SidebarSelection,
  StatusFilter,
} from './types/interview';

const STORAGE_KEYS = {
  QUESTIONS: 'prepdocs_questions_v1',
  IS_CUSTOM_BANK: 'prepdocs_is_custom_bank_v1',
  MASTERED: 'prepdocs_mastered_v1',
  BOOKMARKED: 'prepdocs_bookmarked_v1',
  THEME: 'prepdocs_theme',
};

function readStoredIds(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((item): item is string => typeof item === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

function readStoredQuestions(): { questions: InterviewQuestion[]; isCustom: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    const isCustom = localStorage.getItem(STORAGE_KEYS.IS_CUSTOM_BANK) === 'true';
    if (!raw) return { questions: SAMPLE_QUESTIONS, isCustom: false };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return { questions: parsed as InterviewQuestion[], isCustom };
    }
  } catch {
    // Fallback to default sample bank
  }
  return { questions: SAMPLE_QUESTIONS, isCustom: false };
}

export default function App() {
  const initialData = useMemo(() => readStoredQuestions(), []);

  const [questions, setQuestions] = useState<InterviewQuestion[]>(initialData.questions);
  const [isCustomBank, setIsCustomBank] = useState<boolean>(initialData.isCustom);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() =>
    readStoredIds(STORAGE_KEYS.MASTERED)
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() =>
    readStoredIds(STORAGE_KEYS.BOOKMARKED)
  );
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const [selection, setSelection] = useState<SidebarSelection>({ type: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const mainContentRef = useRef<HTMLDivElement>(null);

  const [printConfig, setPrintConfig] = useState<PrintConfig>({
    scope: 'current-view',
    selectedCategory: initialData.questions[0]?.category ?? 'HTML',
    answerMode: 'with-answers',
    includeCode: true,
    includeMetadata: true,
    title: 'Interview Study Sheet',
  });

  // Hydrate questions & study progress from Lakebase Postgres via /api/state
  useEffect(() => {
    let cancelled = false;
    fetch('/api/state')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(
        (data: {
          questions: InterviewQuestion[];
          isCustomBank: boolean;
          masteredIds: string[];
          bookmarkedIds: string[];
        }) => {
          if (cancelled) return;
          if (Array.isArray(data.questions) && data.questions.length > 0) {
            setQuestions(data.questions);
            setIsCustomBank(Boolean(data.isCustomBank));
            setMasteredIds(new Set(data.masteredIds));
            setBookmarkedIds(new Set(data.bookmarkedIds));
          }
        }
      )
      .catch(() => {
        // Keep localStorage fallback if API is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync theme to <html> element and localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  // Persist question bank & study progress
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
      localStorage.setItem(STORAGE_KEYS.IS_CUSTOM_BANK, String(isCustomBank));
    } catch {
      // Ignore storage quota issues
    }
  }, [questions, isCustomBank]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MASTERED, JSON.stringify(Array.from(masteredIds)));
    } catch {
      // Ignore
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKMARKED, JSON.stringify(Array.from(bookmarkedIds)));
    } catch {
      // Ignore
    }
  }, [bookmarkedIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Category summaries computed dynamically
  const categories = useMemo<CategorySummary[]>(() => {
    const map = new Map<string, CategorySummary>();
    for (const q of questions) {
      const current = map.get(q.category) ?? {
        name: q.category,
        totalCount: 0,
        masteredCount: 0,
        bookmarkedCount: 0,
      };
      current.totalCount += 1;
      if (masteredIds.has(q.id)) current.masteredCount += 1;
      if (bookmarkedIds.has(q.id)) current.bookmarkedCount += 1;
      map.set(q.category, current);
    }
    return Array.from(map.values());
  }, [questions, masteredIds, bookmarkedIds]);

  // Ensure selectedCategory for print modal remains valid
  useEffect(() => {
    if (
      categories.length > 0 &&
      !categories.some((c) => c.name === printConfig.selectedCategory)
    ) {
      setPrintConfig((prev) => ({ ...prev, selectedCategory: categories[0].name }));
    }
  }, [categories, printConfig.selectedCategory]);

  // Filtered questions for the reading canvas
  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return questions.filter((q) => {
      if (selection.type === 'category' && q.category !== selection.category) return false;
      if (selection.type === 'bookmarked' && !bookmarkedIds.has(q.id)) return false;
      if (selection.type === 'to-review' && masteredIds.has(q.id)) return false;

      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (statusFilter === 'Mastered' && !masteredIds.has(q.id)) return false;
      if (statusFilter === 'To Review' && masteredIds.has(q.id)) return false;
      if (statusFilter === 'Bookmarked' && !bookmarkedIds.has(q.id)) return false;

      if (query) {
        const haystack = [q.question, q.answer, q.category, q.difficulty, ...q.tags]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [
    questions,
    selection,
    difficultyFilter,
    statusFilter,
    searchQuery,
    bookmarkedIds,
    masteredIds,
  ]);

  const totalMastered = useMemo(
    () => questions.filter((q) => masteredIds.has(q.id)).length,
    [questions, masteredIds]
  );

  const totalBookmarked = useMemo(
    () => questions.filter((q) => bookmarkedIds.has(q.id)).length,
    [questions, bookmarkedIds]
  );

  const allRevealed =
    filteredQuestions.length > 0 && filteredQuestions.every((q) => revealedIds.has(q.id));

  const hasActiveFilters =
    searchQuery.trim() !== '' || difficultyFilter !== 'All' || statusFilter !== 'All';

  // Active view heading & summary
  const viewHeading =
    selection.type === 'all'
      ? 'All Interview Questions'
      : selection.type === 'bookmarked'
        ? 'Bookmarked Questions'
        : selection.type === 'to-review'
          ? 'Questions to Review'
          : selection.category;

  const viewScopedQuestions = useMemo(() => {
    if (selection.type === 'category') {
      return questions.filter((q) => q.category === selection.category);
    }
    if (selection.type === 'bookmarked') {
      return questions.filter((q) => bookmarkedIds.has(q.id));
    }
    if (selection.type === 'to-review') {
      return questions.filter((q) => !masteredIds.has(q.id));
    }
    return questions;
  }, [questions, selection, bookmarkedIds, masteredIds]);

  const viewMasteredCount = useMemo(
    () => viewScopedQuestions.filter((q) => masteredIds.has(q.id)).length,
    [viewScopedQuestions, masteredIds]
  );

  // Handlers
  const handleSelectSidebar = (next: SidebarSelection) => {
    setSelection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleRevealAll = () => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (allRevealed) {
        for (const q of filteredQuestions) next.delete(q.id);
      } else {
        for (const q of filteredQuestions) next.add(q.id);
      }
      return next;
    });
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    fetch('/api/progress/bookmarked/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: id }),
    }).catch(() => {
      showToast('Failed to sync bookmark to database.');
    });
  };

  const handleToggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    fetch('/api/progress/mastered/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: id }),
    }).catch(() => {
      showToast('Failed to sync mastery progress to database.');
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('All');
    setStatusFilter('All');
  };

  const handleImportQuestions = async (
    imported: InterviewQuestion[],
    mode: 'replace' | 'merge'
  ) => {
    try {
      const res = await fetch('/api/questions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: imported, mode }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        questions: InterviewQuestion[];
        isCustomBank: boolean;
      };
      if (Array.isArray(data.questions)) {
        setQuestions(data.questions);
        setIsCustomBank(Boolean(data.isCustomBank));
      }
      if (mode === 'replace') {
        setRevealedIds(new Set());
        setSelection({ type: 'all' });
        handleClearFilters();
        showToast(
          `Saved ${imported.length} ${imported.length === 1 ? 'question' : 'questions'} to database.`
        );
      } else {
        showToast(
          `Merged ${imported.length} ${imported.length === 1 ? 'question' : 'questions'} into database.`
        );
      }
    } catch {
      if (mode === 'replace') {
        setQuestions(imported);
        setIsCustomBank(true);
        setRevealedIds(new Set());
        setSelection({ type: 'all' });
        handleClearFilters();
      } else {
        const existingIds = new Set(questions.map((q) => q.id));
        const additions = imported.map((q, idx) => {
          if (!existingIds.has(q.id)) return q;
          return { ...q, id: `${q.id}_merged_${Date.now()}_${idx}` };
        });
        setQuestions((prev) => [...prev, ...additions]);
        setIsCustomBank(true);
      }
      showToast('Saved locally, but failed to sync questions to database.');
    }
  };

  const handleResetProgress = () => {
    setMasteredIds(new Set());
    showToast('Study mastery progress reset.');
    fetch('/api/progress/mastered', { method: 'DELETE' }).catch(() => {
      showToast('Failed to reset progress in database.');
    });
  };

  const handleRestoreSampleBank = () => {
    setQuestions(SAMPLE_QUESTIONS);
    setIsCustomBank(false);
    setSelection({ type: 'all' });
    handleClearFilters();
    setRevealedIds(new Set());
    showToast('Restored default sample question bank.');
    fetch('/api/questions/restore', { method: 'POST' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(
        (data: {
          questions: InterviewQuestion[];
          isCustomBank: boolean;
          masteredIds: string[];
          bookmarkedIds: string[];
        }) => {
          if (Array.isArray(data.questions)) {
            setQuestions(data.questions);
            setIsCustomBank(Boolean(data.isCustomBank));
            setMasteredIds(new Set(data.masteredIds));
            setBookmarkedIds(new Set(data.bookmarkedIds));
          }
        }
      )
      .catch(() => {
        showToast('Restored locally, but failed to sync with database.');
      });
  };

  // Questions resolved for PDF export
  const exportQuestions = useMemo(() => {
    switch (printConfig.scope) {
      case 'current-view':
        return filteredQuestions;
      case 'bookmarked':
        return questions.filter((q) => bookmarkedIds.has(q.id));
      case 'category':
        return questions.filter((q) => q.category === printConfig.selectedCategory);
      case 'all':
      default:
        return questions;
    }
  }, [printConfig.scope, printConfig.selectedCategory, filteredQuestions, questions, bookmarkedIds]);

  const handleOpenExport = () => {
    const suggestedTitle =
      selection.type === 'category'
        ? `${selection.category} Interview Study Sheet`
        : selection.type === 'bookmarked'
          ? 'Bookmarked Interview Questions'
          : 'Interview Study Sheet';
    setPrintConfig((prev) => ({
      ...prev,
      title: suggestedTitle,
      selectedCategory:
        selection.type === 'category'
          ? selection.category
          : prev.selectedCategory || categories[0]?.name || 'HTML',
    }));
    setExportModalOpen(true);
  };

  const handleTriggerPrint = () => {
    setExportModalOpen(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <>
      {/* Main Interactive Workspace (hidden when printing PDF) */}
      <div className="min-h-screen flex bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 print:hidden">
        <Sidebar
          categories={categories}
          selection={selection}
          onSelect={handleSelectSidebar}
          totalQuestions={questions.length}
          totalMastered={totalMastered}
          totalBookmarked={totalBookmarked}
          isCustomBank={isCustomBank}
          onResetProgress={handleResetProgress}
          onRestoreSampleBank={handleRestoreSampleBank}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <TopBar
            selection={selection}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            onOpenImport={() => setImportModalOpen(true)}
            onOpenExport={handleOpenExport}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            filteredCount={filteredQuestions.length}
          />

          <main ref={mainContentRef} className="flex-1 px-4 sm:px-8 py-8">
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Section Heading & Mastery Summary */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                    {viewHeading}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                    Click any question to reveal its answer, or import your own JSON question bank.
                  </p>
                </div>

                <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                  {viewMasteredCount} / {viewScopedQuestions.length} mastered
                </div>
              </div>

              {/* Search & Segmented Filters */}
              <FilterToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                difficultyFilter={difficultyFilter}
                onDifficultyChange={setDifficultyFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                allRevealed={allRevealed}
                onToggleRevealAll={handleToggleRevealAll}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={handleClearFilters}
              />

              {/* Question List or Context-Specific Empty State */}
              {filteredQuestions.length > 0 ? (
                <div className="space-y-4">
                  {filteredQuestions.map((q, idx) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      index={idx}
                      isRevealed={revealedIds.has(q.id)}
                      isBookmarked={bookmarkedIds.has(q.id)}
                      isMastered={masteredIds.has(q.id)}
                      onToggleReveal={handleToggleReveal}
                      onToggleBookmark={handleToggleBookmark}
                      onToggleMastered={handleToggleMastered}
                      onSelectCategory={(cat) =>
                        handleSelectSidebar({ type: 'category', category: cat })
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111827] px-6 py-12 text-center space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mx-auto flex items-center justify-center text-slate-500 dark:text-slate-400">
                    {selection.type === 'bookmarked' && !hasActiveFilters ? (
                      <Bookmark className="w-5 h-5" />
                    ) : selection.type === 'to-review' && !hasActiveFilters ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : questions.length === 0 ? (
                      <FolderOpen className="w-5 h-5" />
                    ) : (
                      <SearchX className="w-5 h-5" />
                    )}
                  </div>

                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {selection.type === 'bookmarked' && !hasActiveFilters
                      ? 'No bookmarked questions yet'
                      : selection.type === 'to-review' && !hasActiveFilters
                        ? 'All questions mastered'
                        : 'No matching questions found'}
                  </h2>

                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    {selection.type === 'bookmarked' && !hasActiveFilters
                      ? 'Click Bookmark on any question card to save high-priority topics for quick revision.'
                      : selection.type === 'to-review' && !hasActiveFilters
                        ? 'You have marked every question in your bank as mastered.'
                        : 'Try adjusting your search keywords, difficulty level, or status filter.'}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-xs font-medium text-white dark:text-slate-950 transition-colors"
                      >
                        Reset filters
                      </button>
                    ) : selection.type !== 'all' ? (
                      <button
                        type="button"
                        onClick={() => handleSelectSidebar({ type: 'all' })}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-xs font-medium text-white dark:text-slate-950 transition-colors"
                      >
                        View all questions
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setImportModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-xs font-medium text-white dark:text-slate-950 transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Import JSON</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Modals */}
      <ImportJsonModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        currentQuestions={questions}
        onImport={handleImportQuestions}
      />

      <ExportPdfModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        config={printConfig}
        onChangeConfig={setPrintConfig}
        categories={categories}
        currentViewCount={filteredQuestions.length}
        currentViewLabel={viewHeading}
        totalCount={questions.length}
        bookmarkedCount={totalBookmarked}
        resolvedExportCount={exportQuestions.length}
        onTriggerPrint={handleTriggerPrint}
      />

      {/* Non-blocking Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg border border-slate-800 dark:border-slate-200 print:hidden"
        >
          {toastMessage}
        </div>
      )}

      {/* Print-Only PDF Study Sheet */}
      <PrintStudySheet questions={exportQuestions} config={printConfig} />
    </>
  );
}
