---
summary: GROUP BY collapses rows into one row per group so you can count, sum or average them. WHERE filters rows before grouping; HAVING filters groups after aggregation.
prerequisites: sql-joins
related: indexes
---

# Lesson

Given an `Orders(Id, CustomerId, Total, CreatedAt)` table, "how much has each customer spent?" needs **grouping**:

```sql
SELECT CustomerId,
       COUNT(*)   AS OrderCount,
       SUM(Total) AS TotalSpent,
       AVG(Total) AS AverageOrder
FROM Orders
GROUP BY CustomerId;
```

`GROUP BY` puts rows with the same `CustomerId` into one group, and **aggregate functions** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) compute one value per group.

### The select-list rule

Every column in `SELECT` must either be in the `GROUP BY` or be inside an aggregate. `SELECT CustomerId, CreatedAt, SUM(Total) ... GROUP BY CustomerId` is an error: which of the customer's many `CreatedAt` values should it show?

### WHERE vs HAVING

```sql
SELECT CustomerId, SUM(Total) AS TotalSpent
FROM Orders
WHERE CreatedAt >= '2026-01-01'      -- filters rows, before grouping
GROUP BY CustomerId
HAVING SUM(Total) > 5000000          -- filters groups, after aggregating
ORDER BY TotalSpent DESC;
```

- `WHERE` runs **before** grouping and cannot use aggregates.
- `HAVING` runs **after** grouping and filters on aggregate results.

Filter as much as possible in `WHERE`: fewer rows to group means less work.

### Logical order of a query

`FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `TOP/OFFSET`. This explains why an alias defined in `SELECT` cannot be used in `WHERE`, but can be used in `ORDER BY`.

### COUNT variants

- `COUNT(*)` counts rows.
- `COUNT(column)` counts non-NULL values in that column.
- `COUNT(DISTINCT column)` counts unique non-NULL values.

### With joins

Grouping after a `LEFT JOIN` lets you include customers with zero orders, counting `COUNT(o.Id)` (which is 0 for them) rather than `COUNT(*)` (which would be 1).

# Common mistakes

- Using an aggregate in `WHERE` instead of `HAVING`.
- Selecting columns that are neither grouped nor aggregated.
- Using `COUNT(*)` after a `LEFT JOIN` and counting customers without orders as 1.
- Filtering plain columns in `HAVING` when `WHERE` would do it earlier and cheaper.

# In practice

Reports and dashboards are built on grouping: sales per month, top customers, error counts per endpoint. In EF Core, LINQ's `GroupBy` with `Sum`/`Count` translates to the same SQL.

# Question: gbh-where-having
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between `WHERE` and `HAVING`?

## Answer
`WHERE` filters individual rows before they are grouped, so it cannot use aggregate functions. `HAVING` filters groups after `GROUP BY` and the aggregates have been computed, so it is used for conditions like `HAVING SUM(Total) > 5000000` or `HAVING COUNT(*) >= 3`. In a query that has both, rows are filtered by `WHERE`, then grouped, then the groups are filtered by `HAVING`. Conditions on plain columns belong in `WHERE`, because removing rows early means less data to group.

## Key points
- WHERE filters rows before grouping
- HAVING filters groups after aggregation
- Aggregates only allowed in HAVING
- Prefer WHERE for row-level conditions

## Why it matters
One of the most commonly asked SQL questions.

# Question: gbh-write
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Using `Customers(Id, Name)` and `Orders(Id, CustomerId, Total, CreatedAt)`, write a query listing each customer's name and number of orders in 2026, including customers with zero orders, sorted by order count descending.

## Answer
```sql
SELECT c.Name, COUNT(o.Id) AS OrderCount
FROM Customers c
LEFT JOIN Orders o
       ON o.CustomerId = c.Id
      AND o.CreatedAt >= '2026-01-01'
      AND o.CreatedAt <  '2027-01-01'
GROUP BY c.Id, c.Name
ORDER BY OrderCount DESC;
```

The `LEFT JOIN` keeps customers without orders. The date filter goes in the `ON` clause: putting it in `WHERE` would discard the NULL rows and turn it back into an inner join. `COUNT(o.Id)` counts only matched orders, so customers with none get 0. Grouping by `c.Id` as well as `c.Name` keeps two customers with the same name separate.

## Key points
- LEFT JOIN to keep customers with no orders
- Date filter in ON, not WHERE
- COUNT(o.Id), not COUNT(*)
- Group by the key, not only the name

## Why it matters
Combines joins, grouping and a classic trap in one realistic query.
