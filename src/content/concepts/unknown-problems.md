---
summary: When an interviewer gives you an unfamiliar design problem, they want to see your process: clarify requirements, start with a simple design, then discuss trade-offs and how it would change at scale.
prerequisites: layered-architecture, data-modeling
related: approach-a-problem, api-design
---

# Lesson

"Design a URL shortener" or "how would you build a library booking system?" At fresher level nobody expects a perfect distributed system. They want to see **how you think through something unfamiliar**.

### 1. Clarify what is being asked

- Who are the users, and what are the main things they do?
- What is in scope for this conversation, and what is not?
- How big: ten users or ten million? How fast must it respond?
- Any hard constraints: must work offline, must keep data for years?

Write down two or three core use cases, such as "create a short link" and "visit a short link and be redirected".

### 2. Sketch a simple design that works

Start with the obvious architecture: a client, an API, a database. Name the main entities and endpoints:

```text
POST /api/links  { url }         → { code: "aZ3k9" }
GET  /{code}                      → 302 redirect to the original URL

Links(Id, Code UNIQUE, OriginalUrl, CreatedAt, ClickCount)
```

### 3. Walk through the main flows

Trace a request end to end. This often exposes gaps: how is the code generated? What if two users get the same code? What if the URL is malicious?

### 4. Discuss trade-offs and growth

Only now talk about scale: "Reads vastly outnumber writes, so I would cache popular codes." "Updating `ClickCount` on every visit creates write contention; I could record clicks asynchronously." Name each trade-off: simplicity against performance, consistency against speed.

### 5. Admit what you don't know

"I haven't used a message queue in production, but I understand it would decouple this step" is a fine answer. Bluffing is worse than honesty.

### Useful prompts to yourself

- What is the data, and how is it related?
- What is read most, what is written most?
- What happens when something fails halfway?
- What would I measure first if it got slow?

# Common mistakes

- Jumping to microservices, Kafka and Kubernetes for a problem that needs one API and one database.
- Not asking any clarifying questions.
- Designing in silence, or refusing to start because the problem is unfamiliar.
- Ignoring failure cases and security.

# In practice

The same process works on your first real tasks: understand the requirement, build the simplest version that works, then improve based on actual needs. Interviewers are checking whether you would be safe to give an open-ended task to.

# Question: up-url
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
Design a simple URL shortener. Walk through your approach.

## Answer
I would first clarify scope: users submit a long URL and get a short code; visiting the short URL redirects; maybe we count clicks; and I would ask about expected traffic and whether links expire. A simple design is an API with a database. `POST /api/links` validates the URL, generates a short unique code, for example from a random 6 to 8 character base-62 string with a unique index and a retry on collision, stores it, and returns the short URL. `GET /{code}` looks up the code and returns a redirect, or 404 if unknown. The table is `Links(Id, Code UNIQUE, OriginalUrl, CreatedAt, ExpiresAt NULL)`. For trade-offs: redirects are far more frequent than creations, so I would cache popular codes in memory or Redis; counting clicks on every redirect causes write contention, so I would record them asynchronously; and I would rate-limit creation and check URLs against malicious-site lists to prevent abuse.

## Key points
- Clarifies requirements and scale first
- Simple API plus database design with endpoints and table
- Explains code generation and uniqueness
- Discusses caching, write contention or abuse as trade-offs

## Why it matters
A classic open design question for checking structured thinking.

# Question: up-clarify
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
The interviewer says: "Design a system for booking meeting rooms." What are the first questions you would ask before designing anything?

## Answer
I would ask who uses it, for example all employees of one company or many companies, and roughly how many people and rooms. What the core actions are: searching for free rooms by time and capacity, booking, cancelling, maybe recurring bookings. What rules apply: can two bookings overlap, is there a maximum duration, can bookings be approved or overridden by admins? How users log in, perhaps via the company's existing accounts. Whether it needs integration with calendars like Outlook or Google, and whether notifications are needed. Then I would confirm which of these are in scope for this conversation, so I design the core booking flow first, especially preventing double bookings.

## Key points
- Who the users are and the scale
- Core use cases
- Business rules, especially overlaps
- Integrations and scope confirmation

## Why it matters
Asking good questions is the first thing interviewers evaluate in design rounds.
