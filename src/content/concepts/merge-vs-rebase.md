---
summary: Merge combines branches with a merge commit and keeps history exactly as it happened; rebase replays your commits on top of another branch for a linear history but rewrites commit IDs. Never rebase commits others have already pulled.
related: unit-vs-integration, explain-your-project
---

# Lesson

You branched `feature/login` from `main`. Meanwhile teammates pushed to `main`. Two ways to bring their changes into your branch, or yours into `main`:

### Merge

```bash
git checkout feature/login
git merge main
```

Creates a **merge commit** with two parents. Your commits and theirs stay exactly as they were.

```text
main:     A───B───C
               \   \
feature:        D───E───M   (M = merge commit)
```

- Safe: no history is rewritten.
- History shows how work really happened, but many merge commits can make it noisy.

### Rebase

```bash
git checkout feature/login
git rebase main
```

Takes your commits (D, E) and **replays** them on top of the latest `main`, creating new commits (D', E') with new IDs.

```text
main:     A───B───C
                   \
feature:            D'───E'
```

- Linear, easy-to-read history.
- Rewrites commits. If someone else already has the old D and E, their history now conflicts with yours.

### The golden rule

**Never rebase commits that others have pulled** (shared branches such as `main` or `develop`). Rebasing your own local, unpushed, or personal feature branch is fine. After rebasing a branch you had already pushed, you must `git push --force-with-lease`, which is safer than `--force` because it refuses if someone else pushed in the meantime.

### Conflicts

Both can stop with conflicts. With merge you resolve once; with rebase you may resolve per replayed commit, then `git rebase --continue` (or `--abort` to go back).

### Squash merging

Many teams merge pull requests with **squash**: all of a branch's commits become one commit on `main`. Clean history, one commit per feature.

### Useful related commands

- `git pull --rebase`: rebase your local commits on top of the remote instead of creating a merge commit.
- `git revert <commit>`: undo a commit by adding a new opposite commit. Safe on shared branches, unlike `git reset`.
- `git stash`: temporarily set aside uncommitted changes.

# Common mistakes

- Rebasing a shared branch and force-pushing over teammates' work.
- Using `--force` instead of `--force-with-lease`.
- Using `git reset --hard` on shared history to "undo" instead of `git revert`.
- Committing huge mixed changes with messages like "fix".

# In practice

Follow your team's convention. A common setup: short-lived feature branches, rebase or merge `main` into your branch to stay current, open a pull request, get a review, and squash-merge. Write clear commit messages that say why.

# Question: mvr-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between `git merge` and `git rebase`? When would you use each?

## Answer
`git merge` combines two branches by creating a merge commit with both histories as parents; existing commits are untouched, so it is always safe on shared branches, but the history can get cluttered with merge commits. `git rebase` takes the commits on my branch and replays them on top of another branch, creating new commits with new IDs, which gives a clean, linear history but rewrites history. I use rebase to update my own feature branch with the latest `main` before opening a pull request, and merge, or the team's squash-merge, to integrate into shared branches. The key rule is never to rebase commits that others have already pulled, and to use `--force-with-lease` if I must push a rebased branch.

## Key points
- Merge: merge commit, no rewrite, safe
- Rebase: replays commits, new IDs, linear history
- Never rebase shared/public commits
- When to use each, mentions force-with-lease

## Why it matters
The most common Git interview question.

# Question: mvr-undo
intent: Scenario
format: SingleChoice
difficulty: 2
parent: mvr-compare

## Prompt
A commit that broke production was pushed to `main` an hour ago, and several teammates have pulled since. What is the safest way to undo it?

## Choices
- [ ] `git reset --hard HEAD~1` and force-push :: That rewrites shared history and breaks everyone who pulled.
- [x] `git revert <commit>` and push the new commit :: It undoes the change with a new commit, leaving shared history intact.
- [ ] Delete the `main` branch and recreate it :: Destructive and unnecessary.

## Answer
`git revert` creates a new commit that applies the inverse of the bad one, so the change is undone without rewriting history that teammates already have. Resetting and force-pushing would break their local copies.

## Key points
- Revert adds an inverse commit
- Don't rewrite shared history

## Why it matters
A practical Git situation every developer meets.
