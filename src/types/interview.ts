export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  answer: string;
  code?: string;
  codeLanguage?: string;
  difficulty: DifficultyLevel;
  tags: string[];
}

export type DifficultyFilter = 'All' | DifficultyLevel;
export type StatusFilter = 'All' | 'To Review' | 'Mastered' | 'Bookmarked';

export type SidebarSelection =
  | { type: 'all' }
  | { type: 'bookmarked' }
  | { type: 'to-review' }
  | { type: 'category'; category: string };

export interface CategorySummary {
  name: string;
  totalCount: number;
  masteredCount: number;
  bookmarkedCount: number;
}

export type PrintScope = 'current-view' | 'all' | 'bookmarked' | 'category';
export type PrintAnswerMode = 'with-answers' | 'questions-only';

export interface PrintConfig {
  scope: PrintScope;
  selectedCategory: string;
  answerMode: PrintAnswerMode;
  includeCode: boolean;
  includeMetadata: boolean;
  title: string;
}

export interface JsonImportResult {
  questions: InterviewQuestion[];
  categoriesFound: string[];
  skippedCount: number;
}
