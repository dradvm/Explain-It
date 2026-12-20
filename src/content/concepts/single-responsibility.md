---
summary: A class should have one reason to change: it serves one actor or one concern. Splitting along reasons to change keeps edits local and classes small.
prerequisites: encapsulation-invariants
related: coupling-cohesion, separation-of-concerns, dependency-inversion
---

# Lesson

The **Single Responsibility Principle** (the S in SOLID) is usually quoted as "a class should do one thing". The more useful version is: **a class should have only one reason to change.**

"Reasons to change" usually come from different people or concerns: the accounting rules, the report layout, the database schema, the email wording.

```csharp
public class InvoiceService
{
    public decimal CalculateTotal(Invoice invoice) { /* tax rules: finance changes these */ }
    public string RenderPdf(Invoice invoice)       { /* layout: design changes this */ }
    public void Save(Invoice invoice)              { /* SQL: database changes affect this */ }
    public void EmailCustomer(Invoice invoice)     { /* email text: marketing changes this */ }
}
```

Four unrelated reasons to change share one class. A layout tweak risks breaking tax calculations, and every test needs a database and an email server.

Split by reason to change:

```csharp
public class InvoiceCalculator { public decimal Total(Invoice i) { /* ... */ } }
public class InvoicePdfRenderer { public byte[] Render(Invoice i) { /* ... */ } }
public class InvoiceRepository  { public Task SaveAsync(Invoice i) { /* ... */ } }
public class InvoiceMailer      { public Task SendAsync(Invoice i) { /* ... */ } }
```

A small coordinating service can call them in order.

### Don't overdo it

SRP is not "one method per class". Splitting cohesive code into many tiny classes scatters logic and makes it harder to follow. If two pieces always change together for the same reason, they belong together.

### Signs a class has too many responsibilities

- A name like `Manager`, `Helper` or `Utils` with unrelated methods.
- Many constructor dependencies.
- Unrelated changes keep landing in the same file and causing merge conflicts.

# Common mistakes

- Interpreting SRP as "a class may only have one method".
- Splitting by technical step instead of by reason to change.
- Quoting the definition without an example.

# In practice

SRP is the principle you will use most, often without naming it: separating controllers (HTTP), services (business rules) and data access, or splitting a 1,000-line service when unrelated features keep colliding in it.

# Question: srp-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Explain the Single Responsibility Principle with an example.

## Answer
The Single Responsibility Principle says a class should have only one reason to change, meaning it should serve one concern. For example, an `InvoiceService` that calculates totals, renders PDFs, saves to the database and emails customers has four reasons to change, coming from finance rules, layout, schema and email wording. A layout change could break the tax logic, and testing anything needs a database. Splitting it into an `InvoiceCalculator`, an `InvoicePdfRenderer`, an `InvoiceRepository` and an `InvoiceMailer` keeps each change local and each class easy to test. It does not mean one method per class; code that changes together stays together.

## Key points
- One reason to change, not one method
- A concrete example with multiple reasons
- The benefit: local changes, easier testing
- Warns against over-splitting

## Why it matters
The most commonly asked SOLID principle for freshers.

# Question: srp-judge
intent: Design
format: OpenEnded
difficulty: 3
parent: srp-explain

## Prompt
A teammate splits a 40-line `UserRegistration` class into eight classes of five lines each, citing SRP. Is that an improvement? How do you decide?

## Answer
Not necessarily. SRP is about reasons to change, not size. If those 40 lines all serve one concern, registering a user, and always change together, splitting them into eight classes scatters one piece of logic across eight files, adds wiring, and makes it harder to follow without making any change more local. I would ask what would make each part change. If, say, password hashing rules, the welcome email and the persistence code change for different reasons and at different times, extracting those is worthwhile. If they all change together, the original class was already cohesive. The test is whether a realistic change touches fewer places after the split.

## Key points
- SRP is about reasons to change, not class size
- Over-splitting scatters cohesive logic
- Decide by asking what changes independently
- Test: does a realistic change touch fewer places

## Why it matters
Shows judgement rather than mechanical rule-following.
