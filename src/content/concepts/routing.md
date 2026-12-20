---
summary: Routing matches an incoming URL and HTTP method to an endpoint. Attribute routes, route parameters and constraints decide which action runs, and two routes that match the same request cause an ambiguity error.
prerequisites: middleware-pipeline
related: controllers-vs-minimal-apis, model-binding, rest-principles
---

# Lesson

When a request arrives, the **routing** middleware looks at its path and method, picks the matching **endpoint** (a controller action, a minimal API handler, a Razor page) and later middleware runs it.

### Attribute routing in controllers

```csharp
[ApiController]
[Route("api/products")]                    // prefix for every action
public class ProductsController : ControllerBase
{
    [HttpGet]                              // GET /api/products
    public IActionResult List([FromQuery] int page = 1) => Ok();

    [HttpGet("{id:int}")]                  // GET /api/products/42
    public IActionResult Get(int id) => Ok();

    [HttpGet("{slug}")]                    // GET /api/products/blue-shirt
    public IActionResult GetBySlug(string slug) => Ok();

    [HttpPost]                             // POST /api/products
    public IActionResult Create(CreateProductRequest r) => Ok();

    [HttpDelete("{id:int}")]               // DELETE /api/products/42
    public IActionResult Delete(int id) => NoContent();
}
```

`[Route("api/[controller]")]` uses the class name without "Controller", but renaming the class then changes your public URLs, so many teams write the path explicitly.

### Route parameters and constraints

- `{id}` captures a segment and binds it to a parameter with the same name.
- **Constraints** such as `{id:int}`, `{id:guid}`, `{code:length(6)}` or `{name:alpha}` restrict what matches. Above, `/api/products/42` goes to `Get` and `/api/products/blue-shirt` to `GetBySlug`. Without `:int`, both routes would match `42` and the app throws an **AmbiguousMatchException**.
- `{page?}` makes a segment optional; `{page=1}` gives it a default.
- `{*path}` is a catch-all for the rest of the URL.

Constraints are for **routing**, not validation: if `{id:int}` gets `abc` the result is a 404, not a 400 with a helpful message.

### Minimal APIs

```csharp
var products = app.MapGroup("/api/products");
products.MapGet("/", (int page = 1) => ...);
products.MapGet("/{id:int}", (int id) => ...);
```

### Conventional routing

MVC apps that return views often use one pattern for everything: `app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}")`. APIs usually prefer attribute routing because it makes every URL explicit.

### Generating URLs

`CreatedAtAction(nameof(Get), new { id = product.Id }, product)` and `LinkGenerator` build URLs from route names, so links stay correct if routes change.

# Common mistakes

- Two actions matching the same URL and method, which causes an ambiguity exception.
- Relying on route constraints for input validation.
- Verbs in routes, like `/api/getProducts`, instead of HTTP methods.
- Using `[controller]` tokens and then renaming classes, which silently changes public URLs.

# In practice

Most bugs here are 404s (wrong prefix, missing method attribute, a constraint that does not match) or 405 Method Not Allowed (right URL, wrong method). Swagger UI lists every route the app actually registered, which is the fastest way to check.

# Question: route-match
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
A controller has `[Route("api/orders")]`, an action with `[HttpGet("{id}")]` taking `int id`, and another with `[HttpGet("{status}")]` taking `string status`. What happens on `GET /api/orders/5`?

## Choices
- [ ] It calls the `int id` action because 5 is a number :: Without a constraint, both templates match any single segment.
- [x] It throws an ambiguous match error, because both routes match the same URL :: Adding `{id:int}` or a distinct path such as `status/{status}` fixes it.
- [ ] It returns 405 Method Not Allowed :: The method is GET, which both actions allow.

## Answer
Both templates are a single segment with no constraint, so both match `/api/orders/5` and routing cannot choose, throwing an `AmbiguousMatchException`. Add `{id:int}`, or better, give the second action a distinct path such as `[HttpGet("status/{status}")]` or use a query string `?status=paid`.

## Key points
- Unconstrained parameters match any segment
- Two matches cause an ambiguity error
- Fix with a constraint or a distinct path

## Why it matters
A real error you will meet when adding endpoints.

# Question: route-design
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Write the attribute routes for a controller that lets clients list a customer's orders, get one order, and cancel an order.

## Answer
```csharp
[ApiController]
[Route("api")]
public class OrdersController : ControllerBase
{
    [HttpGet("customers/{customerId:int}/orders")]
    public IActionResult ListForCustomer(int customerId, [FromQuery] int page = 1) => Ok();

    [HttpGet("orders/{id:int}")]
    public IActionResult Get(int id) => Ok();

    [HttpPost("orders/{id:int}/cancellation")]
    public IActionResult Cancel(int id) => NoContent();
}
```

Resources are nouns, the HTTP method says what happens, the `:int` constraints keep routes unambiguous, and cancelling is modelled as creating a cancellation rather than a verb like `/cancelOrder`. Pagination is a query parameter. Each action must still check that the caller may access that customer or order.

## Key points
- Nested route for a customer's orders
- Constraints on IDs
- Noun-based route for the cancel action
- Pagination as a query parameter

## Why it matters
Shows you can turn API design principles into working routes.
