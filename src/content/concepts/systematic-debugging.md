---
summary: Debugging is a search. Reproduce the problem, compare what you expect with what happens, cut the search area in half again and again, and change one thing at a time. Breakpoints, logs, the Network tab and git bisect are tools for that search.
prerequisites: stack-traces
related: logging, git-daily, unit-test-design, release-rollback
---

# Lesson

Reading a stack trace is easy when there is one. This lesson is about the harder bugs: a wrong number, a page that shows nothing, something that fails only sometimes.

### The method

1. **Reproduce it.** Find exact steps, and make them as short as possible. If you cannot reproduce it, you cannot know that you fixed it.
2. **Say what you expected and what you got**, precisely. "The total is 90,000 and should be 100,000", not "the total is wrong".
3. **Cut the area in half.** Pick a point in the middle and check whether the data is still correct there. Repeat with the bad half.
4. **Make one guess and test it.** "If the discount is applied twice, the value before this line is already 95,000."
5. **Change one thing at a time**, and undo what did not help.
6. **Fix the cause**, add a test, and look for the same mistake in other places.

### Cutting a web problem in half

A page shows the wrong total. The Network tab is the middle:

```text
Browser (React)  <--- Network tab --->  API  --->  Database
```

- The response already contains the wrong number: the problem is in the API or the data.
- The response is right: the problem is in the front end.

One look removes half of the system. Then do the same inside the API: is the value right when it comes from the database?

### The debugger

- **Breakpoint**: stops before a line, so you can look at the variables.
- **Step over / into / out**: run the line, enter the method, or finish the current method.
- **Conditional breakpoint**: stops only when something is true, such as `order.Id == 1042`. Useful in a loop with thousands of items.
- **Call stack**: shows who called this method. Click a level to see its variables.
- **Watch**: shows an expression that you choose while you step.
- **Break when an exception is thrown**: stops at the source, even if a `catch` hides it.

In the browser, use the Sources panel or write `debugger;`. For React, the React DevTools show the props and state of each component.

### When a debugger does not fit

- **Production, or a problem of timing**: stopping the program changes the situation. Use logs with ids, so you can follow one request.
- **"It worked last week"**: `git bisect` finds the commit by halving the history:

```bash
git bisect start
git bisect bad                 # the current version is broken
git bisect good v1.4.0         # this version worked
# test the version Git gives you, answer "good" or "bad", repeat
git bisect reset               # when you are done
```

With 1,000 commits it takes about 10 tests.

### "It works on my machine"

Look for the difference: configuration and environment variables, versions, data, time zone and language settings, upper and lower case in file names (Linux cares, Windows usually does not), a cache, or more users at the same time.

### When you are stuck

Explain the problem aloud, step by step, to a colleague or even to an object on your desk. You often hear the wrong assumption yourself. Then check the things you were "sure" about: is this the code that is really running?

# Common mistakes

- Changing several things at once, so you do not know which one helped.
- Fixing the place where the error appears instead of where the wrong value begins.
- Ignoring the exact error message.
- Assuming the library or the compiler is wrong. It is nearly always our code.
- Stopping when the problem disappears without knowing why.

# In practice

Interviewers often ask about "the hardest bug you fixed". Prepare one as a search: the symptom, how you narrowed it down, the cause, the fix, and what now prevents it.

# Question: dbg-method
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
A user says the total on the order page is wrong. There is no error. How do you find the cause?

## Answer
First I get an exact example: which order, what they see and what they expect. I reproduce it with that order, or with a copy of its data. Then I cut the problem in half with the Network tab: if the API response already contains the wrong total, the front end is fine and I look at the back end; otherwise I look at the React code. Suppose the API is wrong. I check the stored data, then set a breakpoint where the total is calculated and compare each value with what I calculated by hand. When I see the first value that is wrong, I form one guess, for example that the discount is applied twice, and test it. I fix the cause, add a unit test with this order's numbers, and check whether other orders were affected.

## Key points
- An exact example and a way to reproduce it
- Halve the system: Network tab, API, database
- Find the first wrong value
- One guess at a time
- Fix the cause, add a test, check other data

## Why it matters
Interviewers look for an ordered search, which is most of a junior developer's daily work.

# Question: dbg-loop
intent: Application
format: SingleChoice
difficulty: 1

## Prompt
An import processes 20,000 rows, and only the row with code "X-731" gives a wrong result. What is the quickest way to look at it in the debugger?

## Choices
- [ ] A normal breakpoint in the loop, pressing Continue until that row :: You might press it thousands of times.
- [x] A conditional breakpoint with `row.Code == "X-731"` :: Right. The program runs on and stops only at the interesting row.
- [ ] Printing all variables of every row :: You would then have to search through a very large output.

## Answer
A conditional breakpoint stops only when its expression is true. In a loop that runs millions of times it can be slow, because the condition is checked each time. Then a temporary `if` with a breakpoint inside, or a unit test with only that row, is faster. The test is also useful afterwards.

## Key points
- Stop only at the interesting case
- Conditions can slow down very large loops
- A test with that one row is a good alternative

## Why it matters
Shows you know your tools beyond the simple breakpoint.

# Question: dbg-prod
intent: Debugging
format: OpenEnded
difficulty: 3

## Prompt
A request fails about once in every 200 calls in production, and never on your machine. How do you investigate?

## Answer
Because it depends on something I do not see locally, I look for what the failed requests have in common. I search the logs for the failures and compare them with successful ones: time, user, input, server instance, duration, and whether a deploy happened just before. If the logs do not say enough, I add structured logs with a request id around the suspicious part and wait for new cases. Typical causes are two requests at the same time (a race condition), a timeout in an external service, unusual data, or one instance with a different configuration. I make a guess that explains "only sometimes" and try to force it, for example with parallel requests or a slow fake service. When I can reproduce it, I fix it and check in the logs that the rate really goes to zero. If users are suffering meanwhile and it began with a deploy, I roll back first.

## Key points
- Compare failed and successful requests
- Add logs with a request id
- Usual causes: races, timeouts, data, configuration
- Force the condition to reproduce it
- Confirm the fix by measuring in production

## Why it matters
Tests your thinking when neither the debugger nor a stack trace is enough.
