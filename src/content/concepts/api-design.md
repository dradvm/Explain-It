---
summary: A good API endpoint uses resource-based URLs, the right HTTP method and status codes, validates input, and returns a stable, predictable shape. Design it from the client's point of view.
prerequisites: http-status-codes, rest-principles
related: layered-architecture, model-validation
---

# Lesson

Designing an endpoint is a common interview task: "Design the API for a to-do app" or "How would you expose orders?". Work through these decisions.

### 1. Resources and URLs

URLs name **things** (nouns), and HTTP methods say what to do:

| Action | Method and URL | Success |
|---|---|---|
| List orders | `GET /api/orders?status=paid&page=2` | 200 |
| Get one | `GET /api/orders/42` | 200 / 404 |
| Create | `POST /api/orders` | 201 + `Location` |
| Replace | `PUT /api/orders/42` | 200 / 204 |
| Partial update | `PATCH /api/orders/42` | 200 / 204 |
| Delete | `DELETE /api/orders/42` | 204 |
| Sub-resource | `GET /api/orders/42/items` | 200 |

Avoid verbs in URLs such as `/getOrders` or `/deleteOrder?id=42`. For actions that are not plain CRUD, a sub-resource reads well: `POST /api/orders/42/cancellation`.

### 2. Request and response shapes

- Accept a request DTO with only the fields the client may set.
- Return a response DTO; never expose database entities.
- Keep naming consistent (camelCase JSON) and dates in ISO 8601 with time zone.

### 3. Errors

Use the right status code and a consistent error body. ASP.NET Core's **ProblemDetails** format is a good default:

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": { "quantity": ["Quantity must be at least 1."] }
}
```

### 4. Lists

Never return an unbounded list. Support **pagination** (`page` and `pageSize`, or a cursor), and filtering and sorting through query parameters.

### 5. Evolution

Clients depend on your contract. Adding an optional field is safe; renaming or removing one breaks clients. For breaking changes, version the API (`/api/v2/...`).

### 6. Security

Authenticate, check that the user may access *this* resource (not just any resource), validate every input, and rate-limit sensitive endpoints such as login.

# Common mistakes

- Verbs in URLs and everything as `POST`.
- Returning `200` with an error message in the body.
- Unbounded lists.
- Checking that a user is logged in but not that the order belongs to them.

# In practice

Most APIs you build will be resource-based JSON over HTTP, documented with OpenAPI (Swagger). Thinking about status codes, DTOs, pagination and authorization up front avoids most later rework.

# Question: api-design-todo
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Design the REST API for a personal to-do list: users can list, create, update, complete and delete their tasks. Give the endpoints, methods and status codes.

## Answer
I would use `/api/tasks` as the resource, scoped to the logged-in user. `GET /api/tasks?completed=false&page=1&pageSize=20` lists the user's tasks with filtering and pagination, returning 200. `GET /api/tasks/{id}` returns one task with 200, or 404 if it does not exist or belongs to someone else. `POST /api/tasks` with a title and optional due date creates a task, returning 201 Created with a `Location` header; invalid input returns 400 with ProblemDetails. `PATCH /api/tasks/{id}` updates fields such as the title or `completed: true`, returning 200 with the updated task; completing is just an update. `DELETE /api/tasks/{id}` returns 204. Every endpoint requires authentication, returning 401 if missing, and checks that the task belongs to the current user. Responses use DTOs, not entities.

## Key points
- Resource URLs with correct methods
- Correct status codes including 201 and 204
- Pagination or filtering on the list
- Validation errors as 400
- Authentication plus per-user ownership check

## Why it matters
"Design an API" is a very common practical question for freshers.

# Question: api-idor
intent: Scenario
format: OpenEnded
difficulty: 3
parent: api-design-todo

## Prompt
A tester logs in as user A and calls `GET /api/orders/1001`, an order belonging to user B, and receives it. The endpoint has `[Authorize]`. What is wrong and how do you fix it?

## Answer
`[Authorize]` only checks that the caller is authenticated, not that they may access this particular order. This is an insecure direct object reference, a broken access control vulnerability: any logged-in user can read any order by changing the ID. The fix is to check ownership on every access, typically by including the user in the query, such as `_db.Orders.Where(o => o.Id == id && o.CustomerId == currentUserId)`, and returning 404 when nothing is found, so the API does not even reveal that the order exists. For roles like support staff, use resource-based authorization policies. I would add an integration test for the cross-user case.

## Key points
- Authentication is not authorization for a specific resource
- Names the vulnerability (IDOR / broken access control)
- Filter by the current user in the query
- Return 404 and add a test

## Why it matters
Broken access control is one of the most common real API vulnerabilities.
