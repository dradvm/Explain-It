---
summary: ILogger<T> writes structured log events with a level, a message template and named properties. Good logs let you find what happened to one request in production without leaking passwords or personal data.
prerequisites: aspnet-hosting
related: error-handling, configuration-options, stack-traces
---

# Lesson

In production you cannot attach a debugger. Logs are how you find out what happened.

### Using ILogger

```csharp
public class OrderService(ILogger<OrderService> logger, ShopDbContext db)
{
    public async Task<Order> PlaceAsync(PlaceOrder cmd)
    {
        logger.LogInformation("Placing order for customer {CustomerId} with {ItemCount} items",
            cmd.CustomerId, cmd.Items.Count);
        try
        {
            // ...
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Failed to save order for customer {CustomerId}", cmd.CustomerId);
            throw;
        }
    }
}
```

The category (`OrderService`) comes from `ILogger<T>`, so you can filter logs per class.

### Structured logging: templates, not interpolation

```csharp
logger.LogInformation("Order {OrderId} shipped", order.Id);   // good
logger.LogInformation($"Order {order.Id} shipped");          // avoid
```

With a template, the log provider stores `OrderId` as a **property**. In tools like Seq, Elasticsearch, Application Insights or Grafana Loki you can query `OrderId = 1042` across millions of entries. Interpolation bakes it into a plain string, and the string is built even when that level is disabled.

### Levels

| Level | Use for |
|---|---|
| Trace / Debug | Detailed diagnostics during development |
| Information | Normal significant events: order placed, user signed in |
| Warning | Unexpected but handled: retrying a failed call, invalid login attempt |
| Error | An operation failed: exception while saving |
| Critical | The app cannot continue: database unreachable at startup |

Configure minimum levels per category in `appsettings.json`:

```json
"Logging": { "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning" } }
```

### Correlation

ASP.NET Core attaches a trace ID to each request. Including it in error responses and logs lets you find every line for one failed request. Scopes (`logger.BeginScope(...)`) add properties such as `OrderId` to all logs inside them.

### Never log secrets

Passwords, tokens, full card numbers, and unnecessary personal data must not reach logs, which are often stored for months and read by many people.

# Common mistakes

- String interpolation instead of message templates.
- Logging an exception's message only, losing the stack trace: pass the exception as the first argument.
- Logging and rethrowing the same exception at every layer, creating duplicate noise.
- Logging passwords, tokens or personal data.
- Everything at Information, or everything at Error.

# In practice

Most teams use the built-in `ILogger` with a provider such as Serilog or OpenTelemetry, sending logs to a central system. When a user reports a problem, you search by trace ID, user ID or order ID, which only works if you logged those as properties.

# Question: log-structured
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
What is wrong with `_logger.LogError($"Payment failed for user {user.Email} with card {card.Number}: {ex.Message}");` and how would you rewrite it?

## Answer
There are several problems. String interpolation produces a plain string, so `UserId` or similar cannot be searched as a property, and the string is built even if the level is filtered. It logs the full card number, which is sensitive payment data that must never be logged, and the email is personal data that is usually unnecessary. It logs only `ex.Message`, losing the exception type, stack trace and inner exceptions. A better version passes the exception and uses a template with safe identifiers: `_logger.LogError(ex, "Payment failed for user {UserId} with card ending {CardLast4}", user.Id, card.Last4);`.

## Key points
- Use a message template, not interpolation
- Never log card numbers; avoid unnecessary personal data
- Pass the exception object to keep the stack trace
- Log safe identifiers as properties

## Why it matters
Logging well is a practical skill interviewers can test in one line of code.

# Question: log-levels
intent: Application
format: SingleChoice
difficulty: 1

## Prompt
A call to an external shipping API fails, and your code retries it successfully on the second attempt. What log level fits the first failure?

## Choices
- [ ] Critical :: The application is fine; nothing stopped working.
- [x] Warning :: Something unexpected happened, but it was handled.
- [ ] Error :: The operation ultimately succeeded, so it did not fail.

## Answer
Warning: an unexpected event that was recovered from. If all retries fail and the operation is aborted, log an Error.

## Key points
- Warning for handled, unexpected events
- Error when the operation fails

## Why it matters
Correct levels keep alerts meaningful.
