---
summary: Dependency injection means a class receives the objects it depends on instead of creating them. It makes code easier to change and test.
prerequisites: interface-vs-abstract-class, coupling-cohesion
related: service-lifetimes, composition-vs-inheritance
---

# Lesson

A class that does `new SmtpEmailSender()` inside itself is welded to that exact class. **Dependency injection (DI)** flips this: the class declares what it needs, and someone else provides it.

### Without and with DI

```csharp
// Creates its own dependency: hard to test or change
public class SignupService
{
    private readonly SmtpEmailSender _email = new SmtpEmailSender("smtp.company.com");
}

// Receives it: depends only on a contract
public class SignupService
{
    private readonly IEmailSender _email;

    public SignupService(IEmailSender email) => _email = email;

    public async Task SignUpAsync(string address)
    {
        // ... create the account ...
        await _email.SendAsync(address, "Welcome!");
    }
}
```

**Constructor injection**, as above, is the standard form: the dependencies are visible in the constructor, and the object cannot exist without them.

### Why bother

- **Testing:** pass a fake `IEmailSender` that records messages instead of sending email.
- **Changing:** swap SMTP for a cloud email API by changing one registration, not every class.
- **Clarity:** the constructor lists everything the class relies on. A constructor with eight parameters is a visible warning that the class does too much.

### The container

In ASP.NET Core, a **DI container** builds the objects for you. You register which implementation to use for each contract:

```csharp
builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddScoped<SignupService>();
```

When a controller needs `SignupService`, the container creates it and fills in an `IEmailSender`. DI is the principle; the container is just a tool that automates it.

### DI and dependency inversion

The *dependency inversion principle* says high-level code should depend on abstractions, not on low-level details. DI is the most common way to achieve it.

# Common mistakes

- Thinking DI requires a container or a framework. Passing a dependency into a constructor by hand is DI.
- Creating an interface for every class "for DI", including classes that will only ever have one implementation and need no faking.
- Using the container directly inside classes (`serviceProvider.GetService<T>()`), the service locator pattern, which hides dependencies again.

# In practice

ASP.NET Core is built around DI: controllers, middleware, `DbContext`, logging and configuration all arrive through constructors. Knowing DI well also prepares you for the next interview question, service lifetimes (transient, scoped, singleton).

# Question: di-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is dependency injection, and what problem does it solve?

## Answer
Dependency injection means a class receives the objects it depends on, usually through its constructor, instead of creating them itself with `new`. It solves tight coupling: a class that creates its own dependencies is tied to those concrete classes, so you cannot easily swap them or test the class in isolation. With DI, the class depends on an abstraction like `IEmailSender`, and the caller or a DI container decides which implementation to provide. That makes the code easier to test with fakes, easier to change, and makes each class's dependencies explicit.

## Key points
- Class receives dependencies instead of creating them
- Usually constructor injection
- Solves tight coupling to concrete classes
- Benefits: testing, swapping implementations, explicit dependencies

## Why it matters
The single most asked design question for .NET freshers.

# Question: di-why-not-new
intent: Comparison
format: OpenEnded
difficulty: 2
parent: di-explain

## Prompt
The interviewer pushes back: "Why not just use `new`? It's simpler." How do you answer?

## Answer
For simple objects with no external effects, like a `List<T>` or a value object, `new` is fine and DI would be overkill. DI pays off for dependencies that talk to the outside world or that you might replace: databases, email, payment APIs, the clock. If a class creates those itself, every test of it sends real emails or hits a real database, and switching provider means editing every class that creates one. With DI the decision lives in one place, the composition root, and tests can pass fakes. So the honest answer is: use `new` for data and simple helpers, inject services with side effects or multiple possible implementations.

## Key points
- Agrees `new` is fine for simple objects
- DI pays off for external or replaceable dependencies
- Testing and changing in one place
- A clear rule for when to use which

## Why it matters
Interviewers push back to see whether you understand the trade-off or just repeat the pattern.

# Question: di-test
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Using the `SignupService` from the lesson, describe how you would unit test that signing up sends a welcome email, without sending a real email.

## Answer
Because `SignupService` depends on `IEmailSender`, I can pass in a fake implementation in the test. The fake records what it was asked to send instead of sending it. The test creates the fake, constructs `SignupService` with it, calls `SignUpAsync("lan@example.com")`, and asserts that the fake recorded exactly one message to that address with the welcome text. This test is fast, needs no network or mail server, and fails only if the signup logic is wrong.

```csharp
class FakeEmailSender : IEmailSender
{
    public List<(string To, string Body)> Sent { get; } = new();
    public Task SendAsync(string to, string body)
    {
        Sent.Add((to, body));
        return Task.CompletedTask;
    }
}
```

## Key points
- Uses the interface to substitute a fake
- Fake records calls instead of sending
- Asserts on what was recorded
- Notes the test is fast and isolated

## Why it matters
Connects DI to its most concrete benefit, testability.
