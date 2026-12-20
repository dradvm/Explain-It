---
summary: A .NET string can never change after it is created. Every "modification" builds a new string, which is why building text in a loop needs StringBuilder.
prerequisites: value-vs-reference
related: big-o, equality
---

# Lesson

`string` is a reference type, but it is **immutable**: once created, its characters never change. Methods that look like they modify a string return a new one.

```csharp
var name = "lan";
name.ToUpper();          // returns "LAN", which is thrown away
Console.WriteLine(name); // lan
name = name.ToUpper();   // now name refers to the new string
```

### Why immutable?

- **Safety:** a string you pass to a method cannot be changed behind your back, and strings can be shared freely between threads.
- **Hash keys:** a string's hash code never changes, so strings are safe dictionary keys.
- **Interning:** identical literals can share one instance, saving memory.

### The cost: concatenation in loops

```csharp
// Slow: each += creates a new, longer string and copies everything so far
string csv = "";
foreach (var row in rows)
    csv += row + "\n";        // O(n²) characters copied overall

// Fast: StringBuilder keeps a growable buffer
var sb = new StringBuilder();
foreach (var row in rows)
    sb.AppendLine(row);
string result = sb.ToString();
```

With 10,000 rows, the first version copies the growing string 10,000 times. `StringBuilder` appends into a buffer and only builds the final string once.

### When `+` is fine

A handful of concatenations, or interpolation like `$"{first} {last}"`, is perfectly fine; the compiler handles it efficiently. For joining a collection, `string.Join(",", items)` is simplest.

# Common mistakes

- Calling `s.Trim()` or `s.Replace(...)` without assigning the result.
- Using `+=` to build large strings in loops.
- Replacing every `+` with `StringBuilder`, which makes simple code harder to read for no gain.

# In practice

You meet this when generating CSV or HTML, building log messages, or assembling SQL (where you should use parameters instead). Most code just uses interpolation and `string.Join`; `StringBuilder` is for loops that build one large string.

# Question: str-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What does it mean that strings are immutable in C#? Why would you use `StringBuilder`?

## Answer
It means a string object's contents can never change after it is created. Methods like `ToUpper`, `Replace` or `+` return a new string and leave the original untouched. That makes strings safe to share and to use as dictionary keys. The downside is that building a large string piece by piece, for example with `+=` in a loop, creates a new string and copies all previous characters on every step, which is O(n²) work. `StringBuilder` keeps a mutable, growable buffer, so appending is cheap, and you create the final string once with `ToString()`. For a few concatenations, plain `+` or interpolation is fine.

## Key points
- Contents never change; operations return new strings
- Benefits: safe sharing, stable hash codes
- `+=` in a loop copies repeatedly
- `StringBuilder` appends into a buffer
- Plain concatenation is fine for small cases

## Why it matters
A classic .NET fresher question that also tests your Big-O instincts.

# Question: str-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
What does this print?

```csharp
string s = "  hello  ";
s.Trim();
s.ToUpper();
Console.WriteLine($"[{s}]");
```

## Choices
- [x] `[  hello  ]` :: `Trim` and `ToUpper` return new strings, and both results are discarded.
- [ ] `[HELLO]` :: That needs `s = s.Trim().ToUpper();`.
- [ ] `[hello]` :: The trimmed result is never assigned back to `s`.

## Answer
It prints `[  hello  ]`. Strings are immutable, so `Trim()` and `ToUpper()` return new strings, which this code ignores. Write `s = s.Trim().ToUpper();` to keep the result.

## Key points
- String methods return a new string
- The result must be assigned

## Why it matters
One of the most common real bugs with strings.
