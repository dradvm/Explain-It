---
summary: After login, the server must recognise the user on every later request. Session cookies keep the state on the server; tokens such as JWTs carry signed claims the server can verify without a lookup. Each has different storage and security trade-offs.
prerequisites: http-request-lifecycle
related: authn-vs-authz, cors, web-security
---

# Lesson

HTTP is stateless, so after you log in, every following request must prove who you are. There are two common approaches.

### Session cookies

1. The user logs in; the server creates a **session** (stored in memory, a database or Redis) and gives it a random ID.
2. The server sends `Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax`.
3. The browser automatically sends the cookie with every request to that site; the server looks up the session.

- Logging out or revoking access is easy: delete the session.
- Needs shared session storage when there are several servers.
- Because the browser sends cookies automatically, you must defend against **CSRF** (`SameSite` cookies and anti-forgery tokens).

### Tokens (JWT)

1. The user logs in; the server returns a signed **JWT** (JSON Web Token).
2. The client sends it on each request: `Authorization: Bearer eyJhbGciOi...`
3. The server verifies the **signature** and expiry, then reads the claims; no database lookup needed.

A JWT has three base64url parts: header, payload (claims such as user ID, roles, expiry) and signature. The payload is **encoded, not encrypted**: anyone can read it. The signature only proves it has not been changed.

- Stateless and easy to use across services and mobile apps.
- Hard to revoke before expiry, so access tokens are kept short-lived (minutes) with a **refresh token** to get new ones.
- If stored in `localStorage`, any XSS script can steal it.

### Cookie flags to know

- `HttpOnly`: JavaScript cannot read the cookie, which limits XSS damage.
- `Secure`: only sent over HTTPS.
- `SameSite=Lax/Strict`: not sent on most cross-site requests, which mitigates CSRF.

### Which to use

For a browser app talking to its own back end, an `HttpOnly` cookie (holding a session ID or a token) is generally the safer default. Bearer tokens suit mobile apps, third-party clients and service-to-service calls. Cookies and JWTs are not really opposites: a cookie is a storage and transport mechanism, a JWT is a token format, and a JWT can be stored in a cookie.

# Common mistakes

- Putting sensitive data in a JWT payload, believing it is encrypted.
- Long-lived JWTs with no way to revoke them.
- Storing tokens in `localStorage` without considering XSS.
- Treating "cookie vs JWT" as storage vs format confusion.

# In practice

ASP.NET Core supports both: cookie authentication for server-rendered or same-site apps, and JWT bearer authentication for APIs. Whichever you use, serve everything over HTTPS and keep secrets for signing tokens out of source control.

# Question: cvt-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Compare session-cookie authentication with JWT-based authentication.

## Answer
With session cookies, the server stores session data and sends the browser a random session ID in a cookie, which the browser sends automatically with each request; the server looks the session up. Revoking is easy, since the server deletes the session, but it needs shared session storage across servers and CSRF protection because cookies are sent automatically. With JWTs, the server issues a signed token containing claims like the user ID, roles and expiry; the client sends it, usually in an `Authorization: Bearer` header, and the server verifies the signature without a lookup. That is stateless and works well for mobile and multiple services, but tokens are hard to revoke before they expire, so access tokens are short-lived with refresh tokens, and storing them in `localStorage` exposes them to XSS. The payload is readable by anyone, so it must not contain secrets.

## Key points
- Session: state on server, ID in cookie, easy revoke
- Cookie sent automatically: needs CSRF protection
- JWT: signed claims, verified without lookup
- JWT revocation is hard: short expiry plus refresh token
- JWT payload is readable, storage and XSS concerns

## Why it matters
Authentication design comes up in almost every web interview.

# Question: cvt-jwt-payload
intent: Conceptual
format: SingleChoice
difficulty: 2
parent: cvt-compare

## Prompt
A developer puts a user's password hash and national ID number in the JWT payload, reasoning that "JWTs are secure". What is wrong?

## Choices
- [ ] Nothing, because the token is signed :: Signing proves integrity; it does not hide the contents.
- [x] The payload is only base64url-encoded, so anyone holding the token can read it :: Right. Sensitive data must never go in the payload.
- [ ] JWTs cannot contain numbers :: Claims can hold numbers, strings and more.

## Answer
A standard JWT payload is base64url-encoded, not encrypted, so anyone who sees the token can decode and read it. The signature only proves the token has not been altered. Keep only non-sensitive identifiers and claims in it.

## Key points
- Encoded, not encrypted
- Signature gives integrity, not confidentiality

## Why it matters
A frequent and dangerous misconception.
