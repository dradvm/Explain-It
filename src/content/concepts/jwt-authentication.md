---
summary: With JWT authentication, the login endpoint verifies credentials and issues a signed, short-lived token; the API validates its signature, issuer, audience and expiry on every request. Refresh tokens renew access without asking for the password again.
prerequisites: authn-vs-authz, cookies-vs-tokens
related: identity-passwords, configuration-options, cors
---

# Lesson

### 1. Validate incoming tokens

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        var jwt = builder.Configuration.GetSection("Jwt");
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,  ValidIssuer = jwt["Issuer"],
            ValidateAudience = true, ValidAudience = jwt["Audience"],
            ValidateLifetime = true, ClockSkew = TimeSpan.FromSeconds(30),
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["SigningKey"]!)),
        };
    });
builder.Services.AddAuthorization();

app.UseAuthentication();
app.UseAuthorization();
```

The middleware reads `Authorization: Bearer <token>`, checks the **signature** (not tampered), **issuer** and **audience** (meant for this API), and **expiry**, then fills `HttpContext.User` with the token's claims. Invalid or missing tokens on `[Authorize]` endpoints get **401**.

### 2. Issue tokens at login

```csharp
[HttpPost("login"), AllowAnonymous]
public async Task<IActionResult> Login(LoginRequest req)
{
    var user = await _users.FindByEmailAsync(req.Email);
    if (user is null || !_hasher.Verify(user, req.Password))
        return Unauthorized();                                  // same answer for both cases

    var claims = new[]
    {
        new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new Claim(ClaimTypes.Role, user.Role),
    };
    var creds = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256);
    var token = new JwtSecurityToken(_issuer, _audience, claims,
        expires: DateTime.UtcNow.AddMinutes(15), signingCredentials: creds);

    return Ok(new { accessToken = new JwtSecurityTokenHandler().WriteToken(token) });
}
```

Reading the user later: `User.FindFirstValue(ClaimTypes.NameIdentifier)` (the `sub` claim, mapped by default).

### 3. Refresh tokens

Access tokens should be short-lived (minutes) because they cannot easily be revoked. A **refresh token** is a long random value stored server-side (hashed) with an expiry. When the access token expires, the client exchanges the refresh token for a new pair; the server **rotates** it (old one invalidated) and can revoke it on logout or theft.

### Security checklist

- The signing key is a long random secret from configuration, never in the repository.
- Keep claims minimal; the payload is readable by anyone.
- Return the same error for "unknown email" and "wrong password", and rate-limit the login endpoint.
- Always HTTPS. For browser apps, prefer an `HttpOnly` cookie over `localStorage` to limit XSS theft.
- Consider an identity provider (Entra ID, Auth0, Keycloak) or ASP.NET Core Identity instead of hand-rolling everything.

# Common mistakes

- Disabling issuer, audience or lifetime validation to "make it work".
- A short, hard-coded signing key in source control.
- Long-lived access tokens with no refresh or revocation strategy.
- Storing sensitive data in claims.
- Revealing whether an email exists through different login errors.

# In practice

Interviewers often ask you to walk through your project's auth flow end to end. Being able to describe the login, the token contents, what the middleware validates, how expiry is handled and where the key lives is exactly what they look for.

# Question: jwt-flow
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Explain how JWT authentication works in an ASP.NET Core API, from login to an authorized request.

## Answer
The client sends credentials to a login endpoint. The server looks up the user, verifies the password against the stored hash, and if valid creates a JWT containing a few claims such as the user ID and roles, plus issuer, audience and a short expiry, signed with a secret key from configuration. The client sends the token in the `Authorization: Bearer` header on later requests. The JWT bearer middleware, added with `AddAuthentication().AddJwtBearer` and `UseAuthentication`, validates the signature, issuer, audience and expiry; if valid it populates `HttpContext.User` with the claims. `UseAuthorization` and `[Authorize]` attributes or policies then decide access, returning 401 for a missing or invalid token and 403 for insufficient permissions. Because access tokens cannot easily be revoked, they are short-lived and renewed with refresh tokens stored and rotated on the server.

## Key points
- Login verifies password hash and issues a signed token
- Claims, issuer, audience, short expiry
- Bearer header on each request
- Middleware validates signature, issuer, audience, lifetime
- 401 vs 403; refresh tokens for renewal

## Why it matters
Almost every API project uses token auth; you will be asked to explain it.

# Question: jwt-validation
intent: Debugging
format: SingleChoice
difficulty: 2
parent: jwt-flow

## Prompt
A developer sets `ValidateLifetime = false` because tokens "kept expiring during testing". What is the consequence in production?

## Choices
- [ ] None, since the signature is still checked :: A valid signature on an old token still proves nothing about whether it should still be accepted.
- [x] Expired tokens are accepted forever, so a leaked token never stops working :: Right. Fix the testing setup or token lifetime, not the validation.
- [ ] Users are logged out immediately :: The opposite: tokens never expire.

## Answer
Without lifetime validation, any token ever issued remains valid indefinitely. A stolen token becomes a permanent key. Keep validation on and use refresh tokens or longer test lifetimes in development.

## Key points
- Expired tokens accepted
- Leaked tokens never expire

## Why it matters
Tests whether you understand what each validation protects.
