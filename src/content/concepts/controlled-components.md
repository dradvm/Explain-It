---
summary: A controlled input gets its value from React state and reports every change through onChange, so React is the single source of truth. An uncontrolled input keeps its own value in the DOM, read with a ref when needed.
prerequisites: props-vs-state, state-and-rendering
related: lifting-state, model-validation
---

# Lesson

### Controlled

React state holds the value; the input displays it and reports changes:

```tsx
function SignupForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();                       // stop the browser's full page reload
    if (!email.includes("@")) return setError("Enter a valid email.");
    // send to the API...
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input id="email" value={email} onChange={e => setEmail(e.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={email.length === 0}>Sign up</button>
    </form>
  );
}
```

Because the value is in state, you can validate as the user types, disable the button, format input (such as uppercase codes), or reset the form by setting state.

### Uncontrolled

The DOM keeps the value; you read it when needed:

```tsx
function QuickSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <form onSubmit={e => { e.preventDefault(); search(inputRef.current!.value); }}>
      <input ref={inputRef} defaultValue="" />
    </form>
  );
}
```

Less code and fewer re-renders, but React does not know the value between submits. File inputs (`<input type="file">`) are always uncontrolled.

### Rules

- A controlled input with `value` but no `onChange` is read-only: typing does nothing.
- Don't switch between controlled and uncontrolled: `value={undefined}` then a string triggers a React warning. Initialise with `""`, not `undefined`.
- Use `defaultValue` for an uncontrolled input's initial value, `value` for a controlled one.

### Larger forms

For forms with many fields and validation, libraries such as React Hook Form (uncontrolled by default, fast) handle registration, validation and errors with less boilerplate.

### Remember the server

Client-side validation is for user experience. The API must validate again.

# Common mistakes

- Setting `value` without `onChange`, so the input appears frozen.
- Initialising state with `undefined` and getting the controlled/uncontrolled warning.
- Forgetting `e.preventDefault()` in `onSubmit`, so the page reloads.
- Missing labels for inputs, which hurts accessibility.
- Trusting client-side validation alone.

# In practice

Controlled inputs are the default in most React code because they make validation and conditional UI easy. Know the uncontrolled alternative and when a form library pays off.

# Question: ctl-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a controlled and an uncontrolled component in React? When would you use each?

## Answer
A controlled component's value comes from React state: the input's `value` prop is bound to state and its `onChange` updates that state, so React is the single source of truth. This makes it easy to validate as the user types, format input, disable buttons conditionally, or reset the form. An uncontrolled component keeps its value in the DOM; you give it a `defaultValue` and read the value with a ref when you need it, such as on submit. That needs less code and fewer re-renders and suits simple forms or file inputs, which are always uncontrolled. I use controlled inputs by default and consider uncontrolled inputs or a library like React Hook Form for large forms.

## Key points
- Controlled: value from state plus onChange
- Uncontrolled: DOM holds value, read via ref
- Trade-offs and examples for each
- File inputs are uncontrolled

## Why it matters
A standard React forms question.

# Question: ctl-frozen
intent: Debugging
format: SingleChoice
difficulty: 1
parent: ctl-explain

## Prompt
`<input value={name} />` renders the initial name, but typing does nothing. Why?

## Choices
- [ ] The input needs a `name` attribute :: `name` does not affect typing.
- [x] It is controlled by `value` but has no `onChange` to update state, so React keeps resetting it :: Add `onChange={e => setName(e.target.value)}`.
- [ ] Inputs must use `defaultValue` in React :: `defaultValue` is for uncontrolled inputs; `value` works with `onChange`.

## Answer
Setting `value` makes the input controlled: it always shows the state's value. Without an `onChange` handler that updates the state, every keystroke is immediately overwritten by the unchanged value. Add `onChange={e => setName(e.target.value)}`.

## Key points
- `value` without `onChange` is read-only

## Why it matters
One of the first form bugs every React developer hits.
