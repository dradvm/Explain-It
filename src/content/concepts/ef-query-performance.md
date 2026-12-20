---
summary: Fast EF Core queries filter and page in the database, select only the columns they need, skip change tracking for reads, and avoid N+1. Most problems are visible in the generated SQL.
prerequisites: ef-core-basics, indexes
related: linq-deferred-execution, caching, transactions
---

# Lesson

### 1. Let the database do the work

Build the whole query as `IQueryable` and materialise last, so `Where`, `OrderBy`, `Skip` and `Take` become SQL:

```csharp
var page = await db.Orders
    .Where(o => o.CustomerId == customerId)
    .OrderByDescending(o => o.CreatedAt)
    .Skip((pageNumber - 1) * pageSize)
    .Take(pageSize)
    .Select(o => new OrderSummaryDto(o.Id, o.CreatedAt, o.Total, o.Lines.Count))
    .AsNoTracking()
    .ToListAsync(ct);
```

### 2. Project with `Select`

Projection fetches only the needed columns, can include related data without `Include`, and the results are not tracked. It is usually faster than loading full entities and mapping afterwards.

### 3. `AsNoTracking` for reads

Tracking stores a snapshot of every entity to detect changes. For read-only queries it is wasted memory and CPU.

### 4. Pagination

- **Offset paging** (`Skip`/`Take`) is simple, but always use a stable `OrderBy`, and it gets slower for deep pages because the database still walks the skipped rows.
- **Keyset (cursor) paging** continues from the last seen value: `Where(o => o.CreatedAt < lastSeen).OrderByDescending(o => o.CreatedAt).Take(20)`. Fast at any depth, ideal for infinite scroll.
- Cap `pageSize` on the server so a client cannot request a million rows.

### 5. Bulk updates and deletes

```csharp
await db.Carts.Where(c => c.UpdatedAt < cutoff).ExecuteDeleteAsync();
await db.Products.Where(p => p.CategoryId == id).ExecuteUpdateAsync(s => s.SetProperty(p => p.IsActive, false));
```

One SQL statement instead of loading thousands of entities and saving them one by one.

### 6. Watch for

- **N+1** queries from lazy loading or querying inside a loop.
- **Cartesian explosion**: `Include` of two collections multiplies rows; `AsSplitQuery()` loads them in separate queries.
- **Client evaluation**: a method EF cannot translate throws, or you `ToList()` too early and filter in memory.
- **Missing indexes** on columns used in `Where`, `OrderBy` and joins.

### Measure

Log the SQL (`optionsBuilder.LogTo(Console.WriteLine)` in development), look at the execution plan for slow queries, and check how many queries a page makes.

# Common mistakes

- `ToList()` before filtering.
- Loading whole entities to show three fields.
- Paging without `OrderBy`, giving inconsistent pages.
- Unbounded page sizes.
- Loading entities in a loop to update or delete them.

# In practice

On a typical slow page, the fix is one of: add a projection, add `AsNoTracking`, remove an N+1, add an index, or page the data. Interviewers often show a LINQ query and ask what SQL it produces and how to make it faster.

# Question: efq-optimize
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
This endpoint is slow on a table with 500,000 orders. Identify the problems and rewrite it.

```csharp
var orders = await db.Orders.Include(o => o.Customer).Include(o => o.Lines).ToListAsync();
return orders.Where(o => o.Status == "Paid")
             .OrderByDescending(o => o.CreatedAt)
             .Take(20)
             .Select(o => new { o.Id, o.Total, Customer = o.Customer.Name });
```

## Answer
`ToListAsync` runs first, so it loads all 500,000 orders with their customers and every order line into memory, tracked, and only then filters, sorts and takes 20 in C#. It also loads lines that are never used. The fix is to build the entire query before materialising, and project only the needed columns:

```csharp
return await db.Orders
    .Where(o => o.Status == "Paid")
    .OrderByDescending(o => o.CreatedAt)
    .Take(20)
    .Select(o => new { o.Id, o.Total, Customer = o.Customer.Name })
    .ToListAsync();
```

Now SQL does the filter, sort and `TOP 20`, joins only the customer name, and results are untracked because of the projection. An index on `(Status, CreatedAt)` would make it fast, and for paging I would add a stable order and a page size limit.

## Key points
- Materialising early loads the whole table
- Unused Include of lines
- Filter, sort and Take in the query before ToList
- Project only needed columns
- Supporting index

## Why it matters
The most common real EF Core performance problem.

# Question: efq-keyset
intent: Comparison
format: SingleChoice
difficulty: 3
parent: efq-optimize

## Prompt
An infinite-scroll feed uses `Skip(page * 20).Take(20)` and becomes slow on page 5,000. Which approach scales better?

## Choices
- [ ] Increase the page size to 1,000 :: Fewer requests, but each is heavier and deep offsets are still slow.
- [x] Keyset paging: `Where(x => x.CreatedAt < lastSeenCreatedAt).OrderByDescending(x => x.CreatedAt).Take(20)` with an index :: The database seeks straight to the position instead of walking skipped rows.
- [ ] Load everything once and page in memory :: Unbounded memory use.

## Answer
Keyset (cursor) paging continues from the last item seen, so with an index the database jumps directly to it, giving constant cost at any depth. Offset paging must scan past every skipped row. Use a unique tie-breaker such as `Id` along with the timestamp.

## Key points
- Offset cost grows with depth
- Keyset seeks from the last value using an index

## Why it matters
A practical pagination trade-off.
