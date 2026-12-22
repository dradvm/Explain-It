---
summary: EF Core maps relationships through navigation properties and foreign keys, configured by convention or the Fluent API. Migrations turn model changes into versioned schema changes that must be reviewed and applied carefully, especially in production.
prerequisites: ef-core-basics, data-modeling
related: indexes, normalization, deploying-migrations
---

# Lesson

### Relationships in the model

```csharp
public class Customer
{
    public int Id { get; set; }
    public string Email { get; set; } = "";
    public List<Order> Orders { get; set; } = new();          // one-to-many: navigation collection
}

public class Order
{
    public int Id { get; set; }
    public int CustomerId { get; set; }                       // foreign key (found by convention)
    public Customer Customer { get; set; } = null!;           // reference navigation
    public List<OrderLine> Lines { get; set; } = new();
}

public class Product
{
    public int Id { get; set; }
    public List<Tag> Tags { get; set; } = new();               // many-to-many: EF creates a join table
}
```

By convention, `CustomerId` plus a `Customer` navigation is a foreign key. When conventions are not enough, use the **Fluent API** in `OnModelCreating`:

```csharp
protected override void OnModelCreating(ModelBuilder b)
{
    b.Entity<Customer>().HasIndex(c => c.Email).IsUnique();
    b.Entity<Order>()
        .HasOne(o => o.Customer).WithMany(c => c.Orders)
        .HasForeignKey(o => o.CustomerId)
        .OnDelete(DeleteBehavior.Restrict);                   // don't cascade-delete orders
    b.Entity<OrderLine>().Property(l => l.UnitPrice).HasPrecision(18, 2);
}
```

If a many-to-many link needs its own data (a grade, a quantity, a date), model the join entity explicitly, like `Enrollment` or `OrderLine`.

### Migrations

```bash
dotnet ef migrations add AddCustomerEmailIndex   # compares the model with the last snapshot
dotnet ef database update                        # applies pending migrations
dotnet ef migrations script --idempotent         # SQL script for production
```

Each migration has `Up` and `Down` methods and is committed to source control, so the schema's history is versioned like code.

### Migrations safely

- **Read the generated migration.** Renaming a property can come out as *drop column + add column*, losing data; fix it to a rename.
- Adding a non-nullable column to a table with rows needs a default value.
- In production, prefer a reviewed SQL script or a deployment step over calling `Database.Migrate()` at app startup, which races when several instances start together and runs with elevated rights.
- Make changes backward compatible when old and new app versions run side by side: add a column first, deploy, then remove the old one later.

### Cascade delete

By default, required relationships cascade: deleting a customer deletes their orders. For business data like orders and invoices, that is usually wrong; use `Restrict` or soft delete (`IsDeleted`).

# Common mistakes

- Applying migrations without reading them and losing data on a rename.
- Editing a migration that has already been applied elsewhere; add a new one instead.
- Relying on cascade delete for important records.
- Calling `Database.Migrate()` on startup in a multi-instance production app.
- Forgetting decimal precision for money.

# In practice

Most teams generate migrations in feature branches, review them in pull requests like code, and apply them through the deployment pipeline. Merge conflicts in the model snapshot are common; resolve them by regenerating the migration on top of the latest one.

# Question: efm-rename
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
You rename `Customer.Phone` to `Customer.PhoneNumber` and run `dotnet ef migrations add`. The migration contains `DropColumn("Phone")` and `AddColumn("PhoneNumber")`. What is the risk and what do you do?

## Answer
Applying it would drop the existing column and create an empty new one, permanently losing every customer's phone number. EF Core could not tell the change was a rename. I would edit the migration to use `migrationBuilder.RenameColumn(name: "Phone", table: "Customers", newName: "PhoneNumber")` in `Up`, and the reverse in `Down`, then check the generated SQL with `dotnet ef migrations script`. Generally, every migration should be read before it is applied, and tested against a copy of real data before production.

## Key points
- Drop plus add loses data
- EF cannot infer renames reliably
- Edit to RenameColumn in Up and Down
- Always review migrations and the SQL

## Why it matters
A real data-loss mistake that reviewers look for.

# Question: efm-cascade
intent: Design
format: SingleChoice
difficulty: 2

## Prompt
An admin deletes a customer account, and all of that customer's past orders and invoices disappear. What most likely caused this?

## Choices
- [ ] Lazy loading deleted the related rows :: Lazy loading only reads data.
- [x] The required Customer → Order relationship uses cascade delete, EF Core's default for required relationships :: Configure `OnDelete(DeleteBehavior.Restrict)` or use soft delete for business records.
- [ ] `SaveChanges` deletes all tracked entities :: It only applies changes you made.

## Answer
Required relationships cascade-delete by default, so removing the customer removed dependent orders. For records that must be kept for accounting, use `Restrict` (and handle the error) or soft delete.

## Key points
- Cascade delete default for required relationships
- Restrict or soft delete for important data

## Why it matters
A schema decision with serious business consequences.
