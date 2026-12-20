---
summary: Simple sorts like bubble and insertion sort are O(n²); merge sort and quicksort are O(n log n). In practice you call the built-in sort, but you should know what it costs and what "stable" means.
prerequisites: big-o
related: binary-search, recursion
---

# Lesson

You will almost never write a sorting algorithm at work, but interviews use sorting to test your understanding of complexity and trade-offs.

### O(n²) sorts

- **Bubble sort:** repeatedly swap adjacent items that are out of order. Easy to explain, slow.
- **Insertion sort:** take each item and insert it into its place among the already-sorted items, like sorting playing cards in your hand. O(n²) in general, but very fast on small or **nearly sorted** data.

### O(n log n) sorts

- **Merge sort:** split the list in half, sort each half recursively, then merge the two sorted halves. Always O(n log n), needs O(n) extra memory, and is **stable**.
- **Quicksort:** pick a pivot, put smaller items before it and larger after, then sort each side recursively. O(n log n) on average and very fast in practice; O(n²) in the worst case with bad pivots.

No comparison-based sort can beat O(n log n) in general.

### Stable sorting

A sort is **stable** if items that compare equal keep their original order. It matters when sorting by several keys: sort orders by date, then *stably* by customer, and each customer's orders stay in date order.

### In .NET

```csharp
var names = new List<string> { "Minh", "An", "Lan" };
names.Sort();                                  // in place, unstable (introsort)

var byAge = people.OrderBy(p => p.Age)         // returns a new sequence, stable
                  .ThenBy(p => p.Name)
                  .ToList();
```

- `List<T>.Sort` and `Array.Sort` sort **in place** using introsort (quicksort with fallbacks), O(n log n), **not stable**.
- LINQ `OrderBy` is **stable**, leaves the source untouched, and is evaluated lazily.

# Common mistakes

- Writing a bubble sort when the built-in sort would do.
- Assuming `List<T>.Sort` is stable.
- Forgetting that `OrderBy` returns a new sequence and does not change the list.
- Sorting a whole list just to find the maximum, which is O(n) with a single pass.

# In practice

Use `OrderBy`/`ThenBy` or `Sort` with a comparer, and know that sorting costs O(n log n). In the database, `ORDER BY` on large tables benefits from an index; sorting in C# after loading everything is a common performance mistake.

# Question: sort-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Compare bubble sort, merge sort and quicksort in terms of time complexity and practical use.

## Answer
Bubble sort repeatedly swaps adjacent out-of-order elements; it is O(n²) and only useful for teaching. Merge sort splits the list, recursively sorts the halves and merges them; it is always O(n log n), stable, but needs O(n) extra memory. Quicksort partitions around a pivot and recursively sorts both sides; it averages O(n log n) and is usually fastest in practice because it works in place with good cache behaviour, but its worst case is O(n²) with bad pivots. Real libraries use hybrids; .NET's `Array.Sort` uses introsort, which falls back to heapsort to avoid the worst case and uses insertion sort for small ranges.

## Key points
- Bubble O(n²)
- Merge O(n log n), stable, extra memory
- Quicksort average O(n log n), worst O(n²), fast in practice
- Libraries use hybrids

## Why it matters
Tests complexity understanding and practical judgement together.

# Question: sort-stable
intent: Conceptual
format: SingleChoice
difficulty: 2

## Prompt
What does it mean for a sorting algorithm to be stable?

## Choices
- [ ] It always takes O(n log n) time :: Stability is about order, not speed.
- [x] Items that compare as equal keep their original relative order :: Right, which matters when sorting by several keys.
- [ ] It never changes the original list :: That describes not sorting in place, a different property.

## Answer
A stable sort keeps equal items in their original relative order. That lets you sort by one key and then another without losing the first ordering. LINQ's `OrderBy` is stable; `List<T>.Sort` is not.

## Key points
- Equal items keep their order
- Matters for multi-key sorting

## Why it matters
A common follow-up that shows depth beyond Big-O.

# Question: sort-max
intent: Application
format: OpenEnded
difficulty: 1
parent: sort-compare

## Prompt
A teammate finds the most expensive product with `products.OrderByDescending(p => p.Price).First()`. Is there a better way?

## Answer
Sorting the whole list costs O(n log n) just to read one element, and allocates the sorted sequence. Finding the maximum only needs one pass, O(n): `products.MaxBy(p => p.Price)` in .NET 6 and later returns the product with the highest price. On a database query, `OrderByDescending(...).First()` is fine because it becomes `ORDER BY ... TOP 1`, which the database can serve from an index. The answer depends on whether this runs in memory or in SQL.

## Key points
- Sorting is O(n log n) for an O(n) task
- Use `MaxBy` or a single pass
- Notes the in-memory vs database difference

## Why it matters
Shows you match the tool to the task.
