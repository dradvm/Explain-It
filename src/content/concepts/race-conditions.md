---
summary: A race condition happens when the result depends on the timing of operations that run at the same time on shared data. Fix it by not sharing, or by making the update atomic.
prerequisites: async-await
related: transactions, use-effect, processes-threads
---

# Lesson

When two pieces of code run at the same time and both touch the same data, the result can depend on which one happens to run first. That is a **race condition**. It produces bugs that appear only sometimes, under load, and vanish when you debug.

### The classic example

```csharp
int count = 0;
Parallel.For(0, 100_000, _ => count++);
Console.WriteLine(count); // usually less than 100000
```

`count++` looks like one step but is three: read `count`, add one, write it back. Two threads can both read 41, both write 42, and one increment is lost.

### Fixes

- **Make it atomic:** `Interlocked.Increment(ref count);`
- **Lock:** only one thread at a time runs the critical section.

```csharp
private readonly object _gate = new();
lock (_gate) { balance -= amount; }
```

- **Don't share:** give each thread its own data and combine results at the end, or use thread-safe collections such as `ConcurrentDictionary`.

### Races are not only about threads

The same thing happens between web requests and in the database. Two users buy the last item at the same moment: both requests check `stock > 0`, both see 1, both sell it. A C# `lock` cannot fix this, because the requests may run on different servers. The fix is in the database: a conditional update, a transaction with the right isolation, or optimistic concurrency.

```sql
UPDATE Products SET Stock = Stock - 1
WHERE Id = @id AND Stock > 0;   -- check and change in one atomic statement
```

The pattern to look for is **check-then-act** on shared data: reading a value, deciding, then writing, with a gap in between where someone else can change it.

# Common mistakes

- Assuming `x++` is a single, safe operation.
- Using a C# `lock` to protect data shared across several servers or processes.
- Locking too much, which makes code slow or causes deadlocks.
- "Fixing" a race with `Thread.Sleep`.

# In practice

In web apps the races that bite are usually in the database: double bookings, overselling, duplicate sign-ups. Unique constraints, conditional updates and EF Core's concurrency tokens are the everyday tools. In UI code, out-of-order async responses are the frontend version.

# Question: rc-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is a race condition? Explain why `count++` from several threads can lose updates.

## Answer
A race condition is a bug where the outcome depends on the timing of operations running concurrently on shared data. `count++` is not one atomic step: it reads the value, adds one, and writes it back. If two threads read the same value, say 41, before either writes, both write 42 and one increment is lost. The fixes are to make the operation atomic, for example `Interlocked.Increment`, to protect it with a lock so only one thread runs it at a time, or to avoid sharing the data at all.

## Key points
- Outcome depends on timing of concurrent access to shared data
- `count++` is read, modify, write
- Interleaving loses an update
- Fixes: atomic operation, lock, or no sharing

## Why it matters
Concurrency bugs are hard to find later; interviewers want to know you can spot them.

# Question: rc-oversell
intent: Scenario
format: OpenEnded
difficulty: 3
parent: rc-explain

## Prompt
An online shop sometimes sells more tickets than exist. The code loads the event, checks `if (event.Remaining > 0)`, decrements it and calls `SaveChanges`. The app runs on three servers. Why does a C# `lock` not solve this, and what would?

## Answer
This is a check-then-act race: two requests can both read `Remaining = 1`, both pass the check, and both save. A C# `lock` only coordinates threads inside one process, and here the requests may hit different servers, so it cannot prevent the overlap. The fix belongs in the database, which all servers share. Options: a single atomic statement such as `UPDATE Events SET Remaining = Remaining - 1 WHERE Id = @id AND Remaining > 0` and checking that one row was affected; or optimistic concurrency in EF Core with a row version, so the second save fails with a concurrency exception and is retried or rejected; or a database constraint like `CHECK (Remaining >= 0)` as a final safety net.

## Key points
- Identifies check-then-act
- `lock` is per process, not across servers
- Atomic conditional update in the database
- Mentions optimistic concurrency or a constraint

## Why it matters
A realistic production bug that shows you understand where shared state actually lives.
