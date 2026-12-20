---
summary: A delegate is a type-safe reference to a method, so behaviour can be passed around like data. Lambdas are a short way to write one, and events are delegates with publish/subscribe rules.
prerequisites: generics
related: linq-deferred-execution, garbage-collection
---

# Lesson

A **delegate** is a variable that holds a method. It lets you pass behaviour as an argument, return it, or store it.

```csharp
Func<int, int, int> add = (a, b) => a + b;          // takes two ints, returns int
Action<string> log = msg => Console.WriteLine(msg); // takes a string, returns nothing
Console.WriteLine(add(2, 3)); // 5
```

### The built-in delegate types

- `Func<T1, ..., TResult>`: returns a value. The last type parameter is the return type.
- `Action<T1, ...>`: returns `void`.
- `Predicate<T>`: returns `bool` (`Func<T, bool>` is more common today).

### Lambdas

`x => x * 2` is a **lambda expression**: an inline, anonymous method. LINQ is built on them:

```csharp
var adults = people.Where(p => p.Age >= 18).Select(p => p.Name);
```

`Where` takes a `Func<Person, bool>`; the lambda is the behaviour you pass in.

### Closures

A lambda can **capture** variables from its surrounding scope. It captures the variable itself, not a copy of its current value:

```csharp
int threshold = 10;
Func<int, bool> isBig = n => n > threshold;
threshold = 100;
Console.WriteLine(isBig(50)); // False: it sees the updated threshold
```

### Events

An **event** is a delegate field with restrictions: outside code can only subscribe (`+=`) and unsubscribe (`-=`); only the owning class can raise it. That is the publish/subscribe pattern.

```csharp
public class Thermostat
{
    public event EventHandler<double>? TemperatureChanged;
    public void Update(double t) => TemperatureChanged?.Invoke(this, t);
}

thermostat.TemperatureChanged += (sender, t) => Console.WriteLine($"Now {t}°C");
```

Forgetting to unsubscribe keeps the subscriber alive as long as the publisher: a common memory leak.

# Common mistakes

- Confusing `Func` and `Action` (which one returns a value).
- Being surprised that a closure sees later changes to a captured variable.
- Raising an event without `?.Invoke` when nobody has subscribed.
- Never unsubscribing from long-lived publishers.

# In practice

You use delegates through lambdas all the time: LINQ, sorting with a comparison, ASP.NET Core minimal APIs and middleware (`app.Use(async (ctx, next) => ...)`), and callbacks. Events appear in UI frameworks and in-process notifications.

# Question: del-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is a delegate in C#? How do `Func`, `Action` and lambda expressions relate to it?

## Answer
A delegate is a type-safe reference to a method: a variable that can hold a method with a specific signature, so behaviour can be passed as an argument, stored or returned. `Func` and `Action` are built-in generic delegate types: `Func<..., TResult>` returns a value, with the last type parameter being the return type, and `Action<...>` returns nothing. A lambda expression like `x => x * 2` is a concise way to write an anonymous method that can be assigned to a delegate. LINQ is a good example: `Where` takes a `Func<T, bool>`, and we pass a lambda as the filter.

## Key points
- Delegate is a type-safe method reference
- `Func` returns a value, `Action` does not
- Lambda is a concise anonymous method
- Real example such as LINQ

## Why it matters
Delegates underpin LINQ, events and ASP.NET Core's middleware.

# Question: del-closure
intent: CodeAnalysis
format: PredictOutput
difficulty: 3
parent: del-explain

## Prompt
What does this print?

```csharp
var actions = new List<Action>();
int i = 0;
while (i < 3)
{
    actions.Add(() => Console.Write(i));
    i++;
}
foreach (var a in actions) a();
```

## Choices
- [ ] `012` :: That would require each lambda to capture a copy of the value at the time it was created.
- [x] `333` :: All three lambdas capture the same variable `i`, which is 3 when they run.
- [ ] `000` :: The lambdas run after the loop, when `i` has changed.

## Answer
It prints `333`. A lambda captures the variable, not its value at creation time. All three lambdas share the single variable `i`, and by the time they run the loop has finished and `i` is 3. Copying into a variable declared inside the loop body, such as `int copy = i;`, and capturing `copy` gives `012`.

## Key points
- Closures capture variables, not values
- All lambdas share one `i`
- Fix: copy into a loop-local variable

## Why it matters
A classic trick question that reveals real understanding of closures.
