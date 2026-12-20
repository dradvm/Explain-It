---
summary: Context lets a component provide a value that any descendant can read without passing props through every level. It suits app-wide, rarely changing values like the current user or theme; it is not a replacement for all state management.
prerequisites: lifting-state
related: use-effect
---

# Lesson

When many components at different depths need the same value, passing it through every intermediate component (**prop drilling**) becomes noisy. **Context** provides it directly:

```tsx
type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
```

```tsx
function Header() {
  const { theme, toggle } = useTheme();   // no props needed
  return <button onClick={toggle}>Theme: {theme}</button>;
}
```

### Good uses

- Current user and authentication status.
- Theme or language.
- Values that a component library shares with its parts.

### Things to know

- **Re-renders:** when the provider's value changes, every component using that context re-renders. Putting frequently changing data, such as text being typed, in a big shared context can make the whole app re-render.
- A new object in `value={{ ... }}` on every render also counts as a change. Memoise it with `useMemo` when it matters, or split contexts by how often they change.
- Context **passes** data; it does not manage it. The state still lives in a component (`useState`/`useReducer`) inside the provider.

### Alternatives

- **Composition:** pass components as `children` so intermediate layers don't need the data at all.
- **Server-state libraries** (TanStack Query, SWR) for data fetched from APIs, with caching.
- **State libraries** (Redux Toolkit, Zustand) for large, frequently changing client state.

# Common mistakes

- Putting all app state in one giant context.
- Using context for data only one or two nearby components need.
- Forgetting the provider and getting the default value (often `null`).
- Treating context as a full state management solution.

# In practice

Most apps use a few contexts: auth, theme, maybe a toast or notification system. Server data is usually better handled by a fetching library, and local state stays local.

# Question: ctx-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What problem does React Context solve, and when should you not use it?

## Answer
Context solves prop drilling: passing a value through many intermediate components that do not use it, just so a deeply nested component can read it. A provider supplies a value, and any descendant reads it with `useContext`, regardless of depth. It suits app-wide values that change rarely, such as the current user, theme or language. I would avoid it for data only a few nearby components share, where lifting state is simpler, and for frequently changing values in a widely used context, because every consumer re-renders whenever the value changes. Context only passes data; for complex client state or server data with caching, a state library or a data-fetching library is usually a better fit.

## Key points
- Solves prop drilling
- Provider plus useContext
- Good for user, theme, language
- Re-render cost for frequently changing values
- Not a full state management solution

## Why it matters
A standard React interview question, often paired with "Context vs Redux".

# Question: ctx-rerender
intent: Debugging
format: SingleChoice
difficulty: 3
parent: ctx-explain

## Prompt
An `AppContext` holds the user, the theme and the search box's current text. Typing in the search box makes the whole app feel sluggish. What is the most likely cause?

## Choices
- [ ] Context values are copied deeply on every keystroke :: Context passes references; it does not deep-copy.
- [x] Every keystroke changes the context value, so every component using `AppContext` re-renders :: Frequently changing data in a widely used context re-renders all its consumers.
- [ ] `useContext` makes network requests :: It only reads the nearest provider's value.

## Answer
Each keystroke changes the provider's value, and every component that calls `useContext(AppContext)` re-renders, even if it only needs the user or theme. Keep the search text in local state near the search box, or split it into a separate context so only the components that need it re-render.

## Key points
- Context changes re-render all consumers
- Keep fast-changing state local or split contexts

## Why it matters
A real performance pitfall of context.
