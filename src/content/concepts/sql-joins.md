---
summary: A join combines rows from two tables where a condition matches. The join type decides what happens to rows that have no match.
related: indexes, normalization
---

# Lesson

Data in a relational database is split across tables to avoid duplication: customers in one table, orders in another, linked by `CustomerId`. A **join** puts them back together for a query.

Imagine these tables:

```sql
-- Customers               -- Orders
-- Id | Name               -- Id | CustomerId | Total
--  1 | Lan                -- 10 |     1      | 200
--  2 | Minh               -- 11 |     1      |  50
--  3 | An                 -- 12 |     2      | 300
```

### INNER JOIN: only matching rows

```sql
SELECT c.Name, o.Total
FROM Customers c
INNER JOIN Orders o ON o.CustomerId = c.Id;
-- Lan 200, Lan 50, Minh 300  (An has no orders, so An is missing)
```

### LEFT JOIN: every row from the left table

```sql
SELECT c.Name, o.Total
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id;
-- Lan 200, Lan 50, Minh 300, An NULL
```

Rows from the left table with no match still appear, with `NULL` for the right table's columns. A classic use is finding rows with **no** match:

```sql
SELECT c.Name
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.Id IS NULL;   -- customers who never ordered: An
```

`RIGHT JOIN` is the mirror image, and `FULL OUTER JOIN` keeps unmatched rows from both sides.

### Joins multiply rows

One customer with three orders appears three times. If you then `SUM` a customer column, you count it three times. Aggregate carefully, and use `GROUP BY` when you want one row per customer:

```sql
SELECT c.Name, COUNT(o.Id) AS OrderCount
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
GROUP BY c.Name;
-- Lan 2, Minh 1, An 0
```

Note `COUNT(o.Id)`, not `COUNT(*)`: for An, `COUNT(*)` would return 1, counting the row of NULLs.

# Common mistakes

- Using `INNER JOIN` when rows without a match must still appear.
- Putting a condition on the right table in `WHERE` after a `LEFT JOIN`, which silently turns it into an inner join.
- Using `COUNT(*)` with a `LEFT JOIN` and counting the NULL row.
- Forgetting that joins multiply rows before aggregating.

# In practice

In EF Core, navigation properties and `Include` generate these joins for you, but you still need to read the generated SQL when a query is slow or returns duplicates. Joining on columns without an index is a common cause of slow queries.

# Question: sql-inner-left
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between an INNER JOIN and a LEFT JOIN? Give a situation where you need a LEFT JOIN.

## Answer
An INNER JOIN returns only rows where the join condition matches in both tables. A LEFT JOIN returns every row from the left table, and for rows with no match in the right table it fills the right table's columns with NULL. I need a LEFT JOIN when rows without a match must still appear, for example a report of all customers with their number of orders, including customers who have never ordered, who would disappear with an INNER JOIN. LEFT JOIN with `WHERE right.Id IS NULL` is also the standard way to find rows with no match.

## Key points
- INNER: only matching rows
- LEFT: all left rows, NULLs where no match
- A correct example needing LEFT JOIN
- Mentions the IS NULL pattern or counting with zero

## Why it matters
The most common SQL interview question for freshers.

# Question: sql-predict-count
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Using the Customers and Orders tables from the lesson (An has no orders), what does this query return for An?

```sql
SELECT c.Name, COUNT(*) AS OrderCount
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
GROUP BY c.Name;
```

## Choices
- [ ] `An | 0` :: That is what `COUNT(o.Id)` would return.
- [x] `An | 1` :: The LEFT JOIN produces one row for An with NULL order columns, and `COUNT(*)` counts that row.
- [ ] An does not appear :: A LEFT JOIN keeps every customer.

## Answer
`An | 1`. The LEFT JOIN keeps An as one row with NULLs for the order columns, and `COUNT(*)` counts rows, including that one. `COUNT(o.Id)` counts only non-NULL values and would correctly return 0.

## Key points
- LEFT JOIN keeps An with NULLs
- `COUNT(*)` counts rows; `COUNT(column)` skips NULLs

## Why it matters
A subtle but realistic reporting bug.

# Question: sql-where-left
intent: Debugging
format: OpenEnded
difficulty: 3
parent: sql-inner-left

## Prompt
This query should list every customer with their orders from 2026, showing customers with no 2026 orders too. But customers without 2026 orders are missing. Why?

```sql
SELECT c.Name, o.Total
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.OrderDate >= '2026-01-01';
```

## Answer
The `WHERE` clause runs after the join. For customers with no matching orders, `o.OrderDate` is NULL, and `NULL >= '2026-01-01'` is not true, so `WHERE` removes those rows, which turns the LEFT JOIN into an effective INNER JOIN. The fix is to move the condition into the join itself: `LEFT JOIN Orders o ON o.CustomerId = c.Id AND o.OrderDate >= '2026-01-01'`. Now the date filter decides which orders match, and every customer is still kept.

## Key points
- WHERE filters after the join
- NULL comparisons are not true, so unmatched rows are removed
- It effectively becomes an inner join
- Fix: move the condition into the ON clause

## Why it matters
One of the most common SQL bugs in real reporting code.
