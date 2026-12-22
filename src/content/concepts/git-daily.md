---
summary: Git moves changes from your working folder to the staging area to a commit. Most daily problems, from merge conflicts to a commit on the wrong branch, are easy once you know where a change is and whether others already have it.
related: merge-vs-rebase, pull-requests-scrum
---

# Lesson

### Where a change can be

```text
working folder --git add--> staging area --git commit--> local branch --git push--> remote
```

`git status` tells you which stage each file is in. Read it before you try to fix anything.

- `git fetch` downloads new commits without touching your files.
- `git pull` is `fetch` plus a merge (or a rebase) into your branch.

### A normal day

```bash
git switch main && git pull
git switch -c feature/order-filter
# ...edit...
git add -p                       # choose the changes piece by piece
git commit -m "Filter orders by status"
git push -u origin feature/order-filter
```

Keep commits small, with one purpose each. The message says what the change does, and why if that is not obvious.

### Resolving a conflict

A conflict means that both branches changed the same lines, so Git asks you to decide.

```text
<<<<<<< HEAD
const pageSize = 20;
=======
const pageSize = 50;
>>>>>>> main
```

1. Run `git status` to see the files in conflict.
2. Understand **both** changes. If you do not know why the other one was made, ask its author.
3. Edit the file into the correct result, which may combine both, and remove the markers.
4. Build and run the tests. Code without markers can still be wrong.
5. `git add` the file, then `git commit` for a merge, or `git rebase --continue` for a rebase.

If you get lost, `git merge --abort` or `git rebase --abort` takes you back to the start.

Merging `main` into your branch often keeps conflicts small.

### Undoing things

| Situation | Command |
|---|---|
| Discard edits in a file (they are lost) | `git restore file` |
| Unstage a file, keep the edits | `git restore --staged file` |
| Fix the last commit, not pushed yet | `git commit --amend` |
| Undo the last commit, keep the changes staged | `git reset --soft HEAD~1` |
| Undo a commit that others already have | `git revert <commit>` |

`git reset --hard` also deletes uncommitted work, so be sure before you use it. The dividing line is always the same: **not shared yet, you may rewrite it; already shared, use revert**.

### Getting a commit back

`git reflog` lists where your branch pointed recently. A commit you "lost" with a reset is usually still there:

```bash
git reflog
git switch -c rescue abc1234
```

It cannot bring back edits that were never committed.

### What not to commit

Put `node_modules/`, `bin/`, `obj/` and local settings with secrets in `.gitignore`. It affects only files that Git does not track yet. For a file already committed, also run `git rm --cached file`.

# Common mistakes

- Resolving a conflict by always choosing "my version", which silently deletes a teammate's work.
- Using `git add .` without looking, and committing secrets or debug code.
- Using `reset --hard` with uncommitted work.
- Working on one branch for two weeks, then merging everything at once.

# In practice

A graphical tool or the editor is fine for daily work. You should still be able to explain what happens underneath, because that is what you need when something goes wrong.

# Question: gitd-conflict
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
You merge `main` into your branch and get a conflict in a file a teammate also changed. What do you do?

## Answer
I run `git status` to see which files are in conflict, then open them and read both sides between the markers. The goal is to keep the purpose of both changes, not to choose mine automatically. If I do not understand why my teammate changed that line, I look at the commit or ask them. I edit the file to the right result, remove the markers, then build and run the tests, because a clean file can still behave wrongly. Then I `git add` the files and commit the merge. If it gets confusing, I run `git merge --abort` and start again. To avoid large conflicts I keep branches short and bring in `main` often.

## Key points
- Read both sides and understand the purpose
- Ask the author when unsure
- Build and test after resolving
- abort is a safe way out
- Short branches reduce conflicts

## Why it matters
It happens every week in a team, and the interviewer listens for care with other people's code.

# Question: gitd-wrong-branch
intent: Scenario
format: SingleChoice
difficulty: 2

## Prompt
You committed to your local `main` by mistake and have not pushed. You want the commit on a new branch `feature/x` instead. What works?

## Choices
- [x] `git branch feature/x`, then `git reset --hard origin/main`, then `git switch feature/x` :: Right. The new branch keeps the commit, then main moves back. Check first that you have no uncommitted work.
- [ ] `git revert HEAD`, then `git switch -c feature/x` :: The new branch would contain both the commit and its undo, so your change is gone.
- [ ] Delete the repository folder and clone it again :: You would lose the commit, because it exists only on your machine.

## Answer
A branch is only a name that points at a commit. Creating `feature/x` first saves the commit. Then `main` can safely go back to match the remote, because nothing was shared yet. `reset --hard` removes uncommitted changes, so run `git status` before it.

## Key points
- A branch is a pointer to a commit
- Save the commit on a new branch first
- Rewriting is safe because it was not pushed
- reset --hard deletes uncommitted work

## Why it matters
Shows you understand what a branch is, instead of memorising commands.
