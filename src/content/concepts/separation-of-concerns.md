---
summary: Separation of concerns means each part of a program deals with one kind of problem, such as HTTP, business rules or storage, so you can understand and change one without touching the others.
prerequisites: coupling-cohesion
related: layered-architecture, single-responsibility
---

# Lesson

A **concern** is a distinct kind of problem the program must handle: talking HTTP, validating input, applying business rules, storing data, sending emails, rendering UI. **Separation of concerns (SoC)** means keeping these in different places, so each part has one kind of knowledge.

### Everything mixed

```csharp
[HttpPost("orders")]
public IActionResult Create(OrderRequest req)
{
    if (req.Items.Count == 0) return BadRequest("Empty order");
    var total = req.Items.Sum(i => i.Price * i.Quantity);
    if (total > 10_000_000) total *= 0.95m;                        // business rule
    using var conn = new SqlConnection(_cs);                       // storage details
    conn.Execute("INSERT INTO Orders (Total) VALUES (@total)", new { total });
    new SmtpClient("smtp.shop.vn").Send("shop@shop.vn", req.Email, "Thanks!", "..."); // email
    return Ok(total);
}
```

To change the discount rule you must read SQL and SMTP code; to test the rule you need a database and a mail server.

### Separated

```csharp
[HttpPost("orders")]
public async Task<IActionResult> Create(OrderRequest req)   // HTTP concern only
{
    var order = await _orders.PlaceAsync(req.ToCommand());
    return CreatedAtAction(nameof(Get), new { id = order.Id }, order.ToResponse());
}

public class OrderService                                    // business rules
{
    public async Task<Order> PlaceAsync(PlaceOrder cmd)
    {
        var order = Order.Create(cmd.Items);                 // rules live in the domain
        await _repository.AddAsync(order);                   // storage behind an interface
        await _notifier.OrderPlacedAsync(order);             // email behind an interface
        return order;
    }
}
```

### SoC everywhere

- **Web pages:** HTML for structure, CSS for presentation, JavaScript for behaviour.
- **React:** components that fetch and hold data versus components that only display props.
- **Backend:** controllers, services and data access.

SoC is the general idea; layered architecture and the single responsibility principle are specific ways of applying it.

# Common mistakes

- Fat controllers that contain business rules and SQL.
- Splitting into many layers that each just pass data through, adding files without separating anything.
- Separating by file type only while one feature's logic stays tangled across them.

# In practice

When you read a method, ask "how many kinds of knowledge does this need?" If understanding a discount rule requires knowing SQL syntax and SMTP settings, the concerns are mixed.

# Question: soc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What does separation of concerns mean? Give an example from a web application.

## Answer
Separation of concerns means organising code so each part deals with one kind of problem, such as handling HTTP, applying business rules, storing data or sending email, and knows as little as possible about the others. For example, in an ASP.NET Core API, a controller should only translate HTTP requests and responses, a service should apply business rules like discounts, and a repository or `DbContext` should handle storage. Then a change to the discount rule happens in one place, can be unit-tested without a database, and does not risk breaking the HTTP or SQL code.

## Key points
- Each part handles one kind of problem
- A concrete web example (controller, service, data access)
- Benefit: change and test one concern in isolation

## Why it matters
A foundational design idea that most architecture questions build on.

# Question: soc-refactor
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Look at the "everything mixed" controller action in the lesson. List the concerns it mixes and describe where each should go.

## Answer
It mixes five concerns. Input validation (rejecting empty orders) belongs at the API boundary, through model validation or a validator. The pricing and discount rule is business logic and belongs in a service or the `Order` domain class, where it can be unit-tested. Database access belongs in a data access component such as a `DbContext` or repository, not inline SQL with a hard-coded connection. Sending email belongs behind an interface like `INotifier`, ideally sent after the order is saved. The controller should be left with only HTTP concerns: receive the request, call the service, and return the right status code.

## Key points
- Identifies validation, business rule, storage, email, HTTP
- Places each in an appropriate component
- Controller keeps only HTTP concerns
- Mentions testability

## Why it matters
Turns the principle into an actionable refactoring, the way interviewers probe it.
