---
summary: let and const live inside a block, while var lives in the whole function. All declarations are hoisted, but reading a let or const before its line throws an error, and const protects the variable, not the object inside it.
related: js-closures-this, value-vs-reference
---

# Lesson

### Three ways to declare

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | Function | Block | Block |
| Reassign | Yes | Yes | No |
| Read before its line | `undefined` | Error | Error |
| Declare twice in the same scope | Allowed | Error | Error |

Use `const` by default, `let` when the value must change, and avoid `var` in new code.

### Scope

**Scope** is where a name can be used. A block is anything between `{` and `}`.

```js
function demo() {
  if (true) {
    var a = 1;
    let b = 2;
  }
  console.log(a);   // 1: var ignores the block
  console.log(b);   // ReferenceError: b is not defined
}
```

When JavaScript does not find a name in the current scope, it looks in the scope around it, and so on up to the global scope. This depends on where the code is **written**, not on where it is called from.

### Hoisting

Before running a scope, JavaScript registers its declarations. That is **hoisting**. What you get before the line runs depends on the kind:

```js
sayHi();              // works: the whole function is hoisted
console.log(x);       // undefined: the name exists, the value does not yet
console.log(y);       // ReferenceError: y is in the temporal dead zone

function sayHi() { console.log('hi'); }
var x = 1;
let y = 2;
```

The time between entering the scope and reaching the `let` or `const` line is the **temporal dead zone**. The error is useful: it reveals a mistake that `var` would hide as `undefined`.

A function stored in a variable, `const greet = () => {}`, follows the rules of `const`, so you cannot call it earlier.

### `const` does not mean immutable

```js
const user = { name: 'An' };
user.name = 'Binh';   // fine: same object, changed inside
user = {};            // TypeError: cannot point the variable elsewhere
```

`Object.freeze(user)` blocks changes to the object, but only at the first level.

# Common mistakes

- Saying that `let` and `const` are not hoisted. They are, but they cannot be read before their line.
- Believing `const` makes an object read-only.
- Using `var` in a loop with callbacks and getting the last value every time.
- Forgetting the keyword entirely. Outside strict mode that creates a global variable.

# In practice

You will rarely write `var`, but you will meet it in older code and in interview questions. A lint rule such as `prefer-const` keeps a team consistent.

# Question: scope-var-let
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What are the differences between `var`, `let` and `const`? Which do you use?

## Answer
`var` is scoped to the function, so it ignores blocks such as `if` and `for`. `let` and `const` are scoped to the block. All three are hoisted, but `var` starts as `undefined`, while reading `let` or `const` before their line throws a ReferenceError because of the temporal dead zone. `let` can be reassigned and `const` cannot, although an object held by a `const` can still be changed inside. I use `const` by default because it tells the reader the variable will not be reassigned, `let` when I need to reassign, and I do not use `var` in new code.

## Key points
- var: function scope; let and const: block scope
- All hoisted; let and const have a temporal dead zone
- const blocks reassignment, not mutation
- const by default, let when needed

## Why it matters
Often the first JavaScript question in a front-end interview.

# Question: scope-hoist
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
What does this print?

```js
var x = 1;
function show() {
  console.log(x);
  var x = 2;
}
show();
```

## Choices
- [ ] `1` :: The inner `x` hides the outer one in the whole function, even before its line.
- [x] `undefined` :: The inner declaration is hoisted to the top of the function, but its value is assigned later.
- [ ] `2` :: The assignment runs after the `console.log`.

## Answer
It prints `undefined`. The function has its own `x`, hoisted to the top with the value `undefined`. The log runs before the assignment. With `let` instead of `var` inside the function, the same code would throw a ReferenceError.

## Key points
- The declaration is hoisted, the assignment is not
- The inner variable hides the outer one
- let would throw instead

## Why it matters
Checks that you understand hoisting rather than only knowing the word.
