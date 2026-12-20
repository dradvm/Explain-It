---
summary: For classes, == normally checks whether two variables point to the same object, while Equals can be overridden to compare contents. Strings and records compare by value, which is why the behaviour can seem inconsistent.
prerequisites: value-vs-reference
related: hash-maps, strings-immutability
---

# Lesson

C# has two kinds of equality:

- **Reference equality:** are these two variables pointing to the *same object*?
- **Value equality:** do they hold the *same data*?

### Defaults

| Type | `==` by default | `Equals` by default |
|---|---|---|
| Class | Reference equality | Reference equality |
| Struct | Not available unless declared | Compares all fields |
| `string` | Value (overloaded) | Value |
| `record` | Value (generated) | Value (generated) |

```csharp
var a = new Person { Name = "Lan" };
var b = new Person { Name = "Lan" };
Console.WriteLine(a == b);        // False: two different objects
Console.WriteLine(a.Equals(b));   // False: Person did not override Equals

public record Money(decimal Amount, string Currency);
Console.WriteLine(new Money(10, "VND") == new Money(10, "VND")); // True
```

### Overriding equality yourself

If a class should compare by value, override `Equals` **and** `GetHashCode` together (and usually `==` and `!=`). If equal objects returned different hash codes, `Dictionary` and `HashSet` would fail to find them.

### `==` is chosen at compile time

`==` is an operator resolved from the **declared** types; `Equals` is virtual and runs the override of the actual object. Compare two strings through `object` variables and you get reference equality from `==`:

```csharp
object x = "lan";
object y = new string("lan".ToCharArray());
Console.WriteLine(x == y);        // False: object's == compares references
Console.WriteLine(x.Equals(y));   // True: string's Equals runs
```

# Common mistakes

- Assuming `==` compares contents for any class.
- Overriding `Equals` without `GetHashCode`.
- Comparing strings through `object` variables and getting reference equality.
- Using `==` on floating-point results that should be compared with a tolerance.

# In practice

Use records for small data types that should compare by value (DTOs, money, coordinates). For entities with identity, such as a `Customer` with an `Id`, compare by `Id`. Use `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` when case should not matter.

# Question: eq-explain
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
What is the difference between `==` and `Equals` in C#?

## Answer
For classes, both default to reference equality: they check whether two variables point to the same object. The difference is how they are customised and chosen. `Equals` is a virtual method, so a type can override it to compare contents, and the override runs based on the object's actual runtime type. `==` is an operator resolved at compile time from the declared types, and a type can overload it. `string` and records compare by value with both, which is why two different string objects with the same text are `==`. But if those strings are typed as `object`, `==` uses reference comparison while `Equals` still compares contents. When you override `Equals`, you must also override `GetHashCode`.

## Key points
- Both default to reference equality for classes
- `Equals` is virtual, chosen at runtime
- `==` is an operator chosen at compile time
- Strings and records compare by value
- Override `GetHashCode` with `Equals`

## Why it matters
A favourite .NET question that tests several concepts at once.

# Question: eq-record
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
What does this print?

```csharp
public record Point(int X, int Y);
public class Spot { public int X; public int Y; }

Console.WriteLine(new Point(1, 2) == new Point(1, 2));
Console.WriteLine(new Spot { X = 1, Y = 2 } == new Spot { X = 1, Y = 2 });
```

## Choices
- [ ] `True` then `True` :: A plain class compares by reference with `==`.
- [x] `True` then `False` :: Records generate value equality; the class uses reference equality, and these are two objects.
- [ ] `False` then `False` :: Records compare their property values.

## Answer
`True` then `False`. A record generates `Equals`, `GetHashCode` and `==` that compare property values, so two `Point(1, 2)` instances are equal. `Spot` is a plain class, so `==` compares references, and two separately created objects are not equal.

## Key points
- Records have value equality
- Classes default to reference equality

## Why it matters
Shows you know when to choose a record.
