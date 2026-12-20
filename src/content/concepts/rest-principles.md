---
summary: REST is an architectural style for APIs: everything is a resource with a URL, HTTP methods express the action, requests are stateless, and responses use standard status codes. Knowing which methods are safe and idempotent matters for retries and caching.
prerequisites: http-request-lifecycle, http-status-codes
related: api-design
---

# Lesson

**REST** (Representational State Transfer) is a set of constraints for designing web APIs. Most "REST APIs" in practice follow the core ideas:

### Resources and representations

Everything the API exposes is a **resource** with a URL: `/api/products/42`. A client gets a **representation** of it, usually JSON. URLs are nouns; the HTTP method is the verb.

### Methods with meaning

| Method | Purpose | Safe | Idempotent |
|---|---|---|---|
| `GET` | Read | Yes | Yes |
| `POST` | Create, or trigger an action | No | No |
| `PUT` | Replace the whole resource | No | Yes |
| `PATCH` | Partially update | No | Not necessarily |
| `DELETE` | Remove | No | Yes |

- **Safe:** does not change server state. `GET` must never delete or modify anything.
- **Idempotent:** doing it once or ten times has the same effect on the server. `DELETE /products/42` twice leaves it deleted; `POST /orders` twice creates two orders.

Idempotency matters because networks fail: a client that times out does not know whether the request succeeded. Idempotent requests can be **retried safely**. For `POST`, APIs often accept an **idempotency key** header so a retry does not create a duplicate payment.

### Stateless

Each request carries everything needed to handle it, including authentication (a token or cookie). The server keeps no conversation state between requests, which makes it easy to run several server instances behind a load balancer.

### Other constraints

- **Client-server** separation: the UI and the API evolve independently.
- **Cacheable:** responses say whether they can be cached (`Cache-Control`, `ETag`).
- **Uniform interface:** consistent URLs, methods and status codes across the API.

### REST vs alternatives

**GraphQL** lets clients ask for exactly the fields they need through one endpoint; **gRPC** is efficient binary RPC, popular between services. REST remains the default for public and web APIs.

# Common mistakes

- Using `GET` for actions that change data, such as `GET /deleteUser?id=5`.
- Saying `PUT` and `PATCH` are the same.
- Confusing safe with idempotent: `DELETE` is idempotent but not safe.
- Calling any JSON-over-HTTP API "RESTful" while using `POST` for everything.

# In practice

Interviewers ask "PUT vs PATCH", "POST vs PUT" and "what is idempotent" constantly. In real systems, idempotency is what lets payment and order APIs survive client retries without double charging.

# Question: rest-put-patch
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between `POST`, `PUT` and `PATCH`?

## Answer
`POST` creates a new resource, typically at a collection URL like `/api/products`, with the server assigning the ID, or triggers an action; it is not idempotent, so sending it twice creates two resources. `PUT` replaces the entire resource at a known URL, like `/api/products/42`, with the representation sent; fields left out are reset, and it is idempotent, because sending the same `PUT` twice gives the same result. `PATCH` partially updates a resource, sending only the fields to change, such as the price, and is not guaranteed to be idempotent, for example a patch that increments a counter.

## Key points
- POST creates, not idempotent
- PUT replaces the whole resource, idempotent
- PATCH updates part of it
- Mentions idempotency

## Why it matters
One of the most frequent REST questions for freshers.

# Question: rest-idempotent
intent: Scenario
format: OpenEnded
difficulty: 3
parent: rest-put-patch

## Prompt
A mobile app calls `POST /api/payments`. The network times out, the app retries, and the customer is charged twice. Explain why and how the API could prevent it.

## Answer
`POST` is not idempotent: each request creates a new payment. When the first request actually succeeded but the response was lost, the client cannot tell, so its retry creates a second payment. The standard fix is an idempotency key: the client generates a unique key, such as a GUID, for each payment attempt and sends it in a header like `Idempotency-Key`, reusing the same key on retries. The server stores the key with the result, protected by a unique constraint; if it sees the same key again, it returns the original result instead of charging again. This makes the operation safe to retry.

## Key points
- POST is not idempotent
- Lost response makes the client retry a succeeded request
- Client-generated idempotency key reused on retry
- Server stores key with a unique constraint and returns the original result

## Why it matters
Connects a REST definition to a real, costly failure mode.
