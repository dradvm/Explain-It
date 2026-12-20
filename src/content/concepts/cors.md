---
summary: CORS is a browser rule that lets a server say which other websites may read its responses through JavaScript. A CORS error means the server did not allow your page's origin, and it must be fixed on the server, not in the front end.
prerequisites: http-request-lifecycle
related: cookies-vs-tokens, middleware-pipeline
---

# Lesson

Your React app runs on `http://localhost:5173` and calls your API on `https://localhost:7001`. The browser console shows:

```text
Access to fetch at 'https://localhost:7001/api/products' from origin 'http://localhost:5173'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present.
```

### Same-origin policy

An **origin** is scheme + host + port. `http://localhost:5173` and `https://localhost:7001` are different origins. By default, browsers stop JavaScript on one origin from **reading responses** from another. This protects you: a malicious site cannot use your logged-in browser to read your bank's API.

### CORS relaxes it, on the server's terms

**Cross-Origin Resource Sharing** lets the server declare who may read its responses, using headers:

```http
Access-Control-Allow-Origin: http://localhost:5173
```

For "non-simple" requests (such as `PUT`, `DELETE`, JSON bodies, or an `Authorization` header) the browser first sends a **preflight** `OPTIONS` request asking permission, and only sends the real request if the server approves.

### Configuring it in ASP.NET Core

```csharp
builder.Services.AddCors(options =>
    options.AddPolicy("frontend", policy => policy
        .WithOrigins("http://localhost:5173", "https://app.shop.vn")
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();
app.UseCors("frontend");   // before authentication and the endpoints
```

### Key facts

- CORS is enforced by the **browser**. Postman, curl and server-to-server calls ignore it, which is why "it works in Postman".
- It is fixed on the **server** (or by serving front end and API from one origin, or a dev proxy). Nothing in the front-end code can bypass it.
- CORS is **not** API security. It does not stop anyone calling your API directly; authentication and authorization do that.
- `AllowAnyOrigin()` together with credentials (cookies) is not allowed, and allowing any origin with cookies would be dangerous anyway.

# Common mistakes

- Trying to fix CORS in the React code or adding `Access-Control-Allow-Origin` to the request.
- Using `AllowAnyOrigin()` in production by reflex.
- Calling `UseCors` in the wrong place in the middleware order.
- Believing CORS protects the API from non-browser clients.

# In practice

You will hit CORS on your first full-stack project. Fix it with a named policy listing the real front-end origins, or use Vite's dev server proxy during development so the browser only ever talks to one origin.

# Question: cors-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is CORS, why does the browser enforce it, and why does the same API call work in Postman but fail in the browser?

## Answer
Browsers enforce the same-origin policy: JavaScript from one origin, meaning scheme, host and port, cannot read responses from another origin by default. That protects users, because a malicious site cannot use the user's logged-in browser to read data from another site. CORS, Cross-Origin Resource Sharing, lets a server relax that by sending headers such as `Access-Control-Allow-Origin` that list which origins may read its responses; for non-simple requests the browser first sends a preflight `OPTIONS` request to ask. Postman is not a browser and does not enforce the same-origin policy, so it ignores CORS entirely. That also shows CORS is not a security control for the API itself; it only governs what browsers allow pages to read.

## Key points
- Origin is scheme + host + port
- Same-origin policy protects users in the browser
- Server allows origins with headers; preflight for non-simple requests
- Postman ignores it because only browsers enforce it

## Why it matters
Nearly every fresher hits a CORS error on their first full-stack project.

# Question: cors-fix
intent: Debugging
format: SingleChoice
difficulty: 2
parent: cors-explain

## Prompt
Your React app on `http://localhost:5173` gets a CORS error calling your ASP.NET Core API. What is the correct fix?

## Choices
- [ ] Add an `Access-Control-Allow-Origin` header to the `fetch` request :: That is a response header; the browser decides based on what the server returns.
- [x] Configure a CORS policy on the API that allows `http://localhost:5173`, and call `UseCors` in the pipeline :: The server must declare which origins may read its responses.
- [ ] Disable CORS in the browser :: That only hides the problem on your machine and is unsafe.

## Answer
Configure CORS on the server: add a policy with `WithOrigins("http://localhost:5173")` and call `app.UseCors(...)` before authentication and the endpoints. Alternatively, use the Vite dev proxy so the browser talks to one origin during development.

## Key points
- CORS is fixed on the server
- Allow the specific origin

## Why it matters
Checks you know where the fix belongs.
