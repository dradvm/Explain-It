---
summary: Normalization organises tables so each fact is stored once, which prevents update, insert and delete anomalies. For most apps, reaching third normal form is the goal; denormalize only on purpose, for measured read performance.
prerequisites: data-modeling
related: indexes, sql-joins
---

# Lesson

Consider one wide table for orders:

| OrderId | CustomerName | CustomerPhone | Products | ProductPrices |
|---|---|---|---|---|
| 1 | Lan | 0901 | Phone, Case | 9000000, 200000 |
| 2 | Lan | 0901 | Charger | 300000 |

Problems, called **anomalies**:

- **Update anomaly:** Lan changes phone number; you must update every one of her orders, and missing one leaves conflicting data.
- **Insert anomaly:** you cannot record a new customer until they place an order.
- **Delete anomaly:** deleting Lan's only order loses the fact that she exists.

**Normalization** splits data so that each fact lives in exactly one place.

### First normal form (1NF)

Each column holds a single, atomic value; no lists or repeating groups. The `Products` column above breaks it. Split into one row per order line.

### Second normal form (2NF)

1NF, plus every non-key column depends on the **whole** primary key. In `OrderLines(OrderId, ProductId, Quantity, ProductName)` with key `(OrderId, ProductId)`, `ProductName` depends only on `ProductId`, so it belongs in `Products`.

### Third normal form (3NF)

2NF, plus no non-key column depends on another non-key column. In `Orders(Id, CustomerId, CustomerPhone)`, `CustomerPhone` depends on `CustomerId`, not on the order, so it belongs in `Customers`.

A memorable summary: every non-key column depends on **the key, the whole key, and nothing but the key**.

### Result

```text
Customers(Id, Name, Phone)
Orders(Id, CustomerId, CreatedAt)
Products(Id, Name, Price)
OrderLines(OrderId, ProductId, Quantity, UnitPrice)
```

Note `UnitPrice` on `OrderLines`: it is the price **at the time of purchase**, a different fact from the product's current price, so it is not duplication.

### Denormalization

Joins cost time. Read-heavy systems sometimes deliberately store redundant data, such as an `OrderCount` on `Customers` or a reporting table, accepting the work of keeping it in sync. Do it on purpose, for a measured need, not by accident.

# Common mistakes

- Storing comma-separated lists in a column.
- Copying customer details onto every order "for convenience".
- Treating a historical snapshot, like the price paid, as redundant.
- Normalizing to extremes, or denormalizing without a measured reason.

# In practice

You will rarely name normal forms at work, but you will constantly decide "does this column belong in this table?". The question to ask is: if this fact changes, how many rows must I update?

# Question: norm-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is normalization, and what are 1NF, 2NF and 3NF?

## Answer
Normalization is organising tables so each fact is stored once, which avoids update, insert and delete anomalies, such as having to change a customer's phone number on every order row. First normal form requires each column to hold a single atomic value, with no lists or repeating groups. Second normal form requires 1NF and that every non-key column depends on the whole primary key, which matters for composite keys; a product name in an order-line table keyed by order and product depends only on the product, so it moves to a products table. Third normal form requires 2NF and that non-key columns do not depend on other non-key columns; a customer's phone in the orders table depends on the customer ID, so it moves to the customers table.

## Key points
- Purpose: store each fact once, avoid anomalies
- 1NF: atomic values
- 2NF: depend on the whole key
- 3NF: no dependency between non-key columns
- Examples

## Why it matters
A standard database theory question for freshers.

# Question: norm-price
intent: Design
format: OpenEnded
difficulty: 2
parent: norm-explain

## Prompt
A teammate says storing `UnitPrice` on `OrderLines` violates normalization because `Products` already has `Price`. Do you agree?

## Answer
No. They are different facts. `Products.Price` is the current selling price, which changes over time. `OrderLines.UnitPrice` is the price the customer actually paid at the moment of purchase, which must never change afterwards, otherwise old invoices and revenue reports would change whenever a price is updated. Normalization removes duplicate storage of the same fact; it does not forbid recording a historical snapshot. The same applies to things like a shipping address captured on an order even though the customer may later change their address.

## Key points
- Current price vs price at purchase are different facts
- Old orders must not change when prices change
- Snapshots are not redundancy

## Why it matters
Shows you apply normalization with understanding rather than mechanically.
