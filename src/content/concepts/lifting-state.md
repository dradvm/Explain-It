---
summary: When two components need the same changing data, move the state to their closest common parent and pass it down as props, with callbacks to change it. There should be one source of truth for each piece of data.
prerequisites: props-vs-state
related: context-api, controlled-components
---

# Lesson

Two sibling components cannot share state directly. Suppose a product filter and a product list both need the search text:

```tsx
// Problem: each has its own copy; typing in one does not affect the other
function SearchBox() { const [query, setQuery] = useState(""); /* ... */ }
function ProductList() { const [query, setQuery] = useState(""); /* ... */ }
```

### Lift it up

Move the state to the **closest common parent**, and pass it down:

```tsx
function ProductPage() {
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchBox value={query} onChange={setQuery} />
      <ProductList query={query} />
    </>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}

function ProductList({ query }: { query: string }) {
  const visible = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  return <ul>{visible.map(p => <li key={p.id}>{p.name}</li>)}</ul>;
}
```

Now there is **one source of truth**. `SearchBox` and `ProductList` are simpler: they just render props and report changes.

### Where should state live?

1. Find every component that reads or changes the data.
2. Find their closest common parent.
3. Put the state there, or in a component above it if that makes more sense.

Keep state as **low** as possible: state at the top of the app makes every change re-render everything and makes components harder to reuse.

### When lifting gets painful

If state must pass through many levels of components that do not use it, called **prop drilling**, consider:

- **Composition:** pass elements as `children` so intermediate components don't need the props.
- **Context** for widely used, rarely changing values (theme, current user).
- **A state library** or server-state tool (such as TanStack Query) for complex or server data.

# Common mistakes

- Keeping duplicate copies of the same state in several components and trying to sync them with effects.
- Lifting state all the way to the top of the app by default.
- Reaching for global state for data only two siblings share.

# In practice

Lifting state up is the everyday React answer to "how do these two components talk?". Interviewers often ask it as "how do you pass data between sibling components?".

# Question: lift-siblings
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
How do you share data between two sibling components in React?

## Answer
Siblings cannot pass data to each other directly, so I lift the state up to their closest common parent. The parent owns the state with `useState`, passes the value down to the component that displays it as a prop, and passes a callback, such as `onChange` or the setter, to the component that changes it. When that component calls the callback, the parent's state updates and both children re-render with the new value, so there is a single source of truth. If the data has to travel through many layers, I would consider composition, context, or a state management library.

## Key points
- Lift state to the closest common parent
- Pass value down as props
- Pass callbacks to change it
- Single source of truth; mentions alternatives for deep trees

## Why it matters
One of the most common practical React questions.

# Question: lift-sync
intent: Design
format: OpenEnded
difficulty: 2
parent: lift-siblings

## Prompt
A teammate keeps a `selectedId` state in both a sidebar and a details panel, and uses `useEffect` to copy the value from one to the other. What is wrong with this, and what would you do?

## Answer
There are two sources of truth for the same data, and the effect only syncs them after a render, so for a moment the components disagree, it causes extra re-renders, and it is easy to create loops or miss a direction. Effects are not meant for keeping state in sync with other state. I would remove both copies and lift `selectedId` into the closest common parent, passing it down to both components, with an `onSelect` callback for the sidebar. If the selection should survive a page reload or be shareable, the URL could be the source of truth instead.

## Key points
- Duplicate state is two sources of truth
- Effects sync late and cause extra renders or loops
- Lift to the common parent with a callback
- Optionally the URL as the source of truth

## Why it matters
Shows understanding of the single source of truth principle.
