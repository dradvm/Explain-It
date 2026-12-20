---
summary: A transaction groups several database operations so they all succeed or all fail together. ACID describes its guarantees, and isolation levels decide how much concurrent transactions can see of each other.
prerequisites: sql-joins
related: race-conditions, ef-core-basics
---

# Lesson

Transferring money means two updates. If the server crashes between them, money vanishes:

```sql
BEGIN TRANSACTION;
UPDATE Accounts SET Balance = Balance - 100000 WHERE Id = 1;
UPDATE Accounts SET Balance = Balance + 100000 WHERE Id = 2;
COMMIT;      -- both changes become permanent together
-- on any error: ROLLBACK, and neither change happens
```

### ACID

- **Atomicity:** all operations succeed, or none do.
- **Consistency:** the database moves from one valid state to another; constraints (foreign keys, unique, check) always hold.
- **Isolation:** concurrent transactions do not see each other's half-finished work (to a degree set by the isolation level).
- **Durability:** once committed, changes survive a crash.

### Concurrency problems

- **Dirty read:** reading another transaction's uncommitted change, which may be rolled back.
- **Non-repeatable read:** reading the same row twice in one transaction and getting different values, because someone committed in between.
- **Phantom read:** re-running a query and getting new rows that someone inserted.

### Isolation levels (SQL Server)

| Level | Prevents |
|---|---|
| Read Uncommitted | nothing |
| Read Committed (default) | dirty reads |
| Repeatable Read | + non-repeatable reads |
| Serializable | + phantoms |
| Snapshot | reads see a consistent snapshot, using row versions |

Higher isolation means fewer anomalies but more locking, waiting and deadlocks. Read Committed is the usual default.

### Lost updates

Two users read stock = 1, both subtract 1 and save: stock is wrong and two orders were accepted. Fixes:

- Do it in one atomic statement: `UPDATE Products SET Stock = Stock - 1 WHERE Id = @id AND Stock > 0;` and check rows affected.
- **Optimistic concurrency:** a version column (`rowversion`); the update fails if someone changed the row since you read it. EF Core supports this with a concurrency token.

### In EF Core

`SaveChanges()` wraps all pending changes in one transaction automatically. For several `SaveChanges` calls that must succeed together, use `await using var tx = await db.Database.BeginTransactionAsync();` and `await tx.CommitAsync();`.

# Common mistakes

- Doing related updates without a transaction.
- Keeping transactions open while calling external services or waiting for user input, which holds locks.
- Reading a value, deciding in C#, and writing back without concurrency protection.
- Using Serializable everywhere "to be safe" and getting deadlocks.

# In practice

Most of the time EF Core's implicit transaction per `SaveChanges` is enough. The real skill is noticing read-then-write logic, like stock, seats, balances or coupon usage, and protecting it with atomic updates or optimistic concurrency.

# Question: tx-acid
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is a database transaction, and what does ACID stand for?

## Answer
A transaction is a group of database operations treated as one unit: either all of them are committed or, if anything fails, all are rolled back. A money transfer is the classic example, where the debit and credit must both happen or neither. ACID describes the guarantees. Atomicity means all or nothing. Consistency means the database always moves between valid states, with constraints holding. Isolation means concurrent transactions do not interfere with each other's in-progress work, to a degree set by the isolation level. Durability means committed changes survive crashes.

## Key points
- Group of operations as one unit
- Commit or rollback
- All four ACID properties explained
- A concrete example

## Why it matters
Fundamental database knowledge asked in most backend interviews.

# Question: tx-stock
intent: Scenario
format: OpenEnded
difficulty: 3
parent: tx-acid

## Prompt
This code sometimes sells the last item twice when two customers check out at the same moment. Why, and how would you fix it?

```csharp
var product = await db.Products.FindAsync(id);
if (product.Stock > 0)
{
    product.Stock -= 1;
    db.Orders.Add(new Order { ProductId = id });
    await db.SaveChangesAsync();
}
```

## Answer
It is a lost update race. Both requests read stock = 1 before either saves, both pass the check, both set stock to 0 and both create an order. The transaction around `SaveChanges` does not help, because the read happened earlier, outside it, and Read Committed does not prevent this. Fixes: make the check and decrement one atomic statement, for example `ExecuteUpdateAsync` with `Where(p => p.Id == id && p.Stock > 0)` that sets `Stock = Stock - 1`, and only create the order if one row was affected. Or add a concurrency token such as a `rowversion` column, so the second `SaveChanges` throws `DbUpdateConcurrencyException`, which you catch and handle by reloading or telling the customer the item sold out. A database check constraint `Stock >= 0` adds a final safety net.

## Key points
- Both requests read before either writes
- The transaction around SaveChanges is not enough
- Atomic conditional update and check rows affected
- Or optimistic concurrency with a rowversion
- Check constraint as a safety net

## Why it matters
A realistic concurrency bug that separates understanding from definitions.
