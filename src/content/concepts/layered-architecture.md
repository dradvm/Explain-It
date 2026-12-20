---
summary: Layered architecture splits an application into presentation, business and data layers, where each layer only calls the one below it. It keeps concerns apart, but too many thin layers add ceremony without value.
prerequisites: separation-of-concerns, dependency-inversion
related: dependency-injection, api-design
---

# Lesson

The most common way to organise a business application is in **layers**, each with one responsibility:

```text
 Presentation   Controllers / API endpoints / UI       HTTP in, HTTP out
      │
 Business       Services, domain classes, rules          what the business does
      │
 Data access    DbContext, repositories, external APIs  how data is stored
      │
   Database
```

**Rule:** a layer may depend on the layer below it, never above. The data layer knows nothing about controllers; business code knows nothing about HTTP.

### What goes where

- **Presentation:** routing, model binding, validation of request shape, mapping to and from DTOs, choosing status codes.
- **Business:** rules and workflows, such as "an order over 10 million gets 5% off" or "a shipped order cannot be cancelled".
- **Data access:** queries, saving, mapping to tables, calling external services.

### DTOs at the boundary

Return **DTOs** (data transfer objects) from the API rather than database entities. That keeps the API contract stable when the schema changes and avoids leaking fields such as password hashes.

### A variation: dependency inversion

In the plain version, business depends on data access. "Clean" or "onion" architecture inverts that: the business layer defines interfaces like `IOrderRepository`, and the data layer implements them, so business rules depend on nothing technical.

### Don't over-layer

Four projects and six layers for a small CRUD app means every feature touches many files that merely pass data along. Common pragmatic choices:

- Use EF Core's `DbContext` directly in services rather than wrapping it in a generic repository.
- Organise by **feature folders** (`Orders/`, `Customers/`) so one feature's code sits together, with layering inside.

# Common mistakes

- Returning EF entities directly from controllers.
- Business rules in controllers or in SQL stored procedures scattered across layers.
- Layers that only forward calls, adding files without adding separation.
- A lower layer referencing a higher one.

# In practice

Most ASP.NET Core projects you join will use some form of this: controllers, services, data access, often with DTOs. Being able to explain why each layer exists, and when a layer is pointless, is what interviewers look for.

# Question: la-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Describe a typical layered architecture for a web API. What belongs in each layer?

## Answer
A typical web API has three layers. The presentation layer, controllers or endpoints, handles HTTP: routing, model binding, request validation, mapping to DTOs and choosing status codes. The business layer, services and domain classes, contains the business rules and workflows, such as discount rules or which status changes are allowed. The data access layer, using EF Core's `DbContext` or repositories, handles queries, saving and external services. Each layer depends only on the one below it, so the data layer knows nothing about HTTP and business rules can be tested without a web server. DTOs are returned to clients instead of database entities.

## Key points
- Presentation, business, data access
- Correct responsibilities for each
- Dependencies point downward only
- Mentions DTOs or testability

## Why it matters
Expected knowledge for any backend role.

# Question: la-entity
intent: Scenario
format: OpenEnded
difficulty: 2
parent: la-explain

## Prompt
A controller returns the EF Core `User` entity directly from `GET /api/users/5`. What problems can this cause?

## Answer
First, it can leak data: the entity may contain fields like `PasswordHash`, internal flags or audit columns that clients should never see. Second, it couples the public API to the database schema: renaming or adding a column changes the API response and can break clients. Third, navigation properties can cause problems: serialising them may trigger lazy loading, cause reference cycles, or return far more data than intended. Finally, the same entity is often used for input, which allows over-posting, where a client sets fields like `IsAdmin` that it should not control. Mapping to a `UserResponse` DTO with exactly the fields the client needs avoids all of these.

## Key points
- Leaks sensitive fields
- Couples API contract to schema
- Navigation property issues (cycles, lazy loading, too much data)
- Over-posting on input
- Fix: map to DTOs

## Why it matters
A very common real mistake with concrete security and maintenance consequences.
