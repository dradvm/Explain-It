---
summary: An interface is a contract of what a type can do. An abstract class is a partial implementation that subclasses complete. Choose by what you need to share.
prerequisites: overriding-vs-overloading
related: composition-vs-inheritance, dependency-injection
---

# Lesson

Both let you write code against an abstraction instead of a concrete class. They answer different questions.

### Interface: "what can it do?"

An interface is a contract: a set of members a type promises to provide. It has no state (no instance fields). A class can implement **many** interfaces.

```csharp
public interface INotifier
{
    Task SendAsync(string to, string message);
}

public class EmailNotifier : INotifier { /* ... */ }
public class SmsNotifier   : INotifier { /* ... */ }
```

Modern C# allows default method implementations in interfaces, but they are meant for evolving an interface without breaking implementers, not for sharing real logic.

### Abstract class: "what is it, partly built?"

An abstract class cannot be instantiated. It can hold fields, constructors and fully implemented methods, plus `abstract` members that subclasses must implement. A class can inherit from **only one** base class.

```csharp
public abstract class Report
{
    public string Render() => Header() + Body() + Footer(); // shared algorithm

    protected virtual string Header() => $"Generated {DateTime.Now:d}\n";
    protected abstract string Body();                       // each report fills this in
    protected virtual string Footer() => "";
}
```

### Choosing

| Use an interface when | Use an abstract class when |
|---|---|
| Unrelated types share a capability (`IComparable`, `IDisposable`) | Closely related types share real code and state |
| You want to swap implementations, e.g. for testing | You want a fixed skeleton with steps to fill in |
| A type needs several roles | One base is enough |

A common combination: an interface for the contract, plus an optional abstract base class that implements the boring parts.

# Common mistakes

- Saying interfaces "can't have any implementation" without noting default members exist.
- Reaching for an abstract class just to share one helper method, which locks every subclass into one hierarchy.
- Forgetting that a class can implement many interfaces but inherit one class.

# In practice

Dependency injection in ASP.NET Core is built on interfaces: controllers depend on `IOrderService`, and tests can pass a fake. Abstract classes appear in frameworks as extension points, like `ControllerBase` or `BackgroundService`, where the base class provides plumbing and you override one method.

# Question: iac-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between an interface and an abstract class? When would you choose each?

## Answer
An interface defines a contract, the members a type promises to have, with no instance state; a class can implement many interfaces. An abstract class is a base class that cannot be instantiated: it can contain fields, constructors and implemented methods along with abstract members that subclasses must provide, and a class can inherit only one. I choose an interface when unrelated types share a capability or when I want to swap implementations, for example to inject a fake in tests. I choose an abstract class when closely related types share real code or state, like a template where subclasses fill in specific steps.

## Key points
- Interface = contract, no instance state
- Abstract class = partial implementation, can hold state
- Many interfaces vs one base class
- Gives a concrete reason to choose each

## Why it matters
Asked in almost every OOP round; the "when to choose" part is what separates answers.

# Question: iac-design-payments
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
You are adding payment providers (card, e-wallet, bank transfer). They share some logic: logging, retrying and validating the amount. How would you structure the code?

## Answer
I would define an `IPaymentProvider` interface with a method like `Task<PaymentResult> PayAsync(PaymentRequest request)`, because the rest of the system only needs that contract and can get the right provider through dependency injection. For the shared logic I would prefer composition: retry and logging can be a decorator or a small helper service that wraps any provider, and amount validation can live in one validator used before calling the provider. An abstract base class implementing the interface is also reasonable if every provider follows the same steps, but it couples all providers to one hierarchy, so I would only use it if the shared skeleton is stable. Tests can then use a fake `IPaymentProvider`.

## Key points
- An interface as the contract the rest of the system depends on
- Shared logic handled without forcing deep inheritance
- Considers an abstract base and names its trade-off
- Mentions testability or DI

## Why it matters
Shows you can apply the choice to a realistic problem and reason about trade-offs.

# Question: iac-multiple
intent: Conceptual
format: SingleChoice
difficulty: 1

## Prompt
Which statement about C# is true?

## Choices
- [ ] A class can inherit from several abstract classes :: C# allows only one base class.
- [x] A class can implement several interfaces but inherit only one class :: Right, which is one reason interfaces suit "roles" a type can play.
- [ ] An interface can declare instance fields :: Interfaces cannot hold instance state.

## Answer
A class can implement any number of interfaces but can inherit from only one base class, abstract or not. Interfaces cannot declare instance fields.

## Key points
- Single inheritance of classes
- Multiple interface implementation

## Why it matters
A quick check that underpins the "when to choose" discussion.
