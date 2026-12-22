---
summary: A subquery is a query inside another, and a CTE gives it a name so that long queries stay readable. Window functions calculate across related rows without collapsing them, which makes top-N per group and running totals simple.
prerequisites: sql-joins, group-by-having
related: indexes, ef-query-performance
---

# Lesson

The examples use `Orders(Id, CustomerId, Total, CreatedAt)` and `Customers(Id, Name)`.

### Subqueries

A query inside another query:

```sql
-- orders above the average
SELECT Id, Total
FROM Orders
WHERE Total > (SELECT AVG(Total) FROM Orders);
```

A **correlated** subquery uses a column of the outer query. `EXISTS` is the most useful form, because it asks only "is there at least one?":

```sql
-- customers who have never ordered
SELECT c.Id, c.Name
FROM Customers c
WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = c.Id);
```

Be careful with `NOT IN`: if the subquery returns a single `NULL`, the whole condition returns no rows. `NOT EXISTS` does not have this problem.

### CTE: give the step a name

A **common table expression** starts with `WITH`:

```sql
WITH Spending AS (
    SELECT CustomerId, SUM(Total) AS TotalSpent
    FROM Orders
    GROUP BY CustomerId
)
SELECT c.Name, s.TotalSpent
FROM Spending s
JOIN Customers c ON c.Id = s.CustomerId
WHERE s.TotalSpent > 5000000;
```

You read it from top to bottom, step by step. A CTE exists only for that one statement, and it is mainly for readability, not a cache: a database may run it again each time you mention it.

### Window functions

`GROUP BY` turns many rows into one. A **window function** keeps every row and adds a calculation over related rows:

```sql
SELECT Id, CustomerId, Total,
       SUM(Total) OVER (PARTITION BY CustomerId)                    AS CustomerTotal,
       SUM(Total) OVER (PARTITION BY CustomerId ORDER BY CreatedAt, Id
                        ROWS UNBOUNDED PRECEDING)                   AS RunningTotal
FROM Orders;
```

- `PARTITION BY` says which rows belong together, like `GROUP BY` without collapsing.
- `ORDER BY` inside `OVER` gives the order within that group.

### Ranking

For totals 900, 700, 700, 500 in descending order:

| Function | Result | On a tie |
|---|---|---|
| `ROW_NUMBER()` | 1, 2, 3, 4 | Always different |
| `RANK()` | 1, 2, 2, 4 | Same number, then a gap |
| `DENSE_RANK()` | 1, 2, 2, 3 | Same number, no gap |

### The classic: latest order per customer

```sql
WITH Ranked AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY CustomerId
                                 ORDER BY CreatedAt DESC, Id DESC) AS rn
    FROM Orders
)
SELECT Id, CustomerId, Total, CreatedAt
FROM Ranked
WHERE rn = 1;
```

The CTE is necessary: window functions run after `WHERE`, so you cannot write `WHERE ROW_NUMBER() ... = 1` directly. Adding `Id` to the order makes the result the same every time when two orders have the same date. For the top three, use `rn <= 3`.

`LAG(Total)` and `LEAD(Total)` read the previous and next row, which is useful for comparing one month with the one before.

# Common mistakes

- Using `NOT IN` with a column that can be `NULL`.
- Putting a window function in `WHERE`.
- Choosing `ROW_NUMBER` when tied rows should both appear.
- Selecting columns that are neither grouped nor aggregated, when a window function was needed.
- Thinking a CTE always makes a query faster.

# In practice

EF Core covers most everyday queries. Reports, rankings and "latest per group" are often clearer in SQL, which you can run from EF Core with `FromSql` or `SqlQuery`.

# Question: win-latest
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Write a query that returns the most recent order of each customer, with all the columns of the order.

## Answer
I would number each customer's orders from newest to oldest and keep the first: `WITH Ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY CustomerId ORDER BY CreatedAt DESC, Id DESC) AS rn FROM Orders) SELECT * FROM Ranked WHERE rn = 1;`. `PARTITION BY` restarts the numbering for each customer. I add `Id` to the order so that two orders with the same time always give the same result. I need the CTE because a window function cannot be used in `WHERE`. A plain `GROUP BY CustomerId` with `MAX(CreatedAt)` gives the date but not the other columns; I would have to join back to `Orders`, and ties could return two rows. An index on `(CustomerId, CreatedAt)` helps on a large table.

## Key points
- ROW_NUMBER partitioned by customer, newest first
- Filter rn = 1 outside, through a CTE or subquery
- A second sort column for ties
- Why GROUP BY alone is not enough

## Why it matters
"Latest per group" is among the most common SQL interview tasks, and common at work too.

# Question: win-rank
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Scores are 90, 80, 80, 70. What does `RANK() OVER (ORDER BY Score DESC)` return for them, in that order?

## Choices
- [ ] 1, 2, 3, 4 :: That is `ROW_NUMBER`, which never repeats a number.
- [ ] 1, 2, 2, 3 :: That is `DENSE_RANK`, which leaves no gap.
- [x] 1, 2, 2, 4 :: Right. The two equal scores share second place, and third place is skipped.

## Answer
`RANK` gives equal values the same number and then skips, as in a sports competition: two people in second place, and the next one is fourth. `DENSE_RANK` would continue with 3.

## Key points
- RANK repeats and leaves a gap
- DENSE_RANK repeats without a gap
- ROW_NUMBER is always different

## Why it matters
Choosing the wrong one gives a wrong "top 3" when there are ties.

# Question: win-not-in
intent: Debugging
format: OpenEnded
difficulty: 3

## Prompt
This query should list customers without orders, but it returns no rows, although such customers exist. Some orders have `CustomerId` set to `NULL`. What is wrong?

```sql
SELECT * FROM Customers
WHERE Id NOT IN (SELECT CustomerId FROM Orders);
```

## Answer
`NOT IN` means "different from every value in the list". Comparing anything with `NULL` gives unknown, not true. So as soon as the subquery returns one `NULL`, the condition can never be true for any customer, and the result is empty. I would use `NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = Customers.Id)`, which only checks whether a matching row exists. A `LEFT JOIN` with `WHERE o.Id IS NULL` works as well. Filtering `CustomerId IS NOT NULL` in the subquery also repairs it, but it is easy to forget the next time. I would also ask why an order can have no customer: perhaps the column should be `NOT NULL`.

## Key points
- Comparing with NULL gives unknown
- One NULL makes NOT IN return nothing
- NOT EXISTS or LEFT JOIN instead
- Question the nullable column

## Why it matters
A silent bug: there is no error, only a wrong answer.
