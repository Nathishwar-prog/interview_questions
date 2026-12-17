# PrepDocs — JSON Interview Question Bank & Study Workspace

A clean, developer-docs-inspired web workspace for organizing, searching, studying, and exporting JSON-formatted technical interview questions by category, complete with light/dark mode, revealable answers, bookmarking, mastery tracking, and printable PDF study sheets.

## User Review & Critical Decisions

> [!IMPORTANT]
> All core workflow and visual preferences from your clarifying answers are locked in below. Review the plan and select **Proceed** to begin building, or request adjustments before implementation.

- **Question Bank Source (Confirmed)**: Launches with a preloaded, multi-category sample interview bank (HTML, CSS, JavaScript, React, TypeScript) plus a dedicated **Import JSON** modal supporting file upload, raw paste, flexible JSON normalization, and merge/replace modes.
- **Layout Architecture (Confirmed)**: Clean developer documentation layout featuring a fixed left category sidebar (`260px` on desktop, slide-over drawer on mobile), contextual top bar with search and primary actions, and a focused single-column reading canvas (`max-w-4xl`).
- **Offline Export (Confirmed)**: First-class **Printable PDF Study Sheet** modal with configurable scope (Current View, Specific Category, Bookmarked Only, or Full Bank) and study mode (Full Q&A Sheet vs. Self-Test Questions Only), powered by dedicated `@media print` page-break typography.
- **Study Helpers (Confirmed)**: Per-question reveal/hide answer toggles (plus global Reveal All / Hide All), bookmarking, mastered checkboxes, and tabular progress counts per category persisted in `localStorage`.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms raw JSON question-and-answer datasets into an interactive, category-driven technical study guide. Clicking any category (such as **HTML**) immediately scopes the reading canvas to that topic, while instant search and difficulty/status filters narrow down specific concepts in milliseconds.
- **Target Audience / Persona**: Software engineers, frontend/full-stack candidates, and educators preparing for technical interviews who maintain personal or team question banks in JSON and want a distraction-free interface for active recall and offline PDF review.
- **Key Value**: Eliminates friction between maintaining structured JSON data and actively studying it—combining instant category navigation, active-recall answer hiding, local progress persistence, and clean printable handouts in one cohesive tool.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **First Load & Category Browsing**: The user lands directly in the populated documentation workspace. The left sidebar lists **All Questions**, **Bookmarked**, and dynamic categories (e.g., `HTML`, `CSS`, `JavaScript`, `React`, `TypeScript`) with tabular question counts and mastery progress. Clicking **HTML** updates the breadcrumb/heading and renders HTML questions immediately.
  2. **Search, Filter & Active Recall**: Typing in the top search bar filters questions across titles, answers, and tags in real time. Segmented filter controls allow filtering by difficulty (`All`, `Beginner`, `Intermediate`, `Advanced`) and study status (`All`, `Unmastered`, `Mastered`, `Bookmarked`). Each question card leads with its question text, subtle unboxed metadata (`HTML · Intermediate`), bookmark/mastered toggles, and a **Show Answer** button (or global **Reveal All** toggle) that smoothly reveals structured prose and formatted code blocks.
  3. **Custom JSON Import**: Clicking **Import JSON** opens a clean modal where users can upload a `.json` file, drag-and-drop, or paste JSON directly. A **View Expected Formats** tab shows copyable examples (supporting both `{ "HTML": [{ "question": "...", "answer": "..." }] }` object-grouped and flat `[{ "category": "HTML", ... }]` array schemas) with instant validation feedback before merging or replacing the current bank.
  4. **Light / Dark Mode Switching**: A crisp theme toggle switches between light paper mode and low-glare slate dark mode, persisting the choice in `localStorage` and honoring system preference on first visit.
  5. **Printable PDF Study Sheet**: Clicking **Export PDF** opens a configuration sheet to pick Scope and Answer Visibility (Study Guide with Answers vs. Practice Quiz with Answers Hidden), then triggers `window.print()` with a dedicated print stylesheet that hides navigation chrome and formats clean, page-break-safe study sheets.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Crisp developer documentation aesthetic inspired by modern technical references—high signal-to-noise ratio, generous whitespace, hairline dividers, and zero ornamental clutter or pill-badge noise.
  - *Color Palette & Mood*:
    - **Light Mode**: Dominant crisp white canvas (`#FFFFFF`), subtle cool-slate sidebar surface (`#F8FAFC`), `1px` hairline borders (`#E2E8F0`), deep ink typography (`#0F172A`), muted metadata (`#64748B`), and a focused cobalt-blue interactive accent (`#2563EB`) strictly reserved for active category indicators, primary buttons, and focus rings.
    - **Dark Mode**: Deep cool-slate canvas (`#0B1120`), elevated sidebar/card surface (`#111827`), subtle borders (`#1E293B`), crisp off-white reading text (`#F1F5F9`), muted slate metadata (`#94A3B8`), and luminous sky-blue accent (`#38BDF8` / `#3B82F6`).
    - **Semantic States**: Emerald (`#16A34A` / `#22C55E`) paired with a checkmark icon and text label for *Mastered*; Amber (`#D97706` / `#F59E0B`) paired with a bookmark icon for *Saved*; Crimson (`#DC2626`) for JSON validation errors.
  - *Typography & Hierarchy*:
    - **Display & Headings**: `Plus Jakarta Sans` (SemiBold 600, `text-wrap: balance`) for sidebar brand title, category headers, and question headings.
    - **Body Prose**: `DM Sans` (Regular 400 / Medium 500, `15px–16px`, `1.65` line-height, `65ch–75ch` reading measure) for comfortable long-form answer reading.
    - **Code & Tabular Metrics**: `JetBrains Mono` with `tabular-nums` for inline code, answer code blocks, and sidebar/header question counters.
  - *Component Styling & Layout*:
    - `260px` fixed left sidebar + top utility bar (`h-16`) + scrollable reading canvas (`max-w-4xl mx-auto`).
    - Flat, single-elevation question containers separated by subtle `1px` borders and generous `16px–24px` spacing—no nested cards-within-cards, no thick left accent stripes, and no pill capsules around static tags/categories (rendered instead as clean inline text separated by `·`).

- **Interactive Feedback & Motion**:
  - Instant client-side filtering with zero loading lag; smooth `150ms` opacity/transform transitions on answer reveal, drawer opening, and theme toggles.
  - Clear empty states when a search query matches zero questions (with a one-click **Reset Filters** button) and inline line/syntax error messages when pasted JSON is malformed.
  - Subtle non-blocking confirmation toast when JSON sets are imported or study progress is reset.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Flexible JSON Schema Normalization**
  - *Chosen Approach*: Accept multiple common JSON structures automatically (category-keyed dictionaries like `{ "HTML": [{ "question": "...", "answer": "..." }] }`, flat arrays `[{ "category": "HTML", "question": "...", "answer": "..." }]`, and nested `{ "categories": [...] }`), normalizing optional fields (`difficulty`, `code`, `tags`, `id`) seamlessly.
  - *Why*: Users bringing their own interview JSON rarely match one rigid schema verbatim; tolerant normalization prevents frustrating import errors while keeping the format predictable.
  - *Alternatives Considered*: Enforcing a single strict schema—rejected because it forces users to rewrite existing JSON notes before previewing them.

- **Decision 2: Client-Side `localStorage` Persistence**
  - *Chosen Approach*: Store the active question dataset, bookmarks, mastered IDs, and light/dark theme preference locally in `localStorage` with a one-click **Restore Default Sample Bank** option.
  - *Why*: Matches a personal/offline-first study workflow with zero sign-up friction, instant load speeds, and complete privacy for personal interview prep notes.
  - *Alternatives Considered*: Cloud database & user accounts—unnecessary overhead since multi-device sync and collaborative accounts were not requested.

- **Decision 3: Print-Native PDF Study Sheet Generation**
  - *Chosen Approach*: Use a dedicated print-mode DOM container + `@media print` CSS rules (`break-inside: avoid` on question blocks, clean monochrome/high-contrast ink formatting, optional answer suppression for self-testing) invoked via an Export PDF modal.
  - *Why*: Produces crisp, selectable vector text PDFs with exact pagination and code block legibility across browsers without bloating bundle size with heavy PDF canvas rasterizers.
  - *Alternatives Considered*: Client-side HTML-to-canvas image PDF libraries—rejected because rasterized PDFs produce blurry text, cut off code blocks across page breaks, and lack searchable text.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Browser LocalStorage                              │
│  [Question Bank JSON]   [Mastered IDs]   [Bookmarked IDs]   [Theme Mode]  │
└───────────────┬───────────────────────────────┬───────────────────────────┘
                │ (Hydrate & Sync)              │ (Read/Write Preferences)
                ▼                               ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                       App Workspace State Container                       │
│  • Active Category / Smart View (All, Bookmarked, To Review, HTML, ...)   │
│  • Search Query, Difficulty Filter, Status Filter, Global Reveal State    │
│  • Modal States (Import JSON Modal, Export PDF Modal)                     │
└───────┬───────────────────────────┬───────────────────────────┬───────────┘
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
│ Category Sidebar  │   │  Top Bar & Filter     │   │  Question Reading     │
│                   │   │  Toolbar              │   │  Canvas               │
│ • Smart Views     │   │ • Instant Search      │   │ • Category Header &   │
│ • Category List   │   │ • Difficulty & Status │   │   Mastery Progress    │
│   + Counts        │   │   Segmented Controls  │   │ • Question Cards      │
│ • Mastery Summary │   │ • Reveal All Toggle   │   │   - Show/Hide Answer  │
│ • Mobile Drawer   │   │ • Theme Switch        │   │   - Bookmark / Master │
└───────────────────┘   │ • Import / Export CTA │   │   - Formatted Code    │
                        └───────────────────────┘   └───────────┬───────────┘
                                                                │
                                                                ▼
                                                    ┌───────────────────────┐
                                                    │  Print PDF Study View │
                                                    │  (@media print sheet) │
                                                    └───────────────────────┘
```

- **Data Model & State**:
  - **Normalized Question Item**: `{ id: string, category: string, question: string, answer: string, code?: string, codeLanguage?: string, difficulty?: 'Beginner' | 'Intermediate' | 'Advanced', tags?: string[] }`.
  - **Study Progress State**: `masteredIds: Set<string>`, `bookmarkedIds: Set<string>`, `revealedIds: Set<string>`, plus `revealAll: boolean`.
  - **Derived Selectors**: Category summaries (`name`, `totalCount`, `masteredCount`) computed dynamically from the loaded question bank so any newly imported JSON category (e.g., `HTML`, `System Design`, `SQL`) automatically populates the sidebar.

- **Interactive Component & State Mapping**:
  - **Category Sidebar**: Clicking a category sets `activeCategory`, clears mobile drawer open state, and scrolls the reading canvas to the top.
  - **Search & Segmented Filter Bar**: Controlled search input updates `searchQuery` immediately (with clear button & `/` keyboard shortcut); segmented buttons toggle `difficultyFilter` and `statusFilter`.
  - **Question Card**: Clicking the question header or **Show Answer** button toggles membership in `revealedIds`; clicking **Bookmark** or **Mark Mastered** persists immediately to `localStorage` and updates sidebar mastery counters.
  - **Import JSON Modal**: Parses uploaded `.json` file or pasted text via a defensive normalizer, displays clear item/category previews or line-aware JSON errors, and supports **Replace Current Bank** or **Merge with Existing**.
  - **Export PDF Modal**: Updates print configuration (`scope`, `includeAnswers`, `includeCode`), renders the clean print-only study document container, and invokes `window.print()`.
