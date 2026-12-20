---
summary: Exceptions report that a method could not do its job. Throw when a contract is broken, catch only where you can actually handle it.
related: stack-traces, idisposable
---

# Lesson

An exception says: *this method could not do what it promised*. It unwinds the call stack until some code catches it. If nothing does, the program (or the current request) fails.

### When to throw

Throw when the caller broke the contract or the work truly cannot be completed: an argument is invalid, a file you must read is missing, the database is down.

```csharp
public void Withdraw(decimal amount)
{
    if (amount <= 0)
        throw new ArgumentOutOfRangeException(nameof(amount), "Amount must be positive.");
    if (amount > Balance)
        throw new InvalidOperationException("Insufficient funds.");
    Balance -= amount;
}
```

Do **not** use exceptions for ordinary, expected outcomes. "User not found" during a search is a normal result: return `null`, an empty list, or use a `TryXxx` pattern like `int.TryParse`.

### When to catch

Catch an exception only where you can do something useful with it:

- **Recover:** retry, fall back to a default, ask the user again.
- **Translate:** wrap a low-level error in one that makes sense at this layer, keeping the original as `InnerException`.
- **Report at the boundary:** log it and return a clean error at the edge of the system (a global handler in a web API).

Everywhere else, let it propagate.

### `finally` and `using`

`finally` runs whether or not an exception occurred, which makes it the place to release resources. `using` is shorthand for a `try/finally` that calls `Dispose`.

### Rethrowing

```csharp
catch (Exception ex)
{
    _log.LogError(ex, "Import failed");
    throw;      // keeps the original stack trace
    // throw ex; // resets the stack trace: avoid
}
```

# Common mistakes

- Swallowing exceptions with an empty `catch { }`, which hides bugs.
- Catching `Exception` everywhere instead of at a few boundaries.
- Using `throw ex;` and losing the original stack trace.
- Using exceptions for normal control flow, like validating user input.

# In practice

In an ASP.NET Core API, most code does not catch at all. Validation errors become `400` responses through model validation, expected "not found" cases return `404` directly, and one global exception handler logs anything unexpected and returns a `500` with a safe message. That keeps business code clean and makes sure no failure goes unlogged.

# Question: ex-when-throw
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
When should a method throw an exception, and when should it return a result instead?

## Answer
A method should throw when it cannot fulfil its contract: the caller passed invalid input, or something it depends on failed, like a missing file or an unreachable database. Those are exceptional situations the method cannot handle itself. When a "failure" is an expected, normal outcome, such as a search that finds nothing or user input that fails to parse, it should return a result instead: `null`, an empty collection, a boolean from a `TryParse`-style method, or a result object. Exceptions are slower and make control flow harder to follow, so they should not be used for ordinary branching.

## Key points
- Throw when the method cannot keep its contract
- Expected outcomes should be return values, not exceptions
- Names an alternative: `TryXxx`, `null`/empty, result object
- Mentions cost or readability of exceptions as control flow

## Why it matters
Getting this wrong produces either crashing apps or code drowning in try/catch.

# Question: ex-debug-swallow
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Users report that saving their profile "does nothing": no error, but changes are lost. You find this code. What is wrong, and how would you fix it?

```csharp
public void SaveProfile(Profile profile)
{
    try
    {
        _db.Profiles.Update(profile);
        _db.SaveChanges();
    }
    catch (Exception)
    {
    }
}
```

## Answer
The empty `catch` swallows every exception, so when `SaveChanges` fails (a validation error, a concurrency conflict, a lost connection) nobody finds out: the user sees success and the data is lost. The fix is to remove the try/catch here and let the exception propagate to a global handler that logs it and returns an error to the user. If there is a specific failure this method can handle, such as a concurrency conflict, catch only that exception type and handle it meaningfully, for example by telling the user someone else edited the profile.

## Key points
- Identifies the empty catch as the cause
- Explains the effect: failure is hidden, user sees false success
- Fix: let it propagate to a boundary that logs and reports
- Catch only specific exceptions you can actually handle

## Mistakes
- "Fixing" it by adding a log line but still returning as if it succeeded

## Why it matters
Silent failures are among the most expensive bugs to find in production.

# Question: ex-throw-vs-throw-ex
intent: Comparison
format: SingleChoice
difficulty: 2
parent: ex-debug-swallow

## Prompt
Inside a `catch (Exception ex)` block you want to log and rethrow. What is the difference between `throw;` and `throw ex;`?

## Choices
- [ ] There is no difference; both rethrow the same exception :: They rethrow the same object, but not with the same stack trace.
- [x] `throw;` keeps the original stack trace; `throw ex;` resets it to the current line :: Right. With `throw ex;` the trace starts at the catch block, hiding where the error really happened.
- [ ] `throw ex;` is required to keep the inner exception :: The inner exception is unaffected; the stack trace is what changes.

## Answer
`throw;` rethrows the current exception and preserves its original stack trace. `throw ex;` throws the same object again but resets the stack trace to the catch block, so the log no longer shows where the error came from. Use `throw;`, or wrap it in a new exception with the original as `InnerException`.

## Key points
- `throw;` preserves the stack trace
- `throw ex;` resets it to the rethrow location

## Why it matters
A stack trace that points to the wrong place costs hours of debugging.
