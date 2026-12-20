---
summary: useRef holds a mutable value that survives re-renders without causing one. Use it to reach DOM elements (focus, scroll, measure) and to keep values like timer IDs; never use it for data the UI displays.
prerequisites: state-and-rendering
related: use-effect, controlled-components
---

# Lesson

`useRef(initial)` returns an object `{ current: initial }` that stays the same for the component's whole life. Changing `ref.current` does **not** re-render.

### Use 1: DOM access

```tsx
function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);   // focus on mount
  return <input ref={inputRef} aria-label="Search" />;
}
```

React sets `inputRef.current` to the DOM node after commit and back to `null` on unmount. Typical uses: focus, scroll into view, measure size, integrate a non-React library (a chart, a map).

### Use 2: values that must not trigger renders

```tsx
function Stopwatch() {
  const [ms, setMs] = useState(0);
  const timerId = useRef<number | null>(null);

  function start() {
    if (timerId.current) return;
    timerId.current = window.setInterval(() => setMs((m) => m + 100), 100);
  }
  function stop() {
    if (timerId.current) clearInterval(timerId.current);
    timerId.current = null;
  }
  useEffect(() => stop, []);                               // clear on unmount
  return <p>{(ms / 1000).toFixed(1)}s <button onClick={start}>Start</button><button onClick={stop}>Stop</button></p>;
}
```

The interval ID is needed by handlers but never displayed, so a ref fits.

### Ref vs state

| | `useState` | `useRef` |
|---|---|---|
| Changing it re-renders | Yes | No |
| Value in the current render | A snapshot | Always the latest |
| Use for | Anything shown on screen | DOM nodes, timers, previous values, flags |

If the screen should change when the value changes, it is state.

### Rules

- Don't read or write `ref.current` during render (except lazy initialisation); do it in effects and handlers.
- Passing a ref to your own component: in React 19 `ref` is a normal prop; older versions need `forwardRef`.
- Prefer declarative props (`autoFocus`, controlled values) before reaching for the DOM.

# Common mistakes

- Storing displayed data in a ref and wondering why the screen does not update.
- Accessing `ref.current` during render, when it may still be `null`.
- Forgetting the `null` check on DOM refs.
- Using refs to manipulate DOM content that React controls.
- Not clearing timers stored in refs on unmount.

# In practice

Refs appear in focus management (dialogs, form errors), infinite scroll, measuring elements, and wrapping third-party widgets. Interviewers like to ask how a ref differs from state.

# Question: ref-vs-state
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
What is the difference between `useRef` and `useState`, and when would you choose each?

## Answer
Both persist a value across renders, but changing state with its setter schedules a re-render and each render sees a snapshot of the state, while changing `ref.current` is a plain mutation that does not re-render and always holds the latest value. I use state for anything that affects what is displayed, such as form values, open/closed flags and fetched data. I use a ref for values that the UI does not show but code needs to remember, like a timer or interval ID, an AbortController, or a previous value, and to access DOM nodes for focus, scrolling or measuring. If I put displayed data in a ref, the screen would not update.

## Key points
- Both persist across renders
- State update re-renders; ref mutation does not
- State is a snapshot; ref is always current
- State for displayed data; ref for DOM and non-visual values

## Why it matters
A standard hooks comparison question.

# Question: ref-render
intent: Debugging
format: SingleChoice
difficulty: 2
parent: ref-vs-state

## Prompt
A component stores a click count in `countRef.current += 1` inside a click handler and renders `{countRef.current}`. Clicking does not update the number on screen. Why?

## Choices
- [ ] Refs reset on every render :: Refs persist across renders.
- [x] Mutating a ref does not trigger a re-render, so the screen keeps showing the old value :: Displayed values belong in state.
- [ ] The handler is not attached :: The value is changing, just not shown.

## Answer
The ref's value increases, but React does not know to re-render. Use `useState` for anything displayed.

## Key points
- Ref changes do not re-render
- Displayed data is state

## Why it matters
Confirms the core difference in practice.
