---
summary: Never trust input from a client. ASP.NET Core validates request models with data annotations and returns 400 automatically for API controllers, but business rules that need the database still belong in your services.
prerequisites: middleware-pipeline
related: encapsulation-invariants, sql-injection, api-design
---

# Lesson

Anything sent by a client, including your own front end, can be modified. Validation at the API boundary rejects bad input before it reaches your business logic.

### Data annotations

```csharp
public class CreateProductRequest
{
    [Required, StringLength(200, MinimumLength = 2)]
    public string Name { get; set; } = "";

    [Range(1000, 1_000_000_000)]
    public decimal Price { get; set; }

    [EmailAddress]
    public string? SupplierEmail { get; set; }
}
```

### Automatic 400 with `[ApiController]`

```csharp
[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateProductRequest request)
    {
        // if validation failed, this code never runs: a 400 ProblemDetails is returned
        var product = await _products.CreateAsync(request);
        return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
    }
}
```

Without `[ApiController]` (for example in MVC), check `ModelState.IsValid` yourself. Minimal APIs need explicit validation (filters or a library).

### Kinds of validation

- **Shape and format:** required, length, range, email format. Annotations or FluentValidation.
- **Business rules:** "the email is not already registered", "the coupon has not expired", "stock is available". These need data and belong in the service layer, returning a clear error such as 409 Conflict or 400.
- **Database constraints:** unique indexes, foreign keys and `NOT NULL` as the final safety net, especially against race conditions.

### Over-posting

If you bind directly to an entity, a client can send extra fields such as `"isAdmin": true` or `"price": 0`. Bind to a request DTO containing only the fields the client may set.

### Client-side validation is for UX only

Validating in React gives instant feedback, but the server must still validate everything, because requests can be sent with curl or a modified front end.

# Common mistakes

- Validating only in the front end.
- Binding request bodies directly to EF entities.
- Putting database-dependent rules in attributes or controllers instead of services.
- Returning 500 for invalid input instead of 400 with a clear message.

# In practice

A typical setup: request DTOs with annotations or FluentValidation, automatic 400 responses in ProblemDetails format, business rule checks in services, and unique constraints in the database. Validation, authorization and parameterized queries together are your main defences at the boundary.

# Question: mv-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
How does model validation work in ASP.NET Core, and why must the server validate even if the front end already does?

## Answer
Request models are decorated with validation attributes such as `[Required]`, `[StringLength]`, `[Range]` and `[EmailAddress]`. During model binding, ASP.NET Core checks them and records errors in `ModelState`; with `[ApiController]`, an invalid model automatically returns a 400 Bad Request with a ProblemDetails body listing the errors, so the action never runs. Otherwise you check `ModelState.IsValid` yourself. The server must validate because client-side validation only improves user experience: anyone can bypass the front end and send any request with tools like curl or Postman, so the API is the trust boundary.

## Key points
- Attributes on request models
- ModelState and automatic 400 with [ApiController]
- ProblemDetails error response
- Front-end validation can be bypassed; server is the trust boundary

## Why it matters
Input validation is a basic security and quality expectation for APIs.

# Question: mv-unique
intent: Design
format: OpenEnded
difficulty: 2
parent: mv-explain

## Prompt
Registration must reject an email that is already in use. Should that be a validation attribute? Where should the check live?

## Answer
It is a business rule that needs the database, so it does not fit a simple data annotation, which should only check the shape of the input. I would check it in the registration service: query whether a user with that email exists, and if so return a clear error, typically 409 Conflict or a 400 with a field error, before creating the user. Because two requests could both pass that check at the same moment, I would also add a unique index on the email column, normalised to lower case, and handle the unique-constraint exception as the same "email already in use" error. That way the check gives a friendly message and the database guarantees correctness.

## Key points
- Business rule that needs data: service layer, not attribute
- Clear error response (409 or 400)
- Unique index as the real guarantee against races
- Handle the constraint violation gracefully

## Why it matters
Shows you understand the layers of validation and concurrency.
