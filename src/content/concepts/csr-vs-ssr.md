---
summary: Client-side rendering sends an empty HTML shell and builds the page with JavaScript in the browser; server-side rendering and static generation send ready HTML, then hydrate it. The choice affects first load speed, SEO, server cost and complexity.
prerequisites: components-composition
related: react-router, data-fetching, http-request-lifecycle, react-performance
---

# Lesson

### Client-side rendering (CSR)

The server returns a minimal `index.html` with a script. The browser downloads JavaScript, runs React, fetches data, then renders. A Vite single-page app works this way.

- **Pros**: simple static hosting (GitHub Pages, a CDN), fast navigation after the first load, no server to run.
- **Cons**: blank or loading screen until JS loads and runs; slower on weak phones and networks; search engines and link previews may see little content.

### Server-side rendering (SSR)

The server runs React for each request and returns full HTML. The browser shows content immediately, then React **hydrates**: it attaches event handlers to the existing HTML so it becomes interactive.

- **Pros**: content visible fast, good for SEO and social previews, data can be fetched close to the database.
- **Cons**: needs a server (cost, scaling), more complexity; the page looks ready before it is interactive.

### Static site generation (SSG)

HTML is generated **at build time** for each page and served from a CDN. Fast and cheap, ideal for content that rarely changes (docs, blogs, marketing). Incremental regeneration can refresh pages periodically.

### Frameworks

Next.js, Remix/React Router framework mode and Astro mix these per route. **React Server Components** run only on the server, sending rendered output without their JavaScript, which reduces bundle size.

### Hydration mismatches

If the HTML rendered on the server differs from the first client render, React warns and may re-render. Common causes: `Date.now()`, `Math.random()`, reading `window` or `localStorage` during render. Read browser-only values in an effect.

### Choosing

| Need | Good fit |
|---|---|
| Internal dashboard behind login | CSR |
| Public marketing site, blog, docs | SSG |
| E-commerce product pages needing SEO and fresh data | SSR or SSG with revalidation |
| Static hosting with no server | CSR or SSG |

# Common mistakes

- Saying CSR apps can never be indexed (Google renders JS, but slower and less reliably; other crawlers may not).
- Accessing `window` during render in SSR code.
- Choosing SSR for an app behind a login with no SEO needs.
- Confusing SSR with SSG.
- Forgetting the page is not interactive until hydration finishes.

# In practice

Interviewers ask this to see whether you understand where code runs. Mention trade-offs: first load, SEO, hosting cost, complexity, and that frameworks let you mix approaches per page.

# Question: ssr-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Compare client-side rendering and server-side rendering. For a public product catalogue that needs good SEO, which would you choose?

## Answer
With client-side rendering, the server sends an almost empty HTML file and the browser downloads and runs JavaScript to fetch data and build the page. It is simple to host statically and navigation is fast after the first load, but the first meaningful paint is slower, especially on weak devices, and crawlers and link previews may see little content. With server-side rendering, the server renders HTML per request so content appears immediately and is easy to index, then React hydrates it to make it interactive; it needs a running server and adds complexity. For a public catalogue that needs SEO, I would use SSR or static generation with periodic revalidation, for example with Next.js, so product pages ship complete HTML, while highly interactive parts like the cart can still run on the client.

## Key points
- CSR: empty shell, JS builds page, simple hosting
- SSR: HTML per request, then hydration
- Trade-offs: first load, SEO, server cost, complexity
- SEO catalogue: SSR or SSG with revalidation

## Why it matters
A common architecture question for frontend roles.

# Question: ssr-hydration
intent: Debugging
format: SingleChoice
difficulty: 3

## Prompt
In a Next.js page, a component renders `Last updated: {new Date().toLocaleTimeString()}`. The console shows a hydration mismatch warning. Why?

## Choices
- [ ] Dates cannot be rendered in React :: They can, as strings.
- [x] The time rendered on the server differs from the time rendered during the first client render, so the HTML does not match :: Render time-dependent or browser-only values after mount, in an effect.
- [ ] The component is missing a key :: Keys are for lists.

## Answer
Hydration expects the first client render to produce the same output as the server HTML. Time, random values and browser-only APIs differ between the two. Set such values in an effect after hydration, or pass them from the server.

## Key points
- First client render must match server HTML
- Time-dependent values cause mismatches

## Why it matters
A real issue in SSR frameworks.
