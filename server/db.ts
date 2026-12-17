import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import { SAMPLE_QUESTIONS } from '../src/data/sampleQuestions.ts';
import type { DifficultyLevel, InterviewQuestion } from '../src/types/interview.ts';

// Load .env.local first (written by `neon deploy`), then .env as fallback.
const envLocalPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    'DATABASE_URL is not set. Run `neon deploy` or `neon env pull` to populate .env.local.'
  );
}

/**
 * Shared node-postgres connection pool using the pooled Neon DATABASE_URL.
 */
export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

interface QuestionRow {
  id: string;
  category: string;
  question: string;
  answer: string;
  code: string | null;
  code_language: string | null;
  difficulty: DifficultyLevel;
  tags: string[] | string;
}

function mapRowToQuestion(row: QuestionRow): InterviewQuestion {
  const tags = Array.isArray(row.tags)
    ? row.tags
    : typeof row.tags === 'string'
      ? (JSON.parse(row.tags) as string[])
      : [];

  return {
    id: row.id,
    category: row.category,
    question: row.question,
    answer: row.answer,
    ...(row.code ? { code: row.code } : {}),
    ...(row.code_language ? { codeLanguage: row.code_language } : {}),
    difficulty: row.difficulty,
    tags,
  };
}

let initialized = false;

/**
 * Ensures database tables exist and seeds the default sample questions on first run.
 */
export async function ensureDatabaseReady(): Promise<void> {
  if (initialized) return;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS interview_questions (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        code TEXT,
        code_language TEXT,
        difficulty TEXT NOT NULL,
        tags JSONB NOT NULL DEFAULT '[]'::jsonb,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS question_progress (
        question_id TEXT PRIMARY KEY REFERENCES interview_questions(id) ON DELETE CASCADE,
        is_mastered BOOLEAN NOT NULL DEFAULT FALSE,
        is_bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const countResult = await client.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM interview_questions'
    );
    const questionCount = Number(countResult.rows[0]?.count ?? '0');

    const settingResult = await client.query<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = 'is_custom_bank'"
    );
    const hasCustomFlag = settingResult.rows.length > 0;

    if (questionCount === 0 && !hasCustomFlag) {
      await insertQuestions(client, SAMPLE_QUESTIONS, 0);
      await client.query(
        `INSERT INTO app_settings (key, value)
         VALUES ('is_custom_bank', 'false')
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`
      );
    }

    await client.query('COMMIT');
    initialized = true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function insertQuestions(
  client: import('pg').PoolClient,
  questions: InterviewQuestion[],
  startOrder: number
): Promise<void> {
  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i];
    await client.query(
      `INSERT INTO interview_questions (
        id, category, question, answer, code, code_language, difficulty, tags, sort_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
      ON CONFLICT (id) DO UPDATE SET
        category = EXCLUDED.category,
        question = EXCLUDED.question,
        answer = EXCLUDED.answer,
        code = EXCLUDED.code,
        code_language = EXCLUDED.code_language,
        difficulty = EXCLUDED.difficulty,
        tags = EXCLUDED.tags,
        sort_order = EXCLUDED.sort_order`,
      [
        q.id,
        q.category,
        q.question,
        q.answer,
        q.code ?? null,
        q.codeLanguage ?? null,
        q.difficulty,
        JSON.stringify(q.tags ?? []),
        startOrder + i,
      ]
    );
  }
}

export interface PersistedAppState {
  questions: InterviewQuestion[];
  isCustomBank: boolean;
  masteredIds: string[];
  bookmarkedIds: string[];
}

export async function getAppState(): Promise<PersistedAppState> {
  await ensureDatabaseReady();

  const [questionsRes, progressRes, settingRes] = await Promise.all([
    pool.query<QuestionRow>(
      `SELECT id, category, question, answer, code, code_language, difficulty, tags
       FROM interview_questions
       ORDER BY sort_order ASC, created_at ASC`
    ),
    pool.query<{ question_id: string; is_mastered: boolean; is_bookmarked: boolean }>(
      `SELECT question_id, is_mastered, is_bookmarked
       FROM question_progress
       WHERE is_mastered = TRUE OR is_bookmarked = TRUE`
    ),
    pool.query<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = 'is_custom_bank'"
    ),
  ]);

  const masteredIds: string[] = [];
  const bookmarkedIds: string[] = [];
  for (const row of progressRes.rows) {
    if (row.is_mastered) masteredIds.push(row.question_id);
    if (row.is_bookmarked) bookmarkedIds.push(row.question_id);
  }

  return {
    questions: questionsRes.rows.map(mapRowToQuestion),
    isCustomBank: settingRes.rows[0]?.value === 'true',
    masteredIds,
    bookmarkedIds,
  };
}

export async function saveImportedQuestions(
  imported: InterviewQuestion[],
  mode: 'replace' | 'merge'
): Promise<{ questions: InterviewQuestion[]; isCustomBank: boolean }> {
  await ensureDatabaseReady();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    if (mode === 'replace') {
      await client.query('DELETE FROM interview_questions');
      await insertQuestions(client, imported, 0);
    } else {
      const existingRes = await client.query<{ id: string; max_order: number | null }>(
        'SELECT id, MAX(sort_order) OVER () AS max_order FROM interview_questions'
      );
      const existingIds = new Set(existingRes.rows.map((r) => r.id));
      const nextOrder = (existingRes.rows[0]?.max_order ?? -1) + 1;

      const additions = imported.map((q, idx) => {
        if (!existingIds.has(q.id)) return q;
        return { ...q, id: `${q.id}_merged_${Date.now()}_${idx}` };
      });

      await insertQuestions(client, additions, nextOrder);
    }

    await client.query(
      `INSERT INTO app_settings (key, value)
       VALUES ('is_custom_bank', 'true')
       ON CONFLICT (key) DO UPDATE SET value = 'true', updated_at = NOW()`
    );

    const updatedRes = await client.query<QuestionRow>(
      `SELECT id, category, question, answer, code, code_language, difficulty, tags
       FROM interview_questions
       ORDER BY sort_order ASC, created_at ASC`
    );

    await client.query('COMMIT');
    return {
      questions: updatedRes.rows.map(mapRowToQuestion),
      isCustomBank: true,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function restoreSampleQuestions(): Promise<PersistedAppState> {
  await ensureDatabaseReady();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM interview_questions');
    await insertQuestions(client, SAMPLE_QUESTIONS, 0);
    await client.query(
      `INSERT INTO app_settings (key, value)
       VALUES ('is_custom_bank', 'false')
       ON CONFLICT (key) DO UPDATE SET value = 'false', updated_at = NOW()`
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return getAppState();
}

export async function toggleProgressFlag(
  questionId: string,
  field: 'is_mastered' | 'is_bookmarked'
): Promise<{ questionId: string; value: boolean }> {
  await ensureDatabaseReady();

  const result = await pool.query<{ value: boolean }>(
    `INSERT INTO question_progress (question_id, ${field})
     VALUES ($1, TRUE)
     ON CONFLICT (question_id) DO UPDATE
       SET ${field} = NOT question_progress.${field},
           updated_at = NOW()
     RETURNING ${field} AS value`,
    [questionId]
  );

  return {
    questionId,
    value: Boolean(result.rows[0]?.value),
  };
}

export async function resetMasteredProgress(): Promise<void> {
  await ensureDatabaseReady();
  await pool.query(
    'UPDATE question_progress SET is_mastered = FALSE, updated_at = NOW() WHERE is_mastered = TRUE'
  );
}
