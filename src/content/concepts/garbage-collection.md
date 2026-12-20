---
summary: The .NET garbage collector frees objects that nothing references any more. It works in generations because most objects die young. It handles memory, but not files, connections or other resources.
prerequisites: value-vs-reference, clr-il-jit
related: idisposable
---

# Lesson

In C# you create objects with `new` but never free them. The **garbage collector (GC)** does that automatically.

### How it decides what to free

The GC starts from **roots**: local variables on active stack frames, static fields, CPU registers. It follows every reference from them and marks every object it can reach. Anything not reached is **garbage** and its memory can be reclaimed. Then it compacts the surviving objects to avoid fragmentation.

An object is not freed at a precise moment when it goes out of scope; it becomes *eligible*, and the GC reclaims it at some later collection.

### Generations

Most objects live briefly (a temporary string, a request's DTO), while a few live for the whole app (caches, singletons). The GC exploits this:

- **Gen 0:** new objects. Collected often and quickly.
- **Gen 1:** survived one collection. A buffer between young and old.
- **Gen 2:** long-lived objects. Collected rarely, more expensive.
- **Large Object Heap:** objects of about 85 KB or more, collected with gen 2.

Survivors are promoted to the next generation, so the GC mostly scans the small, young part of the heap.

### Memory leaks still happen

The GC frees unreachable objects. If something you forgot still references an object, it stays alive:

- A static list or cache that only ever grows.
- Event handlers: `publisher.Changed += subscriber.OnChanged;` keeps the subscriber alive as long as the publisher lives, unless you unsubscribe.

### Not for other resources

The GC manages **memory only**. File handles, database connections and sockets must be released promptly with `Dispose`, usually via `using`, rather than waiting for a collection that may come much later.

# Common mistakes

- Thinking objects are freed immediately when a variable goes out of scope.
- Calling `GC.Collect()` to "fix" memory; it usually makes performance worse.
- Believing leaks are impossible in .NET.
- Relying on the GC to close files or connections.

# In practice

You rarely tune the GC. What matters is not keeping references longer than needed (unbounded caches, static collections, event subscriptions), avoiding needless allocations in hot paths, and disposing resources with `using`.

# Question: gc-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
How does garbage collection work in .NET, and why does it use generations?

## Answer
The garbage collector periodically finds objects that are no longer reachable. It starts from roots, such as local variables in active methods and static fields, follows all references, and marks everything reachable; the rest is garbage and its memory is reclaimed, and surviving objects are compacted. It uses generations because most objects die young: new objects go into generation 0, which is collected frequently and cheaply, and objects that survive are promoted to generations 1 and 2, which are collected less often. That way most collections only scan a small part of the heap. The GC only manages memory; files and connections still need `Dispose`.

## Key points
- Reachability from roots decides what is garbage
- Mark, reclaim, compact
- Gen 0, 1, 2 because most objects die young
- Only memory, not other resources

## Why it matters
Common for .NET roles and the gateway to `IDisposable` questions.

# Question: gc-leak
intent: Debugging
format: OpenEnded
difficulty: 3
parent: gc-explain

## Prompt
A long-running service's memory keeps growing until it restarts. You find `private static readonly Dictionary<string, Report> _cache = new();` that reports are added to on every request and never removed. Why doesn't the GC free them, and how would you fix it?

## Answer
The GC only frees objects that are unreachable. The static dictionary is a root that lives for the whole process and holds a reference to every report ever added, so all of them stay reachable and can never be collected: a memory leak despite garbage collection. The fix is to bound the cache: use `IMemoryCache` with an expiration and a size limit so old entries are evicted, or remove entries when they are no longer needed. I would also check whether caching is needed at all, and measure memory with a profiler or `dotnet-counters` to confirm the fix.

## Key points
- Static fields are roots, so everything referenced stays alive
- Unbounded growth is a leak
- Use an expiring, size-limited cache
- Measure to confirm

## Why it matters
Shows that "the GC handles memory" has limits you understand.
