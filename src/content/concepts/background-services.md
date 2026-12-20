---
summary: Work that should not make the user wait, such as sending emails or processing uploads, runs in a hosted BackgroundService. It is a singleton, so it must create a DI scope for scoped services like DbContext, and it must handle cancellation and errors.
prerequisites: service-lifetimes, async-await
related: aspnet-hosting, logging
---

# Lesson

Some work should not happen inside the HTTP request: sending a welcome email, resizing an uploaded image, cleaning up expired carts every night. ASP.NET Core can run that work in the same process with a **hosted service**.

### BackgroundService

```csharp
public sealed class ExpiredCartCleaner(IServiceScopeFactory scopes, ILogger<ExpiredCartCleaner> logger)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();                 // a fresh scope per run
                var db = scope.ServiceProvider.GetRequiredService<ShopDbContext>();
                var cutoff = DateTime.UtcNow.AddDays(-7);
                var removed = await db.Carts.Where(c => c.UpdatedAt < cutoff).ExecuteDeleteAsync(stoppingToken);
                logger.LogInformation("Removed {Count} expired carts", removed);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Cart cleanup failed");             // keep the loop alive
            }
        }
    }
}

builder.Services.AddHostedService<ExpiredCartCleaner>();
```

### Key rules

- **Hosted services are singletons.** Never inject `DbContext` or other scoped services directly; inject `IServiceScopeFactory` and create a scope per unit of work.
- **Respect `stoppingToken`.** When the app shuts down, the token is cancelled; pass it to every async call so shutdown is quick and clean.
- **Catch exceptions.** An unhandled exception in `ExecuteAsync` stops the service and, by default since .NET 6, **stops the whole host**.
- Don't block startup: long work belongs in the loop, not before the first `await`.

### Queueing work from a request

Do not fire-and-forget a `Task.Run` from a controller: it can be lost on shutdown, its exceptions go nowhere, and scoped services it uses get disposed when the request ends. Instead, put a message in a queue (for example `System.Threading.Channels`) that a background service reads.

### When in-process is not enough

An in-memory queue loses its messages if the app restarts, and with several instances each runs its own copy of the job. For work that must not be lost, or must run once across instances, use a durable queue (RabbitMQ, Azure Service Bus) or a job library such as Hangfire or Quartz.NET.

# Common mistakes

- Injecting a scoped `DbContext` into a hosted service.
- Ignoring the cancellation token.
- Letting an exception escape `ExecuteAsync` and crash the app.
- `Task.Run` fire-and-forget from controllers.
- Assuming a scheduled job runs once when there are multiple instances.

# In practice

Hosted services suit small, best-effort or periodic jobs inside one app. As soon as work must be reliable across restarts and instances, teams move to a message broker or a job scheduler, and interviewers like to hear you know that limit.

# Question: bg-scope
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
A `BackgroundService` takes `ShopDbContext` in its constructor. At startup the app throws "Cannot consume scoped service 'ShopDbContext' from singleton". Explain and fix.

## Answer
Hosted services are registered as singletons and live for the whole application, while `DbContext` is scoped, meant to live for one unit of work. Injecting it would capture one context forever, which is not thread-safe and keeps growing its change tracker, so scope validation rejects it. The fix is to inject `IServiceScopeFactory`, and for each run or each message create a scope with `CreateScope()`, resolve the `DbContext` from `scope.ServiceProvider`, do the work, and dispose the scope so the context is disposed.

## Key points
- Hosted services are singletons
- DbContext is scoped
- Inject IServiceScopeFactory and create a scope per unit of work
- Dispose the scope

## Why it matters
The most common bug when writing background services.

# Question: bg-fireforget
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
After a user registers, a controller calls `_ = Task.Run(() => _email.SendWelcomeAsync(user));` so the response is fast. What can go wrong, and what would you do instead?

## Answer
Several things. The work is not tracked: if the app shuts down or restarts, the email is silently lost. Exceptions inside the task are unobserved, so failures are never logged or retried. If the email code uses scoped services from the request, such as a `DbContext`, they may be disposed when the request ends, causing errors. And under load there is no limit on how many tasks pile up. Instead I would enqueue a message, for example to a `Channel<T>` read by a `BackgroundService` that creates a scope per message, logs failures and retries; if the email must never be lost, use a durable queue or a job library like Hangfire so it survives restarts and works across multiple instances.

## Key points
- Lost on shutdown, not tracked
- Unobserved exceptions, no retries
- Scoped services disposed after the request
- Use a queue plus a background service, or a durable queue for reliability

## Why it matters
Shows understanding of reliability, not just making the response fast.
