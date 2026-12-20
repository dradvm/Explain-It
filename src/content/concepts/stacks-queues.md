---
summary: A stack is last-in, first-out; a queue is first-in, first-out. Choosing the right one turns many problems, from undo to bracket matching to job processing, into simple code.
prerequisites: array-vs-linked-list
related: recursion, binary-trees
---

# Lesson

Both hold items waiting to be processed. They differ in **which item comes out next**.

### Stack: last in, first out (LIFO)

Like a stack of plates: you add to the top and take from the top.

```csharp
var stack = new Stack<string>();
stack.Push("a");
stack.Push("b");
stack.Pop();   // "b"
stack.Peek();  // "a" (look without removing)
```

Uses: undo history, the browser's back button, the **call stack** of your program, matching brackets, depth-first traversal.

### Queue: first in, first out (FIFO)

Like a line at a counter: you join at the back and leave from the front.

```csharp
var queue = new Queue<string>();
queue.Enqueue("a");
queue.Enqueue("b");
queue.Dequeue(); // "a"
```

Uses: processing jobs in arrival order, print queues, message queues between services, breadth-first traversal.

All of `Push`, `Pop`, `Enqueue` and `Dequeue` are **O(1)**.

### Classic problem: balanced brackets

```csharp
bool IsBalanced(string s)
{
    var pairs = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };
    var stack = new Stack<char>();
    foreach (var c in s)
    {
        if (c is '(' or '[' or '{') stack.Push(c);
        else if (pairs.TryGetValue(c, out var open))
        {
            if (stack.Count == 0 || stack.Pop() != open) return false;
        }
    }
    return stack.Count == 0;
}
```

The most recent opening bracket must be closed first: that is exactly LIFO.

### Priority queue

When items should come out by importance rather than order, use `PriorityQueue<TElement, TPriority>`, such as tasks by deadline.

# Common mistakes

- Mixing up which end items leave from.
- Calling `Pop` or `Dequeue` on an empty collection, which throws: check `Count` or use `TryPop` / `TryDequeue`.
- Using a `List<T>` and `RemoveAt(0)` as a queue, which is O(n) per removal.

# In practice

You use queues whenever work is handed off to be processed later, from background jobs to message brokers. Stacks appear in parsing, undo features and anywhere you need to backtrack.

# Question: sq-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a stack and a queue? Give a real use for each.

## Answer
A stack is last in, first out: the most recently added item is the first one removed, like a pile of plates. Its operations are push, pop and peek, all O(1). A real use is undo: each action is pushed, and undo pops the most recent. A queue is first in, first out: items leave in the order they arrived, like a line at a counter, with enqueue and dequeue in O(1). A real use is processing background jobs or print jobs in arrival order. The program's call stack and breadth-first search are other common examples of each.

## Key points
- Stack is LIFO, queue is FIFO
- Core operations and O(1) cost
- A valid real-world use for each

## Why it matters
Basic vocabulary that many algorithm questions rely on.

# Question: sq-brackets
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
How would you check whether a string of brackets like `"{[()]}"` is balanced? Which data structure fits, and why?

## Answer
A stack fits, because the most recently opened bracket must be the first one closed, which is last in, first out. I scan the string: on an opening bracket I push it; on a closing bracket I check that the stack is not empty and that the popped bracket is the matching opener, otherwise it is unbalanced. At the end the string is balanced only if the stack is empty, meaning every opener was closed. This is O(n) time and O(n) space in the worst case.

## Key points
- Chooses a stack and explains why (LIFO)
- Push openers, pop and compare on closers
- Handles empty stack and leftover openers
- O(n) time

## Why it matters
A very common fresher coding question.
