---
summary: A status code tells the client what happened to its request in a standard way. Picking the right one lets clients react correctly without reading the body.
related: middleware-pipeline, exceptions
---

# Lesson

Every HTTP response starts with a three-digit **status code**. The first digit is the category:

| Range | Meaning | Whose problem |
|---|---|---|
| 2xx | Success | Nobody's |
| 3xx | Redirection: look elsewhere | Nobody's |
| 4xx | Client error: the request is wrong | The client's |
| 5xx | Server error: the server failed | The server's |

### The codes you must know

- **200 OK:** success, with a body.
- **201 Created:** a resource was created; include a `Location` header pointing to it.
- **204 No Content:** success, nothing to return (often after a delete).
- **400 Bad Request:** the request is malformed or fails validation.
- **401 Unauthorized:** you are not authenticated: log in first. (The name is misleading.)
- **403 Forbidden:** you are authenticated but not allowed to do this.
- **404 Not Found:** the resource does not exist.
- **409 Conflict:** the request conflicts with the current state, like a duplicate email.
- **500 Internal Server Error:** an unexpected failure on the server.

### In an ASP.NET Core controller

```csharp
[HttpPost]
public async Task<IActionResult> Create(CreateProductRequest request)
{
    if (await _products.ExistsAsync(request.Sku))
        return Conflict();                       // 409

    var product = await _products.AddAsync(request);
    return CreatedAtAction(nameof(Get), new { id = product.Id }, product); // 201
}

[HttpGet("{id}")]
public async Task<IActionResult> Get(int id)
{
    var product = await _products.FindAsync(id);
    return product is null ? NotFound() : Ok(product); // 404 or 200
}
```

Validation failures on `[ApiController]` controllers return **400** with a ProblemDetails body automatically.

### Why it matters to clients

The client's code branches on the status: retry on 503, send the user to login on 401, show field errors on 400. An API that returns `200` with `{ "error": "not found" }` forces every client to parse bodies and guess.

# Common mistakes

- Returning 200 for errors with an error message in the body.
- Mixing up 401 (not logged in) and 403 (logged in, not allowed).
- Returning 500 for invalid input, which blames the server for the client's mistake.
- Returning 404 versus 403 without thinking about whether to reveal that a resource exists.

# In practice

When you design an endpoint, list its outcomes first, success, invalid input, not found, not allowed, conflict, and assign each a code. That list becomes both your controller logic and your API documentation.

# Question: http-401-403
intent: Comparison
format: SingleChoice
difficulty: 1

## Prompt
A logged-in user without admin rights calls `DELETE /api/users/42`, which requires the admin role. What status code should the API return?

## Choices
- [ ] `401 Unauthorized` :: 401 means "not authenticated". This user is logged in.
- [x] `403 Forbidden` :: The user is authenticated but not permitted to perform this action.
- [ ] `404 Not Found` :: Sometimes used to hide that a resource exists, but the standard answer for a permission failure is 403.
- [ ] `400 Bad Request` :: The request itself is well formed.

## Answer
`403 Forbidden`: the server knows who the user is, but they lack permission. `401` would mean the server does not know who they are, so they need to authenticate first.

## Key points
- 401 = not authenticated
- 403 = authenticated but not allowed

## Why it matters
The most commonly confused pair of status codes.

# Question: http-design-outcomes
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
You are building `POST /api/accounts` to register a user with an email and password. List the possible outcomes and the status code you would return for each.

## Answer
Successful registration returns `201 Created` with a `Location` header for the new account and a body without the password. Invalid input, such as a malformed email or a weak password, returns `400 Bad Request` with details of which fields failed, as ProblemDetails. An email that is already registered returns `409 Conflict`. An unexpected failure, like the database being down, returns `500 Internal Server Error` with a generic message while the details are logged on the server. If registration were rate-limited, too many attempts would return `429 Too Many Requests`.

## Key points
- 201 with Location for success
- 400 with field details for validation errors
- 409 for a duplicate email
- 500 for unexpected failures, details only in logs
- Does not return the password

## Why it matters
Designing outcomes first is how real APIs are specified.

# Question: http-200-error
intent: Debugging
format: OpenEnded
difficulty: 2
parent: http-design-outcomes

## Prompt
The frontend shows "Saved!" even when saving fails. The API returns `200 OK` with `{ "success": false, "message": "..." }` on errors, and the frontend checks `response.ok`. What is wrong and what would you change?

## Answer
The API reports failures with a success status code, so `response.ok`, which is true for any 2xx status, is true even when the save failed. The frontend did the reasonable thing; the API's contract is misleading. I would change the API to return proper error codes: `400` for validation problems, `409` for conflicts, `500` for unexpected failures, with a ProblemDetails body. Then the frontend's `response.ok` check works, and so do generic tools like logging, monitoring and retries that rely on status codes.

## Key points
- `response.ok` is true for every 2xx
- The API's contract is the root cause
- Fix: proper 4xx/5xx codes with an error body
- Monitoring and tooling also rely on status codes

## Why it matters
A frequent real-world bug that shows why the codes are a contract, not decoration.
