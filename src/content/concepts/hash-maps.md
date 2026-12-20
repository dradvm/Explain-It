---
summary: A hash map turns a key into an array index with a hash function, giving average O(1) lookups. Collisions and good keys are what make or break it.
prerequisites: big-o
related: value-vs-reference
---

# Lesson

A hash map (`Dictionary<TKey, TValue>` in C#) stores key–value pairs and finds a value by its key in **average O(1)** time, no matter how many items it holds.

### How it works

1. The map keeps an internal array of **buckets**.
2. To store a key, it calls `key.GetHashCode()`, gets an integer, and maps it to a bucket index (roughly `hash % buckets.Length`).
3. To look up a key, it does the same calculation, jumps straight to that bucket, and compares keys with `Equals`.

```csharp
var stock = new Dictionary<string, int>
{
    ["apple"] = 12,
    ["pear"]  = 0,
};

if (stock.TryGetValue("apple", out var count))
    Console.WriteLine(count); // 12
```

### Collisions

Two different keys can land in the same bucket. The map handles this by keeping several entries per bucket and comparing each with `Equals`. With a good hash function collisions are rare and short. With a bad one (say, every key hashes to 0) every lookup scans one long bucket and becomes **O(n)**.

When the map fills up, it **resizes**: allocates a bigger array and re-inserts everything. That single insert is O(n), but it happens rarely enough that inserts are still O(1) on average (amortised).

### Rules for keys

- If two keys are `Equals`, they **must** return the same `GetHashCode`.
- Do not change a key after inserting it: its hash would change and the map would look in the wrong bucket.
- Use immutable types as keys: `string`, `int`, records.

### What a hash map does not give you

No ordering (use `SortedDictionary` if you need it) and no fast "find keys between X and Y".

# Common mistakes

- Overriding `Equals` without `GetHashCode` on a custom key type.
- Using a mutable object as a key and changing it later.
- Saying lookups are "always O(1)": the worst case is O(n).
- Using `ContainsKey` followed by the indexer instead of one `TryGetValue`.

# In practice

Hash maps are the default tool for "have I seen this before?", counting occurrences, grouping, and caching. In interviews, turning an O(n²) nested loop into O(n) with a dictionary is the single most common optimisation.

# Question: hm-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
How does a hash map achieve O(1) lookups? What happens when two keys collide?

## Answer
A hash map stores entries in an array of buckets. To insert or find a key it computes the key's hash code and maps it to a bucket index, so it can jump straight to the right place instead of searching. Inside the bucket it compares keys with `Equals`. A collision happens when two different keys map to the same bucket; the map keeps both entries in that bucket (for example as a small chain) and uses `Equals` to tell them apart. With a good hash function buckets stay short and lookups are O(1) on average. If many keys collide, lookups degrade toward O(n). The map also resizes when it gets full, which is occasionally O(n) but amortised O(1).

## Key points
- Hash code mapped to a bucket index
- Direct jump instead of searching
- Collisions handled within a bucket using `Equals`
- Average O(1), worst case O(n)
- Mentions resizing or amortised cost

## Why it matters
Hash maps solve a huge share of interview problems; understanding them lets you justify your solutions.

# Question: hm-two-sum
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Given an array of integers and a target, return the indexes of two numbers that add up to the target. Describe an approach faster than checking every pair.

## Answer
Checking every pair is O(n²). Instead, walk the array once and keep a dictionary from each value seen so far to its index. For each number, compute `target - number`; if that complement is already in the dictionary, the answer is its index and the current index. Otherwise store the current number. That is a single pass, O(n) time and O(n) extra space.

```csharp
int[] TwoSum(int[] nums, int target)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < nums.Length; i++)
    {
        if (seen.TryGetValue(target - nums[i], out var j))
            return new[] { j, i };
        seen[nums[i]] = i;
    }
    return Array.Empty<int>();
}
```

## Key points
- States the brute-force cost O(n²)
- Stores seen values in a dictionary
- Looks up the complement
- O(n) time, O(n) space

## Why it matters
The textbook example of trading memory for speed with a hash map.

# Question: hm-debug-key
intent: Debugging
format: OpenEnded
difficulty: 3
parent: hm-explain

## Prompt
A cache uses a custom `ProductKey` class as the dictionary key. Lookups with a freshly created `ProductKey` that has the same values never find anything. `Equals` is overridden correctly. What is the likely cause?

## Answer
`GetHashCode` is probably not overridden, so it still uses the default reference-based hash. Two `ProductKey` objects with equal values get different hash codes, the dictionary looks in a different bucket, and never even calls `Equals`. The rule is that equal objects must have equal hash codes. Fix it by overriding `GetHashCode` using the same fields as `Equals`, for example `HashCode.Combine(Sku, Region)`, or simply make the key a `record`, which generates both. Also make sure the key is immutable, so its hash cannot change after insertion.

## Key points
- `GetHashCode` not overridden
- Different hash means a different bucket, so `Equals` is never reached
- Equal objects must have equal hashes
- Fix with `HashCode.Combine` or a record; keep keys immutable

## Why it matters
A real-world bug that shows whether you understand the mechanism, not just the API.
