---
summary: useMemo caches a computed value and useCallback caches a function between renders, recomputing only when dependencies change. They matter for expensive calculations and for keeping props stable for memoised children; elsewhere they add cost without benefit.
prerequisites: component-lifecycle, value-vs-reference
related: react-performance, use-effect
---

# Lesson

Every render runs the whole component function again, creating new objects, arrays and functions.

### useMemo: cache a value

```tsx
const visible = useMemo(
  () => products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
                .sort(byPrice),
  [products, query],
);
```

React returns the cached result until `products` or `query` changes. Worth it when the calculation is noticeably expensive (thousands of items, heavy sorting) and the component re-renders for other reasons.

### useCallback: cache a function

```tsx
const handleRemove = useCallback((id: string) => {
  setItems((items) => items.filter((i) => i.id !== id));
}, []);
```

`useCallback(fn, deps)` is `useMemo(() => fn, deps)`. It keeps the **same function reference** between renders.

### Why references matter

```tsx
const Row = memo(function Row({ item, onRemove }: RowProps) { ... });

function List({ items }) {
  const handleRemove = (id: string) => { ... };          // new function every render
  return items.map((i) => <Row key={i.id} item={i} onRemove={handleRemove} />);
}
```

`memo` skips re-rendering `Row` when props are equal **by reference**. A new `handleRemove` on each render makes props different every time, so `memo` does nothing. `useCallback` fixes that. The same applies to object and array props, and to values in effect dependencies or context values.

### When not to bother

- Cheap calculations: memoisation itself costs memory and comparisons.
- Functions passed to plain DOM elements (`<button onClick>`): nothing to skip.
- Children that are not memoised: they re-render anyway.

Measure with the React DevTools Profiler first. The **React Compiler** can add memoisation automatically; when a project uses it, manual `useMemo`/`useCallback` is needed far less.

### Dependencies

Missing dependencies give **stale values**: a callback with `[]` that reads `count` always sees the first `count`. Use the lint rule, or functional updates (`setX(x => ...)`) to avoid depending on state at all.

# Common mistakes

- Wrapping everything in `useMemo`/`useCallback` "for performance".
- `useCallback` for a child that is not wrapped in `memo`.
- Missing dependencies causing stale closures.
- Using `useMemo` for side effects.
- Expecting memoisation to be a guarantee; React may discard the cache.

# In practice

Most components need neither hook. They matter in large lists, heavy calculations, context providers whose value is an object, and custom hooks returning functions that consumers put in dependency arrays.

# Question: memo-when
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
A teammate wrapped `React.memo` around a `ProductRow` component, but the Profiler shows every row still re-renders when the parent's search box changes. The parent passes `onSelect={(id) => setSelected(id)}` and `style={{ padding: 8 }}`. Explain and fix.

## Answer
`React.memo` skips a re-render only if every prop is equal by reference to the previous render. The parent creates a new arrow function for `onSelect` and a new object for `style` on every render, so the props always differ and `memo` never helps. I would wrap the handler in `useCallback`, here with no dependencies because `setSelected` is stable: `const handleSelect = useCallback((id) => setSelected(id), [])`, and move the constant style object outside the component or use a CSS class. Then typing in the search box no longer re-renders rows whose product did not change. I would confirm with the Profiler and only keep it if the list is large enough to matter.

## Key points
- memo compares props by reference
- Inline functions and objects are new every render
- useCallback for the handler, constant or memoised objects
- Verify with the Profiler

## Why it matters
Shows you understand when memoisation actually works.

# Question: memo-stale
intent: CodeAnalysis
format: PredictOutput
difficulty: 3

## Prompt
`count` starts at 0. The user clicks "+1" three times, then clicks "Log". What is logged?

```tsx
const [count, setCount] = useState(0);
const log = useCallback(() => console.log(count), []);
// <button onClick={() => setCount(c => c + 1)}>+1</button>
// <button onClick={log}>Log</button>
```

## Choices
- [ ] 3 :: The callback was created in the first render and never recreated.
- [x] 0 :: With empty dependencies, `log` keeps the closure from the first render, where `count` was 0.
- [ ] undefined :: `count` is defined in the closure.

## Answer
It logs `0`. The empty dependency array means the cached function captured `count` from the first render. Add `count` to the dependencies, or read the latest value through a ref.

## Key points
- Cached callback keeps its original closure
- Missing dependency gives stale values

## Why it matters
Stale closures are a classic hooks bug.
