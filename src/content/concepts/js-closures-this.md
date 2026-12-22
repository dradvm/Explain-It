---
summary: A closure is a function that remembers the variables around the place where it was written. The value of this is different: for a normal function it depends on how the function is called, while an arrow function takes this from its surroundings.
prerequisites: js-scope
related: use-memo-callback, delegates-lambdas
---

# Lesson

### Closures

A function keeps access to the variables of the scope where it was **created**, even after that outer function has returned.

```js
function createCounter() {
  let count = 0;                 // private: nobody outside can touch it
  return {
    increment: () => ++count,
    value: () => count,
  };
}

const a = createCounter();
const b = createCounter();
a.increment();
a.increment();
console.log(a.value(), b.value());   // 2 0: each call made its own count
```

A closure holds the **variable**, not a copy of its value. That is why `value()` sees the updated count.

You already use closures in event handlers, `setTimeout`, array callbacks and every React component.

### The classic loop

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 0 1 2
```

With `var` there is one `i` shared by all callbacks, and it is already 3 when they run. With `let`, each round of the loop gets its own `i`.

### What `this` is

For a normal function, `this` is decided by **the call**:

| Call | `this` |
|---|---|
| `user.greet()` | `user`, the object before the dot |
| `greet()` | `undefined` in strict mode and modules, otherwise the global object |
| `greet.call(user)` | `user`, given explicitly |
| `new User()` | The new object |

An **arrow function** has no `this` of its own. It uses the `this` of the code around it, and nothing can change that.

### Losing `this`

```js
class Cart {
  items = ['book'];
  show() { console.log(this.items); }
}
const cart = new Cart();
cart.show();                      // ['book']
setTimeout(cart.show, 0);         // undefined: this is no longer the cart
setTimeout(() => cart.show(), 0); // ['book']
```

Passing `cart.show` hands over only the function, without the object. Fix it by wrapping it in an arrow function or with `cart.show.bind(cart)`.

# Common mistakes

- Thinking a closure copies the value at the moment the function is created.
- Using an arrow function as an object method and expecting `this` to be the object.
- Passing a method as a callback without `bind` or a wrapper.
- Keeping large objects alive by accident, because a long-lived callback still refers to them.

# In practice

React function components do not use `this`, but they depend on closures. Each render creates new functions that see the values of **that** render. When a timer shows an old state value, you have met a stale closure.

# Question: clos-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is a closure? Give an example of when you would use one.

## Answer
A closure is a function together with the variables from the scope where it was created. It can still use them after the outer function has finished. For example, `createCounter` declares `let count = 0` and returns a function that increases it. Outside code cannot reach `count` directly, only through that function, so a closure gives me private state. Each call of `createCounter` makes a separate `count`. In daily work I use closures in event handlers and timers, and in React, where a handler sees the props and state of the render that created it. It keeps the variable itself, not a copy, so it sees later changes.

## Key points
- A function plus the variables of its surrounding scope
- Works after the outer function has returned
- Refers to the variable, not a copy
- A real use: private state, handlers, React

## Why it matters
Closures explain many React bugs, so interviewers use this question to look below the framework.

# Question: clos-loop
intent: CodeAnalysis
format: PredictOutput
difficulty: 2
parent: clos-explain

## Prompt
What does this print?

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
```

## Choices
- [ ] `0 1 2` :: That is the result with `let`, which creates a new `i` for each round.
- [ ] `2 2 2` :: The loop ends only when `i` reaches 3.
- [x] `3 3 3` :: All three callbacks share one `i`, and the loop has finished before they run.

## Answer
It prints 3 three times. `var` creates one variable for the whole function, and the callbacks run after the loop has finished, when `i` is 3. Changing `var` to `let` gives each round its own variable and prints 0, 1, 2.

## Key points
- var: one shared variable
- Timers run after the loop finishes
- let: a new variable for each round

## Why it matters
One question that covers scope, closures and the event loop.

# Question: clos-this
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
`button.addEventListener('click', cart.checkout)` fails with "Cannot read properties of undefined", but calling `cart.checkout()` directly works. Why, and how do you fix it?

## Answer
For a normal method, `this` depends on how it is called. In `cart.checkout()` the object before the dot is `cart`, so `this` is the cart. When I pass `cart.checkout`, I pass only the function. The browser calls it later with `this` set to the button, so `this.items` is undefined, and reading something on it fails. I would pass an arrow function, `() => cart.checkout()`, or a bound version, `cart.checkout.bind(cart)`. If I need to remove the listener later, I keep the function in a variable, because `removeEventListener` needs the same reference.

## Key points
- this depends on the call, not on where the method is defined
- Passing a method loses its object
- Fix with an arrow function or bind
- Keep the reference to remove the listener

## Why it matters
A common real bug, and it shows whether you can explain `this` without reciting rules.
