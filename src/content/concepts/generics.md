---
summary: Generics let you write a class or method once and use it with any type while keeping full type safety. List<T> works for ints and customers alike, with no casts and no boxing.
prerequisites: value-vs-reference
related: interface-vs-abstract-class, delegates-lambdas
---

# Lesson

Before generics, a reusable collection stored everything as `object`:

```csharp
var list = new ArrayList();
list.Add(42);
list.Add("oops");              // compiles: anything goes
int n = (int)list[1];          // InvalidCastException at runtime
```

Generics put a **type parameter** in the definition, filled in when you use it:

```csharp
var numbers = new List<int>();
numbers.Add("oops");           // compile error
int n = numbers[0];            // no cast needed
```

### Why they matter

- **Type safety:** mistakes are caught by the compiler, not at runtime.
- **No casts:** the compiler knows the element type.
- **No boxing:** a `List<int>` stores ints directly. Storing an `int` as `object` **boxes** it (wraps it in a heap object), costing memory and time.
- **Reuse:** one implementation for every type.

### Writing your own

```csharp
public record Result<T>(bool Success, T? Value, string? Error)
{
    public static Result<T> Ok(T value) => new(true, value, null);
    public static Result<T> Fail(string error) => new(false, default, error);
}

static T Max<T>(T a, T b) where T : IComparable<T> =>
    a.CompareTo(b) >= 0 ? a : b;
```

### Constraints

`where` clauses limit which types are allowed, so you can use their members:

- `where T : IComparable<T>`: T can be compared.
- `where T : class` / `where T : struct`: reference or value types only.
- `where T : new()`: T has a parameterless constructor.
- `where T : BaseEntity`: T derives from a base class.

# Common mistakes

- Using `object` or `ArrayList` instead of a generic collection.
- Making something generic that is only ever used with one type.
- Forgetting a constraint and then being unable to call the member you need.

# In practice

You use generics constantly: `List<T>`, `Dictionary<TKey, TValue>`, `Task<T>`, `IEnumerable<T>`, `ILogger<T>`, `DbSet<T>`. You write your own mostly for small reusable shapes like `Result<T>` or `PagedList<T>`.

# Question: gen-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What are generics in C#, and what problems do they solve compared with using `object`?

## Answer
Generics let you define classes, interfaces and methods with a type parameter, like `List<T>`, that is specified when they are used, such as `List<int>` or `List<Customer>`. Compared with storing everything as `object`, generics give type safety, because the compiler rejects adding the wrong type instead of failing with an invalid cast at runtime; they remove the need for casts; and they avoid boxing for value types, because a `List<int>` stores ints directly instead of wrapping each in a heap object. You write the logic once and reuse it safely for any type, optionally restricting the allowed types with constraints such as `where T : IComparable<T>`.

## Key points
- Type parameter filled in at use
- Compile-time type safety
- No casts
- No boxing for value types
- Mentions constraints

## Why it matters
Generics are everywhere in .NET; interviewers check you know why.

# Question: gen-constraint
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
This does not compile because of `x.CompareTo(max)`: `static T Largest<T>(List<T> items) { var max = items[0]; foreach (var x in items) if (x.CompareTo(max) > 0) max = x; return max; }`. What fixes it?

## Choices
- [ ] Cast each item to `int` :: That breaks it for every other type.
- [x] Add the constraint `where T : IComparable<T>` :: Then the compiler knows every T has `CompareTo`.
- [ ] Change `T` to `object` :: `object` has no `CompareTo` either, and you lose type safety.

## Answer
Add `where T : IComparable<T>`. Without a constraint the compiler only knows `T` is some type, so it cannot call `CompareTo`. The constraint guarantees every `T` used with the method implements comparison.

## Key points
- Unconstrained T only has `object` members
- Constraints unlock members

## Why it matters
Shows you understand what the compiler knows about a type parameter.
