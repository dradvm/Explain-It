---
summary: Caching keeps the result of expensive work so later requests are fast. In-memory caches are per server, distributed caches like Redis are shared, and HTTP caching lets browsers and CDNs reuse responses. The hard part is deciding when cached data is stale.
prerequisites: service-lifetimes
related: ef-query-performance, indexes, rest-principles
---

# Lesson

A product catalogue page runs the same database query thousands of times a minute, and the data changes a few times a day. **Caching** stores the result and reuses it.

### In-memory cache

```csharp
builder.Services.AddMemoryCache();

public class CategoryService(IMemoryCache cache, ShopDbContext db)
{
    public Task<List<CategoryDto>> GetAllAsync() =>
        cache.GetOrCreateAsync("categories:all", entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
            return db.Categories.AsNoTracking().Select(c => new CategoryDto(c.Id, c.Name)).ToListAsync();
        })!;
}
```

Very fast, but each server instance has its **own** copy, and it is lost on restart.

### Distributed cache

`IDistributedCache` backed by **Redis** (or SQL Server) is shared by all instances and survives app restarts. It is slower than memory (a network hop, serialisation) but consistent across servers. **HybridCache** (.NET 9+) combines a local memory layer with a distributed one and prevents many requests from rebuilding the same entry at once.

### HTTP caching

Responses can tell browsers and CDNs to reuse them:

- `Cache-Control: public, max-age=300` for data that is the same for everyone.
- `ETag` + `If-None-Match`: the server answers `304 Not Modified` without resending the body.
- **Output caching** (`app.UseOutputCache()`, `[OutputCache]`) stores whole responses on the server.

Never let shared caches store **per-user** responses (`Cache-Control: private` or `no-store` for personal data).

### Invalidation: the hard part

- **Time-based expiry** (absolute or sliding) is simple: data may be stale up to the TTL.
- **Explicit removal** when data changes: `cache.Remove("categories:all")` after an update. With in-memory caches on several servers, only the server that handled the update removes its copy.
- Choose the TTL from how stale the data may be: product descriptions can be minutes old, stock counts and prices at checkout should not be cached at all.

### When not to cache

Data that must be exact (balances, stock at purchase time), data that changes constantly, or queries that are already fast. Fix slow queries and missing indexes first; caching hides problems and adds complexity.

# Common mistakes

- Caching per-user data under a shared key, showing one user's data to another.
- Using an in-memory cache with several instances and expecting consistency.
- No expiry, so the cache grows without bound and data is never refreshed.
- Caching before measuring, or to hide a missing index.
- Caching EF entities that are still tracked.

# In practice

Common uses: reference data (categories, settings), expensive aggregates for dashboards, responses from slow third-party APIs, and HTTP caching of static assets. In an interview, always mention how the cache is invalidated and what happens with multiple servers.

# Question: cache-design
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
The product list endpoint is slow and runs on three server instances. Products change a few times per day. How would you add caching, and what trade-offs would you mention?

## Answer
First I would check the query itself: indexes, projection and paging. If it is still a bottleneck, I would cache the product list. With three instances, an in-memory cache would give each server its own copy, so after an update servers could serve different data until their entries expire. A distributed cache such as Redis, or HybridCache with Redis behind it, would be shared, so I could remove the key when an admin updates a product and all instances see the change. I would also set a time-based expiry as a safety net, for example 10 minutes, use cache keys that include filters and page, and never cache user-specific data under shared keys. Prices and stock at checkout would always be read from the database. The trade-offs are possible staleness, extra infrastructure, and the complexity of invalidation.

## Key points
- Fix the query first
- In-memory caches differ per instance
- Distributed cache shared across instances
- Explicit invalidation on update plus TTL
- Keys include parameters; don't cache user-specific or must-be-exact data

## Why it matters
Caching questions test system thinking beyond a single server.

# Question: cache-private
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
After adding `[OutputCache]` to `GET /api/me/orders`, users start seeing other users' orders. Why?

## Choices
- [ ] Output caching is incompatible with JSON :: It caches any response body.
- [x] The cached response was stored under a key that does not vary by user, so the first user's response was served to everyone :: Never cache per-user responses in shared caches, or vary the cache by user.
- [ ] The database returned the wrong rows :: The database is not even queried for cached hits.

## Answer
The cache key was the URL, which is the same for every user, so one user's personal response was reused for all. Personal data should not go into shared caches; if it must be cached, the key must include the user, and HTTP responses should be marked `private`.

## Key points
- Shared cache key for personal data
- Don't cache per-user responses, or vary by user

## Why it matters
A serious data-leak bug that caching easily introduces.
