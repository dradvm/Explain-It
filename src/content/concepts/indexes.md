---
summary: An index is a sorted lookup structure that lets the database find rows without scanning the whole table. It speeds up reads on the indexed columns but costs storage and slows down writes. A table has one clustered index and can have many non-clustered ones.
prerequisites: sql-joins, big-o
related: binary-trees, group-by-having
---

# Lesson

Without an index, `SELECT * FROM Users WHERE Email = 'lan@shop.vn'` makes the database read every row: a **table scan**, O(n). With an index on `Email`, it navigates a sorted **B-tree** in a few steps, roughly O(log n), like using the index at the back of a book.

```sql
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE UNIQUE INDEX UX_Users_Email ON Users(Email);  -- also enforces uniqueness
```

### Clustered vs non-clustered (SQL Server)

- **Clustered index:** the table's rows themselves are stored in this order. There can be only **one**. By default the primary key is clustered.
- **Non-clustered index:** a separate structure holding the indexed columns plus a pointer back to the row. A table can have many.

If a non-clustered index does not contain all the columns a query needs, the database does extra **lookups** to fetch them. A **covering index** includes them:

```sql
CREATE INDEX IX_Orders_Customer ON Orders(CustomerId) INCLUDE (Total, CreatedAt);
```

### Composite indexes and column order

An index on `(CustomerId, CreatedAt)` helps queries filtering on `CustomerId`, or on `CustomerId` and `CreatedAt`, but not on `CreatedAt` alone, just as a phone book sorted by last name then first name cannot find everyone named "Lan" quickly.

### When an index is not used

- A function on the column: `WHERE YEAR(CreatedAt) = 2026`. Rewrite as a range: `CreatedAt >= '2026-01-01' AND CreatedAt < '2027-01-01'`.
- A leading wildcard: `WHERE Name LIKE '%an'`.
- Very unselective columns, where most rows match anyway.

### The cost

Every `INSERT`, `UPDATE` and `DELETE` must also update every index, and indexes use disk and memory. Index columns you actually filter, join or sort on, such as foreign keys and lookup columns, not every column.

### Measure

Look at the **execution plan** to see whether a query uses a seek (good) or a scan, and add indexes based on real slow queries.

# Common mistakes

- Indexing every column "to be safe".
- Wrapping indexed columns in functions in `WHERE`.
- Getting composite index column order wrong.
- Forgetting indexes on foreign key columns used in joins.

# In practice

The most common cause of a slow page in a CRUD app is a missing index on a column used in `WHERE` or `JOIN`. EF Core lets you declare indexes with `HasIndex(...)` in the model, and migrations create them.

# Question: idx-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is a database index, how does it speed up queries, and what does it cost?

## Answer
An index is a separate, sorted data structure, usually a B-tree, built on one or more columns, that points to the rows in the table. Instead of scanning every row to find matches, the database navigates the tree in a few steps, roughly O(log n) instead of O(n), much like using a book's index instead of reading every page. The cost is that every insert, update and delete must also update each index, so writes become slower, and indexes take storage and memory. So I index columns that queries actually filter, join or sort on, such as foreign keys and email lookups, and check execution plans rather than indexing everything.

## Key points
- Sorted structure (B-tree) pointing to rows
- Avoids full table scans: O(log n) vs O(n)
- Slows writes and uses storage
- Index columns used in WHERE, JOIN, ORDER BY

## Why it matters
Indexes are the most practical database performance topic for freshers.

# Question: idx-clustered
intent: Comparison
format: OpenEnded
difficulty: 2
parent: idx-explain

## Prompt
What is the difference between a clustered and a non-clustered index?

## Answer
A clustered index defines the physical order in which the table's rows are stored, so the table data itself is the index's leaf level; because rows can only be stored in one order, a table has at most one clustered index, which in SQL Server is the primary key by default. A non-clustered index is a separate structure containing the indexed columns and a pointer back to the row, the clustered key, so a table can have many. Reading columns that are not in a non-clustered index requires an extra lookup into the table, which is why covering indexes use `INCLUDE` to add frequently needed columns.

## Key points
- Clustered defines row storage order
- Only one clustered per table
- Non-clustered is separate with a pointer, many allowed
- Lookups and covering indexes

## Why it matters
A standard follow-up in SQL Server interviews.

# Question: idx-not-used
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
`Orders.CreatedAt` has an index, but `SELECT * FROM Orders WHERE YEAR(CreatedAt) = 2026` still scans the whole table. Why?

## Choices
- [ ] Indexes do not work on date columns :: Dates index fine.
- [x] Applying a function to the column prevents an index seek; rewrite it as a date range :: The database cannot use the sorted order of `CreatedAt` through `YEAR(...)`.
- [ ] `SELECT *` always disables indexes :: It may add lookups but does not stop a seek.

## Answer
Wrapping the column in `YEAR()` means the database would have to compute the function for every row, so it cannot seek on the index. Rewriting as `CreatedAt >= '2026-01-01' AND CreatedAt < '2027-01-01'` lets it use the index.

## Key points
- Functions on indexed columns block seeks
- Rewrite as a range

## Why it matters
A very common real-world performance bug.
