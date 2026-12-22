---
summary: A process is a running program with its own memory, and threads are the workers inside it that share that memory. Sharing makes threads fast to work with but creates races and deadlocks, which happen when threads wait for each other forever.
related: async-await, race-conditions, docker-basics
---

# Lesson

### Process and thread

- A **process** is a running program. The operating system gives it its own memory, so one process cannot normally read or damage another.
- A **thread** is one line of execution inside a process. Every process has at least one.

| | Process | Thread |
|---|---|---|
| Memory | Its own | Shared heap, but its own stack |
| Cost to create | High | Lower, but not free |
| Communication | Network, files, pipes | Shared variables |
| If one crashes | Others keep running | An unhandled exception ends the whole process |

Your API is one process that handles many requests with many threads.

### Concurrency and parallelism

- **Concurrency**: several tasks are in progress during the same period. One CPU core can do this by switching between them.
- **Parallelism**: several tasks run at the same instant, on several cores.

One cook preparing three dishes is concurrent. Three cooks are parallel. Switching threads (a **context switch**) takes time, so more threads do not always mean more speed.

### The thread pool

Creating a thread for every small task is wasteful. .NET keeps a **thread pool** and reuses its threads. ASP.NET Core requests, `Task.Run` and the code after an `await` run there.

If many requests block their threads, with `.Result` or `Thread.Sleep` for example, no thread is free for new work. The server becomes slow while the CPU is almost idle. This is **thread pool starvation**, and `await` avoids it by giving the thread back during the wait.

### CPU-bound or I/O-bound?

- **I/O-bound**: waiting for a database, a network or a disk. Use `async`/`await`. No thread is needed while waiting.
- **CPU-bound**: real calculation, such as resizing images. Use several threads, for example with `Parallel.ForEach`, up to about the number of cores.

### Deadlock

A **deadlock** happens when threads wait for each other and none can continue:

```csharp
// Thread 1                      // Thread 2
lock (accountA)                  lock (accountB)
{                                {
    lock (accountB) { }              lock (accountA) { }
}                                }
```

Thread 1 holds A and wants B. Thread 2 holds B and wants A. Four conditions must all be true: a lock can have only one owner, a thread holds one lock while waiting for another, locks cannot be taken away, and the waiting forms a circle.

Break any one of them and there is no deadlock. The usual way is to **always take locks in the same order**, for example the smaller account id first. Also keep locks short, and never call slow or unknown code while holding one.

Databases have deadlocks too. SQL Server detects them and cancels one of the transactions, which your code can then retry.

# Common mistakes

- Saying that `async` creates a new thread. Waiting for I/O needs none.
- Adding threads to make I/O faster, when `await` is the right tool.
- Taking two locks in a different order in different methods.
- Creating threads by hand with `new Thread` for small tasks instead of using the pool.

# In practice

In a web application you rarely create threads, but your code always runs on many of them. Remember that any `static` or singleton data can be used by several requests at the same time.

# Question: thr-process
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a process and a thread?

## Answer
A process is a running program with its own memory, isolated from other processes by the operating system. A thread is a line of execution inside a process. Threads of one process share the heap, but each has its own stack for local variables and method calls. Threads are cheaper to create and can share data directly, but that sharing causes race conditions, so I need locks or atomic operations. Processes are safer, because a crash in one does not stop the others, but they must communicate over something like a network. For example, my ASP.NET Core API is one process, and the thread pool inside it serves many requests.

## Key points
- A process has its own memory; threads share it
- Each thread has its own stack
- Threads are cheaper but need synchronization
- Processes are isolated from each other's crashes

## Why it matters
A classic question, and the base for understanding async code and race conditions.

# Question: thr-deadlock
intent: Scenario
format: OpenEnded
difficulty: 2
parent: thr-process

## Prompt
`Transfer(from, to)` locks the `from` account, then the `to` account. In production the program sometimes hangs. Why, and how do you fix it?

## Answer
It is a deadlock. If one thread transfers from A to B while another transfers from B to A, the first holds A and waits for B, and the second holds B and waits for A. Neither can continue. It happens only when the timing is right, which is why it appears sometimes. I would take the locks in a fixed order that does not depend on the direction, for example always the account with the smaller id first. Then the two threads compete for the same first lock and no circle can form. I would also keep the locked section short. If the accounts are in a database, I would use a transaction there instead of locks in C#, update the rows in the same order, and retry if the database reports a deadlock.

## Key points
- Each thread holds one lock and waits for the other
- It depends on timing, so it is rare
- Fix: always lock in the same order
- Keep locks short; use the database for shared data

## Why it matters
Shows you can explain a hang that nobody can reproduce on demand.

# Question: thr-starvation
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
An API calls a slow partner service. Under load it responds very slowly, but the CPU is at 5%. The code uses `client.GetStringAsync(url).Result`. What is the best fix?

## Choices
- [ ] Wrap the call in `Task.Run` :: It moves the wait to another pool thread, which is then blocked instead.
- [x] Make the method `async` and `await` the call :: Right. The thread returns to the pool while waiting and can serve other requests.
- [ ] Use a server with more CPU cores :: The CPU is idle. The threads are waiting, not calculating.

## Answer
Low CPU with slow responses suggests that threads are waiting. `.Result` blocks one pool thread for each request, and when all are blocked, new requests wait in a queue. With `await`, no thread is held during the network call. A timeout on the call is also useful.

## Key points
- Low CPU and slow responses: threads are blocked
- .Result holds a thread while waiting
- await frees it
- Task.Run does not remove the wait

## Why it matters
Connects threads and async with a real production problem.
