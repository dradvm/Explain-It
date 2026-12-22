---
summary: A client-side router maps URLs to components without full page reloads, using the History API. React Router provides routes, nested layouts, links, URL parameters and search params; static hosts need a fallback to index.html or hash routing.
prerequisites: components-composition
related: state-management, http-request-lifecycle, csr-vs-ssr
---

# Lesson

In a single-page app, the browser loads one HTML page. The router reads the URL, renders matching components, and updates the URL with the **History API** (`pushState`) when the user navigates, without asking the server for a new page.

### Routes

```tsx
const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,            // header, nav, <Outlet />
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: 'products', element: <ProductList /> },
      { path: 'products/:productId', element: <ProductDetail /> },
      { path: 'account', element: <RequireAuth><Account /></RequireAuth> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(root).render(<RouterProvider router={router} />);
```

`AppLayout` renders `<Outlet />` where child routes appear, so the layout persists while the page changes.

### Navigating and reading the URL

```tsx
<Link to={`/products/${p.id}`}>{p.name}</Link>            // not <a href>, which reloads the page
<NavLink to="/account">Account</NavLink>                    // adds an active state

const { productId } = useParams();                          // from the path, always a string
const [params, setParams] = useSearchParams();              // ?category=shoes&page=2
const navigate = useNavigate();                             // navigate('/checkout') after an action
```

Put filters, sorting and paging in **search params**: refresh, back/forward and shared links all keep them.

### Protected routes

A wrapper checks auth and redirects: `if (!user) return <Navigate to="/login" replace state={{ from: location }} />`. This is only **UX**: the API must still check authorization on every request, because client code can be bypassed.

### Deploying an SPA

Refreshing `/products/42` asks the **server** for that path. A static host that does not know it returns 404. Fixes: configure a fallback to `index.html` (a rewrite in `vercel.json` on Vercel), or use **hash routing** (`/#/products/42`), which GitHub Pages handles without configuration.

### Code splitting

Lazy-load route components (`React.lazy` or the route's `lazy` option) so users download only the code for pages they visit.

# Common mistakes

- `<a href>` for internal links, reloading the whole app.
- Forgetting that `useParams` values are strings (or undefined).
- Keeping filters only in component state.
- Treating client-side route guards as security.
- 404s on refresh because the host has no fallback.

# In practice

Almost every React app uses a router. Interviewers ask how SPA routing works without reloads, how to read parameters, how to protect routes, and why refresh can 404 in production.

# Question: rr-refresh
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
A React app works when navigating with links, but refreshing on `/orders/15` after deployment shows the host's 404 page. Why, and how do you fix it?

## Answer
Client-side routing changes the URL with the History API without contacting the server, so links work. A refresh, though, makes the browser request `/orders/15` from the server. A static host only has `index.html` and asset files, finds no file at that path, and returns 404 before React ever loads. The fix is to configure the host to serve `index.html` for unknown paths, a rewrite or fallback rule, so the app loads and the router renders the right page; real asset paths must still be served normally, and the app should render its own not-found page for unknown routes. Where rewrites are not possible, such as plain GitHub Pages, hash routing (`/#/orders/15`) works because the part after `#` is never sent to the server.

## Key points
- History API navigation doesn't hit the server
- Refresh requests the path from the server
- Static host has no file there
- Fallback to index.html, or hash routing

## Why it matters
A common deployment problem.

# Question: rr-guard
intent: Conceptual
format: SingleChoice
difficulty: 2

## Prompt
An admin page is wrapped in a `RequireAdmin` component that redirects non-admins. Is the admin data now protected?

## Choices
- [ ] Yes, non-admins can never reach the page :: Client code can be modified or bypassed.
- [x] No; the guard only improves UX. The API endpoints that return admin data must check the user's role on the server :: Anyone can call the API directly.
- [ ] Yes, if the route uses lazy loading :: Lazy loading is about performance.

## Answer
Client-side guards hide UI but cannot enforce security: users can edit JavaScript or call the API with tools like curl. Authorization must be enforced by the server on every request.

## Key points
- Route guards are UX
- Server enforces authorization

## Why it matters
Connects frontend routing with real security.
