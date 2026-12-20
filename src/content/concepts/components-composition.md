---
summary: A React component is a function that takes props and returns UI. You build screens by composing small components, passing content through children instead of adding configuration props, and keeping each component focused on one job.
prerequisites: jsx-basics
related: props-vs-state, lifting-state, single-responsibility
---

# Lesson

### Function components

```tsx
type ProductCardProps = { name: string; price: number; onAdd: () => void };

function ProductCard({ name, price, onAdd }: ProductCardProps) {
  return (
    <article className="card">
      <h3>{name}</h3>
      <p>{price.toLocaleString('vi-VN')} ₫</p>
      <button onClick={onAdd}>Add to cart</button>
    </article>
  );
}
```

Props are **read-only** inputs. A component must not modify its props; given the same props and state, it should return the same UI (render is pure).

### Composition with `children`

Instead of one component with many options, accept content:

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

<Card title="Shipping address">
  <AddressForm />
</Card>
```

`Card` does not need to know what is inside. You can also pass elements in other props, called slots: `<Layout sidebar={<Filters />} main={<Results />} />`.

### Props explosion

A sign a component does too much: `<Modal showHeader showFooter footerAlign="right" confirmText="..." cancelText="..." hideClose ... />`. Splitting it into composable parts (`<Modal><Modal.Header/>...</Modal>` or children) is usually simpler.

### Splitting components

Split when a part has its own responsibility, is reused, or has its own state. Don't split every three lines: indirection has a cost too.

### Presentational vs container

A useful habit: some components only display data from props (easy to reuse and test), while others fetch data and manage state and pass it down. Hooks have made this split less strict, but separating data logic from display still helps.

### Defining components inside components

```tsx
function Page() {
  function Row() { ... }   // a new component type on every render
  return <Row />;
}
```

`Row` is a new function each render, so React unmounts and remounts it, losing its state and focus. Define components at the top level.

# Common mistakes

- Mutating props.
- Huge components with dozens of boolean props.
- Defining a component inside another component.
- Splitting into tiny components with no reason.
- Duplicating markup instead of composing a shared layout.

# In practice

Design systems are built from composable pieces: `Card`, `Stack`, `Dialog`, `Field`. Reviewers prefer a component that accepts `children` over one with ten flags.

# Question: cmp-compose
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
A teammate's `Modal` component has grown to 15 props: `title`, `showFooter`, `confirmText`, `cancelText`, `onConfirm`, `hideCloseButton`, `size`, `bodyText`, `showIcon`, and more. Each new screen adds another prop. What would you suggest?

## Answer
The component is configured through flags for every variation, so it keeps growing and each new use case changes it. I would make it composable: `Modal` handles only the overlay, focus trap, Escape key and close behaviour, and renders `children`. Content is passed in, either as free JSX or with small parts like `Modal.Header`, `Modal.Body` and `Modal.Footer` that screens combine as needed. A confirmation dialog becomes a small component built from those parts. Each screen controls its own content, the core stays stable and small, and fewer props means fewer combinations to test.

## Key points
- Too many configuration props is a smell
- Core handles behaviour and accessibility
- Content passed through children or slots
- Specific variants built by composition

## Why it matters
Shows component design thinking, not just syntax.

# Question: cmp-nested
intent: Debugging
format: SingleChoice
difficulty: 3

## Prompt
Inside `SearchPage`, a developer defines `function SearchInput() { ... }` and renders `<SearchInput />`. The input loses focus after every keystroke. Why?

## Choices
- [ ] The input is missing a `key` :: Keys are for list items.
- [x] `SearchInput` is redefined on every render of `SearchPage`, so React sees a new component type and remounts the input :: Move the component definition outside `SearchPage`.
- [ ] `onChange` is too slow :: Speed does not cause remounting.

## Answer
Each render creates a new `SearchInput` function. React compares component types by reference, sees a different type, unmounts the old input and mounts a new one, losing focus and state. Define components at module level.

## Key points
- Component defined inside render is a new type each time
- Remount loses state and focus

## Why it matters
A confusing bug that tests understanding of reconciliation.
