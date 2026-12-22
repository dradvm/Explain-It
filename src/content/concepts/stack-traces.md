---
summary: A stack trace lists the chain of method calls that led to an exception. Reading it top to bottom tells you what failed, where, and how the code got there.
prerequisites: exceptions
related: recursion, systematic-debugging
---

# Lesson

When an exception is not handled, .NET prints its type, message and **stack trace**: the methods that were on the call stack when it was thrown, most recent first.

```text
System.NullReferenceException: Object reference not set to an instance of an object.
   at Shop.Services.InvoiceService.BuildLine(OrderItem item) in InvoiceService.cs:line 42
   at Shop.Services.InvoiceService.Build(Order order) in InvoiceService.cs:line 18
   at Shop.Controllers.InvoicesController.Get(Int32 id) in InvoicesController.cs:line 27
   at lambda_method12(Closure, Object, Object[])
   at Microsoft.AspNetCore.Mvc.Infrastructure...
```

### How to read it

1. **Type and message:** what went wrong. `NullReferenceException` means something was `null` when you used it.
2. **Top frame in your code:** where it happened. Here, line 42 of `BuildLine`.
3. **Frames below:** how you got there. `Get` called `Build`, which called `BuildLine`.
4. **Framework frames** (`Microsoft.AspNetCore...`) are the plumbing; skip them until you reach your own namespace.

If there is an **inner exception**, read it too: the outer one often just wraps the real cause, such as a `DbUpdateException` wrapping a SQL error about a violated constraint.

### From trace to cause

The trace tells you *where*, not *why*. At line 42, ask which values on that line could be null, then work out where that value came from. Often the root cause is further down the trace, for example an order item loaded without its `Product`.

### A systematic debugging loop

1. Reproduce the problem reliably.
2. Read the error and stack trace.
3. Form a hypothesis about the cause.
4. Check it with the debugger (breakpoint, inspect variables) or a log line.
5. Fix the root cause, then add a test so it stays fixed.

# Common mistakes

- Reading only the message and guessing, without looking at the line number.
- Stopping at the first framework frame instead of finding your own code.
- Ignoring the inner exception.
- Fixing the symptom (a null check) without asking why the value was null.

# In practice

Production errors reach you as a stack trace in a log. Being able to go from trace to line to cause quickly is one of the most valued junior skills, and an interviewer may hand you a trace and ask what you would check first.

# Question: st-read
intent: Debugging
format: OpenEnded
difficulty: 1

## Prompt
Using the stack trace in the lesson, what failed, where, and what would you check first?

## Answer
A `NullReferenceException` was thrown, meaning some reference was `null` when it was used. The first frame in our code is `InvoiceService.BuildLine` at line 42, called from `Build` at line 18, called from the controller's `Get` action at line 27. I would open line 42 and look at every member access on it, for example `item.Product.Price`, to see which value could be null. Then I would trace where that value comes from, for instance whether the query in `Build` loads each order item's `Product`, and fix the cause rather than just adding a null check.

## Key points
- Names the exception type and what it means
- Finds the top frame in our code and its line
- Explains the call chain
- Looks for the root cause, not just a null check

## Why it matters
Debugging from a trace is a daily skill interviewers can test directly.

# Question: st-inner
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
A save fails with `DbUpdateException: An error occurred while saving the entity changes. See the inner exception for details.` What is the best next step?

## Choices
- [ ] Wrap `SaveChanges` in try/catch and ignore the error :: That hides the failure; data is lost silently.
- [x] Read the inner exception, which usually holds the database error, such as a violated unique constraint :: Right. The outer exception is a wrapper; the cause is inside.
- [ ] Restart the database server :: Nothing suggests the server is down.

## Answer
Read the inner exception. `DbUpdateException` is a wrapper; the inner exception usually contains the actual database error, such as a duplicate key or a foreign key violation, which tells you what to fix.

## Key points
- Outer exceptions often wrap the cause
- The inner exception holds the database error

## Why it matters
Shows you know where the real information is.
