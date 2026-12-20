---
summary: Big-O describes how the work an algorithm does grows as the input grows. It lets you compare approaches before writing them.
related: hash-maps, approach-a-problem
---

# Lesson

Big-O answers one question: **when the input gets bigger, how much more work does this do?** It ignores constant factors and small inputs, and focuses on the growth rate.

### The ones you will meet

| Big-O | Name | Example |
|---|---|---|
| O(1) | Constant | Reading `array[i]`, looking up a key in a hash map |
| O(log n) | Logarithmic | Binary search in a sorted array |
| O(n) | Linear | Looping over a list once |
| O(n log n) | Linearithmic | Good sorting algorithms |
| O(n²) | Quadratic | A loop inside a loop over the same list |

With a million items, O(n) is about a million steps; O(n²) is a trillion. That is the difference between instant and never finishing.

### Reading it from code

```csharp
// O(n²): for each item, scan all the items again
bool HasDuplicate(int[] items)
{
    for (int i = 0; i < items.Length; i++)
        for (int j = i + 1; j < items.Length; j++)
            if (items[i] == items[j]) return true;
    return false;
}

// O(n): one pass, with O(1) lookups in a HashSet
bool HasDuplicateFast(int[] items)
{
    var seen = new HashSet<int>();
    foreach (var item in items)
        if (!seen.Add(item)) return true;
    return false;
}
```

The second version uses extra memory (the set) to save time. That **time–space trade-off** is one of the most common moves in interview problems.

### Rules of thumb

- Sequential steps add, and you keep the biggest: O(n) + O(n²) is O(n²).
- Nested loops over the same input multiply.
- Drop constants: O(2n) is O(n).
- Be explicit about which input: two different lists give O(n + m) or O(n·m), not O(n²).

Big-O usually describes the **worst case**. Also mention space complexity when you use extra memory.

# Common mistakes

- Calling a loop over two different inputs O(n²) instead of O(n·m).
- Forgetting the cost of operations inside the loop, like `list.Contains` (O(n)) in a loop.
- Treating Big-O as actual speed: an O(n) algorithm with huge constants can be slower for small inputs.

# In practice

You rarely compute Big-O formally at work, but you constantly spot it: a `Contains` on a list inside a loop, a query inside a loop (the N+1 problem), loading a whole table to count rows. Recognising "this grows with the data" before it reaches production is the real skill.

# Question: bo-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What does Big-O notation describe? Explain O(1), O(n) and O(n²) with an example of each.

## Answer
Big-O describes how the running time (or memory) of an algorithm grows as the input size grows, ignoring constants, usually for the worst case. O(1) means the work does not depend on the input size, like reading an array element by index or a hash map lookup. O(n) means the work grows in proportion to the input, like looping once over a list to find the maximum. O(n²) means the work grows with the square of the input, typically a loop inside a loop over the same data, like comparing every pair of items to find duplicates. The point is to predict how an approach behaves when data gets large.

## Key points
- Growth rate as input grows, constants ignored
- Usually worst case
- Correct example for O(1), O(n) and O(n²)

## Why it matters
The vocabulary every algorithm question builds on.

# Question: bo-analyze
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
What is the time complexity of this method, where `orders` has n items and `vipIds` is a `List<int>` with m items?

```csharp
int CountVipOrders(List<Order> orders, List<int> vipIds)
{
    int count = 0;
    foreach (var order in orders)
        if (vipIds.Contains(order.CustomerId))
            count++;
    return count;
}
```

## Choices
- [ ] O(n) :: `List.Contains` is not free: it scans the list.
- [x] O(n·m) :: For each of the n orders, `Contains` scans up to m ids.
- [ ] O(n²) :: The two inputs have different sizes, so the honest answer is O(n·m).
- [ ] O(log n) :: Nothing here halves the search space.

## Answer
O(n·m). The loop runs n times and `List<int>.Contains` is a linear scan of up to m items each time. Converting `vipIds` to a `HashSet<int>` first makes each lookup O(1), so the whole method becomes O(n + m).

## Key points
- Hidden linear cost of `List.Contains`
- Two different input sizes
- Fix: `HashSet` for O(1) lookups

## Why it matters
Spotting hidden costs inside loops is the most practical Big-O skill.

# Question: bo-tradeoff
intent: Application
format: OpenEnded
difficulty: 2
parent: bo-analyze

## Prompt
You change `vipIds` to a `HashSet<int>`. What did you gain, what did it cost, and when would it not be worth it?

## Answer
Each lookup becomes O(1) on average instead of O(m), so the method goes from O(n·m) to O(n + m), counting the O(m) cost of building the set. The cost is extra memory for the set and the time to build it. It would not be worth it when the lists are tiny, say a handful of items, where a linear scan is just as fast and simpler, or when you only do one lookup, because building the set already costs O(m).

## Key points
- Time goes from O(n·m) to O(n + m)
- Costs memory and build time
- Not worth it for tiny inputs or a single lookup

## Why it matters
Shows you treat Big-O as a trade-off tool, not a rule.
