---
summary: Fetching data in React means handling loading, error and empty states, cancelling or ignoring stale responses, and caching results. You can do it with useEffect and an AbortController, but a library like TanStack Query handles caching, retries and refetching for you.
prerequisites: use-effect, async-await
related: state-management, custom-hooks, typescript-react, cors
---

# Lesson

### With useEffect

```tsx
function OrderList({ customerId }: { customerId: string }) {
  const [state, setState] = useState<
    { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; orders: Order[] }
  >({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetch(`/api/customers/${customerId}/orders`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch does not reject on 404/500
        return res.json() as Promise<Order[]>;
      })
      .then((orders) => setState({ status: 'success', orders }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', message: 'Could not load orders.' });
      });
    return () => controller.abort();                           // cancel when id changes or on unmount
  }, [customerId]);

  if (state.status === 'loading') return <Spinner />;
  if (state.status === 'error') return <p role="alert">{state.message}</p>;
  if (state.orders.length === 0) return <p>No orders yet.</p>;
  return <ul>{state.orders.map((o) => <li key={o.id}>#{o.id}</li>)}</ul>;
}
```

Details that matter:

- `fetch` only rejects on network failure; **check** `res.ok`.
- **Race conditions**: if `customerId` changes quickly, an older response may arrive last and overwrite the newer one. Aborting (or an `ignore` flag) in the cleanup prevents it.
- Handle **loading, error and empty** states, not just success.

### With TanStack Query

```tsx
const { data, isPending, isError, refetch } = useQuery({
  queryKey: ['orders', customerId],
  queryFn: ({ signal }) => api.getOrders(customerId, signal),
});

const mutation = useMutation({
  mutationFn: api.cancelOrder,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders', customerId] }),
});
```

It gives caching by key, deduplication of identical requests, background refetching, retries, stale-time control and invalidation after mutations. That is a lot of code you would otherwise write and debug yourself.

### Other good practice

- Put API calls in a small module (`api.getOrders`), not scattered through components.
- Show the previous data while refetching instead of a blank spinner.
- Avoid request **waterfalls**: start independent requests in parallel.
- In frameworks like Next.js, data is often fetched on the server instead.

# Common mistakes

- Not checking `res.ok`, treating a 500 error page as data.
- No cleanup, so stale responses overwrite fresh ones.
- Only handling the success state.
- Making the effect function itself `async` (it must return a cleanup or nothing, not a promise).
- Fetching the same data in many components without a cache.

# In practice

Interviewers often ask you to fetch and display a list in a live coding exercise. Handling loading, errors, empty results and cancellation stands out; mentioning TanStack Query shows awareness of real-world practice.

# Question: df-race
intent: Debugging
format: OpenEnded
difficulty: 3

## Prompt
A search box fetches results in a `useEffect` on every change of `query`. Users report that typing "phone" sometimes shows results for "ph". Why, and how do you fix it?

## Answer
This is a race condition. Each keystroke starts a request, and responses can arrive out of order: the slower request for "ph" may finish after the request for "phone" and overwrite the newer results with `setResults`. The fix is to make the effect ignore or cancel outdated requests in its cleanup: create an `AbortController` in the effect, pass its signal to `fetch`, and call `controller.abort()` in the cleanup, ignoring the resulting `AbortError`; or use an `ignore` flag set to true in the cleanup and checked before setting state. Debouncing the query reduces the number of requests, and a library like TanStack Query keys results by query and avoids the problem.

## Key points
- Responses arrive out of order
- Older response overwrites newer state
- Abort or ignore in the effect cleanup
- Debounce and query libraries help

## Why it matters
A real bug that tests deep understanding of effects.

# Question: df-ok
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
`fetch('/api/orders').then(r => r.json()).then(setOrders).catch(() => setError('Failed'))`. The server returns `500` with a JSON body `{ "error": "Internal" }`. What happens?

## Choices
- [ ] The catch block runs and shows "Failed" :: `fetch` only rejects on network errors.
- [x] `setOrders` receives `{ error: "Internal" }`, and the component may crash when it tries to map over it :: Check `r.ok` and throw for non-success statuses.
- [ ] `r.json()` throws because status is 500 :: Parsing works if the body is valid JSON.

## Answer
`fetch` resolves for any HTTP response, including 4xx and 5xx. The error body is treated as orders. Always check `response.ok` (or the status) before using the data.

## Key points
- fetch resolves on HTTP errors
- Check response.ok

## Why it matters
A very common oversight in fetch code.
