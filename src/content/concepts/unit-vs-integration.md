---
summary: A unit test checks one piece of logic in isolation, fast. An integration test checks that real pieces work together. You need both, in different amounts.
prerequisites: dependency-injection
related: exceptions, unit-test-design
---

# Lesson

Tests exist so you can change code without fear. Different kinds of tests buy that confidence at different costs.

### Unit tests

A **unit test** checks one small piece of logic, a method or a class, with its external dependencies replaced by fakes. It runs in milliseconds and points directly at the broken logic when it fails.

```csharp
[Fact]
public void Discount_is_capped_at_50_percent()
{
    var calculator = new DiscountCalculator();

    var price = calculator.Apply(price: 100m, discountPercent: 80);

    Assert.Equal(50m, price);
}
```

The **Arrange, Act, Assert** shape keeps tests readable: set up, do one thing, check the result.

### Integration tests

An **integration test** checks that several real parts work together: your code with a real database, or an API endpoint through the whole ASP.NET Core pipeline.

```csharp
public class ProductsApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    public ProductsApiTests(WebApplicationFactory<Program> factory) => _client = factory.CreateClient();

    [Fact]
    public async Task Unknown_product_returns_404()
    {
        var response = await _client.GetAsync("/api/products/999999");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
```

It catches problems unit tests cannot: wrong middleware order, a broken database mapping, a misconfigured DI registration. It is slower and, when it fails, you have to dig for the cause.

### How many of each

The usual guidance is the **test pyramid**: many fast unit tests for business logic, fewer integration tests for the important paths through real infrastructure, and very few slow end-to-end UI tests on top.

| | Unit | Integration |
|---|---|---|
| Scope | One class or method | Several parts, real infrastructure |
| Speed | Milliseconds | Seconds |
| Finds | Logic errors | Wiring and configuration errors |
| Failure points to | The exact logic | Somewhere in the path |

# Common mistakes

- Calling a test that hits a real database a "unit test".
- Mocking everything, so tests only prove the mocks were called as written.
- Testing private implementation details, so every refactor breaks tests.
- Having only end-to-end tests: slow, flaky, and vague when they fail.

# In practice

Test the rules that would hurt if they broke (prices, permissions, scheduling) with unit tests, and the critical flows (sign up, place an order) with a few integration tests. A test that never fails when the code is broken is worse than no test: it gives false confidence.

# Question: ut-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a unit test and an integration test? Why do we need both?

## Answer
A unit test checks a single unit of logic, such as one method or class, in isolation, with external dependencies like the database replaced by fakes. It is fast and, when it fails, it points straight at the broken logic. An integration test checks that several real components work together, for example an API endpoint running through the real pipeline against a real or containerised database. It is slower but catches problems unit tests cannot see, such as configuration, mapping or wiring errors. We need both because unit tests cheaply cover the many cases of the business logic, and integration tests prove the pieces actually connect.

## Key points
- Unit: one piece, isolated, fakes for dependencies
- Integration: real pieces together
- Speed and failure precision differ
- Each catches errors the other misses

## Why it matters
Testing questions appear in almost every fresher interview, even for frontend roles.

# Question: ut-choose
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
You add a rule: "orders over 2,000,000 VND get free shipping, unless the address is international". Which tests would you write, and of which kind?

## Answer
The rule is business logic, so I would cover it with unit tests on the class that calculates shipping, one per meaningful case: just below the threshold, exactly at it, above it for a domestic address, and above it for an international address. That checks the boundary and the exception. Then one integration test through the checkout endpoint, confirming that the shipping cost the API returns reflects the rule, which proves the calculator is actually wired into the checkout flow. I would not write integration tests for every combination, because the unit tests already cover them cheaply.

## Key points
- Unit tests for the rule itself
- Covers boundary values and the exception case
- One integration test to prove wiring
- Explains why not every case needs an integration test

## Why it matters
Shows you can decide what to test, not only how.
