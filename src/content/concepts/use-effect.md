---
summary: useEffect runs side effects after React renders, synchronising a component with something outside React. Its dependency list and cleanup decide when it runs and what it leaves behind.
prerequisites: async-await
related: state-and-rendering
---

# Lesson

A React component's render should be a pure calculation from props and state to UI. Anything that reaches outside, fetching data, subscribing to events, setting timers, changing `document.title`, is a **side effect** and belongs in `useEffect`.

```tsx
function OnlineStatus({ userId }: { userId: string }) {
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const unsubscribe = presence.subscribe(userId, setOnline); // start
    return () => unsubscribe();                                // cleanup
  }, [userId]);

  return <span>{online ? 'Online' : 'Offline'}</span>;
}
```

### The dependency array

| Array | Effect runs |
|---|---|
| none | after every render |
| `[]` | once, after the first render |
| `[userId]` | after the first render and whenever `userId` changes |

List **every** value from the component the effect uses. Leaving one out means the effect keeps using a stale value.

### Cleanup

The function returned from the effect is the **cleanup**. React runs it before the effect runs again and when the component unmounts. It undoes what the effect started: unsubscribe, clear a timer, abort a request. Without it, a component that changes `userId` three times holds three subscriptions.

This is a general idea, not a React quirk: anything you acquire, you release. It is the same reason C# has `using` and `Dispose`.

### Fetching data safely

```tsx
useEffect(() => {
  const controller = new AbortController();
  fetch(`/api/products/${id}`, { signal: controller.signal })
    .then(r => r.json())
    .then(setProduct)
    .catch(() => { /* aborted or failed */ });
  return () => controller.abort(); // ignore the old request if id changes
}, [id]);
```

Without the abort, a slow response for an old `id` can arrive after a newer one and overwrite it: a race condition.

### When you do not need an effect

Values computed from props or state do not need an effect: compute them during render. Using an effect plus extra state to "sync" them causes an extra render and bugs.

# Common mistakes

- Missing dependencies, so the effect uses stale values.
- No cleanup for subscriptions, timers or requests.
- Using an effect to compute derived data that could be calculated during render.
- Setting state in an effect without a correct dependency array, causing an infinite loop.

# In practice

In real projects much data fetching moves to a library such as TanStack Query, which handles caching, cancellation and races. You still need `useEffect` for subscriptions, timers, and integrating non-React code, and interviewers use it to test whether you understand rendering and side effects.

# Question: ue-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is `useEffect` for, and what does the dependency array control?

## Answer
`useEffect` runs side effects after React renders a component: work that reaches outside the render, such as fetching data, subscribing to events, setting timers or updating the document title. The dependency array controls when the effect runs again: with no array it runs after every render, with an empty array only after the first render, and with values in the array whenever any of those values change. The array should list every prop, state or other value from the component that the effect uses, otherwise the effect can keep using stale values.

## Key points
- Side effects after render, not during it
- No array / empty array / listed values
- List every value the effect uses

## Why it matters
The most asked React hooks question.

# Question: ue-cleanup-bug
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
A chat component subscribes to a room in `useEffect` with `[roomId]` as dependencies. After switching rooms a few times, messages from old rooms still appear. What is missing?

## Answer
The effect has no cleanup function, so every time `roomId` changes a new subscription is added while the old ones stay active, and they keep delivering messages. The effect should return a function that unsubscribes from the current room. React runs it before re-running the effect for the new room and when the component unmounts, so only one subscription is ever active.

```tsx
useEffect(() => {
  const sub = chat.subscribe(roomId, addMessage);
  return () => sub.unsubscribe();
}, [roomId]);
```

## Key points
- Old subscriptions are never removed
- Return a cleanup function from the effect
- Cleanup runs before the next effect and on unmount

## Why it matters
Leaked subscriptions and timers are the most common real `useEffect` bug.

# Question: ue-race
intent: Scenario
format: OpenEnded
difficulty: 3
parent: ue-cleanup-bug

## Prompt
A product page fetches details in `useEffect` when `id` changes. A user clicks quickly from product 1 to product 2, but the page ends up showing product 1's details. How can that happen, and how do you prevent it?

## Answer
Both requests are in flight at once. If the response for product 1 arrives after the response for product 2, the effect for product 1 still calls `setProduct` and overwrites the newer data: a race condition. The fix is to cancel or ignore stale responses in the cleanup: use an `AbortController` and call `abort()` in the cleanup, or set an `ignore` flag in the cleanup and skip `setProduct` when it is set. When `id` changes, React runs the cleanup for the old effect, so the old response can no longer update state. A data library like TanStack Query handles this automatically.

## Key points
- Responses can arrive out of order
- The old effect overwrites newer state
- Cancel or ignore in the cleanup (AbortController or flag)
- Mentions a library alternative

## Why it matters
Shows you can reason about async timing in UI code.
