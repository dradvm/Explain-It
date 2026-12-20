---
summary: WebApplicationFactory starts your real ASP.NET Core app in memory so tests can send HTTP requests through routing, middleware, validation, auth and the database. Integration tests catch wiring bugs that unit tests with mocks cannot.
prerequisites: unit-vs-integration, aspnet-hosting
related: authn-vs-authz, ef-core-basics, model-validation
---

# Lesson

Unit tests with mocks check a service's logic, but they cannot tell you that the route is wrong, the validation attribute is missing, `[Authorize]` was forgotten, or the EF query fails against a real database. **Integration tests** exercise the whole stack.

### WebApplicationFactory

`Microsoft.AspNetCore.Mvc.Testing` hosts the app in memory with a test server, with no real network or port:

```csharp
public class ProductsApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Create_then_get_returns_the_product()
    {
        var create = await _client.PostAsJsonAsync("/api/products", new { name = "Áo thun", price = 150000 });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var get = await _client.GetAsync(create.Headers.Location);
        var product = await get.Content.ReadFromJsonAsync<ProductDto>();
        Assert.Equal("Áo thun", product!.Name);
    }

    [Fact]
    public async Task Create_with_negative_price_returns_400()
    {
        var res = await _client.PostAsJsonAsync("/api/products", new { name = "X", price = -1 });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }
}
```

(`Program` must be visible to the test project, for example with `public partial class Program { }`.)

### Replacing dependencies

```csharp
public class ApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<ShopDbContext>>();
            services.AddDbContext<ShopDbContext>(o => o.UseSqlServer(TestDatabase.ConnectionString));
            services.AddSingleton<IEmailSender, FakeEmailSender>();   // no real emails
        });
    }
}
```

### Which database?

- **A real engine in a container** (Testcontainers with SQL Server or PostgreSQL): most realistic, catches SQL translation and constraint issues. Reset data between tests (Respawn, transactions, or a fresh database).
- **SQLite in-memory**: fast, but behaves differently from SQL Server in places.
- **EF Core InMemory provider**: not a relational database (no constraints, no transactions, different query behaviour); avoid for integration tests.

### Testing auth

Register a test authentication handler that signs requests in as a chosen user and role, then assert 401 without credentials, 403 for the wrong role, and that user A cannot read user B's resources.

### Keep them valuable

Test the important paths through the API: success, validation errors, authorization and not-found cases. Keep tests independent so they can run in any order.

# Common mistakes

- Only unit tests with mocks, so nothing checks routing, middleware or the real queries.
- Using the EF InMemory provider and trusting the results.
- Tests that share data and fail depending on order.
- Calling real external services (email, payment) from tests.
- Never testing the 401/403 and cross-user cases.

# In practice

A small suite of integration tests per feature gives a lot of confidence for refactoring and upgrades. In interviews, describing how you tested your API, including a real database in a container, stands out for a fresher.

# Question: ait-why
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Your `OrderService` has good unit tests with mocked repositories. What kinds of bugs would integration tests with `WebApplicationFactory` catch that these unit tests miss?

## Answer
Unit tests with mocks only check the service's logic in isolation. Integration tests send real HTTP requests through the actual app, so they catch wrong routes or HTTP methods, model binding problems such as reading from the wrong source, missing validation attributes or incorrect 400 responses, missing `[Authorize]` or wrong policies, incorrect status codes, DI registration mistakes or wrong lifetimes, middleware order issues, serialisation differences in JSON, and EF Core queries that do not translate or that violate database constraints when run against a real database. They also verify that the pieces actually work together, which mocks only assume.

## Key points
- Routing and HTTP method mistakes
- Binding, validation and status codes
- Authentication and authorization configuration
- DI registration and middleware order
- Real database queries and constraints

## Why it matters
Shows you understand what each kind of test is for.

# Question: ait-inmemory
intent: Scenario
format: SingleChoice
difficulty: 3
parent: ait-why

## Prompt
All integration tests pass using the EF Core InMemory provider, but in production a duplicate email insert crashes with a unique constraint error that tests never caught. Why?

## Choices
- [ ] The tests did not run in parallel :: Parallelism is unrelated to constraint enforcement.
- [x] The InMemory provider is not a relational database and does not enforce unique indexes or other constraints :: Use a real database engine (for example in a container) or SQLite for relational behaviour.
- [ ] Unique indexes only work in Production environment :: Indexes are part of the database schema, not the environment.

## Answer
EF Core's InMemory provider ignores relational features such as unique constraints, foreign keys and transactions, so behaviour that depends on them is never tested. Run integration tests against the same database engine as production, for example with Testcontainers.

## Key points
- InMemory provider is not relational
- Test against a real engine

## Why it matters
A common false sense of security in test suites.
