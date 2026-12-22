---
summary: A GitHub Actions workflow is a YAML file that runs jobs on fresh machines when something happens in the repository. For most projects, one workflow that builds and tests the API and the web app on every pull request is enough.
prerequisites: ci-cd-basics
related: api-integration-tests, react-testing, environments-secrets
---

# Lesson

### The vocabulary

- **Workflow**: a YAML file in `.github/workflows/`.
- **Event**: what starts it, such as `push` or `pull_request`.
- **Job**: a set of steps on one **runner** (a fresh virtual machine). Jobs run in parallel unless one `needs` another.
- **Step**: a shell command (`run`) or a reusable **action** (`uses`).

### A workflow for a .NET API and a React app

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-dotnet@v6
        with:
          dotnet-version: 10.0.x
      - run: dotnet restore
      - run: dotnet build --no-restore -c Release
      - run: dotnet test --no-build -c Release

  web:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: web
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
          cache-dependency-path: web/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

A step fails when its command exits with a non-zero code, and that fails the job.

### Details worth explaining

- `npm ci`, not `npm install`: it installs exactly what the lock file says, and fails if the lock file and `package.json` disagree.
- **Caching** stores downloaded packages between runs. It makes a run faster and must never be needed for a correct result.
- Run on `push` to `main` as well as on `pull_request`: two pull requests can each pass alone and break together. Railway's *Wait for CI* also needs a workflow that runs on push.
- `permissions: contents: read` limits what the workflow's token can do if a step is compromised.

### Where does the deploy go?

With Vercel, Render or Railway you often need **no deploy job**. They watch the repository and build it themselves, so Actions only has to say "this commit is good". Write a deploy job when you need an order the platform cannot express. It usually calls a deploy hook, a secret URL that starts a deploy:

```yaml
  deploy:
    needs: [api, web]
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "$DEPLOY_HOOK"
        env:
          DEPLOY_HOOK: ${{ secrets.RENDER_DEPLOY_HOOK }}
```

If you do this, turn the platform's own auto-deploy off, or every commit deploys twice.

### Secrets

Store them in the repository's Actions secrets and read them with `${{ secrets.NAME }}`. GitHub masks them in logs, and does not pass them to workflows triggered by pull requests from forks.

# Common mistakes

- Writing tokens directly in the YAML file.
- Running tests only on `push` to `main`, when it is too late to stop the merge.
- Expecting files from one job to exist in another. Each job is a new machine; pass files with artifacts.
- Running a deploy job while the platform also auto-deploys.

# In practice

Start with the smallest workflow that runs your tests, then make it a required check in the branch protection settings. A workflow nobody has to pass is only decoration.

# Question: gha-explain
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Describe a GitHub Actions workflow you would set up for a repository with an ASP.NET Core API and a React app. When does it run, and what does it do?

## Answer
I would run it on every pull request and on pushes to `main`. It has two jobs that run in parallel on separate runners. The API job checks out the code, installs the .NET SDK, then restores, builds and runs `dotnet test`. The web job installs Node with an npm cache, runs `npm ci`, then lint, tests and the production build, which also type-checks. I would make both jobs required checks on `main`, so a pull request cannot merge while one is red. I would leave deployment to the hosting platforms: Vercel builds the front end, and Render deploys the API after the CI checks pass. Any tokens would be Actions secrets, never in the YAML.

## Key points
- Triggers: pull requests and pushes to main
- Restore, build and test for each app, in parallel jobs
- npm ci for reproducible installs
- Required checks block the merge
- Secrets stay out of the file

## Why it matters
Shows you have built a pipeline, not only heard of one.

# Question: gha-artifact
intent: Debugging
format: SingleChoice
difficulty: 2
parent: gha-explain

## Prompt
Job `build` runs `npm run build` and creates `dist/`. Job `check` has `needs: build` and fails with "dist: No such file or directory". Why?

## Choices
- [ ] `needs` starts both jobs at the same time :: `needs` does the opposite: `check` waits for `build` to finish.
- [ ] The cache expired between the jobs :: Nothing here put `dist/` in a cache, and a cache is not meant for passing results.
- [x] Each job runs on a fresh machine, so files are not shared unless you upload and download an artifact :: Right. Another fix is to do both steps in one job.

## Answer
Every job gets its own clean runner. `needs` controls only the order, not the file system. Either upload `dist/` as an artifact in the first job and download it in the second, or put both steps in the same job, which is simpler when they always run together.

## Key points
- A job is a fresh machine
- needs controls order only
- Share files with artifacts, or merge the jobs

## Why it matters
One of the first problems people meet when they split a pipeline.
