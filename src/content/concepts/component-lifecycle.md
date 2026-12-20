---
summary: A component mounts when it first appears, re-renders when its state, props or context change, and unmounts when removed. A parent re-rendering re-renders its children too. Effects run after commit and their cleanup runs before the next effect and on unmount.
prerequisites: state-and-rendering
related: use-effect, lists-and-keys, react-performance
---

# Lesson

### Three phases

1. **Mount**: the component appears for the first time; state is initialised.
2. **Update**: it renders again.
3. **Unmount**: it is removed; its state is destroyed.

### What triggers a re-render

- Its **state** changes (`setState` with a different value).
- Its **parent re-renders**: by default, all children render again, even if their props did not change.
- A **context** it reads changes.

Props changing is really the parent re-rendering. A re-render means React calls your function again and compares the result; the DOM is only touched where the output differs.

### Render and commit

Each update has two steps:

1. **Render**: React calls components to compute the new UI. This must be **pure**: no fetches, no subscriptions, no DOM changes.
2. **Commit**: React applies the differences to the DOM, then runs effects.

```tsx
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {                                  // runs after mount
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);                  // runs on unmount
  }, []);
  return <time>{now.toLocaleTimeString()}</time>;
}
```

### Effect timing

- An effect runs after the commit in which it appears.
- With dependencies, it re-runs after renders where a dependency changed; **cleanup of the previous run happens first**.
- On unmount, the last cleanup runs.
- In development, **Strict Mode** mounts, unmounts and mounts again to reveal missing cleanups. This does not happen in production.

### Identity and state

React keeps state by the component's **position in the tree** and its type. Rendering a different component type at the same position, or changing its `key`, resets the state. That is why `key={userId}` on a form resets it when switching users.

### Class component equivalents

Older code uses `componentDidMount`, `componentDidUpdate` and `componentWillUnmount`; `useEffect` with cleanup covers these cases.

# Common mistakes

- Thinking a child only re-renders when its props change.
- Side effects in the render body.
- Missing cleanup for intervals, subscriptions and listeners.
- Being confused by Strict Mode running effects twice in development.
- Expecting state to survive when the component type or key changes.

# In practice

Understanding when renders happen explains most performance questions and many bugs. Interviewers ask "when does a component re-render?" very often.

# Question: lc-rerender
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
When does a React function component re-render? Does it re-render if its props did not change?

## Answer
A component re-renders when its own state changes, when a context it reads changes, or when its parent re-renders. By default a parent's re-render causes all its children to re-render even if their props are identical, because React calls each child function again to compute the new output. Re-rendering does not mean the DOM is updated: React compares the new output with the previous one and only commits differences. To skip re-rendering a child whose props have not changed, wrap it in `React.memo` and keep its props referentially stable, but that is an optimisation to use when profiling shows a problem.

## Key points
- Own state change
- Context change
- Parent re-render re-renders children regardless of props
- Re-render is not a DOM update
- React.memo to skip when props are equal

## Why it matters
A core question about the React model.

# Question: lc-strict
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
In development, a `useEffect` with an empty dependency array logs "connected" twice. In production it logs once. Why?

## Choices
- [ ] The dependency array is ignored in development :: It is respected.
- [x] React Strict Mode intentionally mounts, unmounts and remounts components in development to expose missing cleanup :: Add a cleanup that disconnects; then the double run is harmless.
- [ ] The component is rendered twice on the page :: It appears once.

## Answer
Strict Mode runs the effect, its cleanup, and the effect again in development only. Effects with proper cleanup behave correctly; the double run reveals effects that leak connections or subscriptions.

## Key points
- Strict Mode double-invokes effects in development
- Cleanup makes it harmless

## Why it matters
A frequent confusion for new React developers.
