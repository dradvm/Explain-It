---
summary: Filters run around controller actions inside MVC, with access to the chosen action, its arguments and its result. Middleware runs for every request and knows nothing about actions. Use middleware for app-wide concerns and filters for action-specific ones.
prerequisites: middleware-pipeline, controllers-vs-minimal-apis
related: error-handling, authn-vs-authz, logging
---

# Lesson

Both middleware and filters let you run code before and after request handling. The difference is **where** they run and **what they know**.

```text
Request → [Middleware: exception handling → HTTPS → auth → routing ...]
            → Endpoint (MVC)
                → [Filters: authorization → resource → action → (action runs) → result]
```

### Filter types, in order

1. **Authorization filters**: run first; `[Authorize]` is implemented as one.
2. **Resource filters**: wrap almost everything; useful for caching or short-circuiting.
3. **Action filters**: run just before and after the action; can read and change arguments and results.
4. **Exception filters**: handle exceptions thrown by actions (MVC only).
5. **Result filters**: run around the execution of the result, such as formatting a response.

### An action filter

```csharp
public sealed class RequireIdempotencyKeyFilter : IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext context)
    {
        if (!context.HttpContext.Request.Headers.ContainsKey("Idempotency-Key"))
            context.Result = new BadRequestObjectResult("Idempotency-Key header is required.");
        // setting Result short-circuits: the action does not run
    }
    public void OnActionExecuted(ActionExecutedContext context) { }
}

[HttpPost, ServiceFilter(typeof(RequireIdempotencyKeyFilter))]
public IActionResult Pay(PaymentRequest r) => Ok();
```

Filters can be applied to one action, a controller, or globally (`AddControllers(o => o.Filters.Add<...>())`), and `ServiceFilter`/`TypeFilter` let them use DI.

Minimal APIs have **endpoint filters** (`AddEndpointFilter`) with the same idea.

### Middleware or filter?

| Concern | Choose | Why |
|---|---|---|
| Global exception handling, request logging, CORS, compression | Middleware | Applies to every request, including static files and 404s |
| Authentication | Middleware | Identity must be known before routing decisions |
| Per-action rules (a required header, validating a specific argument, auditing certain actions) | Filter | Needs action context, applies selectively |
| Changing an action's result | Filter | Has access to `IActionResult` |

# Common mistakes

- Writing global concerns as filters, so they miss requests that never reach MVC (static files, unmatched routes).
- Using exception filters as the only error handling, which misses errors in middleware.
- Doing heavy work or blocking calls in filters.
- Forgetting that setting `context.Result` in a before-filter stops the action from running.

# In practice

You will mostly use built-in filters such as `[Authorize]`, `[AllowAnonymous]` and `[ResponseCache]`. Custom filters appear for auditing, idempotency checks or per-endpoint validation. Interviewers often ask "middleware vs filter" to see whether you understand the pipeline.

# Question: flt-vs-mw
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
What is the difference between middleware and filters in ASP.NET Core? Give an example of when you would use each.

## Answer
Middleware is part of the main request pipeline and runs for every request, before routing has even chosen an endpoint in many cases; it only sees the `HttpContext`. Filters run inside the MVC (or minimal API endpoint) pipeline, only for requests that reach an action, and they know about the selected action, its arguments and its result, and can be applied to specific actions or controllers. I would use middleware for global concerns such as exception handling, request logging, CORS and authentication. I would use a filter for something action-specific, for example requiring an `Idempotency-Key` header on payment endpoints, or auditing particular admin actions, where I need the action context and want to apply it selectively.

## Key points
- Middleware: every request, only HttpContext
- Filters: within MVC, action context, selective
- Example for middleware
- Example for filter

## Why it matters
A favourite ASP.NET Core question that tests pipeline understanding.

# Question: flt-shortcircuit
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: flt-vs-mw

## Prompt
In an action filter's `OnActionExecuting`, the code sets `context.Result = new BadRequestObjectResult("...")`. What happens next?

## Choices
- [ ] The action runs, then the 400 replaces its result :: Setting the result before execution prevents the action from running.
- [x] The action is skipped and the 400 response is returned (short-circuit) :: Right.
- [ ] An exception is thrown because results cannot be set in filters :: Setting `Result` is the supported way to short-circuit.

## Answer
Setting `context.Result` in a before-action filter short-circuits the pipeline: the action does not execute and the given result is returned to the client.

## Key points
- Setting Result short-circuits
- The action does not run

## Why it matters
Shows you know how filters control flow.
