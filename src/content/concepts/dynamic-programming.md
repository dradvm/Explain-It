---
summary: Dynamic programming solves a problem by solving smaller versions of it once and reusing the answers. At fresher level you need to recognise repeated subproblems, add memoisation to a recursive solution, and know when it does not apply.
prerequisites: recursion, big-o
related: hash-maps, graph-traversal
---

# Lesson

### The idea

**Dynamic programming** (DP) is careful recursion: solve each smaller problem **once**, store the answer, and reuse it. It fits when both are true:

1. **Overlapping subproblems**: the same smaller problem appears again and again.
2. **Optimal substructure**: the best answer can be built from the best answers of smaller problems.

### Start with recursion

**Problem**: you climb a staircase of `n` steps, one or two at a time. How many different ways are there?

The last move came from step `n - 1` or from step `n - 2`, so `ways(n) = ways(n - 1) + ways(n - 2)`.

```csharp
long Ways(int n) => n <= 1 ? 1 : Ways(n - 1) + Ways(n - 2);
```

It is correct but slow. `Ways(40)` makes more than 300 million calls, because the same values are calculated over and over.

### Memoisation: top-down

Keep the recursion, and remember the results:

```csharp
long Ways(int n, Dictionary<int, long> memo)
{
    if (n <= 1) return 1;
    if (memo.TryGetValue(n, out var known)) return known;
    return memo[n] = Ways(n - 1, memo) + Ways(n - 2, memo);
}
```

Now each `n` is calculated once: O(n) time and O(n) memory.

### Tabulation: bottom-up

Start with the smallest cases and move up. There is no recursion, and here only the last two values are needed:

```csharp
long Ways(int n)
{
    long previous = 1, current = 1;
    for (int i = 2; i <= n; i++)
        (previous, current) = (current, previous + current);
    return current;
}
```

O(n) time and O(1) memory.

### A problem with a choice: coins

Find the fewest coins that make an amount, with each coin available any number of times. Always taking the biggest coin (a **greedy** solution) can fail: with coins 1, 3 and 4, the amount 6 gives 4 + 1 + 1, but 3 + 3 is better. DP tries each coin as the last one:

```csharp
int MinCoins(int[] coins, int amount)
{
    var best = new int[amount + 1];              // best[a] = fewest coins for amount a
    for (int a = 1; a <= amount; a++)
    {
        best[a] = int.MaxValue;
        foreach (var c in coins)
            if (c <= a && best[a - c] != int.MaxValue)
                best[a] = Math.Min(best[a], best[a - c] + 1);
    }
    return best[amount] == int.MaxValue ? -1 : best[amount];
}
```

Time is O(amount × number of coins).

### Four steps for any DP problem

1. **State**: say in one sentence what `best[i]` means.
2. **Transition**: how it is built from smaller states.
3. **Base cases**: the answers you know without calculating.
4. **Order**: smaller states first, and where the final answer is.

If you cannot write step 1 in one sentence, do not start coding.

# Common mistakes

- Starting with a table before finding the recursive rule.
- Wrong base cases.
- Using a greedy solution without checking a counterexample.
- Adding a memo where subproblems never repeat, as in binary search. It only uses memory.

# In practice

Freshers are rarely asked hard DP. Climbing stairs, coin change and the best sum of non-adjacent items are enough practice to learn the pattern. In daily work the same idea is called caching.

# Question: dyn-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is dynamic programming? Explain it with a simple example.

## Answer
Dynamic programming solves a problem by breaking it into smaller versions of itself, solving each one once and storing the result. It works when the same subproblems repeat and when the best answer is made from the best answers to smaller parts. An example is counting the ways to climb n stairs taking one or two at a time: `ways(n) = ways(n - 1) + ways(n - 2)`. Plain recursion takes exponential time, because it calculates the same steps many times. If I store each result, which is memoisation, it becomes O(n). I can also go bottom-up from the first steps in a loop, and here I need only the last two values, so memory is O(1).

## Key points
- Solve each subproblem once and reuse it
- Needs overlapping subproblems and optimal substructure
- Memoisation is top-down, tabulation is bottom-up
- An example with complexity before and after

## Why it matters
Interviewers want the idea in plain words, not a hard puzzle.

# Question: dyn-greedy
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
To make an amount with the fewest coins, a teammate always takes the largest coin that fits. For which input does this give a wrong answer?

## Choices
- [ ] Coins 1, 5, 10 and amount 15 :: 10 + 5 is two coins, which is the best answer.
- [x] Coins 1, 3, 4 and amount 6 :: Right. The greedy way gives 4 + 1 + 1, but 3 + 3 uses only two coins.
- [ ] Coins 1, 2 and amount 4 :: 2 + 2 is the best answer, and the greedy way finds it.

## Answer
A greedy solution never reconsiders a choice. After taking 4, only 1 + 1 is left, so it returns three coins instead of two. Dynamic programming compares every possible last coin and finds 3 + 3. Greedy does work for some coin sets, but you must prove that, not assume it.

## Key points
- Greedy makes one choice and never goes back
- One counterexample proves it wrong
- DP compares all last choices

## Why it matters
Shows you test an idea with examples before trusting it.
