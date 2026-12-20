# Explain It

A static study site for fresher software engineering interviews, built from [docs/PLAN.md](docs/PLAN.md). Learners follow a subway-style roadmap through the syllabus. For each concept they read a short lesson, answer the questions in their own words, compare with a model answer, and rate themselves. Progress is saved in the browser's `localStorage`. There is no backend and no account.

## Run it

```powershell
npm install
npm run dev      # http://localhost:5173
npm test         # content validation + logic tests
npm run build    # type-check and build to dist/
npm run preview  # serve the production build
```

## Adding content

Each concept is one Markdown file in `src/content/concepts/<slug>.md`, and it must also be listed in `src/content/taxonomy.ts`. A concept listed in the taxonomy without a file shows on the map as "coming". Copy an existing file to start a new one. The format is:

```text
---
summary: One sentence shown under the title.
prerequisites: other-concept-slug        (optional, comma separated)
related: another-slug, third-slug        (optional)
---
# Lesson
# Common mistakes      (a "- " list)
# In practice
# Question: unique-question-slug
intent: Conceptual | Application | CodeAnalysis | Debugging | Design | Comparison | Scenario
format: OpenEnded | SingleChoice | PredictOutput
difficulty: 1 | 2 | 3
parent: another-question-slug             (optional: makes it a follow-up)
## Prompt
## Choices             (choice formats only: "- [x] right :: why", "- [ ] wrong :: why")
## Answer
## Key points          (a "- " list)
## Mistakes            (optional)
## Why it matters
```

Slugs are permanent. Saved progress is keyed by them, so rename a title freely but never change a slug once it is published. `npm test` fails on unknown intents, choice questions without exactly one correct answer, follow-ups whose parent is missing, links to unknown concepts, duplicate slugs, and loops in prerequisites.

## Deploy to Vercel

Import the repository in Vercel. It detects Vite: build command `npm run build`, output directory `dist`. Every push to `main` deploys again.

The build uses relative asset paths (`base: './'`) and hash URLs (`#/c/big-o`), so refreshing a page never returns a 404 and no rewrite rules are needed.

## Structure

```text
src/
  content/       taxonomy.ts (the roadmap), concepts/*.md, parse.ts, index.ts, types.ts
  components/    RoadMap, Home, ConceptView, Practice, Markdown + highlight, Icon
  progress.ts    localStorage progress store
  router.ts      hash routes
  styles/        tokens.css (colours, type), app.css
```
