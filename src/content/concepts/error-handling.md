---
summary: Unhandled exceptions should be caught once, at the edge of the app, logged with details, and turned into a safe, consistent error response. ASP.NET Core does this with exception-handling middleware and ProblemDetails, so controllers do not need try/catch everywhere.
prerequisites: middleware-pipeline, exceptions
related: logging, action-results, http-status-codes
---

# Lesson

Without a plan, error handling ends up as `try/catch` in every action, each returning a different shape, some leaking stack traces to clients. Instead, handle unexpected exceptions **once**, in middleware at the start of the pipeline.

### The built-in pieces

```csharp
builder.Services.AddProblemDetails();                 // standard error body
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

var app = builder.Build();
app.UseExceptionHandler();                            // first, so it wraps everything
app.UseStatusCodePages();                             // bodies for bare 404/405 too
```

```csharp
public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger,
                                           IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            NotFoundException   => (StatusCodes.Status404NotFound, "Resource not found"),
            ConflictException   => (StatusCodes.Status409Conflict, "Conflict"),
            _                   => (StatusCodes.Status500InternalServerError, "An unexpected error occurred")
        };
        if (status == 500) logger.LogError(ex, "Unhandled exception for {Path}", ctx.Request.Path);

        ctx.Response.StatusCode = status;
        return await problems.TryWriteAsync(new() { HttpContext = ctx, ProblemDetails = { Status = status, Title = title } });
    }
}
```

### ProblemDetails

RFC 9457 defines a standard JSON error body: `type`, `title`, `status`, `detail`, `instance`, plus extensions such as validation `errors` or a `traceId`. Clients can handle every error the same way.

### What goes to the client, what goes to the log

- **Log:** the full exception, stack trace, request path, user and a correlation/trace ID.
- **Client:** a status code, a safe message and the trace ID so support can find the log. Never the stack trace, SQL or connection details in Production.
- The **developer exception page** with full details is for Development only.

### Expected vs unexpected

Not everything should be an exception. "Product not found" or "email already taken" are expected outcomes; many teams return them directly (`NotFound()`, `Conflict()`) or use a `Result` type, and keep exceptions for truly exceptional failures. Either way, the global handler is the safety net for everything you did not anticipate.

# Common mistakes

- try/catch in every controller action, with inconsistent responses.
- Returning `ex.Message` or stack traces to clients in Production.
- Catching exceptions and returning 200 with an error flag.
- Registering the exception handler late in the pipeline, so it does not cover earlier middleware.
- Swallowing exceptions without logging them.

# In practice

A typical API has one global handler that maps known exception types to 4xx codes, logs and returns 500 for the rest, and uses ProblemDetails everywhere, including validation errors from `[ApiController]`. The trace ID in the response is what you ask a user for when they report a bug.

# Question: err-global
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Your API's controllers each have their own try/catch, returning different error formats, and some return `ex.ToString()`. How would you redesign error handling?

## Answer
I would remove the per-action try/catch for unexpected errors and handle them once in exception-handling middleware placed first in the pipeline, using `UseExceptionHandler` with an `IExceptionHandler`. It would log the full exception with the request path and a trace ID, and return a consistent ProblemDetails response: 500 with a generic message for unknown errors, and specific codes such as 404 or 409 for known exception types or, better, return those expected outcomes directly from the action. Stack traces and exception messages would never be sent to clients outside Development; the response would include the trace ID so we can find the log. Validation errors already use ProblemDetails via `[ApiController]`, so every error has the same shape.

## Key points
- Handle unexpected exceptions once in middleware, early in the pipeline
- Log full details with a trace ID
- Consistent ProblemDetails responses
- Never leak stack traces to clients
- Expected outcomes as normal 4xx results

## Why it matters
Error handling design is a common senior-ish question that freshers can answer well with this pattern.

# Question: err-leak
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
In Production, an API returns 500 responses whose body contains the full exception, including a SQL query and the server name. What is the main problem?

## Choices
- [ ] The status code should be 400 :: A server failure is correctly a 5xx; the problem is the body.
- [x] It leaks internal details that help attackers; log them server-side and return a generic ProblemDetails with a trace ID :: Right. Details belong in logs, not responses.
- [ ] Nothing, detailed errors help users :: Users cannot act on stack traces, but attackers can.

## Answer
Exposing exception details reveals implementation, queries and infrastructure to anyone, which is an information disclosure risk. Keep the details in logs and return a safe, generic error with a trace ID.

## Key points
- Information disclosure
- Details in logs, generic message to clients

## Why it matters
A basic security expectation for any API.
