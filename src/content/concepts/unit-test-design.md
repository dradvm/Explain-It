---
summary: A good unit test checks one behaviour through the public method, has a name that explains the rule, and fails only when that rule breaks. Replace slow or unpredictable dependencies with test doubles, and leave everything else real.
prerequisites: unit-vs-integration, dependency-injection
related: api-integration-tests, react-testing, ai-coding
---

# Lesson

### What makes a test good

- It checks **behaviour**, not how the code is written inside.
- Its name states the rule: `Order_over_500k_ships_free`, not `Test1`.
- It gives the same result every time, alone or together with others.
- When it fails, you know what broke.

Structure it as **Arrange, Act, Assert**, with one action per test.

### Test doubles

A **test double** stands in for a real dependency. People often say "mock" for all of them, but the differences are useful:

| Type | What it does | Example |
|---|---|---|
| Stub | Returns prepared answers | A price service that always returns 100 |
| Mock | Records calls so you can check them | "One email was sent" |
| Fake | A simple version that works | A repository with a list in memory |

### An example

```csharp
public class OrderService(IOrderRepository orders, IEmailSender email, TimeProvider clock)
{
    public async Task<bool> CancelAsync(int id)
    {
        var order = await orders.FindAsync(id);
        if (order is null || clock.GetUtcNow() - order.CreatedAt > TimeSpan.FromHours(24))
            return false;

        order.Status = OrderStatus.Cancelled;
        await orders.SaveAsync(order);
        await email.SendAsync(order.CustomerEmail, "Your order was cancelled");
        return true;
    }
}
```

With the NSubstitute library (Moq works in a similar way):

```csharp
[Fact]
public async Task Order_older_than_24_hours_cannot_be_cancelled()
{
    // Arrange
    var now = new DateTimeOffset(2026, 1, 10, 12, 0, 0, TimeSpan.Zero);
    var order = new Order { Id = 1, CreatedAt = now.AddHours(-25), CustomerEmail = "an@example.com" };
    var orders = Substitute.For<IOrderRepository>();
    orders.FindAsync(1).Returns(order);
    var email = Substitute.For<IEmailSender>();
    var clock = Substitute.For<TimeProvider>();
    clock.GetUtcNow().Returns(now);
    var service = new OrderService(orders, email, clock);

    // Act
    var cancelled = await service.CancelAsync(1);

    // Assert
    Assert.False(cancelled);
    Assert.Equal(OrderStatus.New, order.Status);
    await email.DidNotReceiveWithAnyArgs().SendAsync(default!, default!);
}
```

The clock is a dependency too. With `DateTime.UtcNow` inside the service, you could not test the 24-hour rule reliably. .NET has `TimeProvider` for this.

### What to replace, and what not

- **Replace** what is slow, unpredictable or has real effects: the network, email, payments, the clock, random values.
- **Keep real** your own simple classes, calculations and data objects.
- **Do not mock the database context** (`DbContext`). A mock cannot tell you whether the query works. Test queries with a real database in an integration test.

If a test needs eight mocks, the class probably does too much. The test is telling you about the design.

### Which cases?

For each rule: a normal case, the **boundary** (exactly 24 hours, just over), and the invalid or missing case. In xUnit, `[Theory]` runs one test with several inputs:

```csharp
[Theory]
[InlineData(499_999, 30_000)]
[InlineData(500_000, 0)]
public void Shipping_is_free_from_500k(int total, int expectedFee) =>
    Assert.Equal(expectedFee, Shipping.Fee(total));
```

### Coverage

**Code coverage** shows which lines ran during the tests, not whether the results were checked. Low coverage tells you something is untested. High coverage does not prove quality.

# Common mistakes

- Checking that a method was called when you could check the result.
- Copying the formula from the code into the test, so both are wrong together.
- Tests that depend on their order or on shared data.
- Using the real clock, the real network or random values.
- Never having seen the test fail.

# In practice

When you fix a bug, first write a test that fails because of it, then fix the code. You prove that you found the cause, and it cannot come back unnoticed.

# Question: utd-doubles
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is mocking? When do you use it, and when not?

## Answer
Mocking means replacing a real dependency with an object I control in a test. Strictly, a stub returns prepared answers, a mock lets me check which calls were made, and a fake is a simple version that works, such as an in-memory repository. I use them for things that are slow, unpredictable or have real effects: an email service, a payment API, the clock. That keeps the test fast and lets me create situations such as a failed payment. I do not mock simple classes of my own, and I do not mock `DbContext`, because that would not show whether the query works; an integration test with a real database does. If I mock too much, the test only repeats the implementation, so it breaks with every refactor and still misses real bugs.

## Key points
- Replace a dependency with one you control
- Stub, mock and fake are different
- For slow, unpredictable or external things
- Not for simple objects or DbContext
- Too many mocks: fragile tests or a class that does too much

## Why it matters
Shows you use mocks for a reason, not in every test.

# Question: utd-clock
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
A test creates an order dated "24 hours ago" with `DateTime.UtcNow.AddHours(-24)`, and the service compares it with its own `DateTime.UtcNow`, using `> 24 hours`. The test expects that cancelling is still allowed, but it fails. What is the best fix?

## Choices
- [ ] Use `AddHours(-23)` in the test :: It passes, but the boundary, which is the interesting case, is no longer tested.
- [ ] Run the test again when it fails :: The test is wrong by design. Repeating it hides the problem.
- [x] Pass a `TimeProvider` to the service and set a fixed time in the test :: Right. Both sides use the same moment, so exactly 24 hours can be tested.

## Answer
A little time passes between the two calls, so the order is slightly more than 24 hours old when the service checks it. Whether that shows can even depend on how precise the clock is, which makes a flaky test. When time is a dependency, the test decides what "now" is.

## Key points
- Two calls to the clock give two different values
- Time is a dependency
- A fixed clock makes the boundary testable

## Why it matters
Time is one of the most common causes of flaky tests.

# Question: utd-review
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
What is weak about this test?

```csharp
[Fact]
public async Task Test1()
{
    var orders = Substitute.For<IOrderRepository>();
    orders.FindAsync(1).Returns(new Order { Id = 1 });
    var service = new OrderService(orders, Substitute.For<IEmailSender>(), TimeProvider.System);

    await service.CancelAsync(1);

    await orders.Received().FindAsync(1);
}
```

## Answer
The name says nothing about the rule. More important, it checks only that `FindAsync` was called, which is a detail of the implementation. The service could refuse to cancel, or never save, and the test would still pass. In fact `CreatedAt` is not set, so the order looks many centuries old and the cancellation is refused, and nobody notices. It also uses the real clock. I would name it `Recent_order_is_cancelled`, use a fixed time, create an order from one hour before, and check the results: the method returns true, the status is `Cancelled`, and the order was saved. I would check that one email was sent, because that is a visible effect. Then I would break the code on purpose, to see the test fail.

## Key points
- The name does not state a rule
- It checks a call, not a result
- The test data does not match the intention
- Fixed time, and results as assertions
- See the test fail once

## Why it matters
Reviewing a test shows understanding better than reciting definitions.
