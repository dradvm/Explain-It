---
summary: Two pointers and sliding window replace many nested loops over an array or string with a single pass. They work when moving an index lets you rule out a whole group of possibilities at once.
prerequisites: big-o, approach-a-problem
related: hash-maps, binary-search, strings-immutability
---

# Lesson

### Two pointers from both ends

**Problem**: in a *sorted* array, find two numbers with a given sum. Checking every pair is O(n²).

```csharp
int[]? FindPair(int[] sorted, int target)
{
    int left = 0, right = sorted.Length - 1;
    while (left < right)
    {
        int sum = sorted[left] + sorted[right];
        if (sum == target) return [left, right];
        if (sum < target) left++;    // need more: the smallest value is no use any more
        else right--;                // need less: the largest value is no use any more
    }
    return null;
}
```

**Why it is correct**: if the sum is too small, `sorted[left]` is already paired with the largest remaining value, so it cannot work with any other. We can drop it safely. Each step removes one element, so it takes O(n) time and O(1) memory.

This depends on the array being sorted. If it is not, a hash map solves it in O(n) time and O(n) memory.

### Two pointers in the same direction

One pointer reads, the other marks where to write. This removes duplicates from a sorted array without a second array:

```csharp
int RemoveDuplicates(int[] a)
{
    if (a.Length == 0) return 0;
    int write = 1;
    for (int read = 1; read < a.Length; read++)
        if (a[read] != a[read - 1]) a[write++] = a[read];
    return write;                    // the first 'write' items are the result
}
```

### Sliding window

Use it for a **continuous** part of an array or string: the longest, the shortest, or the best sum. The window grows on the right and shrinks on the left when it breaks the rule.

**Problem**: the length of the longest substring without repeated characters.

```csharp
int LongestUnique(string s)
{
    var inWindow = new HashSet<char>();
    int left = 0, best = 0;
    for (int right = 0; right < s.Length; right++)
    {
        while (!inWindow.Add(s[right]))    // already there: shrink from the left
            inWindow.Remove(s[left++]);
        best = Math.Max(best, right - left + 1);
    }
    return best;
}
```

There is a loop inside a loop, but it is **O(n)**, not O(n²): `left` only moves forward, so each character enters once and leaves at most once.

For a window of fixed size `k`, add the new item and subtract the one that left, instead of adding up `k` items again.

### How to recognise them

| In the problem | Try |
|---|---|
| Sorted array, find a pair | Two pointers from both ends |
| Change the array in place | Read and write pointers |
| "Longest", "shortest" or "maximum" substring or subarray | Sliding window |
| Elements do not have to be next to each other | Probably something else |

A window that shrinks when a sum is too big needs values that are **not negative**. With negative numbers, adding an item can make the sum smaller, and the reasoning breaks.

# Common mistakes

- Using two pointers from both ends on an unsorted array.
- Saying a sliding window is O(n²) because it has two loops.
- Mistakes of one in the window length. It is `right - left + 1`.
- Forgetting the empty input.

# In practice

In an interview, say the simple O(n²) solution first, then point at the repeated work: "I add up almost the same items again". That sentence leads naturally to the window.

# Question: tp-pair
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Given a sorted array and a target, find two numbers whose sum equals the target. Explain your approach and why it does not miss a pair.

## Answer
The simple way checks every pair in O(n²). Because the array is sorted, I put one pointer at each end and look at the sum. If it equals the target, I am done. If it is too small, I move the left pointer right; if it is too big, I move the right pointer left. It misses nothing: when the sum is too small, the left value is already combined with the largest remaining value, so no other partner can reach the target and I can drop it. The same argument works for the right side. Every step removes one element, so it takes O(n) time and O(1) extra memory. If the array were not sorted, I would use a hash map instead, with O(n) memory.

## Key points
- Start from both ends of a sorted array
- Move the pointer that can improve the sum
- Explain why the dropped value cannot be part of an answer
- O(n) time, O(1) memory
- Unsorted: use a hash map

## Why it matters
The reason it is correct is what separates understanding from memory.

# Question: tp-window-cost
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
What is the time complexity of this method for a string of length n?

```csharp
var seen = new HashSet<char>();
int left = 0, best = 0;
for (int right = 0; right < s.Length; right++)
{
    while (!seen.Add(s[right])) seen.Remove(s[left++]);
    best = Math.Max(best, right - left + 1);
}
```

## Choices
- [ ] O(n²), because there is a `while` inside a `for` :: The inner loop does not start again from the beginning each time.
- [x] O(n), because `left` and `right` each move forward at most n times :: Right. Count the total moves, not the levels of loops.
- [ ] O(log n), because the window gets smaller :: Every character is still visited.

## Answer
Each character is added once and removed at most once, so there are at most about 2n steps in total. Hash set operations take O(1) on average, so the whole method is O(n).

## Key points
- Count total work, not nested loops
- left never moves back
- Each character enters once and leaves at most once

## Why it matters
A frequent follow-up after a sliding window solution.
