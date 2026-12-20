---
summary: Encapsulation means an object guards its own data so it can never be put into an invalid state. The rules it guards are called invariants.
prerequisites: four-pillars
related: model-validation, single-responsibility
---

# Lesson

An **invariant** is a rule that must always be true for an object: an order's total is never negative, a shipped order always has a ship date, a date range's start is before its end. **Encapsulation** is how you make those rules impossible to break: hide the data and allow changes only through methods that check the rules.

### Without encapsulation

```csharp
public class Order
{
    public List<OrderLine> Lines = new();
    public string Status = "New";
    public DateTime? ShippedAt;
}

order.Status = "Shipped";        // but ShippedAt is still null
order.Lines.Clear();             // even after shipping
```

Any code anywhere can break the rules, so every reader of `Order` must defensively check everything.

### With encapsulation

```csharp
public class Order
{
    private readonly List<OrderLine> _lines = new();
    public IReadOnlyList<OrderLine> Lines => _lines;
    public OrderStatus Status { get; private set; } = OrderStatus.New;
    public DateTime? ShippedAt { get; private set; }

    public void AddLine(OrderLine line)
    {
        if (Status != OrderStatus.New) throw new InvalidOperationException("Order is locked.");
        _lines.Add(line);
    }

    public void Ship(DateTime now)
    {
        if (_lines.Count == 0) throw new InvalidOperationException("Cannot ship an empty order.");
        Status = OrderStatus.Shipped;
        ShippedAt = now;
    }
}
```

Now the only way to ship sets the date too, and lines cannot change after shipping. The rules live in one place.

### Properties are not automatically encapsulation

A class with `public string Name { get; set; }` for every field has properties but no real protection. Encapsulation is about **which operations you allow**, not about the syntax.

### Exposing collections

Returning `List<T>` lets callers add and remove items behind your back. Expose `IReadOnlyList<T>` or `IReadOnlyCollection<T>` and provide methods for changes.

# Common mistakes

- Thinking auto-properties with public setters are encapsulation.
- Exposing a mutable `List<T>` from a property.
- Validating in the UI or controller only, so other code paths can still create invalid objects.

# In practice

Rich domain classes like the `Order` above are common in business applications. Even in simpler CRUD code, private setters, read-only collections and constructors that require essential values prevent a large class of bugs.

# Question: enc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is encapsulation, and why isn't a class with public getters and setters for every field really encapsulated?

## Answer
Encapsulation means an object keeps its data private and exposes only operations that keep it in a valid state, so the rules about its data, its invariants, are enforced in one place. A class where every field has a public getter and setter technically uses properties, but any caller can still set any value, for example marking an order shipped without a ship date. Nothing is protected, so the class gives no guarantees and every user must check the data themselves. Real encapsulation means restricting setters and offering meaningful methods like `Ship()` or `AddLine()` that check the rules before changing state.

## Key points
- Private data, public operations that keep it valid
- Mentions invariants or rules
- Public setters let anyone break the rules
- Meaningful methods instead of raw setters

## Why it matters
Distinguishes understanding from reciting "use private fields".

# Question: enc-collection
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
What is the encapsulation problem in this class, and how would you fix it?

```csharp
public class Classroom
{
    public const int Capacity = 30;
    public List<Student> Students { get; } = new();

    public void Enrol(Student s)
    {
        if (Students.Count >= Capacity) throw new InvalidOperationException("Full");
        Students.Add(s);
    }
}
```

## Answer
The property has no setter, but it returns the mutable `List<Student>` itself, so callers can bypass `Enrol` and call `classroom.Students.Add(...)` directly, breaking the capacity rule. The fix is to keep the list private and expose a read-only view, then route all changes through methods that check the rules:

```csharp
private readonly List<Student> _students = new();
public IReadOnlyList<Student> Students => _students;
```

`Enrol` then adds to `_students`, and an `Unenrol` method handles removal.

## Key points
- The getter exposes the mutable list
- Callers can bypass the capacity check
- Private list plus `IReadOnlyList<T>` view
- Changes only through methods

## Why it matters
A subtle and very common leak that interviewers like to show.
