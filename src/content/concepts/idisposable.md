---
summary: IDisposable releases resources the garbage collector does not manage, such as files, connections and sockets, at a moment you control. The using statement guarantees Dispose runs, even when an exception is thrown.
prerequisites: garbage-collection, exceptions
related: service-lifetimes
---

# Lesson

The garbage collector frees memory eventually. But a file handle, a database connection or a network socket is a scarce resource that must be released **now**, not whenever the GC next runs. `IDisposable` is the contract for that: one method, `Dispose()`.

### `using` guarantees cleanup

```csharp
using (var reader = new StreamReader("data.csv"))
{
    var header = reader.ReadLine();
} // reader.Dispose() runs here, even if ReadLine throws

// Modern form: disposed at the end of the enclosing scope
using var connection = new SqlConnection(connectionString);
await connection.OpenAsync();
```

The compiler turns `using` into a `try/finally` that calls `Dispose`. Without it, an exception between opening and closing leaks the resource.

### What happens if you forget

The file stays locked, or the connection is not returned to the **connection pool**. Under load the pool runs out and requests start failing with timeouts, a classic production incident.

Types that need to close asynchronously implement `IAsyncDisposable`; use `await using`.

### Implementing it

If your class holds disposable fields, it should implement `IDisposable` and dispose them:

```csharp
public sealed class ReportWriter : IDisposable
{
    private readonly StreamWriter _writer;
    public ReportWriter(string path) => _writer = new StreamWriter(path);
    public void Write(string line) => _writer.WriteLine(line);
    public void Dispose() => _writer.Dispose();
}
```

The full "dispose pattern" with a finalizer is only needed when a class owns raw unmanaged handles directly, which is rare.

### Who disposes?

Whoever creates an object owns it and disposes it. In ASP.NET Core, objects created by the DI container, such as a `DbContext`, are disposed **by the container** at the end of their lifetime; do not dispose injected services yourself.

# Common mistakes

- Forgetting `using` on connections, streams or readers.
- Disposing an object you did not create, such as an injected `DbContext`.
- Creating and disposing a new `HttpClient` per request, which can exhaust sockets; use `IHttpClientFactory` or a shared instance.
- Thinking `Dispose` frees the object's memory; it releases resources, and the GC still frees the memory.

# In practice

You will write `using` for streams, readers and manual database connections, and use `IHttpClientFactory` for HTTP. Framework-managed objects are disposed for you, as long as you let DI own them.

# Question: disp-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Why do we need `IDisposable` if .NET has a garbage collector? What does `using` do?

## Answer
The garbage collector only manages memory, and it runs at unpredictable times. Resources like file handles, database connections and sockets are limited and must be released as soon as we are done, not whenever the GC happens to run. `IDisposable` provides a `Dispose` method that releases them deterministically. The `using` statement calls `Dispose` automatically at the end of the block or scope; the compiler turns it into a `try/finally`, so `Dispose` runs even if an exception is thrown. Without it, an error could leave a file locked or a connection out of the pool.

## Key points
- GC handles memory only, at unpredictable times
- Scarce resources need prompt release
- `Dispose` releases them deterministically
- `using` is a try/finally that always calls `Dispose`

## Why it matters
Connects the GC question to a real cause of production failures.

# Question: disp-pool
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Under load, an API starts failing with "Timeout expired. The timeout period elapsed prior to obtaining a connection from the pool." A helper opens a `SqlConnection` with `new` and `Open()`, runs a query, and returns the results, but never closes the connection. Explain what is happening.

## Answer
Connections are taken from a limited connection pool and returned when they are disposed or closed. The helper never disposes its connection, so each call keeps one connection checked out until the garbage collector eventually finalizes it, which can take a long time. Under load, every connection in the pool gets used up, and new requests wait for one until they time out. The fix is to wrap the connection, and its command and reader, in `using` or `await using`, so they are returned to the pool as soon as the query finishes, including when an exception occurs.

## Key points
- Connections come from a limited pool
- Not disposing keeps them checked out
- The pool runs out under load and requests time out
- Fix with `using`, which also covers exceptions

## Why it matters
A very common real incident that proves the practical value of `using`.
