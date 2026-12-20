---
summary: A pure function returns the same output for the same input and changes nothing outside itself. Pure code is easy to test and reason about; side effects should be pushed to the edges.
related: unit-vs-integration, state-and-rendering
---

# Lesson

A function is **pure** when:

1. Its result depends **only on its inputs**: same input, same output, every time.
2. It has **no side effects**: it does not modify its arguments, global state, files, the database, the console or the network.

```csharp
// Pure
decimal Total(IEnumerable<decimal> prices, decimal taxRate) =>
    prices.Sum() * (1 + taxRate);

// Impure: depends on the clock and writes to a log
decimal TotalWithLog(IEnumerable<decimal> prices)
{
    var rate = DateTime.Now.Month == 12 ? 0.08m : 0.1m; // hidden input
    var total = prices.Sum() * (1 + rate);
    _log.Info($"Total {total}");                        // side effect
    return total;
}
```

### Why it matters

- **Testable:** call it with inputs, check the output. No setup, no fakes.
- **Predictable:** you can understand it by reading it alone.
- **Safe to reuse and run in parallel:** nothing is shared.

### Side effects are necessary, so contain them

Programs exist to have effects: save data, send emails, render screens. The goal is not zero side effects but a **pure core with effects at the edges**: compute decisions in pure functions, then do the I/O in a thin outer layer.

```csharp
// Pure decision
decimal DiscountFor(Customer c, DateOnly today) =>
    c.Birthday.Month == today.Month ? 0.1m : 0m;

// Impure shell
var discount = DiscountFor(customer, DateOnly.FromDateTime(_clock.Now));
await _orders.SaveAsync(order with { Discount = discount });
```

Passing the date in, instead of reading `DateTime.Now` inside, turns a hard-to-test rule into a pure one.

# Common mistakes

- Thinking "pure" means "has no parameters" or "returns void".
- Hidden inputs: reading `DateTime.Now`, random numbers or configuration inside business logic.
- Mutating an argument (for example sorting the caller's list in place) and calling it a pure helper.

# In practice

React components are expected to render purely from props and state, which is why side effects go in `useEffect`. In backend code, keeping pricing, validation and permission rules pure makes them cheap to unit test.

# Question: pf-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is a pure function, and why are pure functions useful?

## Answer
A pure function always returns the same result for the same inputs and has no side effects: it does not change its arguments, global state, or anything outside it like files, the database or the console. That makes it easy to test, because you just call it and check the output without setup or fakes; easy to understand in isolation; and safe to reuse or run in parallel. Real programs still need side effects, so the usual approach is to keep business logic pure and push I/O to a thin outer layer.

## Key points
- Same input gives same output
- No side effects
- Benefits: testing, reasoning, parallel safety
- Pure core, side effects at the edges

## Why it matters
The foundation for testable design and for how React wants components written.

# Question: pf-refactor
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
This method is hard to unit test. Why, and how would you change it?

```csharp
public bool IsLate(Invoice invoice) => DateTime.Now > invoice.DueDate;
```

## Answer
It reads the current time inside the method, a hidden input, so the result changes depending on when the test runs; you cannot reliably test "late" and "not late" cases. I would pass the time in, `bool IsLate(Invoice invoice, DateTime now) => now > invoice.DueDate;`, which makes it pure and trivially testable with any date. The caller supplies the time, ideally from an injected clock abstraction such as `TimeProvider`, so production uses the real time and tests use fixed times.

## Key points
- `DateTime.Now` is a hidden input
- Pass the time as a parameter
- Use an injectable clock in the caller

## Why it matters
Shows you can turn the principle into a concrete, common refactoring.
