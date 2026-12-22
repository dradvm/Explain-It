---
summary: AI tools can write code quickly, but you are responsible for what you submit. Give them context, check the result as you would a stranger's pull request, protect private data, and never submit code you cannot explain.
related: pull-requests-scrum, unit-vs-integration, approach-a-problem
---

# Lesson

### Why interviewers ask

Many teams use AI assistants, so "do you use AI?" is rarely a trap. The interviewer wants to know whether you **control** the tool. "I never use it" and "it writes everything for me" are both weak answers.

### Where it helps, and where to be careful

| Good uses | Be careful with |
|---|---|
| Explaining an error or unfamiliar code | Security, authentication, payments |
| First drafts of tests and repeated code | Business rules it cannot know |
| Suggesting cases you forgot | New or rarely used libraries |
| Comparing two approaches | Large changes you will not read |

The code often **looks** right. Typical problems are methods that do not exist, old versions of an API, missing edge cases, and tests that only repeat what the code does.

### A responsible way to work

1. **Understand the task first.** If you cannot describe the expected result, you cannot judge the answer.
2. **Give context**: the relevant code, versions, limits, and an example of input and output.
3. **Ask for small pieces** that you can really read.
4. **Check**: read each line, run it, test the edge cases, and look up unknown methods in the official documentation.
5. **Own it**: in review, "the AI wrote it" is not an explanation.

### Private data

Do not paste passwords, keys, customer data or company code into a tool the company has not approved. Follow the company's rules, and ask if you do not know them.

### Learning with it

If AI solves every exercise, you practise reading answers, not solving problems. Try first, then ask for a hint instead of a solution, then explain the result in your own words. Interviews usually test you without help.

### During an interview or a take-home test

Follow the rules you are given, and ask if they are unclear. If AI is allowed in a take-home task, say how you used it. Expect to be asked to change the code live. If it is not allowed, do not use it: being caught ends the process, and the follow-up questions usually reveal it.

# Common mistakes

- Submitting code you cannot explain line by line.
- Trusting an answer because it sounds confident.
- Letting the same tool write both the code and its tests, without checking that the tests can fail.
- Pasting secrets or customer data into a public tool.
- Accepting a large change because reading it takes too long.

# In practice

Keep one honest example ready: what you asked for, what was wrong in the answer, and how you noticed. It proves more than any general statement about using AI responsibly.

# Question: aiu-use
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
"Do you use AI tools when you code? How?"

## Answer
"Yes, for some tasks. I use them to explain error messages, to draft repeated code and to suggest test cases I may have missed. I decide on the approach first and ask for small pieces, so I can read all of it. I treat the result like a pull request from someone I don't know: I run it, test the edge cases and check unknown methods in the documentation. For example, it once gave me a paging query without an `ORDER BY`, so pages could repeat rows. I noticed because my test with equal dates failed. I don't paste secrets or company code into tools that aren't approved, and I don't submit code I can't explain." Use an example that really happened to you.

## Key points
- Honest, with specific uses
- You decide the approach and read everything
- Checking: run, test, documentation
- Private data stays out
- A real example of catching a mistake

## Why it matters
A now common question, and the example shows whether the rest is true.

# Question: aiu-review
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
An AI assistant wrote a method to calculate order discounts, together with ten tests that all pass. What should you do before opening a pull request?

## Choices
- [ ] Nothing more, because ten passing tests prove that it is correct :: Tests written from the same misunderstanding pass together with the wrong code.
- [ ] Ask the same assistant whether the code is correct :: It may help to find ideas, but it is not proof.
- [x] Compare the code and the tests with the business rule, add the edge cases yourself, and check that a test fails when you break the code :: Right. You check against the requirement, and check that the tests can detect an error.

## Answer
The requirement decides what is correct, not the code. Read the rule, for example "at most 50%, not combined with other offers", and check that a test covers it. Try 0, the maximum and an invalid value. Then change the code on purpose: if every test still passes, the tests are not protecting anything.

## Key points
- Compare with the requirement
- Tests and code can share the same mistake
- Check edge cases yourself
- A useful test can fail

## Why it matters
Checking is the skill that matters more as code becomes easier to produce.
