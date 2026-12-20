---
summary: TypeScript types a React component's props, state, events and API data, catching mistakes before the browser does. Type props with a type or interface, let useState infer when it can, and model data that can be missing with union types.
prerequisites: components-composition
related: props-vs-state, data-fetching, nullable-references
---

# Lesson

### Props

```tsx
type ButtonProps = {
  variant?: 'primary' | 'ghost';             // optional, limited to two values
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;                 // anything renderable
};

function Button({ variant = 'primary', disabled = false, onClick, children }: ButtonProps) {
  return <button className={variant} disabled={disabled} onClick={onClick}>{children}</button>;
}
```

To accept every native button attribute: `type ButtonProps = React.ComponentProps<'button'> & { variant?: ... }`.

### State

```tsx
const [count, setCount] = useState(0);                 // inferred: number
const [user, setUser] = useState<User | null>(null);    // explicit: starts null
const [items, setItems] = useState<Product[]>([]);      // empty array needs a type
```

With `User | null`, TypeScript forces you to handle `null` before using `user.name`.

### Events

```tsx
function handleChange(e: React.ChangeEvent<HTMLInputElement>) { setName(e.target.value); }
function handleSubmit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); }
```

Inline handlers infer the type automatically.

### Modelling request state

```tsx
type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Product[] };
```

A **discriminated union** makes impossible combinations (loading *and* data *and* error) unrepresentable, and `switch (state.status)` narrows the type in each branch.

### API data is not trusted

`await res.json()` returns `any`. Writing `as Product[]` only silences the compiler; it does not check the data. For data from outside, validate at the boundary (for example with Zod) or at least handle unexpected shapes.

### Avoid

- `any`: switches type checking off. Prefer `unknown` and narrow it.
- `!` non-null assertions to silence errors you have not thought about.
- `React.FC` is optional; typing props directly is the common style today.

# Common mistakes

- `useState([])` inferring `never[]`, then failing on push.
- `as SomeType` on API responses treated as validation.
- `any` everywhere, losing the benefit.
- Several booleans (`isLoading`, `isError`) that can contradict each other.
- Overusing `!` to silence null errors.

# In practice

Most new React codebases use TypeScript. Interviewers ask how you type props and children, how you handle nullable state, and why `as` is not validation.

# Question: tsr-union
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
A component uses `const [isLoading, setIsLoading] = useState(false); const [error, setError] = useState<string | null>(null); const [data, setData] = useState<Order[] | null>(null);`. A bug shows a spinner and an error at the same time. How would TypeScript help prevent this?

## Answer
Three separate pieces of state can drift into combinations that should be impossible, like loading with an error still set. I would model it as one discriminated union: `type State = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: Order[] }`, stored in a single `useState<State>`. Each transition replaces the whole state, so you cannot be loading and in error at once, and `data` only exists in the success case. Rendering with `switch (state.status)` lets TypeScript narrow the type in each branch, and with an exhaustiveness check it complains if a new status is not handled.

## Key points
- Separate booleans allow impossible states
- Discriminated union with a status field
- Single state replaced on each transition
- Narrowing in switch; exhaustiveness

## Why it matters
Shows how types improve design, not just catch typos.

# Question: tsr-as
intent: Conceptual
format: SingleChoice
difficulty: 2

## Prompt
`const products = (await res.json()) as Product[];` What does `as Product[]` guarantee at runtime?

## Choices
- [ ] That the response is a valid array of products :: Type assertions are erased at compile time.
- [x] Nothing; it only tells the compiler to trust you, so a wrong response shape fails later :: Validate external data, for example with a schema library.
- [ ] That missing fields are filled with defaults :: No code is generated.

## Answer
TypeScript types disappear after compilation. An assertion changes only what the compiler believes. If the API returns an error object or a different shape, the code fails later in confusing places. Validate data at the boundary.

## Key points
- Types are erased at runtime
- Assertions are not validation

## Why it matters
A common false assumption about TypeScript.
