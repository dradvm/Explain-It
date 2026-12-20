---
summary: Design patterns are named, proven solutions to recurring problems. A fresher should be able to explain a few common ones, such as Singleton, Factory, Strategy, Repository and Observer, and say when each helps and when it is overkill.
prerequisites: interface-vs-abstract-class, dependency-injection
related: four-pillars, composition-vs-inheritance
---

# Lesson

A **design pattern** is a reusable shape for solving a common design problem. Patterns give teams a shared vocabulary: saying "use a strategy here" communicates a whole design in two words. Know a few well rather than many vaguely.

### Singleton: exactly one instance

Ensures a class has one shared instance. In modern .NET, do **not** hand-write a static singleton; register the service as a singleton in DI:

```csharp
builder.Services.AddSingleton<IExchangeRateCache, ExchangeRateCache>();
```

That keeps it injectable and testable. A singleton must be thread-safe, because every request shares it.

### Factory: centralise object creation

When which class to create depends on input, put that decision in one place:

```csharp
public class NotifierFactory(IServiceProvider sp)
{
    public INotifier Create(Channel channel) => channel switch
    {
        Channel.Email => sp.GetRequiredService<EmailNotifier>(),
        Channel.Sms   => sp.GetRequiredService<SmsNotifier>(),
        _ => throw new ArgumentOutOfRangeException(nameof(channel))
    };
}
```

### Strategy: interchangeable algorithms

Define a family of behaviours behind one interface and choose one at runtime:

```csharp
public interface IShippingCost { decimal For(Order order); }
public class StandardShipping : IShippingCost { /* ... */ }
public class ExpressShipping  : IShippingCost { /* ... */ }
```

Replaces growing `switch` statements and makes each behaviour testable alone.

### Repository: a collection-like data access boundary

Hides storage behind methods like `GetByIdAsync` and `AddAsync`. Useful when you want business code independent of the data source. With EF Core, `DbContext` already acts as a repository and unit of work, so a generic repository wrapping it often adds little.

### Observer: notify subscribers of changes

One object publishes events and others subscribe, without the publisher knowing who they are. C# events, UI data binding and message queues all follow this pattern.

### Patterns are tools, not goals

Apply a pattern when you have the problem it solves. Adding factories and strategies "just in case" creates indirection that makes simple code harder to follow.

# Common mistakes

- Listing pattern names without being able to explain the problem each solves.
- Writing a static singleton with mutable state in a web app.
- Applying patterns everywhere preemptively.
- Wrapping EF Core in a generic repository by habit, without a reason.

# In practice

You will meet DI-managed singletons, strategies (often as several implementations of one interface), factories, and the observer pattern through events and messaging. In an interview, explain one pattern with a concrete example from your own code.

# Question: dp-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Explain two design patterns you know: what problem each solves and an example of when you would use it.

## Answer
The Strategy pattern solves the problem of choosing between several interchangeable behaviours without a growing `if` or `switch`. You define an interface, such as `IShippingCost` with a `For(order)` method, and one class per behaviour, such as standard, express and pickup shipping. The caller works with the interface, so adding a new option means adding a class, and each option can be unit-tested alone. The Singleton pattern ensures only one instance of a class exists, which suits shared, expensive-to-create, thread-safe objects like an in-memory cache. In ASP.NET Core I would implement it by registering the service with `AddSingleton` rather than writing a static instance, so it stays injectable and testable.

## Key points
- Names the problem each pattern solves
- A concrete example for each
- Explains the benefit
- Mentions DI-based singleton or thread safety

## Why it matters
Patterns are a frequent fresher topic; explaining the problem matters more than the name.

# Question: dp-singleton-state
intent: Debugging
format: OpenEnded
difficulty: 3
parent: dp-explain

## Prompt
A `CartService` registered with `AddSingleton` stores the current user's cart items in a private `List<CartItem>` field. Users report seeing other people's items. Why, and what should change?

## Answer
A singleton has one instance shared by every request and every user for the lifetime of the app, so the single list holds everyone's items mixed together, and concurrent requests modify it at the same time, which is also a race condition because `List<T>` is not thread-safe. Per-user data must not live in a singleton's fields. The cart should be stored per user, for example in the database keyed by user ID, or in a distributed cache or session, and the service can then be scoped or stay a stateless singleton that loads and saves the cart for the current user. Singletons should hold only shared, thread-safe state, such as configuration or a cache of data that is the same for everyone.

## Key points
- One instance shared by all users
- Mixes users' data and races on the list
- Store per-user data by user, not in singleton fields
- Singletons for shared, thread-safe state only

## Why it matters
A realistic bug that tests understanding of both the pattern and service lifetimes.
