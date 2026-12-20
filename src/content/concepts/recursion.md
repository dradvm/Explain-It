---
summary: A recursive function solves a problem by calling itself on a smaller version of it, until it reaches a base case it can answer directly.
prerequisites: big-o
related: binary-trees, stacks-queues
---

# Lesson

Recursion means a function calls itself. Every correct recursive function has two parts:

1. A **base case** that is answered directly, without recursion.
2. A **recursive case** that reduces the problem and calls itself on the smaller part.

```csharp
int Factorial(int n)
{
    if (n <= 1) return 1;          // base case
    return n * Factorial(n - 1);   // smaller problem
}
```

### What happens at runtime

Each call gets its own **stack frame** holding its parameters and local variables. `Factorial(4)` waits for `Factorial(3)`, which waits for `Factorial(2)`, and so on. When the base case returns, the frames unwind and multiply back up. Too many nested calls exhaust the stack: a `StackOverflowException`, which cannot be caught in .NET and crashes the process. A missing or unreachable base case causes exactly that.

### When recursion fits

Recursion is natural when the data is itself recursive: trees (a folder contains folders), nested JSON, expression parsing, divide-and-conquer algorithms like merge sort and binary search.

```csharp
long FolderSize(DirectoryInfo dir) =>
    dir.GetFiles().Sum(f => f.Length) +
    dir.GetDirectories().Sum(FolderSize);
```

### Recursion vs loops

Any recursion can be written as a loop, sometimes with an explicit stack. Loops avoid stack overflow and call overhead; recursion is often clearer for tree-shaped problems. For deep inputs, such as a linked list with a million nodes, prefer a loop.

### Repeated work

Naive recursive Fibonacci recomputes the same values exponentially many times. Caching results (**memoisation**) or building bottom-up fixes it.

# Common mistakes

- A base case that is never reached, such as `n == 0` when `n` can start negative.
- Not making the problem smaller on each call.
- Using recursion on very deep inputs and overflowing the stack.
- Ignoring exponential repeated work, as in naive Fibonacci.

# In practice

You will use recursion for tree structures: menus with submenus, comment threads, category hierarchies, file systems. In interviews it appears in tree traversal, generating combinations, and as a follow-up: "can you do it without recursion?"

# Question: rec-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is recursion, and what are the two parts every recursive function needs? What happens if one is missing?

## Answer
Recursion is when a function solves a problem by calling itself on a smaller version of the same problem. It needs a base case, which is answered directly without recursion, and a recursive case, which reduces the problem and calls the function again so that it moves toward the base case. Each call uses a stack frame. If the base case is missing or never reached, the calls never stop, the call stack fills up, and the program crashes with a stack overflow.

## Key points
- Function calls itself on a smaller problem
- Base case and recursive case
- Each call uses a stack frame
- Missing base case leads to stack overflow

## Why it matters
Needed for trees and many algorithm questions.

# Question: rec-fib
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Why does this become extremely slow around `n = 45`, and how would you fix it?

```csharp
long Fib(int n) => n < 2 ? n : Fib(n - 1) + Fib(n - 2);
```

## Answer
Each call makes two more calls, and the same values are recomputed over and over: `Fib(n - 2)` is computed inside `Fib(n - 1)` and again directly. The number of calls grows roughly exponentially, about O(2ⁿ). The fix is to avoid repeated work: either memoise results in a dictionary or array so each `Fib(k)` is computed once, or compute bottom-up with a loop keeping the last two values, which is O(n) time and O(1) space.

```csharp
long Fib(int n)
{
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) (a, b) = (b, a + b);
    return a;
}
```

## Key points
- Same subproblems recomputed
- Exponential number of calls
- Memoisation or a bottom-up loop
- O(n) after the fix

## Why it matters
A classic that tests both recursion and complexity.

# Question: rec-stack
intent: Comparison
format: SingleChoice
difficulty: 2
parent: rec-explain

## Prompt
You need to process a linked list with 2 million nodes. Why might a recursive solution fail where a loop works?

## Choices
- [ ] Recursion cannot access linked list nodes :: It can; the problem is depth.
- [x] Each recursive call adds a stack frame, and 2 million nested calls overflow the call stack :: Right. A loop uses constant stack space.
- [ ] Loops are always faster than recursion in C# :: Speed is not the main issue here; crashing is.

## Answer
Each recursive call adds a frame to the call stack, which is limited (around 1 MB per thread by default). Two million nested calls overflow it and crash the process. A loop processes the nodes with constant stack space.

## Key points
- Stack frames per call
- Limited stack size
- Loop for very deep inputs

## Why it matters
Shows you know the practical limit of recursion.
