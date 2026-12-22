---
summary: Records are short types for data, compared by value and normally not changed after creation. Pattern matching checks the shape of a value and reads from it in one step, and a switch expression turns such checks into a clear table.
prerequisites: equality, value-vs-reference
related: nullable-references, four-pillars
---

# Lesson

### Records

```csharp
public record OrderDto(int Id, string Customer, decimal Total);
```

From one line the compiler creates a constructor, properties, value equality, a readable `ToString` and support for `with`:

```csharp
var a = new OrderDto(1, "An", 200_000m);
var b = a with { Total = 180_000m };          // a copy with one change

Console.WriteLine(a == new OrderDto(1, "An", 200_000m));   // True: same values
Console.WriteLine(a.Total);                                // 200000: a did not change
```

The properties of such a record are `init`-only: you set them when you create the object, and not afterwards.

| Type | Kind | Equality | Typical use |
|---|---|---|---|
| `class` | Reference | By reference | Entities and services |
| `record` | Reference | By value | DTOs, messages, results |
| `record struct` | Value | By value | Small values such as a point |
| `struct` | Value | By value | Small values, less often written by hand |

A `record struct` is mutable unless you write `readonly record struct`.

`with` makes a **shallow** copy: a `List` inside is still shared by both objects. And equality compares such a list by reference, so two records with equal lists are not equal.

### Do not use records for EF Core entities

An entity has an identity: the customer with id 5 is the same customer after changing their address. EF Core also tracks entities by reference and changes them. Use classes there, and records for the data that enters and leaves your API.

### Pattern matching

`is` checks a type and gives you a variable in one step:

```csharp
if (shape is Circle c) Console.WriteLine(c.Radius);
if (customer is { IsActive: true, Orders.Count: > 0 }) SendOffer(customer);
if (input is not null) Process(input);
```

A property pattern such as `{ IsActive: true }` is false when the object is `null`, so it needs no separate check.

### Switch expressions

```csharp
decimal ShippingFee(Order order) => order switch
{
    { Total: >= 500_000m }              => 0m,
    { City: "Hanoi" or "Da Nang" }      => 20_000m,
    { Weight: > 10 }                    => 80_000m,
    _                                   => 40_000m,
};
```

It returns a value, and the **first** matching line wins, so order matters. `_` matches everything else. Without it, the compiler warns if some case is not covered, and at runtime an unmatched value throws `SwitchExpressionException`.

### Pattern matching or polymorphism?

- Many **types** that you will keep adding, with fixed operations: a virtual method on each type is better.
- A fixed set of types, with new **operations** or rules about data: a `switch` keeps the rule in one place.

# Common mistakes

- Thinking a record can never change. A property written with `set`, or a list inside it, can.
- Expecting `with` to make a deep copy.
- Putting the general case before the special one in a `switch`. If it covers everything, the compiler reports an error; if it only overlaps, you get a wrong result with no warning.
- Using records for EF Core entities.

# In practice

A common style in a modern API is a record for each request and response, a class for each entity, and a `switch` expression to map a result to a status code.

# Question: recd-when
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
When would you use a `record` instead of a `class`?

## Answer
I use a record when the type is just data and two objects with the same values should count as equal: DTOs, messages, the result of an operation, or a value such as money. One line gives me a constructor, `init`-only properties, value equality, a useful `ToString`, and `with` for a changed copy. I use a class when the object has an identity or behaviour, such as an EF Core entity or a service. A customer with id 5 stays the same customer when the address changes, so value equality would be wrong there. I keep two limits in mind: `with` copies only the first level, and a list inside a record is compared by reference and can still be changed.

## Key points
- Record: data with value equality
- Class: identity, behaviour, EF Core entities
- init-only properties and with
- Shallow copy, and lists are still mutable

## Why it matters
A usual question about modern C#, and the choice appears in every API.

# Question: recd-switch-order
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
What does this print?

```csharp
string Level(int score) => score switch
{
    >= 50 => "Pass",
    >= 80 => "Good",
    _     => "Fail",
};
Console.WriteLine(Level(90));
```

## Choices
- [ ] `Good` :: 90 also matches the first line, and the first match wins.
- [ ] `Pass` :: That would be the result if the order were allowed, but the compiler notices the problem.
- [x] Nothing: it does not compile :: Right. Every number that is at least 80 is already handled by the first line, so the compiler reports an unreachable case.

## Answer
The compiler sees that `>= 80` can never be reached, because `>= 50` handles all those values first, and it reports error CS8510. Put the more special case first: `>= 80`, then `>= 50`, then `_`. The compiler can detect this only when one pattern fully covers another. When patterns only overlap, as with a rule on the total and a rule on the city, you must choose the order yourself.

## Key points
- The first matching line wins
- A fully covered case is a compile error
- Special cases go first
- Overlapping rules are not detected

## Why it matters
Shows how the compiler helps, and where it cannot.

# Question: recd-with
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
After this code, `original.Tags` also contains "sale". Why, and how do you prevent it?

```csharp
public record Product(string Name, List<string> Tags);

var copy = original with { Name = "New name" };
copy.Tags.Add("sale");
```

## Answer
`with` makes a shallow copy. It copies each property, and for `Tags` that means the reference, so both records point to the same list, and adding through one is visible through the other. The property is `init`-only, but that only stops me from assigning a different list, not from changing the content. I can create a new list in the copy: `original with { Name = "New name", Tags = [..original.Tags, "sale"] }`. Better, I would declare the property as `IReadOnlyList<string>` or `ImmutableArray<string>`, so nobody can call `Add` by accident.

## Key points
- with copies references, not the objects behind them
- init protects the property, not the list's content
- Create a new list for the copy
- Prefer a read-only or immutable type

## Why it matters
Combines records with the difference between a value and a reference.
