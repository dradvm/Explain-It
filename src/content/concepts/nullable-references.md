---
summary: With nullable reference types enabled, string means "should never be null" and string? means "may be null", and the compiler warns before you dereference something that might be null.
prerequisites: value-vs-reference
related: stack-traces, model-validation
---

# Lesson

`NullReferenceException` is the most common runtime error in C#. **Nullable reference types** (on by default in new projects via `<Nullable>enable</Nullable>`) let the compiler catch most of them before the code runs.

```csharp
string name = "Lan";     // should never be null
string? nickname = null; // may be null

Console.WriteLine(name.Length);      // fine
Console.WriteLine(nickname.Length);  // warning: possible null dereference

if (nickname is not null)
    Console.WriteLine(nickname.Length); // no warning: the compiler tracked the check
```

These are **compile-time annotations only**: at runtime `string` and `string?` are the same type, and nothing stops a null arriving from outside (JSON, the database, a library without annotations). Treat warnings seriously and still validate input at boundaries.

### Useful operators

```csharp
int length = nickname?.Length ?? 0;  // ?. returns null instead of throwing; ?? supplies a default
nickname ??= "friend";               // assign only if null
var user = FindUser(id) ?? throw new KeyNotFoundException($"User {id}");
string forced = nickname!;           // ! means "trust me": use rarely
```

### Value types are different

`int` can never be null. `int?` is shorthand for `Nullable<int>`, a real runtime type with `HasValue` and `Value`, useful for optional numbers such as a nullable database column.

### Designing with it

- Make a reference nullable only when "no value" is a real, meaningful case.
- Return `T?` or use a `TryGet` pattern for "not found".
- Require essential values in the constructor, or use `required` properties, so objects are never half-built.

# Common mistakes

- Silencing warnings with `!` everywhere instead of fixing the design.
- Thinking a non-nullable `string` is guaranteed non-null at runtime.
- Confusing `int?` (a real `Nullable<int>` type) with `string?` (an annotation).
- Disabling the feature because of the initial wave of warnings.

# In practice

New .NET projects have it enabled. EF Core uses the annotations to decide whether columns are nullable, and ASP.NET Core treats non-nullable properties on request models as required.

# Question: nrt-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What do nullable reference types change in C#? What does `string?` mean, and does it change anything at runtime?

## Answer
Nullable reference types let you declare whether a reference may be null: `string` means it should never be null and `string?` means null is a valid value. The compiler then tracks null state and warns when you might dereference a null, or assign null to a non-nullable reference, so many `NullReferenceException`s are caught at compile time. It is only a compile-time feature: at runtime `string` and `string?` are the same type, and values from outside, such as JSON or a database, can still be null, so input still needs validation. That is different from `int?`, which is the real runtime type `Nullable<int>`.

## Key points
- `string` vs `string?` express intent
- Compiler warns on possible null dereference
- Compile-time only, no runtime change
- Outside data can still be null
- `int?` is a different, real runtime type

## Why it matters
Modern C# code is written with this feature on; interviewers expect you to know it.

# Question: nrt-operators
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
`customer` is not null, but `customer.Address` is null. What does this print?

```csharp
string city = customer.Address?.City ?? "Unknown";
Console.WriteLine(city);
```

## Choices
- [x] `Unknown` :: `?.` returns null because `Address` is null, and `??` replaces null with the default.
- [ ] An empty line :: `??` supplies "Unknown" instead of null.
- [ ] It throws `NullReferenceException` :: `?.` stops before accessing `City` on a null `Address`.

## Answer
It prints `Unknown`. The null-conditional operator `?.` returns null instead of throwing when `Address` is null, and the null-coalescing operator `??` replaces that null with `"Unknown"`.

## Key points
- `?.` short-circuits to null
- `??` provides a default

## Why it matters
These operators appear in almost every real C# codebase.
