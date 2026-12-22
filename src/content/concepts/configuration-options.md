---
summary: ASP.NET Core merges configuration from appsettings files, user secrets, environment variables and more, with later sources winning. The options pattern binds sections to typed classes you inject, and secrets never go in source control.
prerequisites: aspnet-hosting
related: service-lifetimes, dependency-injection, environments-secrets
---

# Lesson

### Sources and precedence

`WebApplication.CreateBuilder` loads configuration from, in order (later wins):

1. `appsettings.json`
2. `appsettings.{Environment}.json`
3. User secrets (Development only)
4. Environment variables
5. Command-line arguments

```json
{
  "ConnectionStrings": { "Shop": "Server=localhost;Database=Shop;Trusted_Connection=True" },
  "Email": { "SenderAddress": "no-reply@shop.vn", "SmtpHost": "localhost", "SmtpPort": 25 }
}
```

Keys are hierarchical: `Email:SmtpHost`. In environment variables, use a double underscore: `Email__SmtpHost=smtp.sendgrid.net`, which is how containers and cloud hosts override settings.

### Reading values

```csharp
var cs = builder.Configuration.GetConnectionString("Shop");
var port = builder.Configuration.GetValue<int>("Email:SmtpPort");
```

Fine in `Program.cs`, but scattering string keys through services is fragile.

### The options pattern

```csharp
public sealed class EmailOptions
{
    public const string Section = "Email";
    [Required, EmailAddress] public string SenderAddress { get; init; } = "";
    [Required] public string SmtpHost { get; init; } = "";
    [Range(1, 65535)] public int SmtpPort { get; init; } = 25;
}

builder.Services.AddOptions<EmailOptions>()
    .Bind(builder.Configuration.GetSection(EmailOptions.Section))
    .ValidateDataAnnotations()
    .ValidateOnStart();           // fail at startup, not at the first email

public class EmailSender(IOptions<EmailOptions> options)
{
    private readonly EmailOptions _o = options.Value;
}
```

Typed, validated, testable (`Options.Create(new EmailOptions { ... })` in a unit test) and discoverable.

| Interface | Lifetime | Reloads on change |
|---|---|---|
| `IOptions<T>` | Singleton | No |
| `IOptionsSnapshot<T>` | Scoped (per request) | Yes |
| `IOptionsMonitor<T>` | Singleton | Yes, with change notifications |

### Secrets

- Development: `dotnet user-secrets set "Email:ApiKey" "..."`, stored outside the project folder.
- Production: environment variables set in the hosting platform (Render, Railway), or a secret store such as Azure Key Vault or AWS Secrets Manager in larger systems, never committed files.
- If a secret is ever committed, **rotate it**; deleting it from the latest commit does not remove it from history.

# Common mistakes

- Committing passwords, API keys or connection strings with credentials.
- Using a single underscore in environment variable names.
- Reading `IConfiguration["..."]` with magic strings throughout the code.
- Not validating options, so a typo shows up as a runtime failure hours later.
- Injecting `IOptionsSnapshot` into a singleton.

# In practice

Every real app has settings that differ per environment: connection strings, external API URLs, feature flags. A clean setup is one options class per feature, validated at startup, with secrets coming from the environment.

# Question: cfg-precedence
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
`appsettings.json` sets `"Email:SmtpHost": "localhost"`. In the production container, the app must use `smtp.sendgrid.net`, and the API key must not be in the repository. How do you configure this?

## Answer
I would leave the non-secret default in `appsettings.json`, or put the production host in `appsettings.Production.json`, and override it in the container with the environment variable `Email__SmtpHost=smtp.sendgrid.net`; environment variables have higher precedence than JSON files, and the double underscore maps to the `:` separator. The API key would come from an environment variable such as `Email__ApiKey` set as a secret in the hosting platform, such as Render or Railway, never from a committed file; locally I would use `dotnet user-secrets`. The app reads it all through a validated `EmailOptions` class bound with the options pattern, with `ValidateOnStart` so a missing key fails at startup.

## Key points
- Later sources override earlier ones; environment variables beat JSON
- Double underscore for hierarchy
- Secrets from environment or secret store, user-secrets locally
- Options class with validation on start

## Why it matters
Configuration and secret handling are part of every deployment.

# Question: cfg-options
intent: Comparison
format: SingleChoice
difficulty: 2

## Prompt
A scoped service needs settings that can change while the app runs, picking up new values on each request. Which should it inject?

## Choices
- [ ] `IOptions<T>` :: It is read once and never reloads.
- [x] `IOptionsSnapshot<T>` :: It is scoped and recomputed per request, so it reflects updated configuration.
- [ ] A static copy of the configuration made at startup :: That never changes and is hard to test.

## Answer
`IOptionsSnapshot<T>` is scoped and re-reads configuration for each request. `IOptions<T>` is a singleton snapshot taken once; `IOptionsMonitor<T>` suits singletons that need change notifications.

## Key points
- IOptions: once
- IOptionsSnapshot: per request
- IOptionsMonitor: singleton with change notifications

## Why it matters
Tests detailed knowledge of the options pattern.
