---
summary: React Testing Library tests components the way users use them: find elements by role and label, interact with user-event, and assert on what appears. Mock the network at the boundary, avoid testing implementation details, and await asynchronous UI.
prerequisites: unit-vs-integration, components-composition
related: custom-hooks, data-fetching, event-handling
---

# Lesson

### The idea

"The more your tests resemble the way your software is used, the more confidence they give you." Test what the user sees and does, not internal state or which hooks a component uses.

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('adds a todo when the form is submitted', async () => {
  const user = userEvent.setup();
  render(<TodoApp />);

  await user.type(screen.getByRole('textbox', { name: /new todo/i }), 'Buy milk');
  await user.click(screen.getByRole('button', { name: /add/i }));

  expect(screen.getByRole('listitem')).toHaveTextContent('Buy milk');
  expect(screen.getByRole('textbox', { name: /new todo/i })).toHaveValue('');
});
```

Tools: **Vitest** or Jest as the runner, **React Testing Library** to render and query, **user-event** for realistic interactions, **jest-dom** matchers like `toBeInTheDocument`.

### Queries, in order of preference

1. `getByRole('button', { name: 'Save' })`: how assistive technology sees the page.
2. `getByLabelText`, `getByPlaceholderText`, `getByText`.
3. `getByTestId`: last resort.

If you cannot find an element by role or label, real users of screen readers may not be able to either: a hint to fix accessibility.

| Prefix | When nothing is found | Use for |
|---|---|---|
| `getBy` | Throws | Elements that should be there now |
| `queryBy` | Returns null | Asserting something is **absent** |
| `findBy` | Waits, then throws | Elements that appear **asynchronously** |

### Async UI

```tsx
expect(await screen.findByText('3 results')).toBeInTheDocument();
```

Mock the network at the boundary with **MSW** (Mock Service Worker) or a mocked API module, not by mocking React hooks, so the component's real fetch logic runs.

### Avoid

- Asserting internal state or calling component methods.
- Snapshot tests of large trees that everyone updates without reading.
- Arbitrary `setTimeout` waits; use `findBy` or `waitFor`.
- Testing third-party libraries; test your behaviour.

### Beyond component tests

Pure functions (reducers, formatters) get plain unit tests. A few end-to-end tests with Playwright or Cypress cover critical flows like login and checkout in a real browser.

# Common mistakes

- Querying by class names or DOM structure.
- `getBy` for elements that appear later, causing flaky failures.
- Mocking so much that the test no longer exercises real behaviour.
- Testing implementation details that break on every refactor.
- No tests for loading and error states.

# In practice

Interviewers may ask how you would test a form or a component that fetches data. Answering with role queries, user-event, `findBy` and MSW shows modern practice.

# Question: rt-approach
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
How would you test a `ProductList` component that fetches products from `/api/products`, shows a spinner while loading, then the list, and an error message if the request fails?

## Answer
I would use React Testing Library with Vitest and mock the network at the boundary with MSW, so the component's real fetching code runs. For the success case, I register a handler returning two products, render the component, check the loading indicator is shown, then use `await screen.findByRole('listitem')` or `findAllByRole` to wait for the list and assert the product names appear and the spinner is gone using `queryBy...` returning null. For the failure case, I override the handler to return a 500, render, and `await screen.findByRole('alert')` to check the error message. I would also test the empty-list case. I would avoid checking internal state or mocking `useEffect`; the tests describe what a user sees.

## Key points
- RTL with Vitest
- Mock the network with MSW, not hooks
- findBy for async content; queryBy for absence
- Test loading, success, empty and error
- Assert on visible behaviour

## Why it matters
A practical testing question for frontend roles.

# Question: rt-query
intent: Comparison
format: SingleChoice
difficulty: 1

## Prompt
You want to assert that an error message is **not** shown after a successful save. Which query fits?

## Choices
- [ ] `getByText('Save failed')` :: It throws when the element is missing, failing the test.
- [x] `expect(screen.queryByText('Save failed')).not.toBeInTheDocument()` :: `queryBy` returns null when nothing matches.
- [ ] `findByText('Save failed')` :: It waits for the element to appear and fails if it does not.

## Answer
`queryBy` returns null instead of throwing, so it is the right tool for asserting absence.

## Key points
- queryBy for absence
- getBy throws; findBy waits

## Why it matters
Shows knowledge of the testing API.
