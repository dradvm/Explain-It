---
summary: Passwords must be stored as slow, salted hashes, never encrypted or in plain text. ASP.NET Core Identity provides that plus users, roles, lockout, email confirmation and password reset, so you do not have to build account security yourself.
prerequisites: authn-vs-authz
related: jwt-authentication, sql-injection, logging
---

# Lesson

### How passwords must be stored

| Approach | Problem |
|---|---|
| Plain text | Anyone who reads the database, or a backup, has every password |
| Encryption | Reversible: whoever gets the key gets every password |
| Fast hash (MD5, SHA-256) | GPUs try billions of guesses per second; identical passwords give identical hashes |
| **Slow, salted hash (PBKDF2, bcrypt, Argon2)** | Each guess is deliberately expensive and every user's hash is unique |

A **salt** is random data stored with each hash, so two users with the password `123456` get different hashes and precomputed "rainbow tables" are useless. The **work factor** (iterations) makes each guess slow and can be raised as hardware gets faster.

To log in, the server hashes the submitted password with the stored salt and compares the result. It **never** needs to decrypt anything, and nobody, including admins, can see the password.

### ASP.NET Core Identity

```csharp
builder.Services.AddDbContext<AppDbContext>(...);
builder.Services.AddIdentityCore<AppUser>(o =>
    {
        o.Password.RequiredLength = 10;
        o.Lockout.MaxFailedAccessAttempts = 5;
        o.User.RequireUniqueEmail = true;
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>();
```

It gives you:

- `UserManager<TUser>`: create users, hash and verify passwords (PBKDF2 by default), manage roles and claims.
- `SignInManager<TUser>`: sign in with **lockout** after repeated failures.
- Email confirmation and password reset tokens, two-factor authentication.
- Database tables via EF Core.

You can issue cookies (default for web apps) or JWTs after signing in, and recent versions include ready-made API endpoints (`MapIdentityApi`).

### Other account-security basics

- Generic error messages: "Invalid email or password".
- Rate limiting and lockout against brute force.
- Password reset links that are single-use, short-lived and sent only to the registered email.
- Never log passwords or reset tokens.

### Or delegate it

For many products, an external identity provider (Microsoft Entra ID, Google, Auth0, Keycloak) handles sign-in, MFA and password storage entirely, and your API only validates tokens.

# Common mistakes

- Hashing passwords with MD5 or SHA-256, or encrypting them.
- Writing your own hashing scheme instead of using a vetted one.
- Emailing users their password or storing a "password hint".
- Different error messages that reveal which emails are registered.
- No lockout or rate limiting on login.

# In practice

You rarely write hashing code: you use Identity's `PasswordHasher` or an identity provider. What interviewers want is that you know why passwords are hashed and salted, why slow hashes matter, and that you would never store or log them.

# Question: idp-hash
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
How should an application store user passwords, and why not encrypt them or use SHA-256?

## Answer
Passwords should be stored as a slow, salted hash using an algorithm designed for passwords, such as PBKDF2, bcrypt or Argon2; ASP.NET Core Identity's password hasher does this. A random salt per user means identical passwords produce different hashes and precomputed tables are useless, and the high work factor makes each guess expensive. At login the server hashes the submitted password with the stored salt and compares. Encryption is reversible, so anyone who obtains the key can recover every password, and the application never needs the original password anyway. SHA-256 is a fast general-purpose hash, so attackers with GPUs can try billions of guesses per second against a leaked database.

## Key points
- Slow, salted password hash (PBKDF2, bcrypt, Argon2)
- Salt makes each hash unique
- Work factor slows guessing
- Encryption is reversible
- Fast hashes are easy to brute-force

## Why it matters
A fundamental security question asked across all backend roles.

# Question: idp-enumeration
intent: Scenario
format: SingleChoice
difficulty: 2

## Prompt
The login page shows "No account with this email" or "Incorrect password" depending on what failed. What is the security issue?

## Choices
- [ ] It is slower than a single message :: Performance is not the issue.
- [x] It lets attackers discover which emails are registered (account enumeration), making targeted attacks easier :: Use one generic message for both cases.
- [ ] It stores the password in plain text :: The messages do not reveal storage.

## Answer
Distinct messages allow account enumeration: an attacker can test a list of emails to find real accounts, then target them with password guessing or phishing. Show "Invalid email or password" for both, and apply the same thinking to registration and password reset flows.

## Key points
- Account enumeration
- One generic message

## Why it matters
A subtle but common security flaw.
