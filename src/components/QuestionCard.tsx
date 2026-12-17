import React, { useState } from 'react';
import { Bookmark, Check, CheckCircle2, ChevronDown, Copy } from 'lucide-react';
import { InterviewQuestion } from '../types/interview';

interface QuestionCardProps {
  question: InterviewQuestion;
  index: number;
  isRevealed: boolean;
  isBookmarked: boolean;
  isMastered: boolean;
  onToggleReveal: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onToggleMastered: (id: string) => void;
  onSelectCategory: (category: string) => void;
}

function renderFormattedText(text: string): React.ReactNode {
  const paragraphs = text.split(/\n{2,}/);
  return paragraphs.map((paragraph, pIdx) => {
    const tokens = paragraph.split(/(`[^`]+`)/g);
    return (
      <p key={pIdx} className={pIdx > 0 ? 'mt-3' : undefined}>
        {tokens.map((token, tIdx) => {
          if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
            return (
              <code
                key={tIdx}
                className="font-mono text-[13px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-sky-200 border border-slate-200/70 dark:border-slate-700/70"
              >
                {token.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={tIdx}>{token}</React.Fragment>;
        })}
      </p>
    );
  });
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  isRevealed,
  isBookmarked,
  isMastered,
  onToggleReveal,
  onToggleBookmark,
  onToggleMastered,
  onSelectCategory,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async () => {
    if (!question.code) return;
    try {
      await navigator.clipboard.writeText(question.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored silently in restricted contexts
    }
  };

  const formattedNumber = String(index + 1).padStart(2, '0');

  return (
    <article
      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 transition-colors duration-150"
    >
      {/* Clean Unboxed Metadata Line (Zero-Pill Rule) */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
            {formattedNumber}
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onSelectCategory(question.category)}
            className="font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 hover:underline transition-colors"
          >
            {question.category}
          </button>
          <span aria-hidden="true">·</span>
          <span>{question.difficulty}</span>
          {question.tags.length > 0 && (
            <>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
                {question.tags.slice(0, 3).join(' · ')}
              </span>
            </>
          )}
        </div>

        {isMastered && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mastered</span>
          </span>
        )}
      </div>

      {/* Question Prompt */}
      <h2 className="font-display text-[17px] sm:text-[18px] font-semibold leading-snug text-slate-900 dark:text-slate-100 dark:tracking-[0.005em]">
        <button
          type="button"
          onClick={() => onToggleReveal(question.id)}
          aria-expanded={isRevealed}
          className="text-left w-full hover:text-blue-700 dark:hover:text-sky-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 rounded"
        >
          {question.question}
        </button>
      </h2>

      {/* Action Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onToggleReveal(question.id)}
          aria-expanded={isRevealed}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 ${
            isRevealed
              ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
              : 'bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-sky-950/70 dark:text-sky-300 dark:hover:bg-sky-900/70'
          }`}
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${
              isRevealed ? 'rotate-180' : ''
            }`}
          />
          <span>{isRevealed ? 'Hide answer' : 'Show answer'}</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleBookmark(question.id)}
            aria-pressed={isBookmarked}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleMastered(question.id)}
            aria-pressed={isMastered}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 ${
              isMastered
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isMastered ? 'Mastered' : 'Mark mastered'}</span>
          </button>
        </div>
      </div>

      {/* Answer Drawer */}
      {isRevealed && (
        <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="text-[15px] leading-[1.68] text-slate-700 dark:text-slate-300 max-w-[74ch]">
            {renderFormattedText(question.answer)}
          </div>

          {question.code && (
            <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
              <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800">
                <span className="font-mono text-xs text-slate-400">
                  {question.codeLanguage || 'code'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono text-slate-100">
                <code>{question.code}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
