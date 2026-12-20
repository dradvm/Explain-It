---
summary: An action's return type decides the status code and body. IActionResult and ActionResult<T> let one action return different outcomes, such as 200 with data, 404 or 400, while ActionResult<T> and TypedResults also document the response type for OpenAPI.
prerequisites: http-status-codes
related: controllers-vs-minimal-apis, error-handling, api-design
---

# Lesson

### Return types

```csharp
// 1. A plain type: always 200 (or 204 for null in some cases). No way to say "not found".
public ProductDto Get(int id) => _service.Get(id);

// 2. IActionResult: any outcome, but the success type is invisible to tools.
public IActionResult Get(int id)
{
    var p = _service.Get(id);
    return p is null ? NotFound() : Ok(p);
}

// 3. ActionResult<T>: any outcome, and the success type is known.
public async Task<ActionResult<ProductDto>> Get(int id)
{
    var p = await _service.GetAsync(id);
    if (p is null) return NotFound();
    return p;                                // implicitly 200 OK with p
}
```

`ActionResult<T>` is the usual choice for API actions: readable, flexible, and Swagger knows the response shape.

### Helper methods on `ControllerBase`

| Method | Status | Use for |
|---|---|---|
| `Ok(value)` | 200 | Successful read or update returning data |
| `CreatedAtAction(nameof(Get), new { id }, value)` | 201 + `Location` header | A new resource |
| `NoContent()` | 204 | Success with nothing to return (delete, update) |
| `BadRequest(...)` / `ValidationProblem(...)` | 400 | Invalid input |
| `Unauthorized()` | 401 | Not authenticated |
| `Forbid()` | 403 | Authenticated, not allowed |
| `NotFound()` | 404 | Resource does not exist |
| `Conflict()` | 409 | State conflict, e.g. duplicate email |
| `Problem(...)` | 500 by default | Error as ProblemDetails |

### Minimal APIs: `TypedResults`

```csharp
app.MapGet("/api/products/{id:int}",
    async Task<Results<Ok<ProductDto>, NotFound>> (int id, IProductService s) =>
        await s.GetAsync(id) is { } p ? TypedResults.Ok(p) : TypedResults.NotFound());
```

`Results<Ok<ProductDto>, NotFound>` lists every possible response in the signature, so OpenAPI documentation and unit tests can see them.

### Async

Database and HTTP calls should be awaited: `async Task<ActionResult<T>>`. Never block with `.Result` or `.Wait()`, which ties up threads and can deadlock.

### Documenting responses

`[ProducesResponseType(StatusCodes.Status404NotFound)]` adds outcomes that are not obvious from the return type, so the generated Swagger is accurate for front-end developers.

# Common mistakes

- Returning `Ok(null)` or `200` with `{ "error": ... }` instead of the right status code.
- Returning `Ok()` after creating something instead of `CreatedAtAction` with a `Location`.
- Returning EF entities instead of DTOs.
- Blocking on async calls with `.Result`.

# In practice

Front-end code and API clients branch on status codes. Returning precise results (201, 204, 400, 404, 409) makes the API predictable and makes generated client code and documentation useful.

# Question: ar-choose
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Write a controller action that creates a product. It should return 400 for invalid input, 409 if the SKU already exists, and 201 with the new product otherwise.

## Answer
```csharp
[HttpPost]
[ProducesResponseType(StatusCodes.Status409Conflict)]
public async Task<ActionResult<ProductDto>> Create(CreateProductRequest request)
{
    // [ApiController] has already returned 400 if the data annotations failed
    if (await _products.SkuExistsAsync(request.Sku))
        return Conflict(new ProblemDetails { Title = "SKU already exists" });

    var product = await _products.CreateAsync(request);
    return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
}
```

`[ApiController]` handles basic validation with an automatic 400. The service checks the business rule and the action returns 409 Conflict. On success, `CreatedAtAction` returns 201 with a `Location` header pointing to `GET /api/products/{id}` and the created DTO. A unique index on SKU should back up the check against race conditions.

## Key points
- `ActionResult<T>` return type, async
- 400 via validation
- 409 Conflict for duplicate SKU
- 201 with `CreatedAtAction` and Location
- Unique index as a safety net

## Why it matters
Shows you can map business outcomes to HTTP responses in real code.

# Question: ar-actionresult
intent: Comparison
format: SingleChoice
difficulty: 2

## Prompt
What is the main advantage of `ActionResult<ProductDto>` over `IActionResult` as an action's return type?

## Choices
- [ ] It is faster at runtime :: Performance is essentially the same.
- [x] It still allows any result like `NotFound()`, but also declares the success type, so you can `return product;` and OpenAPI knows the response shape :: Right.
- [ ] It prevents returning error status codes :: You can return any status code with it.

## Answer
`ActionResult<T>` combines both: you can return helper results such as `NotFound()` or a `T` directly, which becomes 200 OK, and the declared `T` lets Swagger and clients know the response body type.

## Key points
- Flexible outcomes plus a typed success response
- Better OpenAPI documentation

## Why it matters
A detail that shows care for API consumers.
