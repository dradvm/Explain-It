---
summary: High-level business code should depend on abstractions it owns, not on low-level details like databases or email libraries. The details then depend on the abstraction.
prerequisites: interface-vs-abstract-class
related: dependency-injection, layered-architecture, single-responsibility
---

# Lesson

The **Dependency Inversion Principle** (the D in SOLID) has two parts:

1. High-level modules (business rules) should not depend on low-level modules (database, email, file system). Both should depend on **abstractions**.
2. Abstractions should not depend on details; details depend on abstractions.

### The "normal" direction

```csharp
public class OrderService
{
    private readonly SqlOrderRepository _repo = new();   // business logic depends on SQL code
    public void Place(Order order) { /* rules... */ _repo.Insert(order); }
}
```

The important code (ordering rules) depends on the least important, most changeable code (a specific database). You cannot test the rules without a database, and switching storage means editing business code.

### Inverted

```csharp
// Owned by the business layer, shaped by what it needs
public interface IOrderRepository
{
    Task AddAsync(Order order);
}

public class OrderService
{
    private readonly IOrderRepository _orders;
    public OrderService(IOrderRepository orders) => _orders = orders;
    public async Task PlaceAsync(Order order) { /* rules... */ await _orders.AddAsync(order); }
}

// In the data layer: the detail depends on the abstraction
public class EfOrderRepository : IOrderRepository { /* EF Core code */ }
```

The arrow of dependency now points **toward** the business code: the data layer references the interface; the business layer knows nothing about EF Core.

### Principle vs technique

- **Dependency inversion** is the *principle*: depend on abstractions.
- **Dependency injection** is a *technique* that makes it practical: pass the implementation in from outside.
- A **DI container** is a *tool* that automates the injection.

# Common mistakes

- Treating DIP, DI and the DI container as the same thing.
- Creating an interface that mirrors one class exactly, defined next to it, which adds a file without inverting anything.
- Applying it to everything, including simple value objects and helpers with no external effects.

# In practice

DIP is why layered or "clean" architectures put interfaces like `IOrderRepository` or `IEmailSender` in the core project and implementations in an infrastructure project. For a small app, the practical takeaway is simple: business logic should not create database or HTTP clients itself.

# Question: dip-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is the Dependency Inversion Principle, and how is it different from dependency injection?

## Answer
The Dependency Inversion Principle says high-level business code should not depend on low-level details like a specific database or email library; both should depend on an abstraction, and the abstraction should be shaped by what the business code needs. For example, an `OrderService` depends on an `IOrderRepository` interface, and an EF Core class implements it, so the dependency points toward the business layer instead of away from it. Dependency injection is a technique for achieving that: the concrete implementation is passed in from outside, typically through the constructor. A DI container is just a tool that automates the injection. So DIP is the principle, DI the technique, the container the tool.

## Key points
- High-level code depends on abstractions, not details
- The abstraction belongs to the business side
- Example such as `IOrderRepository`
- DIP is a principle, DI a technique, the container a tool

## Why it matters
Distinguishing the three is a common way to test depth on SOLID.

# Question: dip-which
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: dip-explain

## Prompt
Which version of `ReportService` follows the Dependency Inversion Principle?

## Choices
- [ ] A constructor that does `_storage = new AzureBlobStorage(connectionString);` :: The business class creates and depends on a concrete storage detail.
- [x] A constructor that receives an `IReportStorage` defined alongside the reporting logic :: The service depends on an abstraction it owns; the Azure implementation depends on that abstraction.
- [ ] A static call to `AzureBlobStorage.Upload(...)` inside the method :: A static call is still a hard dependency on the concrete detail.

## Answer
The version that receives an `IReportStorage` through its constructor. The service depends only on an abstraction shaped by its needs, and the Azure-specific class implements it. Creating the concrete class with `new` or calling it statically both tie the business code to the detail.

## Key points
- Depends on an abstraction
- Implementation supplied from outside

## Why it matters
Checks that you can recognise the principle in code.
