---
summary: Binary search finds a value in a sorted collection by repeatedly halving the range, taking O(log n) steps. It only works on sorted data, and its boundaries are easy to get wrong.
prerequisites: big-o
related: binary-trees, sorting-basics, indexes
---

# Lesson

Looking for a word in a dictionary, you don't start at page one: you open the middle, see whether your word comes before or after, and repeat on that half. That is **binary search**.

```csharp
int BinarySearch(int[] sorted, int target)
{
    int low = 0, high = sorted.Length - 1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;    // avoids overflow of (low + high)
        if (sorted[mid] == target) return mid;
        if (sorted[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1; // not found
}
```

Each step halves the range, so a million items need about 20 comparisons: **O(log n)**, versus up to a million for a linear scan.

### Requirements

- The data must be **sorted**. On unsorted data binary search silently returns wrong answers.
- You need **random access** by index (an array or `List<T>`), not a linked list.

Sorting first costs O(n log n), so for a single lookup in unsorted data a linear scan is faster. Binary search pays off when you search the same sorted data many times.

### Getting the boundaries right

Most bugs are off-by-one errors:

- `while (low <= high)`, not `<`, or the last remaining element is never checked.
- `low = mid + 1` and `high = mid - 1`, or the loop can get stuck forever on the same `mid`.

### Built in

`Array.BinarySearch` and `List<T>.BinarySearch` exist. If the value is not found they return a negative number whose bitwise complement (`~result`) is the index where it would be inserted.

### Beyond arrays

The idea, "halve the search space each step", also solves problems like finding the first bad version in a series of releases, or the smallest value that satisfies a condition.

# Common mistakes

- Using binary search on unsorted data.
- Off-by-one errors in the loop condition or the updates, causing infinite loops or missed elements.
- Sorting just to do one search.

# In practice

Databases use the same halving idea in their indexes. `git bisect` uses it to find which commit introduced a bug. In interviews it is a common coding question and a favourite for testing careful boundary handling.

# Question: bs-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
How does binary search work, what is its complexity, and what does it require?

## Answer
Binary search looks at the middle element of a sorted range. If it is the target, it stops; if the target is larger, it continues in the right half, otherwise in the left half. Each step halves the remaining range, so it takes O(log n) comparisons, around 20 for a million items. It requires the data to be sorted and to support fast access by index, like an array. On unsorted data it gives wrong answers, and sorting just for one search costs more than a linear scan.

## Key points
- Compare with the middle, discard half
- O(log n)
- Requires sorted data and index access
- Sorting for a single search is not worth it

## Why it matters
A fundamental algorithm and a common whiteboard question.

# Question: bs-bug
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
This binary search sometimes loops forever. Why?

```csharp
int low = 0, high = arr.Length - 1;
while (low < high)
{
    int mid = (low + high) / 2;
    if (arr[mid] < target) low = mid;
    else high = mid;
}
return arr[low] == target ? low : -1;
```

## Answer
When `arr[mid] < target`, it sets `low = mid` instead of `mid + 1`. Once `low` and `high` are adjacent, for example `low = 4` and `high = 5`, `mid` is 4 again, and `low` stays 4, so the range never shrinks and the loop never ends. The fix is `low = mid + 1`, because `mid` is already known to be too small. With that change and `high = mid` the loop always shrinks the range and finds the first position not smaller than the target. Separately, `(low + high) / 2` can overflow on huge arrays; `low + (high - low) / 2` is safer.

## Key points
- `low = mid` does not exclude the checked element
- Adjacent bounds make the range stop shrinking
- Fix: `low = mid + 1`
- Mentions overflow-safe midpoint

## Why it matters
Boundary bugs are exactly what interviewers watch for in binary search.
