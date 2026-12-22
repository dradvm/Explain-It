---
summary: Choose a collection by the operation you do most. List for ordered items, Dictionary for lookup by key, HashSet for uniqueness, and in method signatures accept the simplest interface that gives you what you need.
prerequisites: big-o, hash-maps, generics
related: linq-deferred-execution, array-vs-linked-list, stacks-queues
---

# Lesson

### Which collection?

| You need | Use | Main cost |
|---|---|---|
| Items in order, access by index | `List<T>` | Index O(1), search O(n) |
| Find by key | `Dictionary<TKey, TValue>` | O(1) on average |
| Unique items, "is it in here?" | `HashSet<T>` | O(1) on average |
| First in, first out | `Queue<T>` | O(1) |
| Last in, first out | `Stack<T>` | O(1) |
| Always sorted by key | `SortedDictionary<TKey, TValue>` | O(log n) |
| Used by several threads | `ConcurrentDictionary<TKey, TValue>` | A little slower |
| Fixed size | `T[]` | Index O(1) |

`List<T>` is an array that grows. When it is full, it allocates a larger one and copies the items, so `Add` is O(1) on average. Inserting at the start is O(n), because everything moves.

### The most common improvement

```csharp
// O(n × m): searches the whole list for every order
var result = orders.Where(o => vipIds.Contains(o.CustomerId)).ToList();   // vipIds is a List<int>

// O(n + m): one line changes the cost
var vipSet = vipIds.ToHashSet();
var faster = orders.Where(o => vipSet.Contains(o.CustomerId)).ToList();
```

For ten items it makes no difference. For 100,000 orders and 10,000 ids it is a billion comparisons against about a hundred thousand lookups.

### Using a dictionary safely

```csharp
if (prices.TryGetValue("book", out var price)) Console.WriteLine(price);

prices["pen"] = 5000;            // adds or replaces
prices.Add("pen", 6000);         // ArgumentException: the key already exists
var x = prices["ruler"];         // KeyNotFoundException
```

Do not rely on the order of items in a `Dictionary` or a `HashSet`.

### Interfaces, from simple to rich

- `IEnumerable<T>`: you can loop over it. It may be a query that has not run yet.
- `IReadOnlyCollection<T>`: also has `Count`. `IReadOnlyList<T>`: also has an index.
- `ICollection<T>`: also `Add` and `Remove`. `IList<T>`: also an index.
- `IQueryable<T>`: a query that EF Core turns into SQL.

A useful rule for methods: **accept** the simplest type you need, **return** something specific. If you loop once, accept `IEnumerable<T>`, so callers can pass a list, an array or a query. Return `IReadOnlyList<T>` or `List<T>`, so callers know the data is already there. For an empty result return an empty collection, not `null`.

### Do not change a list while looping over it

```csharp
foreach (var item in items)
    if (item.IsExpired) items.Remove(item);   // InvalidOperationException

items.RemoveAll(item => item.IsExpired);      // correct
```

### Collection expressions

Since C# 12 you can write `List<int> a = [1, 2, 3];` and join collections with `[..a, 4]`.

# Common mistakes

- Calling `list.Contains` inside a loop over another large list.
- Checking `ContainsKey` and then reading with the index, which looks up twice. Use `TryGetValue`.
- Removing items inside `foreach`.
- Using `Count() > 0` on an `IEnumerable`, which may go through everything. Use `Any()`.
- Sharing a normal `Dictionary` between threads.

# In practice

`List<T>` and `Dictionary<TKey, TValue>` cover most code. When something is slow with a lot of data, look first for a search inside a loop.

# Question: col-choose
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
When do you use `List<T>`, `Dictionary<TKey, TValue>` and `HashSet<T>`?

## Answer
I choose by the main operation. `List<T>` keeps items in order and gives fast access by index, so I use it for results I show or loop over, but searching it is O(n). `Dictionary<TKey, TValue>` finds a value by key in O(1) on average, for example products by id. `HashSet<T>` stores only unique items and answers "is it in here?" in O(1) on average, for example ids I have already processed. A typical improvement is replacing `list.Contains` inside a loop with a `HashSet`, which changes O(n × m) to O(n + m). For small collections the difference does not matter, so I choose the clearest one. With my own class as a key, `Equals` and `GetHashCode` must be correct; a record gives me both.

## Key points
- List: order and index, search is O(n)
- Dictionary: lookup by key
- HashSet: unique items and fast membership checks
- An example where the choice changes the complexity

## Why it matters
Connects data structures with the C# you write every day.

# Question: col-modify
intent: Debugging
format: SingleChoice
difficulty: 1

## Prompt
This throws `InvalidOperationException: Collection was modified`. What is the best fix?

```csharp
foreach (var user in users)
    if (!user.IsActive) users.Remove(user);
```

## Choices
- [ ] Put the loop in `try` and `catch` and ignore the exception :: The loop stops at the first removal, so inactive users remain.
- [ ] Use `for (int i = 0; i < users.Count; i++)` and call `RemoveAt(i)` :: After a removal the next item moves into position `i` and is skipped.
- [x] `users.RemoveAll(u => !u.IsActive)` :: Right. It removes everything in one pass and says what it does.

## Answer
A `foreach` over a `List<T>` checks that the list has not changed since the loop started. `RemoveAll` is the clear solution and takes O(n). A `for` loop that goes backwards also works, but it is longer, and each `RemoveAt` moves the items after it.

## Key points
- Do not add or remove during foreach
- RemoveAll does it in one pass
- A forward for loop skips items

## Why it matters
Almost every C# developer meets this exception early.

# Question: col-signature
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
A repository method returns `IEnumerable<Order>`. What can go wrong for the caller, and what would you return instead?

## Answer
`IEnumerable<Order>` does not say whether the data is loaded or is a query that has not run. If it is a deferred EF Core query, each loop runs the SQL again, and if the `DbContext` is already disposed, the caller gets an exception far away from the cause. The caller also has no `Count` without going through the items. I would run the query inside the repository and return `Task<IReadOnlyList<Order>>`, using `ToListAsync`. It says the data is in memory, gives a count and an index, and signals that the caller should not change it. For parameters I do the opposite and accept `IEnumerable<T>` when I only loop once, so the method works with any collection. For a very large result I would add paging instead of returning everything.

## Key points
- IEnumerable may hide a query that has not run
- Risk: repeated queries, or a disposed DbContext
- Return a loaded IReadOnlyList
- Accept simple types, return specific ones

## Why it matters
Shows you think about the person who calls your method.
