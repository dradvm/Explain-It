---
summary: React event handlers are functions passed as props like onClick, receiving a synthetic event. Pass the function, don't call it; use preventDefault for forms; and remember events bubble, which stopPropagation can stop.
prerequisites: jsx-basics
related: controlled-components, state-and-rendering
---

# Lesson

### Passing handlers

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

Pass a **function**. `onClick={handleClick}` passes it; `onClick={handleClick()}` **calls it during render**, which runs it immediately and, if it sets state, causes an infinite render loop.

To pass arguments, wrap in an arrow function: `onClick={() => removeItem(item.id)}`.

### The event object

Handlers receive a `SyntheticEvent`, a cross-browser wrapper with the familiar API (`e.target`, `e.currentTarget`, `e.preventDefault()`, `e.key`):

```tsx
function SearchForm({ onSearch }: { onSearch: (q: string) => void }) {
  const [q, setQ] = useState('');
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();               // stop the browser's full-page form submit
    onSearch(q.trim());
  }
  return (
    <form onSubmit={handleSubmit}>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
      <button type="submit">Search</button>
    </form>
  );
}
```

Use `onSubmit` on the form, not `onClick` on the button, so pressing Enter works too.

### Bubbling

Events bubble up from the clicked element through its parents:

```tsx
<li onClick={() => openProduct(p.id)}>
  {p.name}
  <button onClick={(e) => { e.stopPropagation(); removeFromCart(p.id); }}>Remove</button>
</li>
```

Without `stopPropagation`, clicking Remove would also open the product.

### Naming convention

Props that accept handlers start with `on` (`onAdd`, `onClose`); the functions that handle them start with `handle` (`handleAdd`). Child components call the prop; the parent decides what happens.

### Accessibility

Use real `<button>` elements for actions. A `<div onClick>` cannot be focused with the keyboard or activated with Enter/Space and is not announced as a button by screen readers.

# Common mistakes

- `onClick={handleClick()}` calling the function during render.
- Forgetting `preventDefault` on form submit, causing a page reload.
- Using `onClick` on the submit button instead of `onSubmit` on the form.
- Clickable `div`s instead of buttons.
- Nested clickable elements without stopping propagation.

# In practice

Every interactive component handles events. Interviewers often show `onClick={doSomething()}` and ask why the page freezes, or ask how to handle a form submit properly.

# Question: evt-call
intent: Debugging
format: SingleChoice
difficulty: 1

## Prompt
`<button onClick={setOpen(true)}>Open</button>` throws "Too many re-renders" as soon as the component appears. Why?

## Choices
- [ ] `setOpen` must be awaited :: State setters are not async.
- [x] `setOpen(true)` is called during render instead of being passed as a handler; it sets state, which triggers another render, forever :: Use `onClick={() => setOpen(true)}`.
- [ ] Buttons cannot set state :: Any handler can set state.

## Answer
The expression in braces is evaluated while rendering, so `setOpen(true)` runs immediately, schedules a re-render, runs again, and so on. Pass a function: `onClick={() => setOpen(true)}`.

## Key points
- Pass a function, don't call it
- Setting state during render loops

## Why it matters
One of the most common beginner bugs.

# Question: evt-form
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
You need a login form that submits when the user clicks the button or presses Enter, without reloading the page. How do you write the handlers?

## Answer
I would put the handler on the form's `onSubmit` event, not on the button's `onClick`, and make the button `type="submit"`, so both clicking and pressing Enter in a field submit the form. Inside the handler I call `e.preventDefault()` to stop the browser's default full-page submission, then read the controlled input values from state, validate them, and call the login function, disabling the button while the request is in progress to prevent double submits. The handler's type is `React.FormEvent<HTMLFormElement>`.

## Key points
- onSubmit on the form, button type submit
- preventDefault to stop the page reload
- Enter key works automatically
- Disable while submitting

## Why it matters
Forms are in almost every app and are easy to get subtly wrong.
