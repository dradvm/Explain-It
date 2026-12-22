---
summary: Creating and disposing a new HttpClient for every call can exhaust sockets, while a single static one ignores DNS changes. IHttpClientFactory manages connection pooling for you and is where timeouts, base addresses and retry policies are configured.
prerequisites: idisposable, async-await
related: service-lifetimes, configuration-options, error-handling
---

# Lesson

Your API needs to call a payment provider or a shipping service. The obvious code has a trap:

```csharp
// Don't do this per request
using var client = new HttpClient();
var response = await client.GetAsync("https://api.shipping.vn/rates");
```

`HttpClient` is disposable, but disposing it closes the connection, and the socket stays in `TIME_WAIT` for a while. Under load, creating one per request can **exhaust the available sockets**, failing with "Only one usage of each socket address is normally permitted". The opposite, one `static` client forever, reuses connections but never notices **DNS changes**.

### IHttpClientFactory

The factory pools and recycles the underlying handlers, solving both problems.

**Typed client** (recommended):

```csharp
builder.Services.AddHttpClient<ShippingClient>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["Shipping:BaseUrl"]!);
    client.Timeout = TimeSpan.FromSeconds(10);
})
.AddStandardResilienceHandler();   // retries, circuit breaker, timeouts (Microsoft.Extensions.Http.Resilience)

public class ShippingClient(HttpClient http)
{
    public async Task<RateDto?> GetRateAsync(string from, string to, CancellationToken ct)
    {
        using var response = await http.GetAsync($"rates?from={from}&to={to}", ct);
        if (response.StatusCode == HttpStatusCode.NotFound) return null;
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<RateDto>(ct);
    }
}
```

Services inject `ShippingClient`, which wraps the HTTP details behind meaningful methods and is easy to replace in tests. **Named clients** (`AddHttpClient("shipping", ...)` + `factory.CreateClient("shipping")`) are an alternative.

### Calling external services well

- **Timeouts:** the default is 100 seconds, far too long for a request a user is waiting on.
- **Retries** only for transient failures (timeouts, 5xx, 429) and only for idempotent operations, with backoff.
- **Pass** `CancellationToken` so abandoned requests stop.
- **Handle failures**: a third-party outage should become a clear error or a fallback, not an unhandled exception.
- Never block with `.Result`.

### Lifetime gotcha

Typed clients are registered as transient. Injecting one into a **singleton** captures its `HttpClient` forever and brings back the DNS problem; in singletons, inject `IHttpClientFactory` and create clients when needed.

# Common mistakes

- `new HttpClient()` inside a `using` for every request.
- A static `HttpClient` that never sees DNS changes.
- No timeout, or the 100-second default, on user-facing calls.
- Retrying non-idempotent `POST` requests and creating duplicates.
- Injecting a typed client into a singleton.

# In practice

Almost every backend calls other services: payment gateways, SMS providers, internal microservices. Typed clients with a base address, timeout and resilience handler are the standard pattern in modern .NET.

# Question: hcf-sockets
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Under load, an API that calls a weather service starts failing with socket errors. Each call does `using var client = new HttpClient();`. Explain the problem and the fix.

## Answer
Disposing an `HttpClient` closes its connection, and the operating system keeps each closed socket in a `TIME_WAIT` state for a while. Creating and disposing a client per request under load opens new connections faster than old sockets are released, so the available ports run out and calls fail with socket errors. The fix is to reuse connections through `IHttpClientFactory`: register a typed client with `AddHttpClient<WeatherClient>`, configure the base address and a sensible timeout, and inject `WeatherClient`. The factory pools and rotates the underlying handlers, so connections are reused while DNS changes are still picked up, unlike a static client. I would also add a resilience handler for transient failures.

## Key points
- Disposing per request leaves sockets in TIME_WAIT
- Socket exhaustion under load
- IHttpClientFactory pools and rotates handlers
- Typed client with base address and timeout
- Static client misses DNS changes

## Why it matters
A well-known .NET production issue interviewers like to ask about.

# Question: hcf-retry
intent: Scenario
format: SingleChoice
difficulty: 3
parent: hcf-sockets

## Prompt
You add automatic retries to all calls to a payment provider. Which call is risky to retry blindly?

## Choices
- [ ] `GET /payments/{id}` to check a payment's status :: GET is idempotent; repeating it changes nothing.
- [x] `POST /payments` to charge a card :: If the first request succeeded but the response was lost, a retry may charge twice, unless the provider supports an idempotency key.
- [ ] `DELETE /cards/{id}` to remove a saved card :: DELETE is idempotent; the card stays deleted.

## Answer
Retrying a non-idempotent `POST` can duplicate the charge. Retry only idempotent operations, or send an idempotency key the provider honours so a retry returns the original result.

## Key points
- Retries only for idempotent operations
- Idempotency keys for POST

## Why it matters
Connects HTTP semantics to a costly real bug.
