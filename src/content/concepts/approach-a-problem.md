---
summary: Interviewers judge how you think, not just the final code. A repeatable approach, clarify, give examples, brute force first, then improve and test, keeps you calm and shows your reasoning.
prerequisites: big-o, hash-maps
related: unknown-problems, recursion, two-pointers
---

# Lesson

In a coding interview, silence followed by a perfect answer scores worse than clear thinking out loud that reaches a good answer. Use the same steps every time.

### 1. Clarify the problem

Restate it in your own words and ask about the edges:

- What are the inputs and outputs? Types, sizes, ranges?
- Can the input be empty, null, contain duplicates or negative numbers?
- What should happen with invalid input?

### 2. Work through examples

Write one normal example and one or two edge cases, and solve them by hand. Doing it manually often reveals the algorithm.

### 3. State a brute-force solution

Say the simplest correct approach and its complexity, even if it is slow: "Check every pair, O(n²)." This proves you can solve it and gives you something to improve.

### 4. Improve it

Look for wasted work. Common moves:

- **Hash map / set** to remember what you have seen: O(n²) to O(n).
- **Sort first** to enable two pointers or binary search.
- **Two pointers** moving from both ends or at different speeds.
- **Sliding window** for contiguous subarrays.
- **Stack** for matching or "most recent" problems.

### 5. Write the code, talking as you go

Use clear names. Handle the edge cases you listed. Keep it simple rather than clever.

### 6. Test it

Walk your examples through the code line by line, including the edge cases. Then state the final time and space complexity.

### When you are stuck

Say what you are thinking: "I need a fast way to check if the complement exists... that sounds like a hash set." Interviewers often give hints when they can see your reasoning.

# Common mistakes

- Starting to code before understanding the problem.
- Staying silent while thinking.
- Jumping to a clever solution and getting lost instead of starting with brute force.
- Not testing, or "testing" by rereading instead of tracing an example.

# In practice

The same habits make you effective at work: clarify requirements before coding, start with something that works, measure, then optimise where it matters.

# Question: aap-steps
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
You are given a coding problem you have never seen. Walk through how you would approach it in the interview, before writing any code.

## Answer
First I would restate the problem and ask clarifying questions about inputs, outputs and edge cases, such as empty input, duplicates, negative numbers or very large sizes. Then I would work through a normal example and an edge case by hand to understand the pattern. Next I would describe a brute-force solution out loud with its complexity, so there is a correct baseline. Then I would look for wasted work and improve it, for example with a hash map, sorting, two pointers or a sliding window. Only then would I write the code, explaining as I go, and finally trace my examples through it and state the time and space complexity. Throughout, I would think out loud so the interviewer can follow and help.

## Key points
- Clarify inputs, outputs and edge cases
- Work examples by hand
- Brute force first, with complexity
- Improve, then code, then test by tracing
- Think out loud

## Why it matters
Interviewers grade process; a structured approach is the single biggest improvement for freshers.

# Question: aap-duplicates
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
"Given a list of email addresses, return the ones that appear more than once." Apply the approach: clarifying questions, brute force, improvement.

## Answer
Clarifying questions: Should comparison ignore case, since email domains are case-insensitive? Should each duplicate appear once in the result? Does order matter? Can the list be empty or contain nulls? Brute force: for each email, compare it with every later one, O(n²) time. Improvement: one pass with a dictionary counting occurrences, using a case-insensitive comparer, then return the keys with a count above one. That is O(n) time and O(n) space. Edge cases to test: an empty list, no duplicates, the same email in different cases, an email appearing three times appearing once in the output.

```csharp
var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
foreach (var e in emails) counts[e] = counts.GetValueOrDefault(e) + 1;
return counts.Where(kv => kv.Value > 1).Select(kv => kv.Key).ToList();
```

## Key points
- Asks about case sensitivity and output format
- States O(n²) brute force
- Improves with a dictionary to O(n)
- Lists edge cases to test

## Why it matters
Practising the process on a concrete problem is what makes it automatic.
