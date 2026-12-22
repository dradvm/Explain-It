---
summary: Most web attacks work because the server trusts something it should not, such as an id in the URL, text from a user, or a cookie the browser sent by itself. Check every request on the server, treat input as data, and keep permissions small.
prerequisites: cookies-vs-tokens, authn-vs-authz
related: sql-injection, cors, identity-passwords, environments-secrets
---

# Lesson

One rule explains most of this lesson: **never trust the client**. A user can change the URL, the request body, the headers and all the JavaScript in their browser.

### The problems to know

| Problem | The mistake | The main defence |
|---|---|---|
| Broken access control | Not checking *whose* data it is | Check the owner on the server |
| XSS | Showing user text as HTML | Escape output, avoid raw HTML |
| CSRF | Trusting a cookie the browser sent by itself | `SameSite` cookies, anti-forgery token |
| SQL injection | Joining input into a query | Parameters |
| Leaked secrets | Keys in the code or the front end | Environment variables, rotation |

### Broken access control

This is first on the OWASP Top 10, a well-known list of web security risks. The user is logged in, but reads something that belongs to someone else:

```csharp
[Authorize]
[HttpGet("{id}")]
public async Task<IActionResult> Get(int id)
{
    // Bad: any logged-in user can read any order by changing the number
    // var order = await _db.Orders.FindAsync(id);

    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    var order = await _db.Orders.SingleOrDefaultAsync(o => o.Id == id && o.UserId == userId);
    return order is null ? NotFound() : Ok(order);
}
```

This type is called **IDOR** (insecure direct object reference). Returning 404 also avoids telling the attacker that the order exists. Hiding a button in React protects nothing, because the API can be called directly.

### XSS: cross-site scripting

An attacker stores text such as `<img src=x onerror="...">` in a comment. If your page shows it as HTML, the script runs in the browser of **every visitor**, with their permissions.

- React escapes values in `{comment}`, so they appear as plain text.
- `dangerouslySetInnerHTML` turns that protection off. If you must show rich text, clean it with a library such as DOMPurify.
- A **Content Security Policy** header limits which scripts may run. It is a second layer, not a replacement.
- An `HttpOnly` cookie cannot be read by the script, but the script can still send requests as the user.

### CSRF: cross-site request forgery

You are logged in to `shop.com`. Another site contains a hidden form that posts to `shop.com/account/email`. The browser adds your cookie by itself, so the request looks real.

- `SameSite=Lax` stops the cookie on cross-site POST requests.
- An **anti-forgery token** is a value the other site cannot know.
- Never change data with `GET`.
- An API that uses only an `Authorization` header is not open to CSRF, because the browser never adds that header by itself.

CORS is not a defence against CSRF. It controls who can **read** a response, and a simple form post is sent anyway.

### Uploads, errors and dependencies

- **Uploads**: limit size and type, choose the file name yourself, and store files outside the web folder.
- **Errors**: show a general message, and keep the stack trace in the log.
- **Dependencies**: run `npm audit` and `dotnet list package --vulnerable`, or let a bot such as Dependabot do it.
- **Login**: limit the number of attempts, and give the same message for a wrong email and a wrong password.

# Common mistakes

- Validating only in the front end.
- Using `[Authorize]` and forgetting to check the owner.
- Taking the user id or the price from the request body.
- Believing that HTTPS or a JWT prevents XSS or access control bugs.
- Inventing your own encryption or password hashing.

# In practice

For each endpoint ask three questions: who may call this, whose data is it, and what happens if the input is hostile? Asking them in code review finds more than any tool.

# Question: wsec-xss-csrf
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
What is the difference between XSS and CSRF, and how do you defend against each?

## Answer
In XSS the attacker's script runs inside my site, usually because I showed user input as HTML. It can do anything the user can do on the page. I prevent it by escaping output, which React does by default, by avoiding `dangerouslySetInnerHTML` or cleaning the HTML first, and by adding a Content Security Policy as a second layer. In CSRF the attacker never runs code on my site. Another site makes the user's browser send a request to mine, and the browser adds the login cookie by itself. I prevent it with `SameSite` cookies and anti-forgery tokens, and I never change data with GET. An API that uses only an `Authorization` header is not open to CSRF. XSS is worse, because a script on my own page can also read the anti-forgery token.

## Key points
- XSS: the attacker's code runs in my page
- CSRF: my user's browser sends a request they did not intend
- XSS defence: escape or clean output, CSP
- CSRF defence: SameSite, anti-forgery token, no changes with GET
- XSS defeats CSRF protection

## Mistakes
- Saying that CORS prevents CSRF

## Why it matters
The most common web security question, and the two are often mixed up.

# Question: wsec-idor
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
What is the security problem here, and how do you fix it?

```csharp
[Authorize]
[HttpGet("invoices/{id}")]
public async Task<IActionResult> Get(int id)
{
    var invoice = await _db.Invoices.FindAsync(id);
    return invoice is null ? NotFound() : Ok(invoice);
}
```

## Answer
`[Authorize]` checks only that someone is logged in, not that the invoice is theirs. Any user can change the number in the URL and read other people's invoices. This is broken access control, often called IDOR. I would take the user id from the validated token or cookie, not from the request, and put it in the query: `SingleOrDefaultAsync(i => i.Id == id && i.UserId == userId)`. If nothing is found I return 404, which does not reveal whether the invoice exists. Staff who may see everything need a separate role or policy. Random ids such as GUIDs make guessing harder, but they do not replace the check. I would also add an integration test where user A asks for user B's invoice, and return a DTO instead of the entity, so no internal fields leak.

## Key points
- Logged in does not mean allowed
- Filter by the owner taken from the token
- Return 404
- Unguessable ids are not a defence
- A test with two users

## Why it matters
A very common real vulnerability, and it looks like perfectly normal code.

# Question: wsec-price
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
The checkout page sends `{ "productId": 7, "quantity": 1, "price": 450000 }` to the API, and the API creates the order with that price. What is the right fix?

## Choices
- [ ] Hide the price field in the HTML form :: The user can still see and change the request in DevTools.
- [ ] Check in React that the price was not changed :: Code in the browser is under the user's control, including the check.
- [x] Send only the product and quantity, and read the price from the database on the server :: Right. The server decides everything that matters.

## Answer
Anything sent by the browser can be changed. The client may say *what* the user wants, but the server must decide the price, the discount, the user id and the permissions from its own data. The quantity also needs checking: it must be a positive number.

## Key points
- The client can change any request
- The server looks up the price
- Validate what remains, such as the quantity

## Why it matters
A simple case of the rule behind most web security.
