---
summary: Almost every fresher interview asks you to walk through a project. A strong answer covers the problem, your role, the architecture, one hard problem you solved, and what you would do differently, in about two minutes, and survives follow-up questions.
related: deploy-fullstack, layered-architecture, approach-a-problem, unknown-problems, introduce-yourself, behavioral-questions
---

# Lesson

"Tell me about a project you built" is often the longest part of a fresher interview. Interviewers use it to judge what you actually did, how deeply you understand it, and how you communicate. Prepare it like a short talk.

### A structure that works

1. **The problem (1–2 sentences):** what it does and for whom. "A web app for our university club to manage event registrations; before, we used spreadsheets and messages."
2. **Your role:** solo, or which part in a team. Be precise and honest: "I built the ASP.NET Core API and the database; a teammate built the React front end."
3. **Architecture and tech choices:** the main pieces and *why*. "React front end, ASP.NET Core Web API, PostgreSQL with EF Core, JWT authentication; the front end is on Vercel and the API on Render."
4. **One hard problem:** what went wrong, how you investigated, what you did. "Two users could register for the last spot at once; I found it while testing and fixed it with a unique constraint and an atomic update."
5. **Results:** something concrete, such as users, a measured speed-up, a grade, or a feature you're proud of.
6. **What you'd improve:** shows reflection. "I'd add integration tests; I tested manually and missed a bug in the cancel flow."

Aim for about **two minutes**, then let them dig in.

### Expect follow-up questions

Interviewers will probe anything you mention:

- "Why PostgreSQL instead of MongoDB?"
- "How does your authentication work, step by step?"
- "What happens if two users do X at the same time?"
- "How would this handle ten times the users?"
- "Show me the code for that part."

Only mention technologies you can explain. If you used something by copying a tutorial, learn how it works before the interview.

### Tips

- Use "I" for what you did and "we" for the team, and be truthful about which is which.
- Have the code and, if possible, a running demo ready.
- Prepare two projects in case they want another.
- Know your numbers: how many tables, endpoints, users, lines of tests.
- It's fine to say "I don't know, but here's how I'd find out".

# Common mistakes

- Listing technologies without explaining the problem or your decisions.
- Claiming team work as your own, and being exposed by follow-up questions.
- Mentioning technologies you cannot explain.
- Talking for ten minutes without structure.
- Having no answer for "what would you do differently?".

# In practice

Write your project walkthrough down, say it out loud a few times, and have a friend ask follow-up questions. Then go through each concept on this map and ask, "where did I use this in my project?" Those connections make the strongest answers.

# Question: eyp-walkthrough
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
"Tell me about a project you're proud of." Draft your answer using the structure from the lesson.

## Answer
A strong answer follows this shape, filled with your own project: "I built a library booking web app for my faculty, where students reserve study rooms; before, it was handled by email and often double-booked. It was a two-person project; I built the ASP.NET Core Web API and the SQL Server database with EF Core, and my teammate built the React front end. We used JWT authentication with the university email domain. The hardest problem was preventing double bookings when two students booked the same slot at once: I reproduced it with parallel requests, then added a unique index on room and time slot and handled the constraint violation with a clear 409 response. About 300 students used it in the first semester. If I did it again, I would add automated integration tests from the start, because we found several bugs only after release."

## Key points
- Problem and who it is for
- Clear, honest personal role
- Architecture with reasons
- One concrete hard problem and how it was solved
- A result and a reflection on improvement

## Why it matters
The project walkthrough is often the most heavily weighted part of a fresher interview.

# Question: eyp-followup
intent: Scenario
format: OpenEnded
difficulty: 2
parent: eyp-walkthrough

## Prompt
The interviewer asks: "You mentioned JWT authentication. Walk me through exactly what happens from login to an authenticated API call in your project." How should you answer?

## Answer
Explain the actual flow concretely: the user submits email and password to a login endpoint; the server finds the user, verifies the password against the stored salted hash, for example with ASP.NET Core Identity's password hasher; if it is valid, the server creates a JWT containing claims such as the user ID and role, with an expiry, signs it with a secret key from configuration, and returns it. The front end stores it, ideally not somewhere exposed to XSS, and sends it in the `Authorization: Bearer` header on each request. On the API, the JWT bearer middleware validates the signature, issuer, audience and expiry, and fills `HttpContext.User`; `[Authorize]` and policies then decide access, returning 401 when the token is missing or invalid and 403 when permission is lacking. Then mention a limitation honestly, such as no refresh tokens, and how you would add them.

## Key points
- Login and password hash verification
- Token creation with claims, expiry and signing
- Client sends Bearer token
- Middleware validates and sets the user; 401 vs 403
- Honest limitation and improvement

## Why it matters
Follow-ups test whether you really understand what you built.
