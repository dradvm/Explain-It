---
summary: ASP.NET Core's DI container creates services as transient (new every time), scoped (one per request) or singleton (one for the app). A service must never depend on one with a shorter lifetime.
prerequisites: dependency-injection
related: idisposable, static-members, ef-core-basics
---

# Lesson

When you register a service, you choose how long each instance lives:

```csharp
builder.Services.AddTransient<IPriceFormatter, PriceFormatter>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddSingleton<IClock, SystemClock>();
builder.Services.AddDbContext<ShopDbContext>(o => o.UseSqlServer(cs)); // scoped by default
```

| Lifetime | Instance | Good for |
|---|---|---|
| **Transient** | A new one every time it is injected | Lightweight, stateless helpers |
| **Scoped** | One per HTTP request, shared within it | `DbContext`, services using it, per-request state |
| **Singleton** | One for the whole application | Configuration, caches, `IClock`, thread-safe shared services |

Within one request, every class that injects a scoped `ShopDbContext` gets the same instance, so their changes go into one unit of work. The next request gets a fresh one. The container disposes scoped and transient disposables at the end of the request, and singletons when the app shuts down.

### The captive dependency problem

A service must not depend on a service with a **shorter** lifetime:

```csharp
builder.Services.AddSingleton<ReportCache>();     // lives forever
public class ReportCache(ShopDbContext db) { }     // DbContext is scoped
```

The singleton is created once and holds on to the first request's `DbContext` forever. `DbContext` is not thread-safe, so concurrent requests use it at the same time, and it keeps tracking entities and growing. In Development, ASP.NET Core's scope validation throws an error for this at startup.

If a singleton truly needs scoped work, inject `IServiceScopeFactory` and create a scope for each unit of work:

```csharp
using var scope = _scopeFactory.CreateScope();
var db = scope.ServiceProvider.GetRequiredService<ShopDbContext>();
```

That is also how background services (`BackgroundService`) use a `DbContext`.

### Thread safety

Singletons are used by many requests at once, so their state must be thread-safe (immutable, `ConcurrentDictionary`, locks). Scoped services are used by one request at a time.

# Common mistakes

- Injecting a scoped `DbContext` into a singleton.
- Storing per-user data in a singleton.
- Making everything a singleton "for performance".
- Using a `DbContext` from parallel tasks within one request.

# In practice

A safe default: `DbContext` and business services scoped, small stateless helpers transient, caches and configuration singleton. Interviewers often ask for the three lifetimes and then "what happens if a singleton depends on a scoped service?".

# Question: life-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Explain the three service lifetimes in ASP.NET Core with an example of each.

## Answer
Transient services are created every time they are requested, so each class that injects one gets its own instance; they suit lightweight stateless helpers, like a price formatter. Scoped services are created once per HTTP request and shared by everything within that request; `DbContext` is the classic example, so all services handling one request work in the same unit of work, and the next request gets a new one. Singleton services are created once and shared by the whole application for its lifetime; they suit configuration, in-memory caches or a clock service, and must be thread-safe because many requests use them concurrently.

## Key points
- Transient: new every time
- Scoped: one per request, DbContext
- Singleton: one per app, must be thread-safe
- Appropriate examples

## Why it matters
One of the most common ASP.NET Core interview questions.

# Question: life-captive
intent: Debugging
format: OpenEnded
difficulty: 3
parent: life-explain

## Prompt
A singleton `ProductCache` injects `ShopDbContext`. In production, it throws intermittent "A second operation was started on this context instance" errors and memory grows. Explain and fix.

## Answer
This is a captive dependency. `ShopDbContext` is scoped, meant to live for one request, but the singleton is created once and keeps the first `DbContext` it receives for the whole life of the app. `DbContext` is not thread-safe, so concurrent requests using the cache run operations on the same instance at once, causing that error, and its change tracker keeps accumulating entities, so memory grows. The fix is to not inject a scoped service into a singleton: inject `IServiceScopeFactory`, create a scope when the cache needs to load data, resolve a `DbContext` from it and dispose the scope afterward, or make `ProductCache` scoped and keep the cached data itself in `IMemoryCache`. Scope validation in Development would have flagged this at startup.

## Key points
- Singleton captures a scoped DbContext
- DbContext is not thread-safe: concurrent operations
- Change tracker grows: memory
- Fix: IServiceScopeFactory or change lifetimes

## Why it matters
A real, common production bug that tests true understanding of lifetimes.
