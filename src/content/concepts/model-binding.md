---
summary: Model binding fills action parameters from the request, from the route, query string, headers, form or JSON body. Knowing where each value comes from, and that only one parameter can read the body, avoids most "my parameter is null" bugs.
prerequisites: routing
related: model-validation, controllers-vs-minimal-apis, layered-architecture
---

# Lesson

You write `public IActionResult Get(int id, int page)`, and ASP.NET Core supplies the values. That is **model binding**.

### Sources

| Attribute | Reads from | Example |
|---|---|---|
| `[FromRoute]` | URL segment | `/api/orders/42` → `id = 42` |
| `[FromQuery]` | Query string | `?page=2&status=paid` |
| `[FromBody]` | Request body (JSON) | a `CreateOrderRequest` object |
| `[FromHeader]` | A header | `[FromHeader(Name = "X-Request-Id")]` |
| `[FromForm]` | Form fields or file uploads | `IFormFile file` |
| `[FromServices]` | DI container | a service, not request data |

### Inference with `[ApiController]`

You often do not need the attributes:

- Simple types (`int`, `string`, `Guid`, `DateTime`) that appear in the route template come from the route; otherwise from the query string.
- Complex types (classes, records) come from the **body**.
- `IFormFile` comes from the form; registered services can be injected.

```csharp
[HttpPut("{id:int}")]
public async Task<IActionResult> Update(int id, UpdateProductRequest request, [FromQuery] bool notify = false)
// id: route   request: JSON body   notify: query string
```

### Only one body

The body is a stream that can be read once, so only **one** parameter can be `[FromBody]`. To accept several values in the body, wrap them in one request class.

### Binding complex queries

```csharp
public record ProductFilter(string? Search, decimal? MinPrice, int Page = 1, int PageSize = 20);

[HttpGet]
public IActionResult List([FromQuery] ProductFilter filter) => Ok();
// /api/products?search=shirt&minPrice=100000&page=2
```

### When binding fails

- A JSON body that cannot be parsed, or a wrong type (`"abc"` for an `int`), produces a model state error; with `[ApiController]` that is an automatic **400** listing the problem.
- A missing optional value simply gets its default (`0`, `null`), which is why non-nullable `int` filters can silently become 0. Use nullable types (`int?`) when "not provided" matters.
- JSON property names are matched case-insensitively by default; a misspelt property is ignored, not an error.

### Bind to DTOs

Bind request bodies to request DTOs containing only what the client may set, never to EF entities, to prevent **over-posting** (a client adding `"isAdmin": true`).

# Common mistakes

- Two complex parameters both expecting the body.
- Sending JSON with `Content-Type: text/plain` or form data where JSON is expected, getting 415 Unsupported Media Type.
- Binding straight to entities and allowing over-posting.
- Using non-nullable value types for optional filters and getting 0 instead of "no filter".

# In practice

When a parameter is unexpectedly null or 0, check three things: where the value is being sent (route, query or body), the `Content-Type` header, and whether property names match. The browser's Network tab or Swagger shows exactly what was sent.

# Question: mb-sources
intent: CodeAnalysis
format: OpenEnded
difficulty: 1

## Prompt
For `[HttpPost("customers/{customerId:int}/orders")] public IActionResult Create(int customerId, CreateOrderRequest request, bool sendEmail)` in an `[ApiController]`, where does each parameter come from? Show an example request.

## Answer
`customerId` appears in the route template, so it is bound from the URL segment. `request` is a complex type, so with `[ApiController]` it is bound from the JSON body. `sendEmail` is a simple type not in the route, so it is bound from the query string, defaulting to false if absent. An example request is `POST /customers/7/orders?sendEmail=true` with `Content-Type: application/json` and a body like `{"items":[{"productId":3,"quantity":2}]}`.

## Key points
- Route parameter from the URL
- Complex type from the JSON body
- Simple type from the query string
- Correct example including Content-Type

## Why it matters
Everyday knowledge for building and debugging endpoints.

# Question: mb-two-bodies
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
An action is declared as `Transfer(Account from, Account to)` and the client sends `{"from": {...}, "to": {...}}`. It fails. Why?

## Choices
- [ ] Records cannot be bound from JSON :: They can; the problem is the number of body parameters.
- [x] Both complex parameters are inferred as `[FromBody]`, but the body can only be bound to one parameter :: Wrap them in a single `TransferRequest(Account From, Account To)`.
- [ ] JSON property names are case-sensitive :: They are case-insensitive by default.

## Answer
The request body is read once and binds to a single parameter. With two complex parameters, both would need the body, which is not allowed. Use one request type containing both accounts.

## Key points
- Only one `[FromBody]` parameter
- Wrap multiple values in one DTO

## Why it matters
A common error when designing endpoint signatures.
