---
summary: Hooks must be called at the top level of a component or custom hook, in the same order on every render, never inside conditions, loops or callbacks. React matches hook state by call order, so changing the order mixes up state.
prerequisites: state-and-rendering
related: custom-hooks, use-effect
---

# Lesson

### The two rules

1. **Only call hooks at the top level**: not inside `if`, loops, nested functions, or after an early `return`.
2. **Only call hooks from React functions**: function components and custom hooks (functions whose name starts with `use`), not regular functions or class components.

### Why order matters

React does not know hooks by name. It keeps a list per component and matches them by **position**:

```tsx
function Profile({ userId }: { userId?: string }) {
  const [tab, setTab] = useState('posts');      // hook #1
  if (!userId) return <p>Not signed in</p>;     // early return...
  const [user, setUser] = useState<User>();     // hook #2, only sometimes!
  ...
}
```

When `userId` is missing, only one hook runs; when it appears, two run. React's list no longer lines up, and it throws "Rendered more hooks than during the previous render", or worse, hands the wrong state to the wrong hook.

### Fixes

Move hooks above any early return, and put the condition **inside** the hook:

```tsx
function Profile({ userId }: { userId?: string }) {
  const [tab, setTab] = useState('posts');
  const user = useUser(userId);               // the hook handles a missing id
  if (!userId) return <p>Not signed in</p>;
  ...
}

useEffect(() => {
  if (!query) return;                         // condition inside the effect
  search(query);
}, [query]);
```

If a whole section needs different hooks, make it a separate component and render it conditionally: `{userId && <UserDetails id={userId} />}`.

### Tooling

`eslint-plugin-react-hooks` enforces these rules and checks effect dependencies (`exhaustive-deps`). Keep it enabled; most hook bugs it reports are real.

### `use`

React 19's `use(promise)` / `use(context)` is an exception: it can be called inside conditions. Other hooks still follow the rules.

# Common mistakes

- Calling `useState` or `useEffect` after an early return.
- Hooks inside `if` or loops.
- Calling a hook inside an event handler.
- Naming a helper `useSomething` when it does not use hooks, or calling hooks from a function not named `use...`.
- Disabling the lint rule instead of fixing the cause.

# In practice

The lint rule catches most violations, but interviewers ask why the rules exist. "React tracks hooks by call order" is the answer they want.

# Question: roh-why
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Why can't you call `useState` inside an `if` statement?

## Answer
React does not identify hooks by name or variable. For each component instance it keeps an ordered list of hook state and, on every render, hands out entries by the order in which hooks are called. If a hook is inside a condition, it may run on one render and not the next, so every later hook shifts position and receives another hook's state, or React detects a different number of hooks and throws. Keeping hooks at the top level guarantees the same order every render. The condition belongs inside the hook, such as inside an effect, or in a separate component that is rendered conditionally.

## Key points
- Hooks matched by call order
- Conditional call shifts later hooks
- Wrong state or a thrown error
- Put conditions inside hooks or split components

## Why it matters
Tests understanding of how hooks work, not just the rule.

# Question: roh-early
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: roh-why

## Prompt
Which version follows the rules of hooks?

## Choices
- [ ] `if (!items.length) return null; const total = useMemo(() => sum(items), [items]);` :: The hook runs only when items exist.
- [x] `const total = useMemo(() => sum(items), [items]); if (!items.length) return null;` :: The hook runs every render, before the early return.
- [ ] `items.forEach(i => useEffect(() => log(i), [i]));` :: Hooks in a loop vary in number.

## Answer
Hooks must run on every render in the same order, so the `useMemo` must come before the early return. A hook after a conditional return, or inside a loop, breaks the order.

## Key points
- Hooks before early returns
- No hooks in loops

## Why it matters
A frequent real violation.
