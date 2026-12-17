import React from 'react';
import { InterviewQuestion, PrintConfig } from '../types/interview';

interface PrintStudySheetProps {
  questions: InterviewQuestion[];
  config: PrintConfig;
}

export const PrintStudySheet: React.FC<PrintStudySheetProps> = ({ questions, config }) => {
  // Group questions by category preserving appearance order
  const grouped = questions.reduce<Array<{ category: string; items: InterviewQuestion[] }>>(
    (acc, q) => {
      const existing = acc.find((g) => g.category === q.category);
      if (existing) {
        existing.items.push(q);
      } else {
        acc.push({ category: q.category, items: [q] });
      }
      return acc;
    },
    []
  );

  const exportDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div id="print-study-sheet" className="hidden print:block bg-white text-slate-900">
      {/* Document Header */}
      <header className="pb-4 mb-6 border-b border-slate-300">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {config.title.trim() || 'Interview Study Sheet'}
          </h1>
          <span className="font-mono text-xs text-slate-500">PrepDocs · {exportDate}</span>
        </div>
        <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
          {questions.length} {questions.length === 1 ? 'question' : 'questions'} ·{' '}
          {grouped.length} {grouped.length === 1 ? 'category' : 'categories'} ·{' '}
          {config.answerMode === 'with-answers' ? 'Study Guide' : 'Self-Test Worksheet'}
        </p>
      </header>

      {/* Grouped Sections */}
      <div className="space-y-8">
        {grouped.map((group) => (
          <section key={group.category} className="space-y-4">
            <div className="pb-1.5 border-b border-slate-200 flex items-baseline justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                {group.category}
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {group.items.length}
              </span>
            </div>

            <div className="space-y-5">
              {group.items.map((item, idx) => (
                <article
                  key={item.id}
                  className="print-avoid-break pb-4 border-b border-slate-200/80 last:border-b-0"
                >
                  {config.includeMetadata && (
                    <div className="text-[10px] text-slate-500 mb-1 font-mono">
                      {String(idx + 1).padStart(2, '0')} · {item.difficulty}
                      {item.tags.length > 0 ? ` · ${item.tags.slice(0, 3).join(' · ')}` : ''}
                    </div>
                  )}

                  <h3 className="font-display text-[13px] font-semibold text-slate-900 leading-snug">
                    {!config.includeMetadata && (
                      <span className="font-mono text-slate-500 mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                    )}
                    {item.question}
                  </h3>

                  {config.answerMode === 'with-answers' ? (
                    <div className="mt-2 space-y-2">
                      <p className="text-[11px] leading-relaxed text-slate-700 whitespace-pre-line">
                        {item.answer}
                      </p>
                      {config.includeCode && item.code && (
                        <pre className="p-2.5 rounded border border-slate-300 bg-slate-50 text-[9.5px] leading-normal font-mono text-slate-900 overflow-x-hidden whitespace-pre-wrap">
                          <code>{item.code}</code>
                        </pre>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3 h-14 border-b border-dashed border-slate-300" />
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
