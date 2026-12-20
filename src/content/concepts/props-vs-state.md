---
summary: Props are inputs a component receives from its parent and must not change; state is data a component owns and updates over time. Changing state re-renders the component; changing props happens only when the parent re-renders with new values.
related: state-and-rendering, lifting-state
---

# Lesson

React components are functions that turn data into UI. That data comes from two places.

### Props: passed in from the parent

```tsx
function Greeting({ name }: { name: string }) {
  return <h2>Hello, {name}</h2>;
}

<Greeting name="Lan" />
```

- Read-only inside the component. Never do `props.name = "x"`.
- Owned and controlled by the parent. When the parent renders with new props, the child re-renders.
- Can be any value, including functions (callbacks) and other elements (`children`).

### State: owned by the component

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

- Private to the component, which changes it with the setter.
- Calling the setter schedules a **re-render** with the new value.
- Persists between renders, unlike ordinary local variables, which reset every render.

### How they work together

Data flows **down** through props; changes flow **up** through callback props:

```tsx
function TodoApp() {
  const [todos, setTodos] = useState<string[]>([]);
  return (
    <>
      <AddTodo onAdd={text => setTodos([...todos, text])} />
      <TodoList items={todos} />
    </>
  );
}
```

`TodoApp` owns the state; `TodoList` receives it as props; `AddTodo` reports new items through a function prop.

### What should be state?

Not everything. If a value can be **computed** from props or other state, compute it during render instead of storing it:

```tsx
const remaining = todos.filter(t => !t.done).length; // derived, not state
```

Duplicated state goes out of sync.

# Common mistakes

- Mutating props, or copying props into state and then wondering why it doesn't update.
- Storing derived values in state.
- Using a plain variable instead of state and expecting the UI to update.
- Mutating state objects or arrays directly instead of creating new ones.

# In practice

The first question for any piece of data in React is "who owns this?". Answering it decides whether it is state, and in which component, and everything below receives it as props.

# Question: pvs-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between props and state in React?

## Answer
Props are inputs passed to a component by its parent, like function arguments. They are read-only inside the component and controlled by the parent; when the parent re-renders with different values, the child receives new props. State is data a component owns and manages itself with `useState` or `useReducer`; it persists between renders, and calling the setter schedules a re-render with the new value. Data flows down via props, and children communicate changes up by calling callback functions passed as props. Values that can be computed from props or state should be derived during render rather than stored as state.

## Key points
- Props: from parent, read-only
- State: owned by the component, changed via setter
- Setting state triggers re-render
- Data down, callbacks up
- Derive instead of duplicating

## Why it matters
The most basic React question; almost every interview asks it.

# Question: pvs-variable
intent: Debugging
format: SingleChoice
difficulty: 1
parent: pvs-explain

## Prompt
Clicking this button logs increasing numbers, but the screen always shows 0. Why?

```tsx
function Likes() {
  let likes = 0;
  return <button onClick={() => { likes++; console.log(likes); }}>{likes} likes</button>;
}
```

## Choices
- [ ] `console.log` blocks rendering :: Logging does not affect rendering.
- [x] `likes` is a plain variable: changing it does not trigger a re-render, and it resets to 0 on every render :: Use `useState` so React re-renders and keeps the value.
- [ ] Event handlers cannot change variables :: They can; the change just is not connected to rendering.

## Answer
A plain local variable is not tracked by React. Changing it does not schedule a re-render, and every render starts over at `let likes = 0`. Use `const [likes, setLikes] = useState(0)` and `setLikes(likes + 1)`.

## Key points
- Plain variables do not trigger renders
- They reset each render

## Why it matters
A classic first React bug.
