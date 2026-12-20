---
summary: Speed up React by measuring first with the Profiler, then fixing the actual cause: state placed too high, expensive work during render, unstable props to memoised children, huge lists, or too much JavaScript on load. Most apps need few optimisations.
prerequisites: component-lifecycle, use-memo-callback
related: lists-and-keys, react-router, state-management
---

# Lesson

### 1. Measure

Use the **React DevTools Profiler** to see which components render, how often and how long, and the browser's Performance panel and Lighthouse for load time. Guessing leads to memoising the wrong things.

### 2. Common causes and fixes

**State too high.** Typing in a search box re-renders the whole page because the query state lives at the top. Move state **down** into the component that uses it, or pass expensive siblings as `children` so they are not re-created:

```tsx
function Page() {
  return <SearchArea><ExpensiveDashboard /></SearchArea>;   // dashboard element created once by Page
}
```

**Expensive work in render.** Filtering or sorting thousands of items on every keystroke: `useMemo`, or do it on the server.

**Unstable props to memoised children.** `memo` + `useCallback`/`useMemo` for props, as covered in the memoisation lesson.

**Huge lists.** Rendering 5,000 rows creates 5,000 DOM nodes. Paginate, or **virtualise** (TanStack Virtual, react-window) so only visible rows exist.

**Urgent vs non-urgent updates.** `useDeferredValue(query)` or `startTransition` lets typing stay responsive while a heavy result list updates slightly later.

**Large bundles.** Lazy-load routes and heavy components (`React.lazy` + `Suspense`), remove unused libraries, import only what you need, and check bundle size.

**Images.** Correct sizes, modern formats, `loading="lazy"` below the fold, and width/height to avoid layout shifts.

### 3. Keys and identity

Stable `key`s let React reuse DOM nodes in lists. Index keys on lists that reorder cause extra work and bugs.

### 4. Production builds

Development mode is much slower (extra checks, Strict Mode double rendering). Always measure performance on a production build.

### What not to do

Wrapping every component in `memo` and every function in `useCallback` adds complexity and comparison cost; the React Compiler, where used, handles much of this automatically.

# Common mistakes

- Optimising without measuring.
- Measuring in development mode.
- Global state that re-renders everything on each change.
- Rendering thousands of rows instead of paginating or virtualising.
- Shipping one huge bundle for all pages.

# In practice

Typical real-world wins: moving state down, paginating or virtualising a big table, code-splitting routes, and fixing a context that changes too often. Interviewers want a process (measure, find the cause, fix, verify), not a list of hooks.

# Question: rp-process
intent: Scenario
format: OpenEnded
difficulty: 3

## Prompt
Users say typing in the filter box on a product page with 3,000 products feels laggy. How would you investigate and fix it?

## Answer
First I would reproduce it on a production build and record with the React DevTools Profiler while typing, to see which components render on each keystroke and how long they take. Likely causes are that the filter state lives high up, so the entire page including all 3,000 rows re-renders on every keystroke, and that filtering and rendering thousands of DOM rows is expensive. Fixes depending on findings: keep the input's state local and pass a debounced or deferred value (`useDeferredValue`) to the list so typing stays responsive; memoise the filtered array with `useMemo`; memoise row components with stable props; and render only visible rows with virtualisation or paginate, ideally filtering on the server for large data. Then I would profile again to confirm the improvement.

## Key points
- Reproduce and profile on a production build
- Identify what re-renders and why
- Move state down, defer or debounce
- useMemo and memo rows
- Virtualise or paginate; verify again

## Why it matters
Shows a methodical approach to performance.

# Question: rp-virtual
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
A log viewer must display 50,000 lines in a scrollable panel, and scrolling is slow. What helps most?

## Choices
- [ ] Wrap each line component in `React.memo` :: All 50,000 DOM nodes still exist.
- [x] Virtualise the list so only the lines visible in the viewport (plus a small buffer) are rendered :: DOM size stays small no matter how many lines there are.
- [ ] Use index as key :: Keys do not reduce the number of nodes.

## Answer
Virtualisation renders only visible rows and reuses them as you scroll, keeping the DOM small. Libraries like TanStack Virtual or react-window do this.

## Key points
- DOM size is the bottleneck
- Virtualisation renders only visible rows

## Why it matters
A standard technique for large data sets.
