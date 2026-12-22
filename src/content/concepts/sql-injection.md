---
summary: SQL injection happens when user input is concatenated into a SQL string, letting an attacker change the query itself. Parameterized queries, which EF Core uses by default, are the fix.
prerequisites: sql-joins
related: model-validation, ef-core-basics, web-security
---

# Lesson

```csharp
// Vulnerable
var sql = "SELECT * FROM Users WHERE Email = '" + email + "' AND Password = '" + password + "'";
```

If an attacker types `' OR 1=1 --` as the email, the query becomes:

```sql
SELECT * FROM Users WHERE Email = '' OR 1=1 --' AND Password = '...'
```

`OR 1=1` is always true and `--` comments out the rest: they log in as the first user without a password. With other input they can read other tables (`UNION SELECT ...`), modify data, or drop tables.

### The cause

User input was treated as **SQL code** instead of **data**.

### The fix: parameterized queries

Send the query and the values separately. The database never interprets the values as SQL:

```csharp
using var cmd = new SqlCommand(
    "SELECT Id, Email FROM Users WHERE Email = @email", connection);
cmd.Parameters.AddWithValue("@email", email);
```

### EF Core and Dapper

- LINQ queries are always parameterized: `db.Users.Where(u => u.Email == email)`.
- `FromSqlInterpolated` and `FromSql($"... {email}")` turn interpolated values into parameters: safe.
- `FromSqlRaw("... " + email)` with concatenation is **vulnerable**. Use parameters with it.
- Dapper: `conn.QueryAsync<User>("... WHERE Email = @Email", new { Email = email })`.

### What parameters cannot do

Parameters replace **values**, not identifiers. If the user chooses a sort column, do not concatenate it; map it through an allowlist:

```csharp
var column = sortBy switch { "name" => "Name", "date" => "CreatedAt", _ => "Id" };
```

### Defence in depth

- Run the app with a database account that has only the permissions it needs, never `sa`.
- Do not show raw database errors to users.
- Validate input, though validation is not a substitute for parameters.
- Store passwords hashed (for example with ASP.NET Core Identity), never in plain text.

# Common mistakes

- Thinking escaping quotes by hand is enough.
- Assuming an ORM makes any raw SQL safe.
- Concatenating column names or sort directions from user input.
- Connecting with an administrator account.

# In practice

With EF Core and LINQ you are protected by default. Injection appears when someone drops to raw SQL with string concatenation, often in "quick" reports or search features, so be extra careful there and in code reviews.

# Question: sqli-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is SQL injection, and how do you prevent it?

## Answer
SQL injection is an attack where user input is concatenated directly into a SQL string, so specially crafted input changes the query itself. For example, entering `' OR 1=1 --` into a login form can make the `WHERE` clause always true and comment out the password check, letting an attacker log in, read other data, or modify and delete it. The main prevention is parameterized queries: the SQL text and the values are sent separately, so the database always treats input as data, never as code. EF Core's LINQ queries and `FromSqlInterpolated` are parameterized automatically. As extra layers, use a database account with minimal permissions, avoid showing raw errors, and use allowlists for things that cannot be parameters, like column names.

## Key points
- Input concatenated into SQL changes the query
- Concrete example such as `' OR 1=1 --`
- Parameterized queries as the fix
- EF Core LINQ is safe by default
- Defence in depth: least privilege, allowlists

## Why it matters
The best-known web vulnerability; every backend candidate is expected to know it.

# Question: sqli-spot
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: sqli-explain

## Prompt
Which of these EF Core queries is vulnerable to SQL injection, given `name` comes from the user?

## Choices
- [ ] `db.Products.Where(p => p.Name.Contains(name))` :: LINQ queries are always parameterized.
- [ ] `db.Products.FromSqlInterpolated($"SELECT * FROM Products WHERE Name = {name}")` :: Interpolated values become parameters.
- [x] `db.Products.FromSqlRaw("SELECT * FROM Products WHERE Name = '" + name + "'")` :: The input is concatenated into the SQL text, so it can change the query.

## Answer
The `FromSqlRaw` version with string concatenation is vulnerable, because the user's input becomes part of the SQL text. LINQ and `FromSqlInterpolated` send the value as a parameter.

## Key points
- Concatenation is the danger
- Interpolated EF Core methods parameterize

## Why it matters
Shows you can spot the risk in real ORM code.
