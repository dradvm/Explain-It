---
summary: JSX is syntax that compiles to function calls creating React elements. It is JavaScript with markup: expressions go in braces, attributes use camelCase like className, and conditions are written with ternaries and &&.
related: components-composition, lists-and-keys, semantic-html, js-closures-this
---

# Lesson

JSX looks like HTML but compiles to JavaScript:

```tsx
const el = <h1 className="title">Hello, {user.name}</h1>;
// compiles to roughly:
const el = jsx('h1', { className: 'title', children: ['Hello, ', user.name] });
```

The result is a plain object describing what to render, a **React element**. React compares these descriptions between renders and updates the real DOM.

### Rules

- **One root** per expression; use a fragment `<>...</>` to avoid an extra `div`.
- **Close every tag**: `<img />`, `<input />`.
- **camelCase attributes**: `className`, `htmlFor`, `onClick`, `tabIndex`; `style` takes an object: `style={{ marginTop: 8 }}`.
- **Braces hold expressions**, not statements: `{items.length}`, `{formatPrice(p)}`, but not `if` or `for`.
- Text in braces is **escaped** automatically, which protects against XSS. `dangerouslySetInnerHTML` turns that off; only use it with sanitised HTML.

### Conditional rendering

```tsx
{isLoading ? <Spinner /> : <ProductList items={items} />}
{error && <p role="alert">{error}</p>}
{count > 0 && <Badge>{count}</Badge>}
```

Watch out: `{items.length && <List />}` renders `0` when the array is empty, because `0` is a value React displays. Use `items.length > 0 &&`.

Returning `null` from a component renders nothing.

### Lists

```tsx
<ul>
  {products.map((p) => <li key={p.id}>{p.name}</li>)}
</ul>
```

Each item needs a stable `key`.

### Components are capitalised

`<button>` is an HTML element; `<Button>` is your component. Lowercase names are treated as DOM tags.

# Common mistakes

- `class` instead of `className`, `for` instead of `htmlFor`.
- `{count && ...}` rendering `0`.
- Putting `if` statements inside braces.
- Using `dangerouslySetInnerHTML` with user input.
- Lowercase component names.

# In practice

You write JSX in every React file. Interviewers ask what JSX compiles to to check you know it is just JavaScript, and the `&&` with `0` bug is a classic code-reading question.

# Question: jsx-what
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is JSX, and what does the browser actually run?

## Answer
JSX is a syntax extension that lets you write markup-like code inside JavaScript. Browsers cannot run it directly; a compiler such as the TypeScript compiler, Babel or esbuild in Vite turns each tag into a function call, like `jsx('h1', { className: 'title', children: ... })`, which returns a plain object called a React element describing what should appear. React uses those objects to build and update the DOM. Because it is JavaScript, expressions go in braces, attributes follow DOM property names such as `className`, and values in braces are escaped by default.

## Key points
- Syntax extension, not HTML
- Compiled to function calls returning React elements
- Elements are plain objects describing UI
- Braces for expressions; escaping by default

## Why it matters
Basic understanding that interviewers check early.

# Question: jsx-zero
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`messages` is an empty array. What does this render?

```tsx
<div>{messages.length && <MessageList items={messages} />}</div>
```

## Choices
- [ ] Nothing inside the div :: `0 && ...` evaluates to `0`, and React renders numbers.
- [x] The text `0` :: `messages.length` is `0`, the `&&` returns it, and React displays the number.
- [ ] An empty `MessageList` :: The right side is never evaluated.

## Answer
It renders `0`. Use `messages.length > 0 && ...` or a ternary so the condition is a boolean.

## Key points
- && returns the left value when falsy
- React renders 0 but not false

## Why it matters
A real bug that shows up in production UIs.
