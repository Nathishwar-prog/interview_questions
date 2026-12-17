# Question Bank JSON Format & AI Prompt Guide

Use this guide to generate your own interview question banks with any AI assistant (Gemini, ChatGPT, Claude, etc.) and upload them into the app via **Import JSON** (drag & drop or file picker). Uploaded questions are parsed, validated, and persisted to the **Neon Postgres** database.

---

## 1. Copy-Paste AI Prompt

Replace `[INSERT TOPIC]` and `[INSERT NUMBER]` with your topic and desired question count, then paste this prompt into your AI assistant:

```text
Generate an interview question bank as valid JSON only (no markdown explanation outside the JSON).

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
1. Output strictly valid JSON (double quotes, escaped newlines \n inside strings, no trailing commas).
2. Every item MUST include "question" and "answer" as non-empty strings.
3. "difficulty" MUST be one of: "Beginner", "Intermediate", or "Advanced".
4. "tags" MUST be an array of 1 to 6 short lowercase strings.
5. Include "code" and "codeLanguage" only when a code snippet adds clarity.
```

Save the generated output as a `.json` file (for example, `my-questions.json`), or copy the JSON directly.

---

## 2. JSON Schema & Field Reference

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `question` | `string` | **Yes** | The interview question text (aliases accepted: `q`, `title`, `prompt`). |
| `answer` | `string` | **Yes** | The detailed answer/explanation (aliases accepted: `a`, `explanation`, `solution`). |
| `difficulty` | `string` | No | `"Beginner"`, `"Intermediate"` (default), or `"Advanced"` (aliases like `easy`/`hard`/`junior`/`senior` are normalized). |
| `tags` | `string[]` | No | Up to 6 tags (comma-separated strings are also normalized). |
| `code` | `string` | No | Optional code example (`\n` for newlines). |
| `codeLanguage` | `string` | No | Optional language identifier (`js`, `ts`, `sql`, `html`, `css`, `py`, etc.). |
| `category` | `string` | No | Used in flat-array format (defaults to `"General"` if omitted). |
| `id` | `string` | No | Optional stable ID; auto-generated deterministically if omitted. |

---

## 3. Supported JSON Structures

### Format A: Category-Grouped Object (Recommended)

A starter template file is also included at [`question-bank-template.json`](./question-bank-template.json).

```json
{
  "HTML": [
    {
      "question": "What is the difference between defer and async on a script tag?",
      "answer": "Both download the script without blocking HTML parsing. async executes immediately once downloaded (potentially out of order), while defer waits until HTML parsing finishes and executes in document order before DOMContentLoaded.",
      "difficulty": "Intermediate",
      "tags": ["performance", "scripts"],
      "code": "<script defer src=\"app.js\"></script>\n<script async src=\"analytics.js\"></script>",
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
}
```

### Format B: Flat Array

```json
[
  {
    "category": "JavaScript",
    "question": "What is a closure in JavaScript?",
    "answer": "A closure is formed when a function retains access to variables from its outer lexical scope even after that outer function has finished executing.",
    "difficulty": "Intermediate",
    "tags": ["scope", "functions"]
  }
]
```

---

## 4. Uploading & Saving to Neon Postgres

1. Open the app and click **Import JSON** in the top bar.
2. **Drag and drop** your `.json` file onto the dropzone (or click **Browse file**).
3. Verify the green validation summary (`Parsed X questions across Y categories`).
4. Choose **Replace current bank** or **Merge with existing**.
5. Click **Import & Save to Database** — the app calls `PUT /api/questions`, which writes the normalized questions to Lakebase Postgres (`interview_questions` and `app_settings` tables) so they persist across reloads.
