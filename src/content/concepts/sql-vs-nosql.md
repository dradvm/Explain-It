---
summary: Relational databases store structured data with relationships and strong rules, and are the right default for most applications. NoSQL is a family of databases, each built for a specific access pattern, and many projects use one next to SQL rather than instead of it.
prerequisites: normalization, transactions
related: caching, data-modeling, indexes
---

# Lesson

### Relational databases

PostgreSQL, SQL Server and MySQL store rows in tables with a fixed schema. They give you joins, constraints, transactions, and queries you did not plan for. If you are unsure, start here.

### NoSQL is not one thing

| Type | Example | Good for |
|---|---|---|
| Document | MongoDB | Objects with a varying shape, read as a whole |
| Key-value | Redis | Cache, sessions, counters: very fast by key |
| Wide-column | Cassandra | Huge write volumes with known queries |
| Graph | Neo4j | Data where the relationships are the question |

### The same data in two shapes

In SQL, an order is several rows in several tables. In a document database it is often one document:

```json
{
  "_id": "o-1001",
  "customer": { "id": "c-7", "name": "An" },
  "items": [
    { "product": "Keyboard", "price": 450000, "quantity": 1 }
  ],
  "status": "paid"
}
```

Reading the order needs one read and no join. The price of this is **duplicated data**: if the customer changes their name, it is stored in many documents. In SQL you design from the data. In a document database you design from the **questions the application asks**.

### Schema

"Schemaless" does not mean that there is no schema. It moves from the database into your code. The database will accept a document with a missing price, so your application must check it. In SQL, the database refuses it.

### Consistency and scale

- SQL databases traditionally grow by using a larger server and adding read copies. One good server goes a long way, much further than a small product needs.
- Many NoSQL databases spread data over several servers by design. Some of them offer **eventual consistency**: for a short time, two readers can see different values.

The border is less sharp than it was. PostgreSQL stores and indexes JSON (`jsonb`), and MongoDB supports transactions over several documents.

### How to choose

Ask:

1. Are there many relationships, or rules such as "an order must have a customer"? SQL.
2. Must several changes succeed together, as with money or stock? SQL.
3. Do I always read a whole object by its key, with a shape that varies? A document database can fit.
4. Do I need very fast temporary data? Redis, **next to** the main database.

Changing the database later is expensive. "It is modern" and "it scales" are not reasons without numbers.

### On the platforms you use

Render and Railway both offer PostgreSQL and a Redis-compatible key-value store, so the common pair, SQL for the data and Redis for the cache, is easy to try.

# Common mistakes

- Saying NoSQL is faster than SQL in general. It depends on the query and the indexes.
- Choosing MongoDB for clearly relational data, then writing joins in application code.
- Believing SQL databases cannot handle much data.
- Treating Redis as the only place where important data lives, without thinking about persistence.

# In practice

If your project uses MongoDB because a tutorial did, be ready to say what you would choose today and why. An honest "I would use PostgreSQL, because orders and customers are relational" is a good answer.

# Question: nos-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
What are the differences between SQL and NoSQL databases, and how do you choose?

## Answer
SQL databases store data in tables with a fixed schema and relationships. They support joins, constraints and transactions, and answer queries I did not plan in advance. NoSQL covers several types: document databases such as MongoDB, key-value stores such as Redis, wide-column and graph databases. They give up some of those general features to be very good at one way of accessing data, and many scale over several servers more easily. I choose by the data and the queries. For a shop with customers, orders and payments I use PostgreSQL, because the data is relational and must stay consistent. A document database fits objects with a varying shape that are read as a whole, such as form definitions. I would add Redis beside the main database for caching. If I am unsure, I start with SQL.

## Key points
- SQL: schema, relationships, constraints, transactions
- NoSQL: several types, each for a specific access pattern
- Choose by data and queries, not by fashion
- Both can be used together
- SQL is a safe default

## Mistakes
- "NoSQL is faster"
- Treating MongoDB and NoSQL as the same thing

## Why it matters
Interviewers want reasons connected to a case, not a list of features.

# Question: nos-pick
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
You are building a ticket shop. A seat must never be sold twice, and every payment must match an order. Which main database fits best?

## Choices
- [ ] Redis, because it is the fastest :: Speed is not the problem here. The rules and the lasting storage are.
- [x] PostgreSQL, with transactions and a unique constraint on the seat :: Right. The database itself refuses the second sale.
- [ ] A document database, because tickets can have different fields :: Varying fields are the smaller problem, and PostgreSQL can store them as JSON.

## Answer
The important requirement is correctness between related data. A unique constraint on event and seat makes a double sale impossible even when two requests arrive at the same time, and a transaction keeps the order and payment together.

## Key points
- Identify the most important requirement
- Constraints protect against double sales
- Transactions keep related changes together

## Why it matters
Shows you begin with requirements instead of a favourite tool.
