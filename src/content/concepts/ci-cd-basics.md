---
summary: Continuous integration builds and tests every change automatically. Continuous delivery keeps the result ready to release, and continuous deployment releases it without a manual step. Small, checked changes make releases boring.
prerequisites: unit-vs-integration, merge-vs-rebase
related: github-actions, release-rollback
---

# Lesson

### The problem it solves

Without automation, someone builds on their laptop, forgets a test, copies files to a server and hopes. CI/CD replaces that with a **pipeline**: the same steps, in the same order, for every change.

### Three terms people mix up

| Term | What is automated | Who decides to release |
|---|---|---|
| Continuous **integration** (CI) | Build, lint and test every push or pull request | Not about releasing |
| Continuous **delivery** | CI, plus a build that is always ready to release | A person clicks a button |
| Continuous **deployment** | Everything, up to production | Nobody: passing checks release it |

"CD" can mean either of the last two, so say which one you mean.

### A typical pipeline

```text
push to a branch
  -> CI: restore, lint, build, test          (fails? fix before merging)
  -> pull request: review + preview URL
  -> merge to main
  -> CI runs again on main
  -> deploy: build, migrate the database, start the new version, health check
  -> switch traffic                          (fails? the old version keeps running)
```

### A small team setup

You do not need a large cloud to have real CI/CD:

- **GitHub Actions** runs the build and tests.
- **Vercel** deploys the React app: every pushed branch gets a preview URL, and a merge to `main` goes to production.
- **Render** or **Railway** deploys the API from the same repository. Set Render's auto-deploy to *After CI Checks Pass*, or turn on Railway's *Wait for CI*, so a red build never reaches production.

AWS and Azure have their own pipeline services, but the stages are the same.

### What makes CI useful

- **Fast**: aim for minutes, or people stop waiting for it. Run cheap checks (lint, type-check) first.
- **Reliable**: a flaky test teaches the team to ignore red builds.
- **Enforced**: a branch protection rule blocks merging until the checks pass.
- **Small changes**: when a release holds one change, you know what broke it.

# Common mistakes

- Saying "we have CI/CD" when only the deployment is automatic and no tests run.
- Assuming the hosting platform waits for your tests. By default it deploys on push; you must turn waiting on.
- Letting a red `main` branch stay red.
- Re-running a flaky test until it passes instead of fixing it.

# In practice

For a portfolio project, a pipeline that tests every pull request and deploys `main` takes little effort, and it gives you a concrete answer to "how did you deploy it?".

# Question: cicd-terms
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between continuous integration, continuous delivery and continuous deployment?

## Answer
Continuous integration means everyone merges small changes often, and each push is automatically built and tested, so problems appear within minutes. Continuous delivery goes further: every change that passes is ready to release, but a person decides when to press the button. Continuous deployment removes that last step, so each change that passes the checks goes to production automatically. For example, if GitHub Actions tests my pull request and a merge to `main` goes live on Vercel without anyone approving it, that is continuous deployment. If someone must promote the build to production, it is continuous delivery.

## Key points
- CI builds and tests every change automatically
- Delivery: always releasable, a person decides
- Deployment: passing changes go live automatically
- A concrete example of each

## Why it matters
A very common opening question, and many candidates treat the two meanings of CD as the same.

# Question: cicd-red-build
intent: Scenario
format: SingleChoice
difficulty: 2
parent: cicd-terms

## Prompt
Your API is connected to Render with default settings, and GitHub Actions runs the tests. A commit with a failing test is pushed to `main`, and the broken version goes live. What is the best fix?

## Choices
- [ ] Remove the failing test so that CI is green :: That hides the bug and still deploys it.
- [x] Make Render deploy only after CI checks pass, and protect `main` so failing pull requests cannot merge :: Right. The platform and the test run are separate systems until you connect them.
- [ ] Ask everyone to run the tests locally before pushing :: Helpful, but people forget. A rule enforced by the pipeline does not.

## Answer
Hosting platforms react to the push, not to your test results, unless you tell them to. Setting auto-deploy to *After CI Checks Pass* on Render (or *Wait for CI* on Railway) connects the two. Branch protection adds an earlier gate: a pull request with failing checks cannot be merged at all.

## Key points
- Deploy on push does not wait for tests by default
- Gate the deploy on CI
- Protect the main branch

## Why it matters
Shows you know that automatic deployment without a gate just ships bugs faster.
