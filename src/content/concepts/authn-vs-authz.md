---
summary: Authentication answers "who are you?"; authorization answers "what are you allowed to do?". A failed authentication returns 401, a failed authorization 403. ASP.NET Core handles both through middleware, attributes and policies.
prerequisites: middleware-pipeline, cookies-vs-tokens
related: http-status-codes, api-design
---

# Lesson

- **Authentication (AuthN):** verifying identity. A login with a password, a cookie, a JWT or Google sign-in proves *who* the caller is.
- **Authorization (AuthZ):** deciding permissions. Given who you are, *may* you do this?

Authentication always comes first: you cannot decide what someone may do without knowing who they are.

### Status codes

- **401 Unauthorized:** not authenticated (no token, expired or invalid). The name is misleading; it really means "unauthenticated".
- **403 Forbidden:** authenticated, but not allowed.

### In ASP.NET Core

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(/* issuer, audience, signing key */);
builder.Services.AddAuthorization(options =>
    options.AddPolicy("CanRefund", p => p.RequireRole("Admin", "Support")));

app.UseAuthentication();   // who is calling? fills HttpContext.User
app.UseAuthorization();    // may they reach this endpoint?
```

```csharp
[Authorize]                         // any authenticated user
public class OrdersController : ControllerBase
{
    [HttpPost("{id}/refund")]
    [Authorize(Policy = "CanRefund")] // role-based through a policy
    public IActionResult Refund(int id) { /* ... */ }

    [AllowAnonymous]
    [HttpGet("public-stats")]
    public IActionResult Stats() { /* ... */ }
}
```

`UseAuthentication` must come before `UseAuthorization`.

### Kinds of authorization

- **Role-based:** "Admins can do X".
- **Claims or policy-based:** "users with the `department=finance` claim", "users over 18".
- **Resource-based:** "only the order's owner can view it". Attributes cannot know which order you mean, so check ownership in code, for example by filtering queries by the current user's ID.

### Passwords

Never store passwords in plain text or with a fast hash like MD5 or SHA-256. Use a slow, salted algorithm such as PBKDF2, bcrypt or Argon2. ASP.NET Core Identity does this for you.

# Common mistakes

- Using 401 and 403 interchangeably.
- Assuming `[Authorize]` alone protects data from other logged-in users.
- Putting `UseAuthorization` before `UseAuthentication`.
- Hiding admin buttons in the UI but not checking permissions on the server.
- Rolling your own password hashing.

# In practice

Most apps use ASP.NET Core Identity or an external identity provider for authentication, roles or policies for coarse permissions, and ownership checks in queries for per-record access. The server must enforce every rule; the UI only reflects them.

# Question: auth-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between authentication and authorization? Which HTTP status codes go with each?

## Answer
Authentication verifies who the caller is, for example by checking a password, a session cookie or a JWT. Authorization decides what that authenticated identity is allowed to do, such as whether this user may refund orders or view this particular record. Authentication happens first. When a request is not authenticated, because the token is missing, invalid or expired, the API returns 401 Unauthorized, which despite its name means unauthenticated. When the user is authenticated but lacks permission, it returns 403 Forbidden. In ASP.NET Core, `UseAuthentication` establishes the user and `UseAuthorization` with `[Authorize]` attributes and policies enforces permissions.

## Key points
- Authentication: who you are
- Authorization: what you may do
- 401 for unauthenticated, 403 for forbidden
- Order: authentication first

## Why it matters
A near-universal web interview question.

# Question: auth-status
intent: Application
format: SingleChoice
difficulty: 1
parent: auth-explain

## Prompt
A logged-in customer with a valid token calls `DELETE /api/products/5`, which requires the Admin role. What should the API return?

## Choices
- [ ] 401 Unauthorized :: The caller is authenticated; their identity is known.
- [x] 403 Forbidden :: Authenticated, but not permitted to perform this action.
- [ ] 404 Not Found :: The product exists; the issue is permission.

## Answer
403 Forbidden. The token is valid, so the user is authenticated; they simply do not have the Admin role required for this action. 401 is for missing or invalid credentials.

## Key points
- Valid identity, missing permission: 403

## Why it matters
Checks that the distinction is applied correctly.
