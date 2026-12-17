import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Download, FileJson, Sparkles, Upload, X } from 'lucide-react';
import { InterviewQuestion } from '../types/interview';
import {
  AI_QUESTION_BANK_PROMPT,
  parseAndNormalizeQuestionsJson,
  SAMPLE_JSON_TEMPLATES,
  serializeToCategoryJson,
} from '../utils/jsonNormalizer';

interface ImportJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentQuestions: InterviewQuestion[];
  onImport: (questions: InterviewQuestion[], mode: 'replace' | 'merge') => Promise<void> | void;
}

export const ImportJsonModal: React.FC<ImportJsonModalProps> = ({
  isOpen,
  onClose,
  currentQuestions,
  onImport,
}) => {
  const [activeTab, setActiveTab] = useState<'input' | 'format'>('input');
  const [rawText, setRawText] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [autoSaveOnDrop, setAutoSaveOnDrop] = useState(true);
  const [droppedFileName, setDroppedFileName] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const validation = useMemo(() => {
    if (!rawText.trim()) {
      return { status: 'empty' as const };
    }
    try {
      const result = parseAndNormalizeQuestionsJson(rawText);
      return { status: 'valid' as const, result };
    } catch (err) {
      return {
        status: 'error' as const,
        message: err instanceof Error ? err.message : 'Unable to parse JSON.',
      };
    }
  }, [rawText]);

  if (!isOpen) return null;

  const handleFile = (file: File) => {
    setDroppedFileName(file.name);
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const content = reader.result;
        setRawText(content);
        setActiveTab('input');

        if (autoSaveOnDrop) {
          try {
            const result = parseAndNormalizeQuestionsJson(content);
            setIsSaving(true);
            await onImport(result.questions, importMode);
            setRawText('');
            setDroppedFileName(null);
            onClose();
          } catch {
            // Keep modal open so validation feedback is shown
          } finally {
            setIsSaving(false);
          }
        }
      }
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleSubmit = async () => {
    if (validation.status !== 'valid' || isSaving) return;
    setIsSaving(true);
    try {
      await onImport(validation.result.questions, importMode);
      setRawText('');
      setDroppedFileName(null);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadTemplateJson = () => {
    const blob = new Blob([SAMPLE_JSON_TEMPLATES.groupedByCategory], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'question-bank-template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCurrentJson = () => {
    const json = serializeToCategoryJson(currentQuestions);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interview-questions.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyTemplate = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px] print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="import-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Import Questions JSON
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Upload a .json file or paste your category-grouped or array question bank.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('input')}
              className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'input'
                  ? 'border-blue-600 text-blue-600 dark:border-sky-400 dark:text-sky-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Paste or Upload
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('format')}
              className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'format'
                  ? 'border-blue-600 text-blue-600 dark:border-sky-400 dark:text-sky-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Template &amp; AI Prompt
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleDownloadTemplateJson}
              className="pb-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-sky-400 dark:hover:text-sky-300 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template .json</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCurrentJson}
              className="pb-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export current</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeTab === 'input' ? (
            <>
              {/* Drag & Drop File Upload */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-lg border border-dashed p-4 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/60 dark:border-sky-400 dark:bg-sky-950/30'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
                  <FileJson className="w-5 h-5 text-slate-400 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-300">
                    {droppedFileName ? (
                      <>
                        Loaded <code className="font-mono text-xs">{droppedFileName}</code> — drop another{' '}
                        <code className="font-mono text-xs">.json</code> file, or
                      </>
                    ) : (
                      <>
                        Drop a <code className="font-mono text-xs">.json</code> file here to parse &amp; save to DB, or
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Browse file
                  </button>
                </div>
                <label className="mt-2.5 inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSaveOnDrop}
                    onChange={(e) => setAutoSaveOnDrop(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700"
                  />
                  <span>Automatically save valid uploaded files to Postgres database</span>
                </label>
              </div>

              {/* Raw JSON Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="json-paste-input"
                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    JSON Content
                  </label>
                  <button
                    type="button"
                    onClick={() => setRawText(SAMPLE_JSON_TEMPLATES.groupedByCategory)}
                    className="text-xs text-blue-600 hover:text-blue-700 dark:text-sky-400 dark:hover:text-sky-300"
                  >
                    Insert example JSON
                  </button>
                </div>
                <textarea
                  id="json-paste-input"
                  rows={9}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  spellCheck={false}
                  placeholder={`{\n  "HTML": [\n    {\n      "question": "What is semantic HTML?",\n      "answer": "Semantic HTML uses tags that clearly describe their meaning..."\n    }\n  ]\n}`}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600/25 dark:focus:ring-sky-400/30 focus:border-blue-600 dark:focus:border-sky-400"
                />
              </div>

              {/* Validation Feedback */}
              {validation.status === 'error' && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{validation.message}</span>
                </div>
              )}

              {validation.status === 'valid' && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-300">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium">
                      Parsed {validation.result.questions.length}{' '}
                      {validation.result.questions.length === 1 ? 'question' : 'questions'}
                    </span>{' '}
                    across {validation.result.categoriesFound.length}{' '}
                    {validation.result.categoriesFound.length === 1 ? 'category' : 'categories'} (
                    {validation.result.categoriesFound.join(', ')}).
                    {validation.result.skippedCount > 0 && (
                      <span className="block mt-0.5 text-emerald-700/80 dark:text-emerald-400/80">
                        Skipped {validation.result.skippedCount} incomplete entries missing question
                        or answer fields.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Replace vs Merge Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Import behavior
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      importMode === 'replace'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Replace current bank
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('merge')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      importMode === 'merge'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Merge with existing
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5 text-sm text-slate-600 dark:text-slate-300">
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Use the AI prompt below to generate a valid <code className="font-mono">.json</code> file,
                then drag &amp; drop it into the upload area to parse and save it to Neon Postgres.
                Optional fields: <code className="font-mono">difficulty</code> (Beginner, Intermediate,
                Advanced), <code className="font-mono">tags</code>,{' '}
                <code className="font-mono">code</code>, and{' '}
                <code className="font-mono">codeLanguage</code>.
              </p>

              {/* AI Generation Prompt */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                    <span>AI Prompt to Generate Question Bank JSON</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyTemplate('ai-prompt', AI_QUESTION_BANK_PROMPT)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    {copiedKey === 'ai-prompt' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === 'ai-prompt' ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto border border-slate-800 whitespace-pre-wrap">
                  <code>{AI_QUESTION_BANK_PROMPT}</code>
                </pre>
              </div>

              {/* Format 1 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Option A: Grouped by Category Object
                  </h3>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRawText(SAMPLE_JSON_TEMPLATES.groupedByCategory);
                        setActiveTab('input');
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 dark:text-sky-400"
                    >
                      Load into editor
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyTemplate('grouped', SAMPLE_JSON_TEMPLATES.groupedByCategory)
                      }
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      {copiedKey === 'grouped' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'grouped' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto border border-slate-800">
                  <code>{SAMPLE_JSON_TEMPLATES.groupedByCategory}</code>
                </pre>
              </div>

              {/* Format 2 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Option B: Flat Question Array
                  </h3>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRawText(SAMPLE_JSON_TEMPLATES.flatArray);
                        setActiveTab('input');
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 dark:text-sky-400"
                    >
                      Load into editor
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyTemplate('flat', SAMPLE_JSON_TEMPLATES.flatArray)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      {copiedKey === 'flat' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'flat' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto border border-slate-800">
                  <code>{SAMPLE_JSON_TEMPLATES.flatArray}</code>
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-900/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={validation.status !== 'valid' || isSaving}
            onClick={handleSubmit}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:pointer-events-none dark:bg-sky-500 dark:hover:bg-sky-400 text-xs sm:text-sm font-medium text-white dark:text-slate-950 transition-colors"
          >
            {isSaving
              ? 'Saving to Database...'
              : importMode === 'replace'
                ? 'Import & Save to Database'
                : 'Merge & Save to Database'}
          </button>
        </div>
      </div>
    </div>
  );
};
