---
summary: An error thrown while rendering unmounts the whole React tree unless an error boundary catches it and shows a fallback. Boundaries catch render and lifecycle errors, not errors in event handlers or async code, which you handle with try/catch and state.
prerequisites: component-lifecycle
related: data-fetching, react-router, exceptions
---

# Lesson

If a component throws during render, for example reading `order.customer.name` when `customer` is null, React cannot finish the render. Without a boundary, **the whole app unmounts** and the user sees a blank page.

### An error boundary

Boundaries are still written as class components (or with the `react-error-boundary` package):

```tsx
class ErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };                       // switch to the fallback UI
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportError(error, info.componentStack);         // send to Sentry or similar
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
```

With the library:

```tsx
<ErrorBoundary fallbackRender={({ resetErrorBoundary }) => (
  <div role="alert">
    <p>This section failed to load.</p>
    <button onClick={resetErrorBoundary}>Try again</button>
  </div>
)}>
  <OrderHistory />
</ErrorBoundary>
```

### What boundaries catch

| Caught | Not caught |
|---|---|
| Errors during render | Errors in event handlers |
| Errors in lifecycle methods and effects' setup | Async code: `setTimeout`, promise callbacks |
| Errors in constructors of child components | Errors in the boundary itself |
| | Server-side rendering errors |

For handlers and async code, use `try/catch` and put the error in state so the UI can show it. (Throwing from state during render, as some libraries do, brings it back under the boundary.)

### Where to place them

- One at the **top**, so a crash shows a friendly page instead of a blank screen.
- Around **independent sections** (a sidebar widget, a chart, a comments panel) so one failure does not take down the page.
- Routers often have their own: React Router's `errorElement`.

Always **report** caught errors to a monitoring service; a boundary that silently hides bugs is not much better than a crash.

# Common mistakes

- No boundary at all, so one bad record blanks the whole app.
- Expecting boundaries to catch errors in click handlers or fetch callbacks.
- A single boundary wrapping everything, so a small widget failure replaces the whole page.
- Not logging or reporting the error.
- Fallbacks with no way to recover (retry or navigate away).

# In practice

Production React apps combine a top-level boundary, section-level boundaries around risky widgets, and error tracking such as Sentry. Interviewers often ask what boundaries do not catch.

# Question: eb-scope
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is an error boundary in React, and which errors does it not catch? How do you handle those?

## Answer
An error boundary is a component that catches errors thrown while rendering its children, in their lifecycle methods or constructors, shows a fallback UI instead of letting the whole tree unmount, and can report the error through `componentDidCatch`. It is a class component using `getDerivedStateFromError`, or the `react-error-boundary` package. It does not catch errors in event handlers, in asynchronous code such as `setTimeout` or promise callbacks, during server-side rendering, or in the boundary itself, because those happen outside React's render process. For those I use `try/catch` in the handler or `.catch` on the promise, store the error in state, and render an error message; data libraries like TanStack Query expose an error state for this.

## Key points
- Catches render, lifecycle and constructor errors in children
- Shows a fallback instead of a blank app
- Not event handlers, async code, SSR or itself
- try/catch and error state for those

## Why it matters
Tests error-handling knowledge on the frontend.

# Question: eb-place
intent: Design
format: SingleChoice
difficulty: 2
parent: eb-scope

## Prompt
A dashboard has a top navigation, a revenue chart, a recent-orders table and a notifications panel. The chart library sometimes crashes on unusual data. What boundary setup is best?

## Choices
- [ ] One boundary around the entire app only :: A chart crash would replace the whole dashboard with the fallback.
- [x] A top-level boundary plus a boundary around the chart (and other independent widgets), each with a local fallback and retry :: The rest of the dashboard keeps working when one widget fails.
- [ ] No boundaries; wrap the chart in try/catch :: try/catch around JSX does not catch errors thrown while the child renders.

## Answer
Section-level boundaries isolate failures so one widget's crash shows a small fallback while the rest of the page stays usable; the top-level boundary is the last safety net.

## Key points
- Isolate independent sections
- Keep a top-level safety net

## Why it matters
Shows practical resilience thinking.
