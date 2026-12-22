---
summary: During a deploy, the old and new versions of your app use the same database for a while. Run migrations once, as a separate step before the new version starts, and make each schema change work with both versions.
prerequisites: ef-migrations-relationships, ci-cd-basics
related: release-rollback, transactions
---

# Lesson

### Why the database is the hard part

You can replace app code in seconds and put the old code back. You cannot do that with data. A dropped column is gone, and a rollback of the app does not bring it back.

### Run migrations once, before the new version

Render and Railway both have a **pre-deploy command**. It runs after the build and before the new version takes traffic. If it fails, the deploy stops and the old version keeps running. (On Render it needs a paid service.)

The production image has no .NET SDK, so `dotnet ef` is not available there. A **migration bundle** solves that: a single executable containing your migrations. Add it to the build stage of the Dockerfile:

```dockerfile
RUN dotnet tool install --global dotnet-ef
RUN /root/.dotnet/tools/dotnet-ef migrations bundle -o /app/efbundle
```

The final stage already copies `/app`, so the pre-deploy command is:

```bash
./efbundle
```

It uses the connection string your app is configured with, which here comes from `ConnectionStrings__Shop`.

Why not call `Database.Migrate()` at startup? With several instances, each one tries to migrate; the web app needs permission to change the schema; and a failure appears as a crashing app instead of a failed step. For a small app with one instance it is acceptable, if you can explain the limits.

### Old and new code overlap

Zero-downtime deploys start the new version while the old one still serves users. The schema must therefore work with **both**. Renaming a column in one step breaks the old version the moment the migration runs.

### Expand and contract

Split a breaking change into safe releases. To rename `Phone` to `PhoneNumber`:

1. **Expand**: add `PhoneNumber` as a nullable column. Release code that writes to both columns and still reads the old one.
2. **Backfill**: copy existing values from `Phone`, in batches if the table is large.
3. **Switch**: release code that reads the new column, while still writing to both.
4. **Contract**: release code that no longer uses `Phone`, then drop it in a later release.

Until the last step, rolling back the app is safe.

### Before you run it

- Read the generated SQL, and look for `DROP` and for changes that lock a large table.
- Have a recent backup and know how to restore it.
- Try the migration on a copy with a realistic amount of data. What takes milliseconds on 50 rows can lock a table with 5 million.

# Common mistakes

- Renaming or dropping a column in the same release as the code that stops using it.
- Assuming an app rollback also rolls back the database.
- Pointing a preview deployment at the production database, so an unreviewed branch migrates it.
- Running migrations from your laptop against production, with no record of what happened.

# In practice

Most schema changes only add things: a new table or a nullable column. Those are safe in one release. Learn to notice the few that rename, drop, or make a column required, and split those.

# Question: dbm-rename
intent: Scenario
format: OpenEnded
difficulty: 3

## Prompt
You need to rename the column `Phone` to `PhoneNumber` in a live app that is deployed with zero downtime. How do you do it without errors for users?

## Answer
I would not rename it in one step, because for a while the old version still runs and queries `Phone`. I would use expand and contract. First I add a nullable `PhoneNumber` column and release code that writes to both columns but reads the old one. Then I backfill existing rows. Next I release code that reads `PhoneNumber` and still writes both, so I can still roll back. When that is stable, I release code that no longer uses `Phone`, and in a later release I drop the column. It takes several deploys, but each one is compatible with the version before it. For an internal tool where a few minutes of downtime is acceptable, a simple rename in a maintenance window would be fine.

## Key points
- Old and new versions run at the same time
- Add the new column and write to both
- Backfill, then switch reads
- Drop the old column in a later release
- Every step can be rolled back until the drop

## Why it matters
Shows you think about the moment of deployment, not only the final state.

# Question: dbm-when
intent: Comparison
format: SingleChoice
difficulty: 2

## Prompt
An API runs as three instances on Railway. Where is the best place to apply EF Core migrations?

## Choices
- [ ] `Database.Migrate()` in `Program.cs` :: Every instance would try to run it, and a failure shows up as a crashing app.
- [x] In a pre-deploy command that runs a migration bundle :: Right. It runs once per deploy, and a failure stops the release while the old version keeps running.
- [ ] By hand from a developer's laptop after each deploy :: The new code runs against the old schema until someone remembers, and there is no record.

## Answer
A pre-deploy command runs once, before the new version receives traffic, and it can stop the deploy. A bundle is useful because the runtime image does not contain the SDK. The schema change must still be compatible with the old version, which keeps running until the switch.

## Key points
- Once per deploy, not once per instance
- Before the new version takes traffic
- A failure stops the release
- A bundle needs no SDK

## Why it matters
Connects EF Core knowledge with how deployments really work.
