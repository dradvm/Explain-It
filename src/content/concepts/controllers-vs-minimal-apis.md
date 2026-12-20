---
summary: ASP.NET Core APIs can be built with controller classes or with minimal APIs, lambdas mapped directly to routes. Both run on the same routing, DI and middleware; they differ in structure, built-in conventions and how they grow.
prerequisites: routing
related: mvc-pattern, filters, model-binding
---

# Lesson

The same endpoint, two ways.

### Controllers

```csharp
[ApiController]
[Route("api/products")]
public class ProductsController(IProductService products) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> Get(int id)
    {
        var p = await products.GetAsync(id);
        return p is null ? NotFound() : Ok(p);
    }
}
// Program.cs
builder.Services.AddControllers();
app.MapControllers();
```

### Minimal APIs

```csharp
var group = app.MapGroup("/api/products").RequireAuthorization();

group.MapGet("/{id:int}", async Task<Results<Ok<ProductDto>, NotFound>> (int id, IProductService products) =>
{
    var p = await products.GetAsync(id);
    return p is null ? TypedResults.NotFound() : TypedResults.Ok(p);
});
```

Services are injected straight into the handler's parameters.

### How they compare

| | Controllers | Minimal APIs |
|---|---|---|
| Structure | Classes grouping related actions | Lambdas or static methods, grouped with `MapGroup` |
| Automatic 400 on invalid models | Yes, with `[ApiController]` | No: add validation (built in from .NET 10, or a filter/library) |
| Cross-cutting logic | Action filters | Endpoint filters |
| Startup and overhead | A bit more | Leaner, friendly to Native AOT |
| Familiarity | Very common in existing codebases | Common in new and small services |

Both use the same **routing, model binding, DI, authentication, authorization and middleware**. Neither is "the old one": Microsoft supports both.

### Keeping minimal APIs organised

A `Program.cs` with fifty lambdas becomes unreadable. Put each feature's endpoints in an extension method:

```csharp
public static class ProductEndpoints
{
    public static RouteGroupBuilder MapProducts(this IEndpointRouteBuilder app)
    {
        var g = app.MapGroup("/api/products");
        g.MapGet("/{id:int}", GetProduct);
        g.MapPost("/", CreateProduct);
        return g;
    }
    static async Task<IResult> GetProduct(int id, IProductService s) => /* ... */ Results.Ok();
    static async Task<IResult> CreateProduct(CreateProductRequest r, IProductService s) => /* ... */ Results.Ok();
}
```

### Choosing

Follow the codebase's existing style. For a new project, controllers suit large APIs and teams used to them; minimal APIs suit small services, microservices and teams that want less ceremony. Business logic should live in services either way, so switching later is mostly moving thin endpoint code.

# Common mistakes

- Assuming minimal APIs validate request models automatically like `[ApiController]` did.
- Writing every endpoint inline in `Program.cs`.
- Putting business logic directly in the lambda or the action.
- Calling one approach "deprecated".

# In practice

Expect controllers in most existing enterprise .NET code and minimal APIs in newer services. Being able to read and write both, and explain the trade-offs, is what interviewers look for.

# Question: cma-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
What are the differences between controller-based APIs and minimal APIs in ASP.NET Core? When would you choose each?

## Answer
Controller-based APIs group actions in classes inheriting `ControllerBase`, with attribute routing, action filters and `[ApiController]` conventions such as automatic 400 responses for invalid models. Minimal APIs map routes directly to lambdas or methods with `MapGet`, `MapPost` and `MapGroup`, inject services as handler parameters, use endpoint filters for cross-cutting logic, and have less overhead, which also helps Native AOT. Both share the same routing, model binding, DI, middleware, authentication and authorization. I would follow the existing codebase; for a new project, controllers fit a large API and a team used to them, while minimal APIs fit small services where less ceremony helps. In both cases the endpoints should stay thin and call services.

## Key points
- Classes and attributes vs mapped lambdas
- `[ApiController]` conventions vs explicit validation
- Action filters vs endpoint filters
- Same underlying routing, DI and middleware
- Choice depends on size, team and existing code

## Why it matters
A current .NET topic; shows you keep up with the platform.

# Question: cma-validation
intent: Debugging
format: SingleChoice
difficulty: 2
parent: cma-compare

## Prompt
A team moves an endpoint from a controller with `[ApiController]` to a minimal API. Requests with a missing `[Required]` field used to get 400; now they reach the handler and cause a database error. Why?

## Choices
- [x] Minimal APIs (before .NET 10's built-in validation) do not run data annotation validation automatically; it must be added explicitly :: Right. `[ApiController]` was doing it for them.
- [ ] Data annotations do not work on records :: They work; the issue is that nothing evaluated them.
- [ ] Minimal APIs cannot bind JSON bodies :: They bind JSON bodies fine.

## Answer
`[ApiController]` automatically validated the model and returned 400. Minimal APIs did not do that by default before .NET 10; you add an endpoint filter, a validation library, or enable the built-in validation in newer versions. Business rules still belong in services.

## Key points
- `[ApiController]` provided automatic validation
- Minimal APIs need explicit validation

## Why it matters
A real migration pitfall.
