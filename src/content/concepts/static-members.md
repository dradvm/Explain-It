---
summary: Instance members belong to each object; static members belong to the class itself and are shared by everyone. Static is great for stateless helpers and dangerous for shared mutable state.
prerequisites: four-pillars
related: dependency-injection, race-conditions
---

# Lesson

```csharp
public class Counter
{
    public static int TotalCreated;   // one value shared by the whole program
    public int Count;                  // one value per Counter object

    public Counter() => TotalCreated++;
    public void Increment() => Count++;
}

var a = new Counter();
var b = new Counter();
a.Increment();
Console.WriteLine($"{a.Count} {b.Count} {Counter.TotalCreated}"); // 1 0 2
```

- **Instance members** (`Count`, `Increment`) belong to a particular object. Each object has its own copy of instance fields.
- **Static members** (`TotalCreated`) belong to the type. There is exactly one copy, accessed through the class name, and it lives for the whole application.

A static method has no `this`, so it cannot use instance fields directly. A **static class** cannot be instantiated and contains only static members, like `Math` or extension method holders.

### Good uses of static

- Pure helpers that need no state: `Math.Max`, `string.IsNullOrEmpty`, a `Slug.FromTitle(...)` function.
- Constants and factory methods: `TimeSpan.FromMinutes(5)`.
- Extension methods.

### Risky uses of static

- **Shared mutable state:** a static field is effectively a global variable. In a web app it is shared by every request and every user at the same time, so it causes race conditions and data leaking between users.
- **Hidden dependencies:** code that calls `EmailHelper.Send(...)` directly cannot be tested without sending email, and you cannot swap the implementation. Inject an `IEmailSender` instead.

# Common mistakes

- Storing per-user or per-request data in a static field in a web app.
- Making everything static "because it's easier", which hides dependencies and blocks testing.
- Trying to access an instance field from a static method.

# In practice

In ASP.NET Core, prefer services registered in the DI container over static classes for anything with state or external effects; a singleton service gives "one shared instance" while staying injectable and testable. Keep static for small, pure utilities.

# Question: sm-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a static member and an instance member? Give an example of when to use each.

## Answer
An instance member belongs to a particular object: each object has its own copy of instance fields, and instance methods can use them through `this`. A static member belongs to the class itself: there is one shared copy for the whole application, accessed through the class name, and static methods cannot use instance fields directly. I use instance members for an object's own data and behaviour, like an order's lines and `AddLine`. I use static for stateless helpers and constants, like `Math.Max` or a function that turns a title into a URL slug.

## Key points
- Instance: per object
- Static: one copy, belongs to the type
- Static methods have no `this`
- Suitable examples for each

## Why it matters
A basic but frequent question that leads into design follow-ups.

# Question: sm-web-bug
intent: Scenario
format: OpenEnded
difficulty: 3
parent: sm-explain

## Prompt
In an ASP.NET Core app, a developer stores the logged-in user in `public static User CurrentUser` set at the start of each request. Users occasionally see someone else's name and orders. Explain why.

## Answer
A static field has a single value shared by the whole application, but a web server handles many requests from different users concurrently. When user A's request sets `CurrentUser` and user B's request sets it a moment later, A's request may continue running with B's user, so A sees B's data. It is a race condition on global state and also a security problem. Per-request data must be stored per request: read the user from `HttpContext.User`, or use a scoped service registered in DI, which gets a new instance for each request.

## Key points
- Static is shared by all requests and users
- Concurrent requests overwrite each other
- It is both a race condition and a data leak
- Use `HttpContext.User` or a scoped service

## Why it matters
A real and serious bug pattern that tests understanding of static in a server context.
