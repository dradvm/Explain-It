---
summary: A pull request should be small, explain why the change exists, and be easy to test. In review, discuss the code and not the person. In Scrum, the team plans short sprints and uses the daily meeting to find problems early.
prerequisites: git-daily
related: ci-cd-basics, unit-vs-integration, behavioral-questions
---

# Lesson

### A pull request people want to review

- **Small**: one purpose. Put a refactor and a new feature in separate pull requests.
- **Explained**: what changed, why, and how to test it. Add a screenshot for UI changes.
- **Checked by you first**: read your own diff. You will find the forgotten `console.log`.
- **Green**: the build and tests pass before you ask for someone's time.

```text
Filter orders by status

Why: support staff scroll through hundreds of orders to find unpaid ones.
What: adds ?status= to GET /api/orders and a dropdown on the order page.
How to test: open /orders, choose "Unpaid". An unknown status returns 400.
Not included: saving the last filter (ticket 214).
```

### Receiving a review

Comments are about the code, not about you. Answer each one: change it, or explain why not. "Good point, fixed" is enough. If a discussion goes back and forth several times, talk for five minutes and write the result in the pull request.

### Giving a review, even as a fresher

Your questions are useful: "What happens if the list is empty here?" Look in this order:

1. Does it do what the ticket asks? Which cases are missing?
2. Security and data: checks on input, permissions, secrets.
3. Are there tests for the important behaviour?
4. Can you understand it? Names, size, duplicated code.

Leave formatting to the linter. Say which comments must be fixed and which are only suggestions.

### Scrum in one minute

**Agile** is an idea: deliver small pieces, get feedback, adjust. **Scrum** is one way to do it.

| Event | Purpose |
|---|---|
| Sprint | A fixed period of up to a month, often two weeks, that ends with something usable |
| Sprint planning | Choose a goal and the work for it |
| Daily Scrum | 15 minutes: progress towards the goal, and what is in the way |
| Sprint review | Show the result to stakeholders and collect feedback |
| Retrospective | Agree how the team will work better |

The **Product Owner** decides what is most valuable, the **Scrum Master** helps the team work well, and the **Developers** build it. **Kanban** is another way: no sprints, work flows across a board, and the number of tasks in progress is limited.

### A useful daily update

"I finished the filter endpoint. Today I am doing the dropdown. I am blocked: I have no access to the test database." It is short, and it asks for what you need. It is not a report to prove that you worked.

### Estimating

An estimate is not a promise. Split the task, say what you do not know, and tell the team **early** when it takes longer. Finding out on the last day is the real problem, not the delay itself.

# Common mistakes

- A pull request of 2,000 lines called "update".
- Taking comments personally, or accepting all of them without understanding.
- Approving without reading because the author is senior.
- Staying stuck for two days without telling anyone.
- Describing Scrum only as "we have a meeting every morning".

# In practice

If you have not worked in a company, use your group project: how you split the work, who reviewed the code, what you did when someone was late. If you did it alone, you can still open pull requests to yourself and let CI check them.

# Question: team-pr
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What makes a good pull request?

## Answer
A good pull request is small and has one purpose, so a reviewer can understand it in a few minutes. The description says why the change is needed, what it does, how to test it and what is left out on purpose, with a screenshot if the UI changed. Before I ask for a review, I read my own diff, remove leftovers and check that the build and tests pass. The important behaviour has tests. If the work is large, I split it, for example the database change first, then the API, then the UI. That way reviews are faster and find more, and if something breaks it is easy to revert.

## Key points
- Small, one purpose
- Explains why, what and how to test
- Reviewed by yourself first, CI green
- Large work is split into steps

## Why it matters
Your pull requests are what a new team sees of you first.

# Question: team-disagree
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
A senior developer asks in review for a change that you think is wrong. What do you do?

## Answer
First I assume I may be missing something, so I ask: "What problem do you see with the current version?" Then I explain my reason with something concrete, such as a test, a measurement, the documentation or an existing pattern in the project. If we still disagree after a few comments, I suggest a short call, because text makes disagreements sound harsher. If it is a matter of style, I accept it and follow the team. If I believe it causes a real bug or a security problem, I show the case clearly and, if needed, ask a third person. When the decision is made, I implement it properly and note the reason in the pull request.

## Key points
- Ask before defending
- Use evidence, not opinion
- Move to a call when comments go in circles
- Let style go, stand firm on real risks
- Commit to the decision

## Why it matters
Teams look for people who can disagree and still be easy to work with.

# Question: team-blocked
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
It is day two of a three-day task, and you have been stuck on the same error since this morning. What is best?

## Choices
- [ ] Keep trying until the deadline, so nobody thinks you are weak :: The team finds out when it is too late to help.
- [ ] Ask a senior at once to write it for you :: It solves the task, but you learn little and show no effort of your own.
- [x] Write down what you tried and what you expect, ask for help now, and say the task may be late :: Right. A clear question is quick to answer, and the team can still adjust the plan.

## Answer
Set yourself a limit, for example an hour without progress, then ask. A good question contains the goal, the exact error, what you have tried and your current guess. Telling the team about the risk early is part of the job.

## Key points
- Set a time limit for being stuck
- Ask with context and what you tried
- Report the risk early

## Why it matters
Asking well and in time is what companies most want from a fresher.
