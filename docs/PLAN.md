# Fresher IT Interview Prep Platform: Planning Proposal

> **Status:** Draft plan, awaiting review/approval. No implementation has started.
> **Created:** 2026-12-20
> **Rule:** Do not start implementing without a separate, explicit instruction. Resolve the open questions in §11 first.

---

## 1. Project understanding and assumptions

**Understanding:** a structured learning and practice platform that trains a fresher to *understand and explain* software engineering, not to memorize facts. React, ASP.NET Core and SQL are the setting for the questions, not the point of them.

**Assumptions** (each is open for review in §11):

| # | Assumption | Why it matters |
|---|---|---|
| A1 | The owner is the only content author at first. Learners only read and practice. | No admin interface, roles or moderation in the MVP. |
| A2 | Content is in **one language** (assumed English, C# code examples). | Avoids building multi-language support. |
| A3 | Multiple learner accounts, small scale (tens to hundreds of users). | One server, one database is enough. |
| A4 | No AI and no automatic grading of free-text answers. | Learners rate their own answers against a list of key points. |
| A5 | No in-browser code execution in the MVP. | Sandboxing user code is a project of its own. |
| A6 | Built with React + ASP.NET Core + SQL; building it is itself practice in the stack. | Stack choice is fixed, not open. |

---

## 2. Product vision and objectives

**Vision:** *"Practice thinking like an engineer, and practice explaining it the way an interviewer wants to hear it."*

**Objectives**
1. Cover the fresher interview syllabus as a **map of connected concepts**, not a flat list of questions.
2. Practice every concept through **several interviewer angles**: explain, apply, read code, debug, compare, design, scenario, follow-up.
3. Make reasoning visible: every answer shows **key points**, **common mistakes** and the **"why"**.
4. Bring weak areas back for practice until the learner can explain them confidently.
5. Keep content easy to maintain as it grows to 1,000+ questions.

**Not:** a LeetCode clone, a quiz game, a video course platform, or a job board.

---

## 3. Target audience and learning principles

**Primary user:** final-year students, bootcamp graduates and career switchers applying for fresher .NET/React roles. They know some syntax but have gaps in fundamentals and struggle to explain *why*.

| Principle | Product rule |
|---|---|
| Try before you see the answer | Answer stays hidden until the learner writes something or chooses to reveal it. |
| Explain, don't just recognize | Most questions are open-ended. Multiple-choice only where one answer is objectively right (e.g. predicting code output). |
| Judge yourself against criteria | After revealing, the learner checks off key points covered, then rates *Missed / Partial / Solid*. |
| Depth through follow-ups | Questions can be chained: "What is DI?" → "Why not just use `new`?" → "Which lifetime here?". |
| Spaced review | Missed/Partial questions come back later in the review queue. |
| Concepts before frameworks | React/ASP.NET questions link back to the underlying fundamental (e.g. `useEffect` cleanup → resource lifetime and side effects). |

---

## 4. Knowledge architecture

### 4.1 Hierarchy: three levels, never deeper

```
Domain  →  Topic  →  Concept  →  (Questions)
e.g. OOP → Polymorphism → Method overriding vs overloading → 6 questions
```

**Why:** two levels makes topics too big; four or more makes placement ambiguous and the tree inconsistent. Anything finer than a concept is handled with **tags**.

### 4.2 Domains and target share of content

| Priority | Domain | Example topics | Target share |
|---|---|---|---|
| **A** | 1. Programming Fundamentals | Types and memory, value vs reference, control flow, functions, exceptions, async, concurrency basics, clean code, debugging | ~20% |
| **A** | 2. OOP and Design Principles | 4 pillars, interfaces vs abstract classes, composition vs inheritance, SOLID (beginner level) | ~12% |
| **A** | 3. Data Structures and Algorithms | Arrays/lists, hash maps, stacks/queues, basic trees, sorting/searching, Big-O, problem-solving approach | ~15% |
| **B** | 4. Software Design and Architecture | Separation of concerns, coupling/cohesion, DI, layered architecture, basic patterns, API design, data modeling, trade-offs, approaching unknown problems | ~15% |
| **C** | 5. C# and .NET | Language features in depth, LINQ, async/await internals, GC basics, collections | ~10% |
| **C** | 6. ASP.NET Core | Request pipeline, middleware, DI container, controllers/minimal APIs, model binding/validation, EF Core, authn/authz | ~8% |
| **C** | 7. React and Frontend | Components, props/state, rendering, hooks, state management, component communication, API integration, project structure | ~8% |
| **D** | 8. Databases and SQL | Relational model, joins, indexes, normalization, transactions | ~6% |
| **D** | 9. Web, HTTP and REST | HTTP lifecycle, status codes, REST principles, cookies/sessions/tokens | ~4% |
| **D** | 10. Engineering Practices | Git, unit vs integration testing, troubleshooting | ~2% |

A + B ≈ 62%. **Target shares are enforced by the content health report (§7.4)**, otherwise trivia drifts upward.

### 4.3 Difficulty: three levels with written definitions

| Level | Name | The candidate can… | Typical question types |
|---|---|---|---|
| 1 | **Foundation** | Explain the concept correctly in their own words with a simple example | Conceptual, simple code output |
| 2 | **Applied** | Use it on a small problem, read code that uses it, find a bug | Practical, code analysis, debugging |
| 3 | **Reasoning** | Compare alternatives, justify a choice, handle "what if requirements change" | Comparison, design, scenario, deep follow-ups |

**Why three, not five:** fine-grained levels can't be applied consistently by one author. Levels are defined by *what the candidate does*, which is checkable. Anything beyond level 3 is out of scope for freshers and should not be written.

### 4.4 Question classification: two independent axes

- **Intent** (what the interviewer checks): `Conceptual | Application | CodeAnalysis | Debugging | Design | Comparison | Scenario`
- **Format** (how the UI handles the answer): `OpenEnded` (self-assessed) | `SingleChoice` | `PredictOutput`

**Follow-up is not a third axis**: a follow-up is a question with a *parent question*. Any intent can be a follow-up.

**Why separate:** intent drives learning value and coverage reports; format drives the UI component. Combining them into one "type" means every new combination needs new handling.

### 4.5 Relationships between concepts

- **Prerequisite** links (sparse, only "you really need X before Y"). E.g. *Reference types* → *Shallow vs deep copy*.
- **Related** links (both ways, "see also"). E.g. *Coupling* ↔ *Dependency Injection*.
- **Tags** cut across the hierarchy: `memory`, `performance`, `common-mistake`…

**Rule:** prerequisites must never form a loop (importer checks this). Keep links sparse; dense webs are unmaintainable.

### 4.6 Recommended learning order

1. Programming Fundamentals → OOP
2. DSA, in parallel with C# and .NET
3. Software Design (depends on OOP)
4. Web/HTTP and SQL
5. ASP.NET Core (depends on DI, HTTP, SQL); React (depends on Fundamentals, HTTP)
6. Engineering Practices, spread throughout

Within each domain: level 1 → 2 → 3. The order is a **suggestion, not a lock** (freshers often prepare for a specific interview next week).

---

## 5. Functional requirements and feature breakdown

### 5.1 Main user journeys
1. **Structured study:** knowledge map → domain → topic → concept page (short lesson) → practice that concept's questions.
2. **Focused practice:** choose domain(s), difficulty, intent → a session of N questions.
3. **Review:** open the review queue → work through due questions.
4. **Mock interview:** timed mixed set with follow-ups, nothing revealed until the end → results summary.
5. **Track progress:** coverage by domain + weakest concepts.

### 5.2 Features

| Feature | Educational purpose | MVP? |
|---|---|---|
| Knowledge map browsing | Shows the shape of the syllabus and where the learner is | ✅ |
| Concept page (lesson + examples + linked questions + prerequisite/related links) | Understand first, then practice | ✅ |
| Practice session, open-ended: write → reveal → check key points → self-rate | Trains explaining, not recognizing | ✅ |
| PredictOutput and SingleChoice formats | Objective checks for code reading | ✅ |
| Follow-up chains, offered after the parent answer is revealed | Builds the depth interviewers dig for | ✅ |
| Filter by domain, difficulty, intent | Targeted preparation | ✅ |
| Accounts + attempt history | Progress belongs to the person | ✅ |
| Review queue (Leitner spaced repetition) | Weak spots return until fixed | ✅ |
| Progress dashboard (coverage + weakest concepts) | Shows where to study next | ✅ |
| Mock interview mode | Simulates interview pressure, mixed topics | Phase 4 |
| Full-text search | Fast lookup before an interview | Phase 4 |
| Personal notes and bookmarks per question | Learner's own explanation aids memory | Phase 4 |
| In-browser content editor / admin UI | Only when someone else authors content | Future |
| In-browser code runner | Real coding practice; sandboxing is expensive | Future |
| AI feedback on answers | Optional, not assumed | Future |

**Deliberately excluded:** gamification (streaks, badges, leaderboards), social features, comments, certificates. None improves understanding; gamification rewards volume over depth.

### 5.3 Non-functional requirements
- **Readability first:** good typography, syntax-highlighted code, comfortable on laptop, usable on mobile for reading/review.
- **Performance:** content pages load fast; content rarely changes, so cache aggressively.
- **Content safety:** editing/reordering content must **never wipe user progress** (stable slugs, §7.2).
- **Security:** hashed passwords (ASP.NET Core Identity), HTTP-only cookies, all input validated at the API.
- **Maintainability:** one developer understands the whole codebase; simple, conventional structure.
- **Cost:** runs on one small host for little or no money.

---

## 6. Proposed application architecture

### 6.1 Overall shape: one deployable app
```
Browser (React SPA) ──same origin──> ASP.NET Core (API + serves built SPA) ──> SQL database
                                            ▲
                       content/*.md (git) ──┘ imported by the content importer
```
**Why:** one server, one deploy, no CORS setup, cookie auth just works. Splitting brings no benefit at this scale.

### 6.2 Backend (ASP.NET Core)
- **One API project + one test project**, organized by **feature folders**: `Content`, `Practice`, `Review`, `Progress`, `Auth`, `Import`.
- **EF Core used directly in feature services.** **No** repository layer over EF, **no** MediatR/CQRS, **no** four-project Clean Architecture.
  - *Why:* `DbContext` already is a repository/unit of work; extra layers triple files without value. Trade-off: code is tied to EF, acceptable since EF won't be swapped. If one feature grows complex, add a boundary to that feature only.
- **Controllers vs minimal APIs:** pick one, stay consistent. Recommendation: **controllers** (fresher interviews ask about them, so the project doubles as practice).
- **Validation** at the API boundary (data annotations or FluentValidation); errors returned as ProblemDetails.
- **Content importer:** a console command (or dev startup task) that reads Markdown files, validates, and upserts into the database.

### 6.3 Frontend (React)
- **Vite + React + TypeScript** (TS catches API/content shape mismatches early).
- **React Router** for pages. **TanStack Query** for server data (caching, loading, error states; removes the main reason for Redux). **Local component state** for the rest. **No global state library.**
- **Markdown rendering** with syntax highlighting (all content is Markdown).
- **Feature folders** mirroring the backend: `features/content`, `features/practice`, `features/review`, `features/progress`, `features/auth`, plus `shared/` UI components.
- One styling approach (CSS Modules or Tailwind), chosen once.

### 6.4 API strategy
- REST + JSON, documented with built-in OpenAPI. Optionally generate a typed client so frontend/backend contracts can't drift.
- Resource groups:
  - **Content:** read-only, cacheable (domains, topics, concept pages, questions).
  - **Practice:** submit an attempt, fetch next question in a session.
  - **Review:** due questions.
  - **Progress:** summaries.
  - **Auth.**
- **Answers are not sent until the learner reveals them** (separate request), keeping "try before you see" honest (dev tools can still bypass it).

### 6.5 Authentication
- **ASP.NET Core Identity with cookie auth**, same origin.
  - *Why not JWT:* JWT in localStorage is easier to steal and needs refresh-token logic. Same-origin cookies are simpler and safer here.
- Content browsable **without login**; login needed only to save progress.
- No roles in the MVP (content arrives via git, not an admin UI).

### 6.6 Database
- **SQL Server** (LocalDB or Docker in dev): fits the .NET path and the local job market. PostgreSQL works equally well if hosting cost decides (§11).
- EF Core migrations; one database.

---

## 7. Core data model and content management

### 7.1 Entities

| Entity | Key fields | Notes |
|---|---|---|
| **Domain** | slug, title, priority, order | Fixed set of ~10 |
| **Topic** | slug, domain, title, order | |
| **Concept** | slug, topic, title, lesson (Markdown), order | Lesson includes explanations and code examples |
| **ConceptLink** | from, to, kind (`Prerequisite`/`Related`) | One table for both link kinds |
| **Question** | slug, concept, intent, format, difficulty, prompt (md), answer (md), keyPoints (list), commonMistakes (md), parentQuestion?, order, status (draft/published/archived) | **One table for every question type** |
| **QuestionChoice** | question, text, isCorrect, explanation | Only for SingleChoice/PredictOutput |
| **Tag** / **QuestionTag** | | Cross-cutting labels |
| **User** | Identity tables | |
| **Attempt** | user, question, rating (Missed/Partial/Solid), keyPointsHit, selectedChoice?, answerText?, timestamp | **Append-only**; history is the source of truth |
| **ReviewState** | user, question, box (1–5), dueAt | Stored summary derived from attempts; rebuildable |
| *(Phase 4)* MockSession, MockSessionItem, Note, Bookmark | | |

**Multiple formats without a complex model:** one Question table for every format. Code snippets live in the Markdown prompt. Choices in an optional child table. Follow-ups are a parent link. One table per question type would multiply tables and complicate every query.

**Key points stored as a list** (JSON column or child table), not embedded in answer text: enables the "check what you covered" checklist and a measurable completeness signal.

### 7.2 Content management: content stored as code

- Each concept and question is a **Markdown file with a metadata header**, in git under `content/<domain>/<topic>/…`.
- **Every item has a stable slug that is never reused.** Importer **upserts by slug**, so fixing a typo or moving a question keeps all user attempts attached.
- **Importer validates everything** and fails loudly on:
  - missing required fields
  - unknown intent / format / difficulty
  - a follow-up whose parent doesn't exist
  - loops in prerequisites
  - duplicate slugs
  - choice questions without exactly one correct choice
- **Removing a question** = set status to archived, never delete (preserves attempt history).

**Why files instead of an admin UI in the MVP:** free version history, diffs, review and backups via git; write content in your editor; saves weeks of form-building. Trade-off: only someone with repo access can author (fine under A1).

### 7.3 Authoring template (per question)

- Prompt
- Model answer, written as an interviewer wants to hear it
- Key points: 3–5 bullets
- Common mistakes
- "Why it matters" line
- Optional follow-up slugs

A consistent template is the cheapest way to keep quality consistent across hundreds of questions.

### 7.4 Content health report

A command that prints:
- Questions per domain vs target share (§4.2)
- Intent and difficulty distribution per domain
- Concepts with fewer than 3 questions
- Concepts that have only Conceptual questions

This is the main **guard against trivia drift and inconsistency**.

---

## 8. UI/UX and screen structure

**Navigation:** top bar **Learn · Practice · Review · Progress** + account.

| Screen | Contents | Design priority |
|---|---|---|
| **Home** | "Continue where you left off", reviews due, 3 weakest concepts | One obvious next action |
| **Learn: Knowledge map** | Domains with their topics and coverage bars | Whole syllabus at a glance |
| **Concept page** | Lesson (~70-char column), code examples, prerequisite/related links, question list with status | Comfortable long reading |
| **Practice setup** | Filters: domains, difficulty, intent, count | Two clicks to start |
| **Question screen** | Prompt → answer box → *Reveal* → model answer, key-point checklist, common mistakes → self-rate → "Follow-up question" or *Next* | **Distraction-free**; keyboard shortcuts for reveal/rate/next |
| **Review** | Same question screen, fed by due questions | |
| **Progress** | Coverage by domain, rating trends, weakest concepts, recent history | Actionable, not vanity metrics |
| *(Phase 4)* **Mock interview** | Timer, sequential questions, follow-ups, reveal only on final review screen | |
| **Auth** | Sign in / register | |

**Principles:** content over chrome; code blocks scroll horizontally on mobile (no wrapping); every question links back to its concept page (a wrong answer is one click from the explanation).

---

## 9. MVP definition

**MVP is complete when a learner can:**
1. Browse the knowledge map and read concept pages without logging in.
2. Create an account and log in.
3. Run a filtered practice session in all three formats, including follow-up chains.
4. Self-rate answers, with every attempt saved.
5. Work through a review queue driven by those ratings.
6. See coverage and weak concepts on a progress page.

**Content required for MVP:**
- **≥150 good questions** across Fundamentals, OOP, DSA and Software Design, plus a small sample from C#, ASP.NET and React to prove those domains work.
- Every intent and every difficulty level represented.

**Why content quantity is part of the MVP:** a polished platform with 20 questions is useless; a plain one with 150 excellent questions is already worth using.

**Not in MVP:** mock interviews, search, notes, admin UI, code runner, AI.

---

## 10. Phased development roadmap

### Phase 0: Content foundation (before any code)
- **Objective:** validate the knowledge model while it's cheap to change.
- **Scope:** finalize domain/topic list; write difficulty rubric; write authoring template; hand-write ~40 questions across 2 domains.
- **Dependencies:** none.
- **Deliverables:** taxonomy document, rubric, template, pilot content as Markdown files.
- **Decisions:** content language, exact metadata fields, slug convention.
- **Acceptance:** every pilot question fits the template without awkward exceptions; every intent appears at least once; two same-level questions feel equally hard when reread a week later.

### Phase 1: Skeleton and read-only content
- **Objective:** content flows files → database → screen.
- **Scope:** solution structure; DB + migrations for content entities; importer with validation; content API; React knowledge map, concept page, question view with reveal (no saving); single deployable app running locally.
- **Dependencies:** Phase 0.
- **Deliverables:** pilot content browsable in the app.
- **Decisions:** controllers vs minimal APIs, styling approach, Markdown/highlighting library, database choice.
- **Acceptance:** re-import after editing updates in place; invalid content stops import with a clear error; concept pages render code correctly.

### Phase 2: Accounts and practice
- **Objective:** real practice loop with saved history.
- **Scope:** Identity with cookie auth; practice setup and filters; session flow for all three formats; follow-up chains; attempt saving; answers revealed via separate request.
- **Dependencies:** Phase 1.
- **Deliverables:** logged-in user can practice; history saved.
- **Decisions:** session building (server vs client); whether to store answer text (privacy vs later-review value).
- **Acceptance:** attempts survive logout/login; choice questions scored correctly; follow-ups appear only after parent reveal; integration tests cover attempt endpoints.

### Phase 3: Review and progress → **MVP release**
- **Objective:** close the learning loop.
- **Scope:**
  - Leitner scheduling: Missed → box 1; Partial → same box; Solid → up one box; fixed interval per box (e.g. 1, 3, 7, 14, 30 days).
  - Review queue, progress page, home screen.
  - Content health report.
  - Deploy to one host.
  - Fill content to ≥150 questions.
- **Dependencies:** Phase 2.
- **Deliverables:** public or shared MVP.
- **Decisions:** Leitner intervals; progress measured per concept or per question.
- **Acceptance:** scheduling logic unit-tested; due items appear on the right date; domain shares within ~±5% of targets; ≥5 real freshers try it and their confusion points are recorded.

### Phase 4: Interview realism (post-MVP)
- Mock interview mode, search, notes and bookmarks.
- **Prioritize by Phase 3 tester feedback**, not by this list.

### Phase 5: Future (only if justified)
- Admin authoring UI (only when a second author joins)
- Code runner
- Optional AI feedback
- Multi-language content

---

## 11. Risks, trade-offs and open questions

### Risks

| Risk | Mitigation |
|---|---|
| Poorly structured learning content | Three-level hierarchy, sparse links, Phase 0 pilot before code |
| Overcomplicated architecture | One deployable app, one API project, EF used directly, no global state library; add a layer only for a concrete pain |
| Question quality drops as content grows | Required template, importer validation, "why it matters" line, draft/published status; reread drafts days later before publishing |
| Difficulty drift | Levels defined by what the candidate does (§4.3); health report shows distributions; recalibrate each domain at 30+ questions |
| Scope creep | Every feature names its learning purpose (§5.2); Future list is a parking lot, not a backlog |
| Too much React/ASP.NET trivia | Target shares + health report; tech questions must link to an underlying concept; rule: "if the answer is just an API name, rewrite or delete the question" |
| Inflated self-rating | Key-point checklist makes rating concrete; progress page shows key-point coverage, not just ratings |
| Content-writing bottleneck (the real risk) | Content work planned into every phase; MVP has a minimum content requirement; platform kept small so writing time stays available |

### Main trade-offs
- **Self-assessment instead of auto-grading:** honest and cheap, depends on learner honesty. Acceptable: goal is learning, not certification.
- **Content as files instead of admin UI:** much faster, versioned for free; single author only.
- **Cookies instead of JWT:** simpler and safer; tied to same-origin. A future mobile app would need token auth added.
- **No code runner:** coding exercises = "write it, then compare with reference solution + key points".

### Open questions (each changes the plan)
1. **Content language:** English, Vietnamese, or Vietnamese explanations with English terms? (Affects A2 and the template.)
2. **Audience:** personal tool only, or public for other freshers? If personal, accounts could be dropped from the MVP.
3. **Who writes content**, and is there existing material/question banks to import?
4. **Hosting and budget:** decides SQL Server vs PostgreSQL and where it runs.
5. **Saving answer text:** keep what learners type (useful for review) or discard (privacy, smaller DB)?

---

## 12. Recommended implementation order

1. Write taxonomy, difficulty rubric, authoring template.
2. Write pilot content (~40 questions); revise template based on it.
3. Set up solution structure and the single deployable app.
4. Content entities, migrations, importer with validation.
5. Content API, then React knowledge map and concept pages.
6. Question screen with reveal (read-only).
7. Identity with cookie auth.
8. Attempt saving and practice sessions (all three formats).
9. Follow-up chains.
10. Leitner scheduling (unit-tested), then review queue.
11. Progress page and home screen.
12. Content health report; fill content to 150+ questions.
13. Deploy and test with 5+ real freshers.
14. Decide Phase 4 priorities from their feedback.

Content writing (steps 2 and 12) runs alongside every code step: content is the product.

---

## Notes
- Not yet covered: hosting cost estimates, detailed endpoint list, per-screen wireframes (all depend on §11 answers).
- Biggest risk: time to write content, not the code.
