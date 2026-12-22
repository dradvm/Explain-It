---
summary: A safe release starts the new version next to the old one, checks that it is healthy, and only then moves traffic. When something still goes wrong, roll back first and investigate afterwards.
prerequisites: ci-cd-basics
related: deploying-migrations, logging, docker-basics
---

# Lesson

### Release strategies

| Strategy | How it works | Trade-off |
|---|---|---|
| Recreate | Stop the old version, start the new one | Simple, but has downtime |
| Rolling | Replace instances a few at a time | No extra environment; two versions run together |
| Blue-green | Start a full second copy, then switch all traffic | Fast to switch back; needs double the resources for a while |
| Canary | Send a small share of traffic to the new version first | Problems reach few users; needs good metrics |

Render and Railway give you a simple zero-downtime release: they start the new version, wait until it is healthy, move the traffic and then stop the old one. On both, attaching a disk or volume to the service removes that guarantee. On Vercel, each deployment is a complete separate copy, and going live means pointing the domain at it.

### Health checks

The platform cannot know whether your app works unless you tell it:

```csharp
builder.Services.AddHealthChecks();
app.MapHealthChecks("/health");
```

Set `/health` as the health check path. If the new version never becomes healthy, the deploy fails and users stay on the old one. Without a check, "the process started" may be all the platform knows.

Render also keeps calling the endpoint after the deploy and restarts an instance that keeps failing. So be careful about checking the database there: if the database has a short problem, restarting every API instance does not help.

### Graceful shutdown

Before stopping the old version, the platform sends it a `SIGTERM` signal. ASP.NET Core then stops taking new requests and finishes the current ones. If the app takes too long, it is killed. Background jobs should watch their `CancellationToken`.

### Rolling back

A rollback puts the **previous build** back. There is no rebuild, so it is fast.

- **Vercel**: Instant Rollback points the domain at an earlier production deployment.
- **Render**: choose an earlier deploy and it reuses that build.
- **Railway**: restores the earlier image and its variables.

Three things to remember:

1. On Vercel and Render, a rollback **stops new pushes from going live automatically**. Turn that back on after the fix, or your next deploy will seem to do nothing.
2. The **database is not rolled back**. That is why migrations must work with the old version.
3. Settings may go back too, because an old deployment can use its old variables.

### Deploy is not the same as release

A **feature flag** hides new code behind a setting. You can deploy it switched off, turn it on for a few users, and turn it off without a deploy. Remove the flag when the feature is stable.

### After the deploy

Open the site, try the main flow, and watch the logs and error rate for a few minutes. A green deploy only means the app started.

# Common mistakes

- Debugging in production while users see errors, when a rollback would take a minute.
- Having no health check, so a broken version receives traffic.
- Forgetting to turn automatic deploys back on after a rollback.
- Releasing a large change on Friday evening with nobody watching.

# In practice

Practise a rollback once before you need it. In an interview, "we rolled back in two minutes, then found the cause from the logs" is a stronger story than "we never had problems".

# Question: rel-bad-deploy
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Five minutes after a deploy, users report errors at checkout. What do you do?

## Answer
First I confirm it quickly: check the error rate and logs, and whether the errors began with the deploy. If they did, I roll back straight away, because restoring service matters more than understanding the bug. Before that I check whether the release included a database migration, since the old code must work with the current schema. I tell the team what is happening, then check that checkout works again. Only then do I look for the cause, using the logs and the diff between the versions, and reproduce it outside production. I fix it with a test that would have caught it, and release through the normal pipeline, remembering to turn automatic deploys back on if the platform paused them. Finally we discuss what would have caught it earlier, without blaming anyone.

## Key points
- Confirm it is linked to the deploy
- Restore service first: roll back
- Check that the database is compatible
- Communicate, and verify the recovery
- Find the cause afterwards; fix with a test

## Mistakes
- Trying a quick fix in production first
- Rolling back without thinking about migrations

## Why it matters
Shows priorities under pressure, which matters more here than tool knowledge.

# Question: rel-strategies
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Compare rolling, blue-green and canary releases. When would you choose each?

## Answer
A rolling release replaces instances gradually. It needs little extra capacity and suits most apps, but two versions run together and undoing it takes time. Blue-green starts a complete second environment, tests it, and switches all traffic at once. Switching back is almost instant, but I pay for two environments during the release, and both still share one database. Canary sends a small percentage of users to the new version and increases it while the metrics look good. It limits the damage of a bad release, but needs enough traffic and good monitoring to notice a problem. For a small project on Render or Railway, the built-in start, health check and switch is enough. I would consider canary only for a high-traffic product.

## Key points
- Rolling: gradual, cheap, mixed versions
- Blue-green: full switch, fast rollback, double resources
- Canary: small share first, needs metrics
- The database is still shared
- Choose by the size and risk of the project

## Why it matters
Tests trade-offs rather than definitions.

# Question: rel-no-deploy
intent: Debugging
format: SingleChoice
difficulty: 2
parent: rel-bad-deploy

## Prompt
After an Instant Rollback on Vercel you push the fix to `main`. The build succeeds, but the live site still shows the old version. Why?

## Choices
- [ ] The browser is caching the old page :: Possible in general, but it does not explain why every visitor still gets the old version.
- [x] After a rollback, Vercel stops assigning the production domain to new deployments until you undo it or promote one :: Right. This keeps the rollback from being overwritten by the next push.
- [ ] Vercel does not build commits made after a rollback :: It does build them. They just do not go live.

## Answer
A rollback pauses automatic promotion, so a push that still contains the bug cannot replace the safe version. The new deployment exists but the domain does not point at it. Promote the fixed deployment, which also turns automatic promotion back on. Render does something similar by disabling auto-deploys after a rollback.

## Key points
- Rollback pauses automatic promotion
- The build exists but is not live
- Promote the fix to return to normal

## Why it matters
A real surprise during an incident, when nobody has time for surprises.
