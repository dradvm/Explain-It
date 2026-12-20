---
summary: Asynchronous code lets a thread do other work while waiting for I/O. async/await is how C# lets you write that without callbacks.
prerequisites: exceptions
related: race-conditions, use-effect
---

# Lesson

Most waiting in real programs is **I/O**: a database query, an HTTP call, reading a file. During that wait the CPU has nothing to do. Synchronous code makes the thread sit and wait; **asynchronous** code gives the thread back so it can do other work, and resumes when the result arrives.

### What `await` actually does

```csharp
public async Task<User> GetUserAsync(int id)
{
    var json = await _http.GetStringAsync($"/users/{id}"); // thread is released here
    return JsonSerializer.Deserialize<User>(json)!;        // resumes when the response arrives
}
```

When execution reaches `await` on an operation that has not finished, the method returns an incomplete `Task` to its caller and the thread is freed. When the operation completes, the rest of the method runs, possibly on a different thread.

`await` does **not** start a new thread and does not make code run in parallel. It is about not blocking while waiting.

### Why it matters on a server

An ASP.NET Core server has a limited pool of threads. If each request blocks a thread for a 200 ms database call, the server runs out of threads under load. With async, the same thread serves other requests during the wait, so the server handles far more concurrent requests with the same hardware.

### Async vs parallel

- **Asynchronous:** start an operation, do not block while waiting. Good for I/O.
- **Parallel:** do several CPU-heavy computations at the same time on several cores. Good for CPU work. `Task.Run` and `Parallel.For` are parallel tools.

### Running independent calls together

```csharp
var userTask = GetUserAsync(id);
var ordersTask = GetOrdersAsync(id);
await Task.WhenAll(userTask, ordersTask); // both waits overlap
```

### Don't block on async code

Calling `.Result` or `.Wait()` on a task blocks the thread, which wastes the benefit and can deadlock in some environments. Go "async all the way" up the call chain.

# Common mistakes

- Thinking `async` makes code run on a background thread.
- Blocking with `.Result` or `.Wait()` instead of awaiting.
- Using `async void` outside event handlers: exceptions cannot be caught by the caller.
- Awaiting independent calls one after another when they could overlap with `Task.WhenAll`.

# In practice

In a web API, controller actions that touch the database or other services should be `async` and await EF Core's `ToListAsync`, `SaveChangesAsync` and `HttpClient` methods. In a UI, async keeps the screen responsive while data loads. CPU-heavy work, such as resizing an image, does not become faster with async; that is a job for parallelism or a background worker.

# Question: aa-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What problem does async/await solve? Does `await` create a new thread?

## Answer
async/await solves the problem of threads sitting idle while waiting for I/O, like a database query or an HTTP call. When code awaits an unfinished operation, the method returns control to its caller and the thread is released to do other work; when the operation completes, the method continues. `await` does not create a new thread. It is about not blocking during a wait, not about running things in parallel. On a server this lets a limited pool of threads handle many more concurrent requests.

## Key points
- Targets waiting on I/O, not CPU work
- The thread is released at `await` and the method resumes later
- `await` does not create a thread
- Benefit: scalability on servers, responsiveness in UIs

## Mistakes
- Saying async "runs code in the background" or "makes it faster"

## Why it matters
Nearly every .NET backend interview touches async; this is the foundation for every follow-up.

# Question: aa-sequential
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
This endpoint takes about 600 ms: roughly 300 ms for each call. How would you make it faster without changing the two services?

```csharp
var profile = await _profiles.GetAsync(userId);  // ~300 ms
var orders  = await _orders.GetRecentAsync(userId); // ~300 ms
return new Dashboard(profile, orders);
```

## Answer
The two calls are independent, but the second only starts after the first finishes, so the waits add up. Start both before awaiting either, then await them together:

```csharp
var profileTask = _profiles.GetAsync(userId);
var ordersTask  = _orders.GetRecentAsync(userId);
await Task.WhenAll(profileTask, ordersTask);
return new Dashboard(profileTask.Result, ordersTask.Result);
```

Now the waits overlap and the endpoint takes roughly 300 ms. Reading `.Result` is safe here because both tasks are already complete. One caveat: if both services share one EF Core `DbContext`, they must not run concurrently, because a `DbContext` is not thread-safe.

## Key points
- Notices the calls are independent but run one after another
- Starts both tasks before awaiting
- Uses `Task.WhenAll`
- Mentions a caveat such as a shared `DbContext`

## Why it matters
Shows you understand what `await` does to timing, not just its syntax.

# Question: aa-deadlock
intent: Debugging
format: OpenEnded
difficulty: 3
parent: aa-explain

## Prompt
A colleague calls `GetUserAsync(id).Result` inside a synchronous method "because the method can't be async". Why is this a problem, and what would you suggest?

## Answer
`.Result` blocks the calling thread until the task finishes, which throws away the benefit of async: the thread does nothing while waiting. Under load on a server this causes thread pool starvation. In environments with a synchronization context, such as older ASP.NET or desktop UI apps, it can deadlock: the blocked thread is the one the async method needs to resume on. It also wraps exceptions in an `AggregateException`. The fix is to make the calling method async too and await it, "async all the way up". If a real synchronous API is needed, provide a genuinely synchronous implementation rather than blocking on the async one.

## Key points
- `.Result` blocks the thread and wastes the benefit
- Thread pool starvation under load
- Possible deadlock with a synchronization context
- Fix: async all the way up

## Why it matters
Sync-over-async is a classic production incident in .NET services.
