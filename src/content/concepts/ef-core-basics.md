---
summary: EF Core maps C# classes to database tables and translates LINQ into SQL. Freshers should understand DbContext and change tracking, when queries actually run, eager versus lazy loading, and the N+1 problem.
prerequisites: linq-deferred-execution, sql-joins
related: service-lifetimes, transactions, data-modeling
---

# Lesson

**Entity Framework Core** is an ORM (object-relational mapper): you work with C# objects and LINQ, and it generates SQL.

```csharp
public class ShopDbContext(DbContextOptions<ShopDbContext> options) : DbContext(options)
{
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Customer> Customers => Set<Customer>();
}
```

**Migrations** turn model changes into schema changes: `dotnet ef migrations add AddOrderStatus`, then `dotnet ef database update`.

### When does the query run?

An `IQueryable` builds SQL but does not run it until you **enumerate**: `ToListAsync`, `FirstOrDefaultAsync`, `CountAsync`, `foreach`.

```csharp
var query = db.Orders.Where(o => o.Total > 1_000_000);   // no SQL yet
var list = await query.OrderBy(o => o.CreatedAt).ToListAsync(); // one SQL query with WHERE and ORDER BY
```

Calling `ToList()` too early loads every row into memory and filters in C#.

### Change tracking

Entities loaded through the context are **tracked**. Change a property and call `SaveChangesAsync()`; EF Core generates an `UPDATE` for the changed columns, all in one transaction. For read-only queries, `AsNoTracking()` is faster and uses less memory.

### Loading related data

```csharp
// Eager loading: one query with a JOIN
var orders = await db.Orders.Include(o => o.Customer).ToListAsync();

// Projection: select only what you need (often best)
var rows = await db.Orders
    .Select(o => new { o.Id, o.Total, CustomerName = o.Customer.Name })
    .ToListAsync();
```

**Lazy loading** (optional, needs a proxy package) loads a navigation property the first time you access it, which can silently cause...

### The N+1 problem

```csharp
var orders = await db.Orders.ToListAsync();          // 1 query
foreach (var o in orders)
    Console.WriteLine(o.Customer.Name);              // lazy loading: 1 query per order
```

100 orders means 101 queries. Fix with `Include` or a projection.

### First, Single, Find

- `FirstOrDefaultAsync`: the first match or null.
- `SingleOrDefaultAsync`: the only match or null; throws if there is more than one. Use it when duplicates would be a bug.
- `FindAsync(id)`: by primary key, checks already-tracked entities first.

# Common mistakes

- `ToList()` before `Where`, loading the whole table.
- N+1 queries from lazy loading or querying inside a loop.
- Tracking large read-only result sets.
- Returning entities directly from the API.
- Sharing one `DbContext` across threads.

# In practice

Log the generated SQL in development (`LogTo` or logging configuration) and look at it. Most EF Core performance problems are visible there: too many queries, missing filters, or selecting far more columns than needed.

# Question: ef-n1
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
A page listing 200 orders with their customer names is slow, and the SQL log shows 201 queries. What is happening and how do you fix it?

## Answer
This is the N+1 query problem. One query loads the 200 orders, and then accessing `order.Customer.Name` for each order triggers a separate query per order, through lazy loading or a lookup inside the loop, giving 201 round trips. The fix is to load the related data in the original query: eager load with `Include(o => o.Customer)`, which uses a join, or better, project only the needed columns with `Select(o => new { o.Id, o.Total, CustomerName = o.Customer.Name })`, which produces one query returning just those fields. Adding `AsNoTracking()` helps further for read-only data.

## Key points
- Names the N+1 problem
- One query per order from lazy loading or a loop
- Fix with Include or a projection
- Mentions AsNoTracking or checking the SQL

## Why it matters
The most common EF Core performance issue.

# Question: ef-tolist
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
What is the problem with `var big = db.Orders.ToList().Where(o => o.Total > 1_000_000).ToList();`?

## Choices
- [ ] Nothing; EF Core moves the filter into SQL anyway :: Once `ToList()` runs, the rest is LINQ to Objects in memory.
- [x] The first `ToList()` loads every order into memory, then filters in C# :: The `WHERE` never reaches the database.
- [ ] `Where` cannot be used after `ToList()` :: It can, it just runs in memory.

## Answer
The first `ToList()` executes the query and loads the whole `Orders` table; the `Where` then runs in memory. Put `Where` before materializing, `db.Orders.Where(...).ToListAsync()`, so the filter becomes a SQL `WHERE`.

## Key points
- ToList executes the query
- Filter before materializing

## Why it matters
A very common mistake with large performance impact.

# Question: ef-single
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between `FirstOrDefault`, `SingleOrDefault` and `Find` in EF Core?

## Answer
`FirstOrDefault` returns the first matching entity or null, and it does not care whether more than one row matches, so it should be combined with an `OrderBy` when the order matters. `SingleOrDefault` returns the only matching entity or null, and throws if more than one row matches, so it is useful when duplicates would indicate a bug, such as looking up a user by a unique email. `Find` looks up by primary key and first checks entities the context is already tracking, so it may not hit the database at all.

## Key points
- FirstOrDefault: first match or null
- SingleOrDefault: throws on multiple matches
- Find: by primary key, checks tracked entities first

## Why it matters
A common quick question that tests attention to detail.
