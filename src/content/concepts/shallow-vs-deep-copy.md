---
summary: A shallow copy duplicates the outer object but shares everything it references. A deep copy duplicates the whole graph, so nothing is shared.
prerequisites: value-vs-reference
related: strings-immutability, pure-functions
---

# Lesson

Copying an object raises one question: what happens to the objects *it* points to?

- A **shallow copy** creates a new outer object and copies each field. Value-type fields are copied; reference-type fields copy only the reference, so the copy and the original **share** the inner objects.
- A **deep copy** also copies every referenced object, recursively, so the two are completely independent.

```csharp
public class Order
{
    public string Customer { get; set; } = "";
    public List<string> Items { get; set; } = new();

    public Order ShallowCopy() => (Order)MemberwiseClone();

    public Order DeepCopy() => new Order
    {
        Customer = Customer,            // strings are immutable, sharing is safe
        Items = new List<string>(Items) // a new list with the same elements
    };
}

var original = new Order { Customer = "Lan", Items = { "pen" } };
var shallow = original.ShallowCopy();
shallow.Items.Add("book");
Console.WriteLine(original.Items.Count); // 2: the list is shared
```

### Common ways to copy

- `MemberwiseClone()`, `list.ToList()`, `new List<T>(other)`, record `with` expressions: all **shallow**. `new List<Order>(orders)` gives a new list holding the *same* `Order` objects.
- Deep copies are written by hand (copy constructors or `DeepCopy` methods), or done by serialising and deserialising, which is simple but slow and loses things like private state.

### Immutability removes the problem

If inner objects can never change, sharing them is harmless. That is why `string` fields are fine in a shallow copy, and why immutable types make copying cheap.

# Common mistakes

- Assuming `ToList()` or a record `with` expression copies nested objects.
- Deep-copying everything "to be safe", wasting memory and time when the inner objects are immutable.
- Forgetting that a copied list of objects still points at the same objects.

# In practice

You need a real copy when you hand data to code that might change it, or when you keep an "original" to compare against, such as an undo feature or a form with a Cancel button. In React the same idea appears as "never mutate state": you create a new array or object, and only the parts that change need to be new.

# Question: sdc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a shallow copy and a deep copy?

## Answer
A shallow copy creates a new object and copies its fields one by one. Value-type fields are duplicated, but reference-type fields only copy the reference, so the copy and the original share the same inner objects: changing a shared list through one is visible through the other. A deep copy also copies every object the original references, recursively, so the two are fully independent. In C#, `MemberwiseClone`, `ToList()` and record `with` expressions are shallow; deep copies are usually written by hand. If the inner objects are immutable, a shallow copy is enough.

## Key points
- Shallow: new outer object, inner references shared
- Deep: the whole object graph is copied
- Example of something shallow in C# (`MemberwiseClone`, `ToList`, `with`)
- Immutability makes sharing safe

## Why it matters
It checks whether you can predict when a change will leak to other parts of the program.

# Question: sdc-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`Person` is a class with a settable `Name`. What does this print?

```csharp
var team = new List<Person> { new Person { Name = "Lan" } };
var copy = team.ToList();
copy[0].Name = "Minh";
copy.Add(new Person { Name = "An" });
Console.WriteLine($"{team.Count} {team[0].Name}");
```

## Choices
- [ ] `1 Lan` :: `ToList()` makes a new list, but the `Person` inside is the same object.
- [x] `1 Minh` :: The lists are separate, so `Add` does not affect `team`, but both lists hold the same `Person`, so the rename is shared.
- [ ] `2 Minh` :: Adding to `copy` does not change `team`; they are different lists.

## Answer
It prints `1 Minh`. `ToList()` is a shallow copy: a new list containing the same references. Adding to the new list does not touch the original, but renaming the shared `Person` is visible through both.

## Key points
- `ToList()` creates a new list
- The elements are shared references

## Why it matters
A realistic bug: "I copied the list, why did my original change?"

# Question: sdc-undo
intent: Design
format: OpenEnded
difficulty: 3
parent: sdc-predict

## Prompt
An edit form for an `Order` (customer name plus a list of line items) must support Cancel, restoring the original values. How would you implement that safely?

## Answer
The form must edit a copy that shares nothing mutable with the original, otherwise edits to line items leak into the original and Cancel cannot restore it. I would give `Order` and `LineItem` copy methods that create new lists and new line-item objects (a deep copy of the mutable parts), edit the copy, and on Save replace the original with it; on Cancel I simply discard the copy. An alternative that avoids copying logic is to make `Order` and `LineItem` immutable records: every edit produces a new value, so the original is untouched by construction and Cancel is just keeping the old reference.

## Key points
- A shallow copy would leak line-item edits
- Deep copy the mutable parts, or use immutable types
- Save replaces, Cancel discards

## Why it matters
Turns the definition into a design decision interviewers can probe.
