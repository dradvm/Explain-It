---
summary: A custom hook is a function whose name starts with use and that calls other hooks, letting components share stateful logic without sharing state. Extract one when the same effect-and-state pattern appears in several components.
prerequisites: rules-of-hooks, use-effect
related: data-fetching, use-ref, react-testing
---

# Lesson

Components can share UI by composition. To share **logic that uses hooks**, such as a subscription, a debounced value, or local-storage syncing, you extract a custom hook.

```tsx
function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function ProductSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 400);
  const results = useProductSearch(debouncedQuery);     // another custom hook
  ...
}
```

### Each call has its own state

Two components calling `useDebouncedValue` get **independent** state. A custom hook shares *logic*, not data. To share data, use context or a store.

### Another example

```tsx
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;                                   // corrupt or blocked storage
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}
```

### Guidelines

- The name **must** start with `use`, so the lint rules check it and readers know it follows the rules of hooks.
- Name it by **purpose** (`useOnlineStatus`, `useCart`), not by lifecycle (`useMount`).
- Return what consumers need: a value, a tuple like `useState`, or an object for several fields.
- Functions returned from a hook should be stable (`useCallback`) if consumers may put them in dependencies.
- A helper that calls no hooks is a normal function; don't prefix it with `use`.

### Testing

Test hooks through a small component, or with `renderHook` from React Testing Library.

# Common mistakes

- Expecting two components using the same hook to share state.
- Hooks named without `use`, hiding rule violations.
- Extracting a hook for code used once, adding indirection.
- Returning new function references each render that break consumers' dependencies.
- Generic lifecycle hooks (`useEffectOnce`) that hide what the effect is for.

# In practice

Real codebases have hooks like `useAuth`, `useDebounce`, `useMediaQuery`, `useForm`. Data libraries are also hooks: TanStack Query's `useQuery`, React Router's `useParams`. Interviewers may ask you to write a small one, like `useDebounce` or `useToggle`.

# Question: ch-write
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Three components each have the same code: a `useState` for `isOnline` and a `useEffect` that subscribes to the browser's `online` and `offline` events and cleans up. How would you remove the duplication, and do the components then share one state?

## Answer
I would extract a custom hook `useOnlineStatus()` that contains the `useState(navigator.onLine)` and the `useEffect` adding listeners for `online` and `offline`, updating the state, and removing the listeners in the cleanup, then returns `isOnline`. Each component replaces its copy with `const isOnline = useOnlineStatus();`. The components do not share a single state: each call to a hook has its own independent state and effect, so each component gets its own subscription. Here that is fine because they all read the same browser value. If truly shared data were needed, I would use context or a store, or `useSyncExternalStore` for an external source.

## Key points
- Extract to a hook named use...
- Contains state, effect and cleanup
- Each call has independent state
- Context or store for shared data

## Why it matters
A common practical question about reusing logic.

# Question: ch-share
intent: Conceptual
format: SingleChoice
difficulty: 1
parent: ch-write

## Prompt
`Header` and `Sidebar` both call `const [open, setOpen] = useToggle()`. `Header` calls `setOpen(true)`. What happens to `open` in `Sidebar`?

## Choices
- [ ] It becomes true too, because they use the same hook :: Hooks share logic, not state.
- [x] It stays unchanged; each component has its own state from its own call :: To share state, lift it up or use context.
- [ ] React throws an error for duplicate hooks :: Using the same hook in many components is normal.

## Answer
Each hook call creates its own state. Sharing requires lifting state to a common parent or using context or a store.

## Key points
- Independent state per call
- Lift state or context to share

## Why it matters
A frequent misconception.
