---
summary: Typing a URL starts a chain of steps: DNS resolves the name, a TCP and TLS connection is opened, an HTTP request is sent, the server processes it and returns a response, and the browser renders it. Knowing the chain tells you where to look when something is slow or broken.
related: http-status-codes, middleware-pipeline, cookies-vs-tokens
---

# Lesson

"What happens when you type a URL into the browser and press Enter?" is one of the most common web interview questions. Walk through it in order.

### 1. Parse the URL

`https://shop.vn/products?id=42` has a **scheme** (`https`), a **host** (`shop.vn`), a **path** (`/products`) and a **query string** (`id=42`).

### 2. DNS lookup

The browser needs an IP address for `shop.vn`. It checks its cache, the operating system's cache, then asks a **DNS resolver**, which queries DNS servers until it gets an answer such as `203.0.113.10`.

### 3. Open a connection

- A **TCP** connection to port 443 (the three-way handshake).
- A **TLS** handshake: the server proves its identity with a certificate, and both sides agree on encryption keys. That is the "S" in HTTPS.

### 4. Send the HTTP request

```http
GET /products?id=42 HTTP/1.1
Host: shop.vn
Accept: text/html
Cookie: session=abc123
```

A method, a path, headers, and for `POST`/`PUT` a body.

### 5. The server handles it

Often through a load balancer or reverse proxy first. In ASP.NET Core the request then passes through the **middleware pipeline** (HTTPS redirection, authentication, routing...), reaches a controller or endpoint, which may query a database, and a response is produced.

### 6. The response comes back

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=60
```

A status code, headers and a body.

### 7. The browser renders

It parses HTML into the DOM, requests CSS, JavaScript and images (more requests, often in parallel), builds the layout and paints the page. JavaScript may then call APIs and update the page.

### HTTP is stateless

Each request stands alone; the server does not remember the previous one. Cookies or tokens sent with each request are how a server knows who you are.

# Common mistakes

- Skipping DNS or TLS entirely.
- Confusing the URL path with the query string.
- Thinking the server remembers you between requests without cookies or tokens.
- Saying HTTPS only "hides the URL": it encrypts the whole request and verifies the server.

# In practice

This chain is your debugging map. "Site not found" is DNS; a certificate warning is TLS; a 500 is your server code; a slow page with a fast API is often front-end rendering or large assets. The browser's Network tab shows most of these steps for every request.

# Question: hrl-url
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What happens, step by step, when you type `https://shop.vn/products` into a browser and press Enter?

## Answer
The browser parses the URL into scheme, host and path. It resolves `shop.vn` to an IP address using DNS, checking caches first. It opens a TCP connection to the server on port 443 and performs a TLS handshake, in which the server presents its certificate and both sides agree on encryption keys. It then sends an HTTP `GET /products` request with headers such as `Host`, `Accept` and any cookies. The server, often behind a load balancer, processes the request, in ASP.NET Core through the middleware pipeline to a controller, possibly querying a database, and returns a response with a status code, headers and an HTML body. The browser parses the HTML, fetches CSS, JavaScript and images with further requests, builds the DOM and layout, and renders the page.

## Key points
- DNS resolution
- TCP and TLS connection
- HTTP request with method, path and headers
- Server processing and response with status code
- Browser parsing, extra requests and rendering

## Why it matters
The classic web fundamentals question; a structured answer shows you understand the whole stack.

# Question: hrl-stateless
intent: Conceptual
format: SingleChoice
difficulty: 1

## Prompt
HTTP is described as "stateless". What does that mean?

## Choices
- [ ] The server cannot store data in a database :: Servers store data freely; statelessness is about the protocol.
- [x] Each request is independent; the protocol itself does not remember earlier requests :: Right. Cookies or tokens sent with each request carry identity.
- [ ] Responses cannot be cached :: Caching is common and controlled by headers.

## Answer
Each HTTP request is independent and contains everything the server needs to handle it; the protocol keeps no memory of earlier requests. Applications add continuity by sending a cookie or token with every request.

## Key points
- Requests are independent
- Cookies or tokens carry identity

## Why it matters
Explains why sessions, cookies and tokens exist.
