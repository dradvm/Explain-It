---
summary: Most LINQ queries do not run when you write them; they run each time you enumerate them. Knowing when a query executes prevents repeated work and surprising results.
prerequisites: value-vs-reference, big-o
related: async-await
---

# Lesson

A LINQ query like `Where` or `Select` builds a **description** of the work. Nothing is filtered until something enumerates the result: a `foreach`, `ToList()`, `Count()`, `First()` and so on. This is **deferred execution**.

```csharp
var numbers = new List<int> { 1, 2, 3 };
var big = numbers.Where(n => n > 1); // nothing runs yet

numbers.Add(4);

Console.WriteLine(string.Join(",", big)); // 2,3,4: runs now, sees the 4
```

### Operators that execute immediately

Methods that must produce a single value or a materialised collection run right away: `ToList`, `ToArray`, `ToDictionary`, `Count`, `Sum`, `First`, `Any`, `Max`.

### Multiple enumeration

Each enumeration of a deferred query runs the whole pipeline again.

```csharp
var active = users.Where(u => IsActive(u)); // IsActive is expensive

if (active.Any())                // runs the filter
    foreach (var u in active)    // runs the filter again
        Send(u);
```

Call `ToList()` once when you will use the results more than once, or when the source might change underneath you.

### `IEnumerable` vs `IQueryable`

With EF Core, a query on `IQueryable<T>` is translated to SQL and executed by the database when enumerated. If you call `AsEnumerable()` or `ToList()` too early, the remaining filters run in memory on every row loaded:

```csharp
// Loads the whole table, then filters in C#
var bad = db.Orders.ToList().Where(o => o.Total > 100);

// Filters in SQL, loads only matching rows
var good = db.Orders.Where(o => o.Total > 100).ToList();
```

# Common mistakes

- Assuming `Where` runs immediately and returns a snapshot.
- Enumerating an expensive query several times.
- Calling `ToList()` before filtering an EF Core query.
- Returning a deferred query from a method whose `DbContext` is disposed before the caller enumerates it.

# In practice

Deferred execution is what lets you compose queries step by step and lets EF Core turn the whole chain into one SQL statement. The habit to build: know where each query is enumerated, materialise once when you reuse results, and keep filters on `IQueryable` so they run in the database.

# Question: linq-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
What does this print?

```csharp
var list = new List<int> { 1, 2, 3 };
var evens = list.Where(n => n % 2 == 0);
list.Add(4);
Console.WriteLine(evens.Count());
```

## Choices
- [ ] `1` :: That would be true if `Where` took a snapshot when it was called.
- [x] `2` :: The query runs at `Count()`, after 4 was added, so it finds 2 and 4.
- [ ] `0` :: The filter does find even numbers.

## Answer
It prints `2`. `Where` is deferred: it runs when `Count()` enumerates it, by which time the list contains 1, 2, 3, 4, so it counts 2 and 4.

## Key points
- `Where` is deferred
- `Count()` triggers execution against the current list

## Why it matters
The simplest proof that you know when LINQ actually runs.

# Question: linq-ef-scenario
intent: Scenario
format: OpenEnded
difficulty: 3
parent: linq-predict

## Prompt
An endpoint returning "orders over 1,000,000 VND" was fast in development but takes 20 seconds in production. The code is `db.Orders.ToList().Where(o => o.Total > 1_000_000)`. Explain what is happening and fix it.

## Answer
`ToList()` executes the query immediately, so EF Core runs `SELECT * FROM Orders` and loads every order into memory; the `Where` then filters in C#. With a small development database that is cheap, but production has millions of rows, so the endpoint transfers and materialises the whole table. The fix is to filter before materialising: `db.Orders.Where(o => o.Total > 1_000_000).ToList()`, so the condition becomes a SQL `WHERE` clause and only matching rows are loaded. I would also consider an index on `Total`, select only needed columns, and paginate the results.

## Key points
- `ToList()` executes the query and loads the whole table
- The filter then runs in memory
- Fix: filter on `IQueryable` so it becomes SQL
- Mentions index, projection or pagination

## Why it matters
A very common real performance bug in .NET apps.
