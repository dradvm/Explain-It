---
summary: Most state should stay local or be lifted to the nearest common parent. Server data belongs in a data-fetching cache like TanStack Query, URL state in the router, and only truly global client state, like the signed-in user or a cart, needs context or a store such as Zustand or Redux Toolkit.
prerequisites: lifting-state, context-api
related: use-reducer, data-fetching, react-router
---

# Lesson

"Which state management library should we use?" usually has a better first question: **what kind of state is it?**

| Kind | Example | Where it lives |
|---|---|---|
| Local UI state | Is this dropdown open, input text | `useState` in the component |
| Shared by nearby components | Selected tab used by siblings | Lift to the common parent |
| Server state | Products, orders, user profile from the API | A server-state cache: TanStack Query, SWR, RTK Query |
| URL state | Current page, filters, search query, selected ID | The URL, via the router |
| Form state | Field values, errors, touched | Local state or a form library (React Hook Form) |
| Global client state | Signed-in user, theme, cart, feature flags | Context, or a store (Zustand, Redux Toolkit) |

### Server state is different

Data from an API is a **copy** of what lives on the server. It needs loading and error states, caching, deduplication, refetching when stale, and invalidation after mutations. Putting it in Redux or context means writing all of that yourself. Server-state libraries do it for you, and they shrink "global state" dramatically.

### Context

Good for values that change rarely and are read in many places (theme, current user, locale). Every consumer re-renders when the value changes, so a large, frequently changing object in one context causes many renders. Split contexts or use a store.

### Stores

- **Zustand**: small API, components subscribe to slices with selectors, so they re-render only when their slice changes.
- **Redux Toolkit**: reducers, actions and DevTools time travel; more structure, which helps large teams and complex client logic.

### Principles

- Keep state as **close** to where it is used as possible.
- Keep a **single source of truth**; don't copy props or server data into extra state.
- Store the minimum and **derive** the rest during render (totals, filtered lists).
- Put shareable view state (filters, page) in the URL so refresh and links work.

# Common mistakes

- Putting everything, including server data, into a global store.
- One huge context causing the whole app to re-render.
- Copying server data into local state and letting it go stale.
- Keeping filters only in state, so refresh and shared links lose them.
- Adding a state library before there is a need.

# In practice

A modern React app is often: local state, TanStack Query for API data, the router for URL state, and a small context or Zustand store for the user and cart. Interviewers like to hear you separate server state from client state.

# Question: gsm-choose
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
A team wants to add Redux to their e-commerce app because "prop drilling is getting bad". The state includes product lists from the API, the cart, the signed-in user, category filters and whether the mobile menu is open. How would you organise it?

## Answer
I would first classify the state. Product lists are server state, so I would use a data-fetching library such as TanStack Query, which handles caching, loading and errors and refetching, instead of storing them in Redux. Category filters and pagination belong in the URL query string so refresh, back button and shared links work. The mobile menu flag is local UI state in the header component. The signed-in user and the cart are genuinely global client state; a small context with a reducer, or a lightweight store like Zustand, would be enough, and the cart could sync with the server. With server data and URL state out of the way, the remaining global state is small and Redux may not be needed, though Redux Toolkit is reasonable if the team wants its structure and DevTools.

## Key points
- Classify state by kind first
- Server state in a query cache
- Filters in the URL
- UI flags local
- Small global store or context for user and cart

## Why it matters
Shows architectural judgement rather than library preference.

# Question: gsm-context
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
An app keeps `{ user, theme, cart, notifications }` in one context. Every time a notification arrives, the whole page re-renders and feels slow. What is the most direct improvement?

## Choices
- [ ] Wrap the provider in `React.memo` :: The provider's value still changes.
- [x] Split the context by concern, or move fast-changing data to a store with selectors, so components only re-render for the data they read :: Every consumer of a context re-renders when its value changes.
- [ ] Convert all components to class components :: Classes have the same context behaviour.

## Answer
All consumers of a context re-render when its value changes. Splitting contexts or using a store with selectors limits re-renders to components that use the changed data.

## Key points
- All consumers re-render on value change
- Split contexts or use selector-based stores

## Why it matters
A real scaling problem with context.
