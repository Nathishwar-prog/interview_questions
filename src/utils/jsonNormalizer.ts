import { DifficultyLevel, InterviewQuestion, JsonImportResult } from '../types/interview';

function normalizeDifficulty(raw: unknown): DifficultyLevel {
  if (typeof raw !== 'string') return 'Intermediate';
  const val = raw.trim().toLowerCase();
  if (val === 'beginner' || val === 'easy' || val === 'basic' || val === 'junior') {
    return 'Beginner';
  }
  if (val === 'advanced' || val === 'hard' || val === 'senior' || val === 'expert') {
    return 'Advanced';
  }
  return 'Intermediate';
}

function normalizeTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
      .slice(0, 6);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);
  }
  return [];
}

function buildDeterministicId(category: string, question: string, index: number): string {
  const seed = `${category.toLowerCase()}::${question.toLowerCase().trim()}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `q_${(hash >>> 0).toString(36)}_${index}`;
}

function extractQuestionRecord(
  item: unknown,
  fallbackCategory: string,
  index: number
): InterviewQuestion | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;

  const rawQuestion = obj.question ?? obj.q ?? obj.title ?? obj.prompt;
  const rawAnswer = obj.answer ?? obj.a ?? obj.explanation ?? obj.solution;

  if (typeof rawQuestion !== 'string' || !rawQuestion.trim()) return null;
  if (typeof rawAnswer !== 'string' || !rawAnswer.trim()) return null;

  const rawCategory = obj.category ?? obj.topic ?? obj.subject ?? obj.section ?? fallbackCategory;
  const category =
    typeof rawCategory === 'string' && rawCategory.trim() ? rawCategory.trim() : 'General';

  const rawCode = obj.code ?? obj.snippet ?? obj.example;
  const code = typeof rawCode === 'string' && rawCode.trim() ? rawCode.trimEnd() : undefined;

  const rawCodeLang = obj.codeLanguage ?? obj.language ?? obj.lang;
  const codeLanguage =
    typeof rawCodeLang === 'string' && rawCodeLang.trim() ? rawCodeLang.trim().toLowerCase() : undefined;

  const rawId = obj.id;
  const id =
    typeof rawId === 'string' && rawId.trim()
      ? rawId.trim()
      : buildDeterministicId(category, rawQuestion, index);

  return {
    id,
    category,
    question: rawQuestion.trim(),
    answer: rawAnswer.trim(),
    code,
    codeLanguage,
    difficulty: normalizeDifficulty(obj.difficulty ?? obj.level),
    tags: normalizeTags(obj.tags ?? obj.keywords),
  };
}

function stripMarkdownCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = /^```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```\s*$/i.exec(trimmed);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

/**
 * Normalizes multiple common JSON structures into a uniform InterviewQuestion[] array:
 * 1) Category-keyed dictionary: { "HTML": [{ question, answer, ... }], "CSS": [...] }
 * 2) Flat array: [{ category: "HTML", question, answer, ... }]
 * 3) Wrapped object: { questions: [...] } or { categories: [{ name/category, questions: [...] }] }
 */
export function parseAndNormalizeQuestionsJson(rawJson: string): JsonImportResult {
  const trimmed = stripMarkdownCodeFences(rawJson);
  if (!trimmed) {
    throw new Error('JSON input is empty. Paste JSON or upload a .json file.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    throw new Error(`Invalid JSON syntax: ${message}`);
  }

  const normalized: InterviewQuestion[] = [];
  let skippedCount = 0;

  const pushRecord = (item: unknown, fallbackCategory: string) => {
    const record = extractQuestionRecord(item, fallbackCategory, normalized.length + skippedCount);
    if (record) {
      normalized.push(record);
    } else {
      skippedCount += 1;
    }
  };

  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      pushRecord(item, 'General');
    }
  } else if (parsed && typeof parsed === 'object') {
    const root = parsed as Record<string, unknown>;

    if (Array.isArray(root.questions)) {
      for (const item of root.questions) {
        pushRecord(item, typeof root.category === 'string' ? root.category : 'General');
      }
    } else if (Array.isArray(root.categories)) {
      for (const group of root.categories) {
        if (group && typeof group === 'object') {
          const groupObj = group as Record<string, unknown>;
          const groupName =
            typeof groupObj.name === 'string'
              ? groupObj.name
              : typeof groupObj.category === 'string'
                ? groupObj.category
                : 'General';
          const items = Array.isArray(groupObj.questions)
            ? groupObj.questions
            : Array.isArray(groupObj.items)
              ? groupObj.items
              : [];
          for (const item of items) {
            pushRecord(item, groupName);
          }
        }
      }
    } else {
      // Treat top-level keys as category names mapping to arrays of questions
      let matchedArrayKey = false;
      for (const [key, value] of Object.entries(root)) {
        if (Array.isArray(value)) {
          matchedArrayKey = true;
          for (const item of value) {
            pushRecord(item, key);
          }
        }
      }
      if (!matchedArrayKey) {
        // Check if single question object was pasted
        const single = extractQuestionRecord(root, 'General', 0);
        if (single) {
          normalized.push(single);
        }
      }
    }
  } else {
    throw new Error('Root JSON value must be an object or an array of questions.');
  }

  if (normalized.length === 0) {
    throw new Error(
      'No valid questions found. Each entry needs at least a "question" and "answer" field.'
    );
  }

  // Ensure unique IDs across the imported batch
  const seenIds = new Set<string>();
  const deduped = normalized.map((item, idx) => {
    let uniqueId = item.id;
    if (seenIds.has(uniqueId)) {
      uniqueId = `${item.id}_${idx}`;
    }
    seenIds.add(uniqueId);
    return { ...item, id: uniqueId };
  });

  const categoriesFound = Array.from(new Set(deduped.map((q) => q.category)));

  return {
    questions: deduped,
    categoriesFound,
    skippedCount,
  };
}

export function serializeToCategoryJson(questions: InterviewQuestion[]): string {
  const grouped: Record<string, Array<Omit<InterviewQuestion, 'id' | 'category'>>> = {};
  for (const q of questions) {
    if (!grouped[q.category]) {
      grouped[q.category] = [];
    }
    const entry: Omit<InterviewQuestion, 'id' | 'category'> = {
      question: q.question,
      answer: q.answer,
      difficulty: q.difficulty,
      tags: q.tags,
      ...(q.code ? { code: q.code } : {}),
      ...(q.codeLanguage ? { codeLanguage: q.codeLanguage } : {}),
    };
    grouped[q.category].push(entry);
  }
  return JSON.stringify(grouped, null, 2);
}

export const SAMPLE_JSON_TEMPLATES = {
  groupedByCategory: `{
  "HTML": [
    {
      "question": "What is the difference between defer and async on a script tag?",
      "answer": "Both download the script without blocking HTML parsing. async executes immediately once downloaded (potentially out of order), while defer waits until HTML parsing finishes and executes in document order before DOMContentLoaded.",
      "difficulty": "Intermediate",
      "tags": ["performance", "scripts"],
      "code": "<script defer src=\\"app.js\\"></script>\\n<script async src=\\"analytics.js\\"></script>",
      "codeLanguage": "html"
    }
  ],
  "CSS": [
    {
      "question": "How does box-sizing: border-box change element sizing?",
      "answer": "With border-box, an element's declared width and height include its content, padding, and border, preventing unexpected layout overflow when padding or borders are added.",
      "difficulty": "Beginner",
      "tags": ["layout", "box-model"]
    }
  ]
}`,
  flatArray: `[
  {
    "category": "HTML",
    "question": "Why should you prefer native semantic elements over generic div elements?",
    "answer": "Semantic tags like <main>, <nav>, <button>, and <article> provide built-in keyboard navigation, accessibility tree roles for screen readers, and clearer document structure for search engines.",
    "difficulty": "Beginner",
    "tags": ["accessibility", "semantics"]
  },
  {
    "category": "JavaScript",
    "question": "What is a closure in JavaScript?",
    "answer": "A closure is formed when a function retains access to variables from its outer lexical scope even after that outer function has finished executing.",
    "difficulty": "Intermediate",
    "tags": ["scope", "functions"]
  }
]`,
};

export const AI_QUESTION_BANK_PROMPT = `Generate an interview question bank as valid JSON only (no markdown explanation outside the JSON).

Topic: [INSERT TOPIC, e.g., React, TypeScript, System Design, SQL]
Count: [INSERT NUMBER, e.g., 15] questions grouped into clear categories.

Use this exact JSON structure (a top-level object where each key is a category name):
{
  "Category Name": [
    {
      "question": "Clear, specific interview question?",
      "answer": "Concise, accurate technical explanation.",
      "difficulty": "Beginner" | "Intermediate" | "Advanced",
      "tags": ["tag1", "tag2", "tag3"],
      "code": "optional short code snippet using \\n for newlines",
      "codeLanguage": "optional language like ts, js, sql, html, css, py"
    }
  ]
}

Rules:
1. Output strictly valid JSON (double quotes, escaped newlines \\n inside strings, no trailing commas).
2. Every item MUST include "question" and "answer" as non-empty strings.
3. "difficulty" MUST be one of: "Beginner", "Intermediate", or "Advanced".
4. "tags" MUST be an array of 1 to 6 short lowercase strings.
5. Include "code" and "codeLanguage" only when a code snippet adds clarity.`;
