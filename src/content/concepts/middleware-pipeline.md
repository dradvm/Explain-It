---
summary: Every ASP.NET Core request passes through an ordered chain of middleware. Each one can act before and after the next, or stop the request. Order decides behaviour.
prerequisites: http-status-codes, dependency-injection
related: exceptions, service-lifetimes
---

# Lesson

When a request reaches an ASP.NET Core app, it flows through a **pipeline**: an ordered list of components called **middleware**. Each middleware can:

1. Do something with the request.
2. Call the next middleware, or not, which **short-circuits** the pipeline.
3. Do something with the response on the way back.

```text
request  →  ExceptionHandler → HTTPS redirect → Static files → Routing → Auth → Endpoint
response ←                     (each one sees the response on the way back)
```

### Writing one

```csharp
app.Use(async (context, next) =>
{
    var started = Stopwatch.GetTimestamp();
    await next(context);                       // run the rest of the pipeline
    var ms = Stopwatch.GetElapsedTime(started).TotalMilliseconds;
    logger.LogInformation("{Path} took {Ms} ms", context.Request.Path, ms);
});
```

Everything before `await next(context)` runs on the way in; everything after runs on the way out.

### Order matters

Middleware runs in the order you register it in `Program.cs`:

```csharp
app.UseExceptionHandler("/error"); // first, so it catches exceptions from everything after it
app.UseHttpsRedirection();
app.UseStaticFiles();              // serves files and short-circuits; no auth needed
app.UseRouting();
app.UseAuthentication();           // who are you?
app.UseAuthorization();            // are you allowed? needs authentication first
app.MapControllers();
```

- The exception handler must come first, or it cannot catch errors from later middleware.
- Authentication must come before authorization: you cannot check permissions without knowing the user.
- Static files before auth means public assets are served without checking a login.

### Middleware vs filters

Middleware sees every request and knows nothing about controllers. **Filters** run inside MVC, around specific actions, and can see things like model binding results. Use middleware for cross-cutting HTTP concerns (logging, error handling, headers), filters for controller-specific behaviour.

# Common mistakes

- Registering `UseAuthorization` before `UseAuthentication`.
- Putting the exception handler late, so early failures are not caught.
- Writing to the response after calling `next` when the response has already started.
- Doing controller-specific work in middleware that would be simpler as a filter.

# In practice

Most apps use built-in middleware and add one or two of their own, like request logging or a correlation ID header. When something "doesn't run", such as auth being ignored or CORS failing, the order in `Program.cs` is the first thing to check.

# Question: mw-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is middleware in ASP.NET Core, and why does the order of registration matter?

## Answer
Middleware are components that form the request pipeline. Each one receives the HTTP context, can do work before calling the next middleware, can do work after the rest of the pipeline returns, or can short-circuit by not calling the next one at all, as the static files middleware does when it serves a file. Order matters because the pipeline runs in exactly the registration order. The exception handler must be early to catch exceptions from everything after it, and authentication must come before authorization, because authorization needs to know who the user is. Wrong order causes problems like unauthenticated access or unhandled errors.

## Key points
- Ordered chain of components around each request
- Before/after `next`, or short-circuit
- Runs in registration order
- Concrete examples: exception handler first, authentication before authorization

## Why it matters
The pipeline is the backbone of ASP.NET Core; this question opens many follow-ups.

# Question: mw-order-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
What is written to the console for a single request?

```csharp
app.Use(async (ctx, next) => { Console.Write("A"); await next(ctx); Console.Write("a"); });
app.Use(async (ctx, next) => { Console.Write("B"); await next(ctx); Console.Write("b"); });
app.Run(async ctx => { Console.Write("X"); await ctx.Response.WriteAsync("done"); });
```

## Choices
- [ ] `ABXab` :: On the way back, the inner middleware finishes first.
- [x] `ABXba` :: In order on the way in (A, B), the endpoint (X), then in reverse on the way out (b, a).
- [ ] `ABX` :: The code after `await next` still runs when the response comes back.

## Answer
`ABXba`. Requests flow in registration order, A then B, `Run` handles the request and writes X, then control returns back up the chain in reverse: B's code after `next` writes b, then A's writes a.

## Key points
- In order on the way in
- Reverse order on the way out

## Why it matters
Proves you understand the nesting of the pipeline, not just the list.

# Question: mw-auth-bug
intent: Debugging
format: OpenEnded
difficulty: 3
parent: mw-explain

## Prompt
Endpoints marked `[Authorize]` return 401 even for users with a valid login cookie. `Program.cs` contains, in this order: `UseRouting()`, `UseAuthorization()`, `UseAuthentication()`, `MapControllers()`. What is wrong?

## Answer
Authorization runs before authentication. When the authorization middleware checks the `[Authorize]` requirement, authentication has not yet read the cookie, so the user is still anonymous and the request is rejected with 401. Swapping the two lines, `UseAuthentication()` then `UseAuthorization()`, both after `UseRouting()` and before mapping the endpoints, fixes it.

## Key points
- Authorization runs before the user is identified
- So every user looks anonymous
- Fix: authentication before authorization

## Why it matters
A real misconfiguration that shows practical understanding of pipeline order.
