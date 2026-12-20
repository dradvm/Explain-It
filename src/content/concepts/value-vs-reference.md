---
summary: Whether a variable holds the data itself or a pointer to data that lives somewhere else, and why that decides what assignment and method calls do.
related: shallow-vs-deep-copy, garbage-collection
---

# Lesson

Every variable is a small box of memory. The question is what goes in the box.

- A **value type** stores the data itself in the box. In C#: `int`, `double`, `bool`, `char`, `DateTime`, and every `struct` and `enum`.
- A **reference type** stores a *reference*, the address of an object that lives on the managed heap. In C#: every `class`, `string`, arrays, delegates and `record` (unless declared `record struct`).

### Assignment copies the box

Assignment always copies what is in the box. For a value type that is the data; for a reference type it is the address, so two variables end up pointing at the same object.

```csharp
struct PointS { public int X; }
class  PointC { public int X; }

var a = new PointS { X = 1 };
var b = a;      // copies the data
b.X = 99;
Console.WriteLine(a.X); // 1

var c = new PointC { X = 1 };
var d = c;      // copies the reference
d.X = 99;
Console.WriteLine(c.X); // 99: c and d are the same object
```

### Passing to a method is also assignment

Arguments are passed **by value** by default: the method gets a copy of the box. With a reference type the copy is an address, so the method can change the object the caller sees, but it cannot make the caller's variable point at a different object. That needs `ref`.

```csharp
void Rename(Person p) { p.Name = "Lan"; }   // caller sees the change
void Replace(Person p) { p = new Person(); } // caller does not
```

### Where "stack vs heap" fits

You will hear "value types live on the stack". It is a simplification: a value-type local usually does, but an `int` field inside a class lives on the heap with its object. Explain the difference in terms of **copy semantics** first, and mention memory location second.

`string` is a reference type that *behaves* like a value because it is immutable: every "change" creates a new string.

# Common mistakes

- Saying "reference types are passed by reference". They are passed by value; the value is a reference.
- Claiming value types always live on the stack.
- Forgetting that copying a list copies only the reference, so both variables share one list.
- Treating `string` as a value type because `==` compares contents.

# In practice

This matters whenever you hand an object to other code. A method that "just reads" a `List<T>` can still add to it. When you need isolation, copy the data (see shallow vs deep copy) or expose a read-only view such as `IReadOnlyList<T>`. Small, immutable data like coordinates or money amounts are good candidates for a `struct` or `record struct`.

# Question: vr-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a value type and a reference type? Give one example of each in C#.

## Answer
A value type holds its data directly, so assigning it or passing it to a method copies the data. `int` and any `struct` are value types. A reference type holds a reference to an object on the heap, so assigning it copies the reference and both variables point to the same object. Any `class`, like `List<int>`, is a reference type. The practical consequence: changing an object through one variable is visible through every other variable that references it, while changing a copied value type affects only that copy.

## Key points
- Value type stores the data; reference type stores a reference to an object
- Assignment copies the data vs copies the reference
- Correct examples: `int`/`struct` vs `class`/`List<T>`
- States the consequence: shared changes through references

## Mistakes
- Defining it only as "stack vs heap" without explaining copy behaviour

## Why it matters
Most "why did my data change?" bugs come from not knowing what an assignment copies.

# Question: vr-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
What does this print?

```csharp
var scores = new List<int> { 1, 2 };
var copy = scores;
copy.Add(3);
Console.WriteLine(scores.Count);
```

## Choices
- [ ] `2` :: That would be true if `copy` were an independent list, but assignment copied only the reference.
- [x] `3` :: `copy` and `scores` reference the same list, so `Add` through either is visible through both.
- [ ] A compile error :: The code is valid.

## Answer
It prints `3`. `List<int>` is a reference type, so `var copy = scores;` copies the reference, not the list. There is one list with two names.

## Key points
- `List<T>` is a reference type
- Assignment copied the reference, not the list

## Why it matters
Interviewers use this to check you can trace shared state, the root of many real bugs.

# Question: vr-method-param
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`Person` is a class with a `Name` property. What does this print?

```csharp
void Update(Person p)
{
    p.Name = "Minh";
    p = new Person { Name = "An" };
}

var person = new Person { Name = "Lan" };
Update(person);
Console.WriteLine(person.Name);
```

## Choices
- [ ] `Lan` :: The first line of `Update` changes the object the caller also references.
- [x] `Minh` :: `p.Name = "Minh"` changes the shared object; `p = new ...` only re-points the method's own copy of the reference.
- [ ] `An` :: That would need `ref Person p`, which lets the method replace the caller's reference.

## Answer
It prints `Minh`. The method receives a copy of the reference. Through it, it modifies the caller's object. Then it points its local copy at a new object, which the caller never sees. To replace the caller's object you would need `ref`.

## Key points
- Arguments are passed by value; the value here is a reference
- Mutating through the reference is visible to the caller
- Reassigning the parameter is not visible without `ref`

## Mistakes
- Answering `An` because "objects are passed by reference"

## Why it matters
This separates people who memorised "classes are by reference" from people who understand it.

# Question: vr-struct-choice
intent: Comparison
format: OpenEnded
difficulty: 3
parent: vr-method-param

## Prompt
You are modelling a `Money` type with an amount and a currency. Would you make it a `class` or a `struct` (or `record struct`)? Justify your choice.

## Answer
I would make it an immutable `readonly record struct`. Money is small, has no identity of its own (two `100 VND` values are interchangeable), and should never be changed in place: adding money should produce a new value. Value semantics fit that exactly: assignment copies, equality compares contents, and there is no risk of two parts of the code sharing and mutating one instance. I would choose a class instead if the type were large, needed inheritance, or represented something with identity, like an `Account`.

## Key points
- Small and identity-free suggests value semantics
- Immutability prevents shared-mutation bugs
- Equality by value is what you want for money
- Names when a class would be the better choice

## Why it matters
Choosing between value and reference semantics is a design decision, not trivia; this shows you can make it deliberately.
