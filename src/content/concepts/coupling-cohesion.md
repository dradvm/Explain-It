---
summary: Cohesion is how closely the parts inside a module belong together. Coupling is how much modules depend on each other. Aim for high cohesion and low coupling.
prerequisites: composition-vs-inheritance
related: dependency-injection, separation-of-concerns
---

# Lesson

These two words are the vocabulary for "is this code easy to change?".

- **Cohesion** is about the inside of a module (a class, a folder, a service). High cohesion means everything in it serves one purpose.
- **Coupling** is about the connections between modules. Low coupling means a module can change without forcing changes elsewhere.

### Low cohesion

```csharp
public class UserManager
{
    public void Register(User user) { }
    public void SendNewsletter() { }
    public byte[] ExportUsersToExcel() { }
    public void ResizeAvatar(Stream image) { }
}
```

Four unrelated jobs in one class. Every change to newsletters, Excel exports or images touches this file, and anyone using registration depends on all of it.

### Tight coupling

```csharp
public class OrderService
{
    public void PlaceOrder(Order order)
    {
        var db = new SqlConnection("Server=prod;...");   // knows the database details
        var mailer = new SmtpClient("smtp.company.com"); // knows the mail server
        // ...
    }
}
```

`OrderService` knows exactly which database and mail server it uses. You cannot test it without them, and switching providers means editing business logic.

### Loosening it

Depend on **what** you need, not **how** it is done:

```csharp
public class OrderService
{
    private readonly IOrderRepository _orders;
    private readonly INotifier _notifier;

    public OrderService(IOrderRepository orders, INotifier notifier)
    {
        _orders = orders;
        _notifier = notifier;
    }
}
```

Now `OrderService` is coupled only to two small interfaces.

### Kinds of coupling to notice

- Knowing another class's internals instead of its public contract.
- Shared mutable global state.
- Many modules depending on one large "god" class.
- Two modules that always have to change together: a sign they belong in one module (low cohesion) or the boundary is in the wrong place.

# Common mistakes

- Saying "zero coupling" is the goal: modules must work together; the goal is coupling to small, stable contracts.
- Adding interfaces everywhere and calling it decoupled, while every change still ripples across files.
- Splitting code by technical layer only, so one feature change touches ten folders.

# In practice

A practical test: think of a likely change ("we switch from email to SMS", "we add a discount rule") and count how many files you would touch. Good cohesion and coupling keep that number small. Feature folders, small services and constructor injection are the everyday tools.

# Question: cc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What do coupling and cohesion mean? Which combination do we want?

## Answer
Cohesion describes how strongly the responsibilities inside one module belong together; high cohesion means a class or module has one clear purpose. Coupling describes how much one module depends on others; low coupling means you can change one module without having to change the others. We want high cohesion and low coupling, because then each change stays local: you know where to make it, and it does not ripple through the system. Low coupling does not mean no dependencies; it means depending on small, stable contracts rather than on other modules' internals.

## Key points
- Cohesion: inside one module, one purpose
- Coupling: dependencies between modules
- Want high cohesion, low coupling
- Benefit: changes stay local

## Why it matters
These two ideas underlie almost every design question you will be asked.

# Question: cc-refactor
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Look at the `UserManager` class in the lesson (register, newsletter, Excel export, avatar resizing). How would you restructure it, and what would you gain?

## Answer
I would split it by responsibility into cohesive classes: a `RegistrationService` for registering users, a `NewsletterService` for sending newsletters, a `UserExportService` for the Excel export and an `AvatarService` for image processing. Each would receive what it needs, such as a user repository or an image library, through its constructor. The gain is that each class changes for one reason only, is small enough to understand and test on its own, and code that needs registration no longer depends on Excel or image libraries. Changing how avatars are resized can no longer break registration.

## Key points
- Splits by responsibility, not arbitrarily
- Each new class has one reason to change
- Dependencies are narrower
- Names the gain: smaller, testable, changes stay local

## Why it matters
Interviewers want to see you turn principles into a concrete restructuring.

# Question: cc-scenario
intent: Scenario
format: OpenEnded
difficulty: 3
parent: cc-refactor

## Prompt
Every time the team adds a field to the `Customer` entity, they must edit the database model, three DTOs, two mappers, the validation class and four React components. Is that a coupling problem, a cohesion problem, or both? What would you investigate?

## Answer
It is mainly a cohesion problem with coupling symptoms: one concept, "a customer field", is scattered over many places, so a single change ripples across layers. I would first check whether all those copies are needed. Some DTOs may be identical and could be merged; mappers might be replaced with simple projections; validation rules could live next to the model they validate. I would also check whether the frontend could use a generated typed client from the API's OpenAPI description, so frontend types follow the backend automatically. I would not remove every layer, since keeping the database model separate from the API contract protects clients from schema changes; the goal is to keep only the duplication that buys real protection.

## Key points
- Identifies scattered knowledge of one concept
- Questions whether each copy earns its place
- Suggests concrete reductions (merge DTOs, generated client, co-located validation)
- Recognises some separation is deliberate protection

## Why it matters
Shows mature judgement: neither "more layers" nor "fewer layers" is automatically right.
