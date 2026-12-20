---
summary: Setting state does not change the variable immediately; it schedules a re-render with a new snapshot. React compares the new output with the previous one (the virtual DOM) and updates only what changed in the real DOM.
prerequisites: props-vs-state
related: lists-and-keys, use-effect, lifting-state
---

# Lesson

### Rendering is calling your function

When state changes, React calls your component function again. The returned JSX describes the UI for **that** render. React compares it with the previous result (**reconciliation**, often explained as diffing a "virtual DOM") and applies the minimal changes to the real DOM, which is the slow part.

A component re-renders when:

- its own state changes,
- its parent re-renders (by default, even if its props are the same),
- a context it uses changes.

### State is a snapshot

```tsx
const [count, setCount] = useState(0);

function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  console.log(count); // still 0
}
```

During this render, `count` is 0 everywhere. Both calls set it to `0 + 1`, so the result is 1, not 2, and the log shows the old value. The new value appears in the **next** render.

When the next value depends on the previous one, use the **updater function**:

```tsx
setCount(c => c + 1);
setCount(c => c + 1); // now 2
```

React also **batches** several state updates in the same event into one re-render.

### Never mutate state

React decides whether to re-render by comparing references. Mutating keeps the same reference:

```tsx
// Wrong: same array, React may not re-render
todos.push(newTodo);
setTodos(todos);

// Right: a new array
setTodos([...todos, newTodo]);
setUser({ ...user, name: "Lan" });
setTodos(todos.filter(t => t.id !== id));
setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
```

### Re-renders are usually fine

Re-rendering is cheap compared with DOM updates. Optimise (`React.memo`, `useMemo`, `useCallback`) only when you measure a real problem.

# Common mistakes

- Expecting the state variable to change right after calling the setter.
- Calling `setCount(count + 1)` several times and expecting several increments.
- Mutating arrays or objects in state.
- Wrapping everything in `useMemo` and `useCallback` without a measured reason.

# In practice

Most "my UI doesn't update" bugs are mutation, and most "the value is one step behind" bugs come from reading state right after setting it. The React DevTools Profiler shows which components re-render and why.

# Question: sr-snapshot
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`count` starts at 0. After one click, what is shown on screen, and what is logged?

```tsx
function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
  console.log(count);
}
```

## Choices
- [ ] Screen shows 3, log shows 3 :: State does not change during the current render.
- [ ] Screen shows 3, log shows 0 :: Each call computes `0 + 1`, so the result is 1.
- [x] Screen shows 1, log shows 0 :: `count` is 0 throughout this render; every call sets it to 1.

## Answer
The screen shows 1 and the log shows 0. State is a snapshot for the current render: `count` is 0 in this handler, so all three calls set it to `0 + 1`. The log reads the same snapshot. Using `setCount(c => c + 1)` three times would give 3.

## Key points
- State is a snapshot per render
- Repeated `count + 1` uses the same value
- Updater function for dependent updates

## Why it matters
A favourite React trick question that tests the rendering model.

# Question: sr-mutation
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
This "toggle done" handler changes the data, but the checkbox on screen does not update. Why, and how do you fix it?

```tsx
function toggle(id: number) {
  const todo = todos.find(t => t.id === id)!;
  todo.done = !todo.done;
  setTodos(todos);
}
```

## Answer
It mutates the existing todo object and passes the same array reference back to `setTodos`. React compares the new state with the old by reference, sees the same array, and skips the re-render. Mutation also breaks things that rely on previous values, such as memoised children. The fix is to create new objects for what changed:

```tsx
setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
```

or `setTodos(prev => prev.map(...))` to be safe with batched updates.

## Key points
- Mutation keeps the same reference
- React bails out on the same reference
- Create a new array and a new object for the changed item

## Why it matters
The most common cause of "React doesn't update" bugs.

# Question: sr-vdom
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is the virtual DOM, and why does React use it?

## Answer
When state changes, React re-runs the component and gets a new description of the UI, a tree of lightweight JavaScript objects often called the virtual DOM. It compares this new tree with the previous one, a process called reconciliation, works out the minimal set of changes, and applies only those to the real browser DOM. Updating the real DOM is relatively expensive, so batching and minimising those updates keeps the UI fast, while developers can write code as if the whole UI were re-rendered from the current state each time, which is simpler to reason about.

## Key points
- Lightweight description of the UI in JS
- Diff old and new trees (reconciliation)
- Apply minimal changes to the real DOM
- Benefit: declarative code with good performance

## Why it matters
A very common React interview question for freshers.
