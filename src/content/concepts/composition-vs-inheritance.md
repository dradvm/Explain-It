---
summary: Inheritance says "is a" and shares code by extending a class. Composition says "has a" and shares code by holding other objects. Prefer composition unless the "is a" is real and stable.
prerequisites: interface-vs-abstract-class
related: coupling-cohesion, dependency-injection
---

# Lesson

There are two main ways to reuse behaviour between classes.

- **Inheritance:** `class Manager : Employee`. The subclass *is* a kind of the base class and gets all its members.
- **Composition:** `class Car { private readonly Engine _engine; }`. The class *has* other objects and delegates work to them.

### The problem with inheritance for reuse

Inheritance couples the subclass tightly to the base class. The subclass depends on how the base is implemented, not just on what it promises, so a change in the base can break subclasses you have never seen. Hierarchies also grow sideways: imagine notifications that can be email or SMS, and urgent or normal.

```csharp
// Inheritance: one class per combination
class EmailNotification { }
class UrgentEmailNotification : EmailNotification { }
class SmsNotification { }
class UrgentSmsNotification : SmsNotification { }  // and so on for every new channel
```

With composition, each variation is a separate piece you combine:

```csharp
public class Notification
{
    private readonly IChannel _channel;      // email, SMS, push...
    private readonly IPriorityPolicy _policy; // urgent, normal...

    public Notification(IChannel channel, IPriorityPolicy policy)
    {
        _channel = channel;
        _policy = policy;
    }

    public Task SendAsync(string to, string text) =>
        _channel.SendAsync(to, _policy.Format(text));
}
```

Two channels and two policies give four combinations without four classes, and you can swap pieces at runtime or in tests.

### When inheritance is right

Use inheritance when the "is a" relationship is true and stable, and a subclass could be used anywhere the base is expected without surprises (the Liskov substitution principle). Framework extension points (`ControllerBase`, `Exception` subclasses) are good examples.

# Common mistakes

- Using inheritance just to reuse a couple of methods.
- Building deep hierarchies (four or more levels) that nobody can change safely.
- Claiming inheritance is always bad; it fits genuine, stable "is a" relationships.

# In practice

Most modern .NET code composes: services receive their collaborators through constructor injection and delegate to them. Inheritance shows up mainly where a framework asks for it, and for custom exception types.

# Question: cvi-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What does "favour composition over inheritance" mean, and why is it common advice?

## Answer
It means that when you want to reuse behaviour, you should usually build a class out of other objects it holds and delegates to, rather than inheriting from a base class. Inheritance couples a subclass tightly to its base class's implementation, so changes in the base can break subclasses, and hierarchies explode when behaviours vary independently. Composition keeps pieces small and independent: you can combine them freely, swap them at runtime, and replace them with fakes in tests. Inheritance is still appropriate when there is a real, stable "is a" relationship and the subclass can stand in for the base anywhere.

## Key points
- Composition = has-a, delegating to held objects
- Inheritance couples to base implementation
- Combinations explode with inheritance
- Composition is easier to change and test
- Inheritance still fits a true, stable is-a

## Why it matters
Interviewers use it to see whether you can reason about design, not just recite principles.

# Question: cvi-scenario-square
intent: Scenario
format: OpenEnded
difficulty: 3
parent: cvi-explain

## Prompt
A teammate made `Square` inherit from `Rectangle`, overriding the `Width` setter to also set `Height`. A function that sets a rectangle's width to 4 and height to 5 now returns an area of 25 for squares. What went wrong, and how would you model this instead?

## Answer
`Square` breaks the expectations of code written for `Rectangle`: callers assume width and height change independently, and the override silently violates that. This is a violation of the Liskov substitution principle: a subclass must be usable anywhere its base is, without changing correct behaviour. A square is a rectangle in geometry, but not in terms of this mutable class's behaviour. Better options are to make the shapes immutable (then a square is just a rectangle with equal sides, created through a factory), or to give both a common `IShape` interface with an `Area()` method and no shared setters, so neither has to pretend to be the other.

## Key points
- The subclass changes behaviour callers rely on
- Names Liskov substitution
- Real-world "is a" is not the same as behavioural "is a"
- Proposes immutability or a shared interface instead

## Why it matters
A classic scenario that tests whether you understand what makes inheritance safe.
