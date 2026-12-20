---
summary: Overloading is several methods with one name and different parameters, chosen at compile time. Overriding replaces a base-class method, chosen at runtime by the object's real type.
prerequisites: value-vs-reference
related: interface-vs-abstract-class
---

# Lesson

Polymorphism means one call can lead to different behaviour. C# gives you two very different mechanisms, and interviewers like to check you can tell them apart.

### Overloading: same name, different parameters

```csharp
public class Logger
{
    public void Log(string message) { /* ... */ }
    public void Log(string message, Exception ex) { /* ... */ }
    public void Log(int code) { /* ... */ }
}
```

The compiler picks the overload from the **declared types of the arguments**, at compile time. The return type alone cannot distinguish overloads.

### Overriding: same signature, replaced in a subclass

```csharp
public class Shape
{
    public virtual double Area() => 0;
}

public class Circle : Shape
{
    public double Radius { get; init; }
    public override double Area() => Math.PI * Radius * Radius;
}

Shape s = new Circle { Radius = 2 };
Console.WriteLine(s.Area()); // 12.56..., Circle's version
```

The base method must be `virtual` (or `abstract`) and the subclass uses `override`. The method that runs is chosen at **runtime** from the object's actual type, not the variable's declared type. This is what lets code work with a `Shape` without knowing which shape it has.

### `new` is not `override`

Marking a method `new` *hides* the base method instead of overriding it. Then the declared type decides: calling through a `Shape` variable runs the base version. That is rarely what you want.

| | Overloading | Overriding |
|---|---|---|
| Where | Same class (or inherited) | Subclass replaces base |
| Signature | Different parameters | Identical |
| Decided | Compile time | Runtime |
| Keywords | none | `virtual` / `abstract` + `override` |

# Common mistakes

- Saying overloads can differ only by return type.
- Forgetting the base method must be `virtual` or `abstract`.
- Confusing `new` (hiding) with `override`.
- Mixing up which one is decided at runtime.

# In practice

Overriding is how frameworks let you plug in behaviour: you override `ToString`, `Equals`, or an ASP.NET Core base class method, and the framework calls your version through a base-type reference. Overloading is mainly a convenience for callers, such as `Log(message)` and `Log(message, ex)`.

# Question: ovo-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Explain the difference between method overloading and method overriding.

## Answer
Overloading means several methods share a name but have different parameter lists, like `Log(string)` and `Log(string, Exception)`. The compiler chooses which one to call at compile time, based on the argument types. Overriding means a subclass provides its own implementation of a `virtual` or `abstract` method from its base class, with the same signature. Which implementation runs is decided at runtime from the object's actual type, which is what lets code work through a base-class reference. So overloading is a compile-time convenience, overriding is runtime polymorphism.

## Key points
- Overloading: same name, different parameters
- Overriding: subclass replaces a virtual/abstract method, same signature
- Compile-time vs runtime selection
- Overriding enables working through a base type

## Why it matters
A very common opener; the compile-time vs runtime distinction is what the interviewer listens for.

# Question: ovo-predict-new
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
What does this print?

```csharp
class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public override string Speak() => "Woof"; }
class Cat : Animal { public new string Speak() => "Meow"; }

Animal a = new Dog();
Animal b = new Cat();
Console.WriteLine(a.Speak() + " " + b.Speak());
```

## Choices
- [ ] `Woof Meow` :: `Cat` uses `new`, which hides rather than overrides, so the base version runs through an `Animal` variable.
- [x] `Woof ...` :: `Dog` overrides, so runtime dispatch picks `Woof`. `Cat` hides with `new`, so through an `Animal` reference the base method runs.
- [ ] `... ...` :: `Dog.Speak` is a real override, so it runs even through an `Animal` variable.

## Answer
It prints `Woof ...`. `Dog.Speak` overrides the virtual method, so the call is dispatched on the real object type. `Cat.Speak` is marked `new`, which only hides the base method; calls through a variable declared as `Animal` still use `Animal.Speak`.

## Key points
- `override` is chosen by the runtime type
- `new` hides; the declared type decides

## Why it matters
Checks that you know what makes dispatch dynamic, not just the word "polymorphism".

# Question: ovo-overload-resolution
intent: CodeAnalysis
format: PredictOutput
difficulty: 3
parent: ovo-predict-new

## Prompt
What does this print?

```csharp
void Describe(object o) => Console.WriteLine("object");
void Describe(string s) => Console.WriteLine("string");

object value = "hello";
Describe(value);
```

## Choices
- [x] `object` :: Overloads are chosen at compile time from the declared type, and `value` is declared `object`.
- [ ] `string` :: That would require choosing by runtime type, which is what overriding does, not overloading.
- [ ] It does not compile :: Both overloads are valid and `object` matches exactly.

## Answer
It prints `object`. Overload resolution happens at compile time and uses the declared type of the argument, `object`, even though the value at runtime is a string. Runtime type only matters for overridden virtual methods.

## Key points
- Overload resolution uses the declared (static) type
- Runtime type is used only for virtual dispatch

## Why it matters
A sharp follow-up that proves you understand *why* the two mechanisms differ.
