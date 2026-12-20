---
summary: Encapsulation, abstraction, inheritance and polymorphism are the four ideas OOP is built on. Interviewers want each one explained with a real example and the problem it solves.
related: encapsulation-invariants, overriding-vs-overloading, interface-vs-abstract-class, composition-vs-inheritance
---

# Lesson

"Explain the four pillars of OOP" is often the first question in a fresher interview. A strong answer gives, for each pillar, **what it is**, **a concrete example**, and **why it helps**.

### Encapsulation

Keep an object's data private and expose behaviour that keeps it valid.

```csharp
public class BankAccount
{
    public decimal Balance { get; private set; }   // nobody can set it directly

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        Balance += amount;
    }
}
```

*Why:* the class protects its own rules (no negative deposits), and callers do not depend on its internals.

### Abstraction

Expose **what** something does and hide **how**. Callers use `INotifier.SendAsync(...)` without knowing whether it sends email, SMS or a push message.

*Why:* you can change or replace the implementation without touching the code that uses it.

### Inheritance

A class derives from another and reuses its members: `class SavingsAccount : BankAccount`.

*Why:* shares code for genuine "is a" relationships. Use it carefully; composition is often the better tool for reuse.

### Polymorphism

One call, different behaviour depending on the actual object. A `List<Shape>` can call `shape.Area()` and each `Circle` or `Rectangle` runs its own override.

*Why:* new types can be added without changing the code that loops over them.

### Encapsulation vs abstraction

They are easy to mix up. **Encapsulation** is about *protecting state* inside one class (private fields, validated methods). **Abstraction** is about *hiding complexity* behind a simpler contract (an interface, a method name). A class can do both.

# Common mistakes

- Reciting definitions with no example.
- Saying encapsulation and abstraction are the same thing.
- Presenting inheritance as the main way to reuse code.
- Defining polymorphism only as overloading.

# In practice

Prepare one example from your own project for each pillar, such as "my `Order` class only changes status through `Ship()` and `Cancel()`". Interviewers remember examples, and they lead naturally into follow-ups on interfaces, composition and SOLID.

# Question: fp-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Explain the four pillars of object-oriented programming, with an example for each.

## Answer
Encapsulation means keeping an object's data private and changing it only through methods that enforce its rules; for example, a `BankAccount` whose `Balance` has a private setter and changes only through `Deposit` and `Withdraw`, which reject invalid amounts. Abstraction means exposing what something does while hiding how: code calls `INotifier.SendAsync` without knowing whether it sends email or SMS. Inheritance means a class reuses and extends another, like `SavingsAccount : BankAccount`, which fits real "is a" relationships. Polymorphism means one call behaves differently depending on the actual object: looping over a `List<Shape>` and calling `Area()` runs each shape's own override, so new shapes can be added without changing the loop.

## Key points
- Encapsulation with an example and its benefit
- Abstraction with an example and its benefit
- Inheritance with an example
- Polymorphism with an example and its benefit

## Why it matters
Often the very first technical question; a clear, example-driven answer sets the tone.

# Question: fp-enc-vs-abs
intent: Comparison
format: OpenEnded
difficulty: 2
parent: fp-explain

## Prompt
What is the difference between encapsulation and abstraction? They sound similar.

## Answer
Encapsulation is about protecting an object's state: data is private and can only change through methods that keep it valid, so nothing outside can put the object into a broken state. Abstraction is about hiding complexity: callers see a simple contract, such as an interface or a well-named method, and do not need to know the implementation behind it. Encapsulation is mostly about one class guarding its internals; abstraction is about the boundary between a user and an implementation. They often appear together: a `PaymentService` behind an `IPaymentService` interface is an abstraction, and its private fields with validated methods are encapsulation.

## Key points
- Encapsulation: protect state, keep it valid
- Abstraction: hide how, expose what
- One is about internals, the other about the boundary
- An example showing both

## Why it matters
The most common follow-up to the four pillars question.

# Question: fp-polymorphism-design
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
A method calculates shipping with a long `switch` on `order.ShippingType` ("Standard", "Express", "Pickup"), and a new type is added every few months. How could polymorphism help?

## Answer
Each new shipping type currently means editing the `switch`, and the logic for one type is mixed with all the others. With polymorphism, I would define an interface such as `IShippingMethod` with `decimal Cost(Order order)`, and one class per type: `StandardShipping`, `ExpressShipping`, `PickupShipping`. The calling code just calls `method.Cost(order)` on whichever object it has, chosen once, for example from a dictionary or through dependency injection. Adding a new type means adding a new class, not editing existing, tested code. For two or three stable cases a `switch` is fine; the change pays off when types keep growing or each has non-trivial logic.

## Key points
- Identifies the switch as the growth point
- Interface plus one class per type
- Caller calls one method, behaviour varies by object
- Notes when a switch is still fine

## Why it matters
Shows you can apply polymorphism, not just define it.
