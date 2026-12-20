---
summary: useReducer moves state updates into a pure reducer function that takes the current state and an action and returns the next state. It suits state with several related fields and transitions, and makes the update logic easy to test.
prerequisites: state-and-rendering, pure-functions
related: typescript-react, context-api, state-management
---

# Lesson

When a component has many `useState` calls that change together, and handlers that each update three of them, the logic gets scattered. `useReducer` gathers it in one place.

```tsx
type CartItem = { id: string; name: string; price: number; qty: number };
type CartState = { items: CartItem[] };
type CartAction =
  | { type: 'added'; item: Omit<CartItem, 'qty'> }
  | { type: 'quantityChanged'; id: string; qty: number }
  | { type: 'removed'; id: string }
  | { type: 'cleared' };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'added': {
      const existing = state.items.find((i) => i.id === action.item.id);
      return existing
        ? { items: state.items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + 1 } : i)) }
        : { items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case 'quantityChanged':
      return { items: state.items.map((i) => (i.id === action.id ? { ...i, qty: Math.max(1, action.qty) } : i)) };
    case 'removed':
      return { items: state.items.filter((i) => i.id !== action.id) };
    case 'cleared':
      return { items: [] };
  }
}

function Cart() {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const total = state.items.reduce((sum, i) => sum + i.price * i.qty, 0);   // derived, not stored
  return <button onClick={() => dispatch({ type: 'cleared' })}>Clear ({total})</button>;
}
```

### Rules for reducers

- **Pure**: no API calls, no random values, no mutation. Return a **new** object; `state.items.push(...)` would not trigger a re-render.
- Actions describe **what happened** (`added`, `removed`), not how to set fields.
- Derived values (totals, counts) are computed during render, not stored.

### Benefits

- All transitions in one place, readable as a list of events.
- The reducer is a plain function: **unit test it** without rendering anything.
- `dispatch` is stable, so passing it through context or to memoised children does not cause extra renders.
- Combined with a discriminated union of actions, TypeScript checks every action's fields.

### useState or useReducer?

`useState` for independent, simple values. `useReducer` when several fields change together, the next state depends on the previous in non-trivial ways, or many handlers update the same state. `useReducer` plus context is a lightweight app-wide store.

# Common mistakes

- Mutating state inside the reducer.
- Side effects (fetching, saving) inside the reducer; do them in handlers or effects.
- Storing values that can be derived.
- Using a reducer for a single boolean.
- Action names that just mirror setters (`setItems`), losing the meaning.

# In practice

Shopping carts, multi-step forms, and editors are typical reducer use cases. Redux Toolkit uses the same reducer idea, so understanding `useReducer` transfers directly.

# Question: red-when
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
When would you choose `useReducer` over `useState`?

## Answer
I would use `useState` for simple, independent values like a toggle or an input. I would switch to `useReducer` when several pieces of state change together, when the next state depends on the previous state through non-trivial rules, or when many event handlers update the same state, such as a shopping cart or a multi-step form. A reducer puts all transitions in one pure function, so the logic is readable as a set of named actions, easy to unit test without rendering, and less likely to leave state inconsistent. `dispatch` is also stable, which makes it convenient to pass down through context.

## Key points
- useState for simple independent values
- useReducer for related fields and complex transitions
- All logic in one pure function
- Easy to test; dispatch is stable

## Why it matters
Tests judgement about state structure.

# Question: red-mutate
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
A reducer handles `added` with `state.items.push(action.item); return state;`. The cart UI does not update. Why?

## Choices
- [ ] `push` is not allowed on arrays in React :: It is allowed, but here it mutates state.
- [x] The reducer returns the same state object, so React sees no change and skips the re-render :: Return a new object: `{ ...state, items: [...state.items, action.item] }`.
- [ ] Reducers must be async :: Reducers are synchronous and pure.

## Answer
React compares the returned state with the previous one by reference. Mutating and returning the same object looks like "no change". Always return new objects and arrays.

## Key points
- Reference comparison
- Return new state, don't mutate

## Why it matters
The most common reducer bug.
