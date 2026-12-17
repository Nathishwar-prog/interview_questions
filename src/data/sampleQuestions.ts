import { InterviewQuestion } from '../types/interview';

export const SAMPLE_QUESTIONS: InterviewQuestion[] = [
  // HTML
  {
    id: 'html-semantic-elements',
    category: 'HTML',
    question: 'Why are semantic HTML elements preferred over generic <div> and <span> containers?',
    answer:
      'Semantic elements such as <header>, <nav>, <main>, <article>, and <button> convey explicit structural meaning to browsers, screen readers, and search crawlers. They provide built-in keyboard focusability and implicit ARIA roles without requiring extra JavaScript or redundant attributes.',
    code: `<main>\n  <article>\n    <h1>Accessible Heading</h1>\n    <button type="button">Submit</button>\n  </article>\n</main>`,
    codeLanguage: 'html',
    difficulty: 'Beginner',
    tags: ['accessibility', 'semantics', 'seo'],
  },
  {
    id: 'html-defer-async',
    category: 'HTML',
    question: 'What is the difference between <script>, <script async>, and <script defer>?',
    answer:
      'A standard <script> pauses HTML parsing to fetch and execute immediately. <script async> downloads in parallel and executes as soon as it finishes, potentially interrupting parsing and running out of order—best for independent scripts like analytics. <script defer> downloads in parallel, waits until HTML parsing completes, and executes strictly in document order right before DOMContentLoaded.',
    code: `<script src="blocking.js"></script>\n<script async src="analytics.js"></script>\n<script defer src="vendor.js"></script>\n<script defer src="app.js"></script>`,
    codeLanguage: 'html',
    difficulty: 'Intermediate',
    tags: ['performance', 'critical-rendering-path'],
  },
  {
    id: 'html-aria-landmarks',
    category: 'HTML',
    question: 'When should you use ARIA attributes, and what is the First Rule of ARIA?',
    answer:
      'The First Rule of ARIA is: if you can use a native HTML element or attribute with the semantics and behavior you already need, use it instead of repurposing an element with ARIA. Reserve ARIA attributes (such as aria-expanded, aria-live, or aria-controls) for custom interactive widgets like tabs, comboboxes, or live status announcements that have no native HTML equivalent.',
    code: `<!-- Prefer native button over div with role="button" -->\n<button type="button" aria-expanded="false" aria-controls="faq-panel">\n  Toggle Answer\n</button>`,
    codeLanguage: 'html',
    difficulty: 'Intermediate',
    tags: ['aria', 'a11y', 'widgets'],
  },
  {
    id: 'html-responsive-images',
    category: 'HTML',
    question: 'How do srcset and <picture> solve different responsive image problems?',
    answer:
      'The srcset and sizes attributes on <img> handle resolution switching—letting the browser pick the optimal file size based on viewport width and device pixel ratio. The <picture> element handles art direction and format fallback, allowing you to serve cropped compositions for mobile vs. desktop or modern formats like AVIF/WebP with a JPEG fallback.',
    code: `<picture>\n  <source type="image/avif" srcset="hero.avif" />\n  <source media="(min-width: 768px)" srcset="hero-wide.jpg" />\n  <img src="hero-mobile.jpg" alt="Product overview" loading="lazy" />\n</picture>`,
    codeLanguage: 'html',
    difficulty: 'Intermediate',
    tags: ['media', 'responsive', 'performance'],
  },
  {
    id: 'html-data-attributes',
    category: 'HTML',
    question: 'How do data-* attributes work, and when should you avoid using them?',
    answer:
      'Custom data-* attributes store lightweight private metadata directly on HTML elements and are accessed in JavaScript via element.dataset (converting kebab-case to camelCase). Avoid storing sensitive information, large JSON payloads, or primary UI copy in data-* attributes, since they remain visible in the DOM and slower to query at scale than structured JS state.',
    code: `<li data-question-id="q_42" data-difficulty-level="intermediate">Item</li>\n<script>\n  const el = document.querySelector('li');\n  console.log(el.dataset.questionId); // "q_42"\n</script>`,
    codeLanguage: 'html',
    difficulty: 'Beginner',
    tags: ['dom', 'attributes'],
  },
  {
    id: 'html-shadow-dom',
    category: 'HTML',
    question: 'What is the Shadow DOM and how does it differ from the Light DOM?',
    answer:
      'The Light DOM is the regular DOM tree authored by a page or component consumer. The Shadow DOM is an encapsulated subtree attached to a host element via attachShadow(), scoping its internal markup and CSS styles so page-level stylesheets do not leak in and component styles do not leak out.',
    code: `const host = document.querySelector('#widget');\nconst shadow = host.attachShadow({ mode: 'open' });\nshadow.innerHTML = '<style>p { color: navy; }</style><p>Encapsulated</p>';`,
    codeLanguage: 'javascript',
    difficulty: 'Advanced',
    tags: ['web-components', 'dom', 'encapsulation'],
  },

  // CSS
  {
    id: 'css-box-sizing',
    category: 'CSS',
    question: 'How does box-sizing: border-box differ from content-box?',
    answer:
      'Under the default content-box, width and height apply strictly to the content box, meaning padding and borders add to the total rendered dimensions. Under border-box, declared width and height include content, padding, and borders, making grid and column math predictable.',
    code: `*, *::before, *::after {\n  box-sizing: border-box;\n}`,
    codeLanguage: 'css',
    difficulty: 'Beginner',
    tags: ['box-model', 'layout'],
  },
  {
    id: 'css-stacking-context',
    category: 'CSS',
    question: 'What creates a new CSS stacking context, and why can z-index fail to bring an element forward?',
    answer:
      'A stacking context is an isolated 3D layer along the z-axis. Elements with z-index inside one stacking context can never render above elements in a higher sibling stacking context regardless of how large their z-index is. Common triggers include position: relative/absolute/fixed with a non-auto z-index, opacity < 1, transform, filter, isolation: isolate, and flex/grid children with z-index.',
    code: `.parent-card {\n  isolation: isolate; /* Creates a clean local stacking context */\n}\n.child-badge {\n  position: relative;\n  z-index: 10;\n}`,
    codeLanguage: 'css',
    difficulty: 'Advanced',
    tags: ['z-index', 'rendering', 'stacking-context'],
  },
  {
    id: 'css-flexbox-vs-grid',
    category: 'CSS',
    question: 'When should you choose CSS Grid over Flexbox?',
    answer:
      'Flexbox excels at one-dimensional layouts where items distribute space along a single row or column based on content size (e.g., toolbars, nav bars, button rows). CSS Grid excels at two-dimensional layouts aligning both rows and columns simultaneously or enforcing strict track geometry regardless of content length.',
    code: `.sidebar-layout {\n  display: grid;\n  grid-template-columns: 260px minmax(0, 1fr);\n  gap: 24px;\n}`,
    codeLanguage: 'css',
    difficulty: 'Beginner',
    tags: ['flexbox', 'grid', 'layout'],
  },
  {
    id: 'css-specificity-layers',
    category: 'CSS',
    question: 'How is CSS specificity calculated, and how do @layer cascade layers interact with it?',
    answer:
      'Specificity is scored as a tuple (IDs, Classes/Attributes/Pseudo-classes, Elements/Pseudo-elements), with inline styles overriding author rules and !important inverting origin priority. With @layer, layer order takes precedence over selector specificity inside different layers—a simple selector in a later layer overrides a high-specificity selector in an earlier layer.',
    code: `@layer base, components;\n@layer base { #hero .title { color: gray; } }\n@layer components { .title { color: black; } } /* Wins */`,
    codeLanguage: 'css',
    difficulty: 'Intermediate',
    tags: ['cascade', 'specificity', 'architecture'],
  },
  {
    id: 'css-position-sticky',
    category: 'CSS',
    question: 'Why does position: sticky sometimes fail to stick?',
    answer:
      'position: sticky requires two conditions: an inset offset such as top: 0 must be specified, and no ancestor between the sticky element and its scroll container can have overflow: hidden, overflow: clip, or overflow: auto unless that ancestor itself is the scrolling container. Additionally, the sticky element only travels within the height of its parent container.',
    code: `.sticky-sidebar {\n  position: sticky;\n  top: 1.5rem;\n  align-self: start;\n}`,
    codeLanguage: 'css',
    difficulty: 'Intermediate',
    tags: ['positioning', 'scrolling'],
  },

  // JavaScript
  {
    id: 'js-event-loop',
    category: 'JavaScript',
    question: 'How do the Call Stack, Microtask Queue, and Macrotask Queue execute in the Event Loop?',
    answer:
      'JavaScript runs synchronous code on the single-threaded Call Stack until it empties. Before rendering or pulling the next macrotask (setTimeout, DOM events, I/O), the Event Loop drains the entire Microtask Queue (Promise.then/catch/finally, queueMicrotask, MutationObserver). Only once all microtasks finish does it move to the next macrotask.',
    code: `console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nconsole.log('4');\n// Output: 1, 4, 3, 2`,
    codeLanguage: 'javascript',
    difficulty: 'Intermediate',
    tags: ['event-loop', 'async', 'promises'],
  },
  {
    id: 'js-closures',
    category: 'JavaScript',
    question: 'What is a closure in JavaScript, and what are its practical use cases and memory pitfalls?',
    answer:
      'A closure is a function bundled together with references to its surrounding lexical environment. It lets an inner function access variables from an outer function even after the outer function has returned. Practical uses include private state encapsulation, memoization, and factory functions; pitfalls occur when long-lived closures inadvertently retain references to large DOM nodes or buffers.',
    code: `function createCounter(initial = 0) {\n  let count = initial;\n  return {\n    increment: () => ++count,\n    value: () => count,\n  };\n}`,
    codeLanguage: 'javascript',
    difficulty: 'Beginner',
    tags: ['closures', 'scope', 'memory'],
  },
  {
    id: 'js-debounce-throttle',
    category: 'JavaScript',
    question: 'What is the difference between debouncing and throttling?',
    answer:
      'Debouncing delays execution until a specified quiet period has elapsed since the last event—ideal for search inputs or resize-end recalculations. Throttling guarantees a function runs at most once every N milliseconds during continuous activity—ideal for scroll progress or pointer tracking.',
    code: `function debounce(fn, delay) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}`,
    codeLanguage: 'javascript',
    difficulty: 'Intermediate',
    tags: ['performance', 'events'],
  },
  {
    id: 'js-this-binding',
    category: 'JavaScript',
    question: 'How is the value of `this` determined in regular functions vs. arrow functions?',
    answer:
      'In regular functions, `this` is determined dynamically at call time by four rules in priority order: `new` binding, explicit binding (`call`/`apply`/`bind`), implicit method binding (`obj.fn()`), and default binding (`undefined` in strict mode). Arrow functions have no `this` binding of their own and instead lexically capture `this` from their enclosing scope.',
    code: `const timer = {\n  seconds: 10,\n  start() {\n    setTimeout(() => console.log(this.seconds), 100); // 10\n  },\n};`,
    codeLanguage: 'javascript',
    difficulty: 'Intermediate',
    tags: ['this', 'functions', 'es6'],
  },
  {
    id: 'js-promise-combinators',
    category: 'JavaScript',
    question: 'Compare Promise.all, Promise.allSettled, Promise.race, and Promise.any.',
    answer:
      'Promise.all resolves when every promise fulfills and rejects immediately on the first rejection. Promise.allSettled waits for every promise to finish and returns an array of { status, value | reason } objects without short-circuiting. Promise.race settles with the first promise to either fulfill or reject, while Promise.any resolves with the first fulfillment and only rejects (with AggregateError) if all promises reject.',
    code: `const results = await Promise.allSettled([\n  fetch('/api/questions'),\n  fetch('/api/preferences'),\n]);`,
    codeLanguage: 'javascript',
    difficulty: 'Intermediate',
    tags: ['promises', 'concurrency'],
  },
  {
    id: 'js-prototypal-inheritance',
    category: 'JavaScript',
    question: 'How does prototypal inheritance and prototype chain lookup work?',
    answer:
      'Every JavaScript object has an internal [[Prototype]] link pointing to another object or null. When reading a property not found on the object itself, the engine walks up the prototype chain until it finds the property or reaches null. ES6 `class` syntax is cleaner syntactic sugar over constructor functions and prototype delegation.',
    code: `const base = { greet() { return 'Hello'; } };\nconst user = Object.create(base);\nuser.name = 'Maya';\nuser.greet(); // Found via [[Prototype]] -> base`,
    codeLanguage: 'javascript',
    difficulty: 'Advanced',
    tags: ['prototypes', 'oop'],
  },

  // React
  {
    id: 'react-key-prop',
    category: 'React',
    question: 'Why does React require a stable `key` prop in lists, and why is array index an anti-pattern?',
    answer:
      'React uses `key` during reconciliation to match elements across renders. Using stable unique IDs lets React preserve component state and DOM nodes when items are reordered, inserted, or deleted. Using array indices breaks when the list mutates, causing stale component state or mismatched input values to stick to the wrong row.',
    code: `{questions.map((item) => (\n  <QuestionCard key={item.id} item={item} />\n))}`,
    codeLanguage: 'tsx',
    difficulty: 'Beginner',
    tags: ['reconciliation', 'lists', 'rendering'],
  },
  {
    id: 'react-useeffect-cleanup',
    category: 'React',
    question: 'When does a useEffect cleanup function run, and why is it essential?',
    answer:
      'React runs the cleanup function returned from useEffect before re-running the effect for changed dependencies and once more when the component unmounts. Cleanup prevents memory leaks, stale async race conditions (via AbortController or an ignore flag), and duplicate event listeners or timers.',
    code: `useEffect(() => {\n  const controller = new AbortController();\n  fetch('/api/items', { signal: controller.signal })\n    .then((r) => r.json())\n    .then(setItems)\n    .catch(() => {});\n  return () => controller.abort();\n}, []);`,
    codeLanguage: 'tsx',
    difficulty: 'Intermediate',
    tags: ['hooks', 'lifecycle', 'async'],
  },
  {
    id: 'react-controlled-uncontrolled',
    category: 'React',
    question: 'What is the difference between controlled and uncontrolled form components?',
    answer:
      'In a controlled component, React state is the single source of truth via `value` and `onChange`, enabling instant validation, conditional formatting, and synchronized resets. In an uncontrolled component, the DOM node holds its own state and values are read on demand using a ref or FormData on submit.',
    code: `<input\n  value={query}\n  onChange={(e) => setQuery(e.target.value)}\n  placeholder="Search questions..."\n/>`,
    codeLanguage: 'tsx',
    difficulty: 'Beginner',
    tags: ['forms', 'state'],
  },
  {
    id: 'react-memoization-tradeoffs',
    category: 'React',
    question: 'When do useMemo and useCallback actually help, and when can they hurt?',
    answer:
      'useMemo caches derived values and useCallback preserves function reference identity across renders—useful when passing props to React.memo children, stabilizing effect dependencies, or avoiding genuinely expensive calculations (like filtering thousands of items). Overusing them on trivial operations adds memory overhead and dependency comparison work for zero gain.',
    code: `const filtered = useMemo(\n  () => questions.filter((q) => q.category === activeCategory),\n  [questions, activeCategory]\n);`,
    codeLanguage: 'tsx',
    difficulty: 'Intermediate',
    tags: ['performance', 'hooks', 'memoization'],
  },
  {
    id: 'react-context-rerenders',
    category: 'React',
    question: 'How does React Context trigger re-renders, and how can you avoid unnecessary updates?',
    answer:
      'Whenever the `value` passed to a Context.Provider changes by reference (Object.is), every consumer calling useContext(MyContext) re-renders—even if it only uses an unchanged slice of the context object. Mitigate this by splitting fast-changing state from stable dispatchers into separate contexts, memoizing the provider value, or colocalizing state.',
    code: `const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);\nreturn <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;`,
    codeLanguage: 'tsx',
    difficulty: 'Advanced',
    tags: ['context', 'architecture', 'performance'],
  },

  // TypeScript
  {
    id: 'ts-interface-vs-type',
    category: 'TypeScript',
    question: 'What are the key differences between `interface` and `type` aliases in TypeScript?',
    answer:
      'Both describe object shapes and support generics, but `interface` supports declaration merging (useful for library augmentation) and clean `extends` inheritance hierarchies. `type` aliases are more expressive for unions, intersections, tuples, and mapped/conditional types.',
    code: `interface User { id: string; }\ninterface User { role: 'admin' | 'member'; } // Merged\n\ntype Status = 'idle' | 'loading' | 'error'; // Union only with type`,
    codeLanguage: 'typescript',
    difficulty: 'Beginner',
    tags: ['types', 'interfaces'],
  },
  {
    id: 'ts-discriminated-unions',
    category: 'TypeScript',
    question: 'How do discriminated unions enable exhaustive type narrowing?',
    answer:
      'A discriminated union combines multiple object types sharing a common literal discriminant property (e.g., `type` or `status`). Switching on the discriminant lets TypeScript narrow each branch automatically, and assigning the `default` branch to `never` guarantees compile-time errors if a new variant is missed.',
    code: `type SidebarSelection =\n  | { type: 'all' }\n  | { type: 'category'; category: string };\n\nfunction label(sel: SidebarSelection): string {\n  switch (sel.type) {\n    case 'all': return 'All Questions';\n    case 'category': return sel.category;\n  }\n}`,
    codeLanguage: 'typescript',
    difficulty: 'Intermediate',
    tags: ['narrowing', 'unions', 'type-safety'],
  },
  {
    id: 'ts-unknown-vs-any',
    category: 'TypeScript',
    question: 'Why should you prefer `unknown` over `any` for untrusted JSON or external inputs?',
    answer:
      '`any` disables type checking completely and lets bugs propagate silently. `unknown` is the type-safe top type: it accepts any value (like raw JSON.parse output) but forbids accessing properties or calling methods until you narrow the type with runtime checks or type guards.',
    code: `function parseName(input: unknown): string {\n  if (typeof input === 'object' && input !== null && 'name' in input) {\n    return String((input as { name: unknown }).name);\n  }\n  return 'Anonymous';\n}`,
    codeLanguage: 'typescript',
    difficulty: 'Beginner',
    tags: ['type-guards', 'safety'],
  },
  {
    id: 'ts-generics-keyof',
    category: 'TypeScript',
    question: 'How do generics with `keyof` constraints make helper functions type-safe?',
    answer:
      'Constraining a generic key parameter with `K extends keyof T` guarantees at compile time that the key exists on object `T`, and indexing `T[K]` preserves the exact return type of that property.',
    code: `function pickProperty<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}`,
    codeLanguage: 'typescript',
    difficulty: 'Intermediate',
    tags: ['generics', 'keyof'],
  },
];
