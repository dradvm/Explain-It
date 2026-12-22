---
summary: JavaScript runs your code on one thread. Slow work such as network calls happens outside it, and the event loop runs the callbacks when the current code has finished, with promise callbacks always before timers.
prerequisites: js-scope
related: async-await, data-fetching, js-closures-this
---

# Lesson

### One thread, no waiting

JavaScript in a browser tab runs on one main thread, which also handles clicks and drawing. If a function takes two seconds, the page freezes for two seconds.

So slow work is not done by waiting. `fetch` asks the browser to do the request, your code continues, and a callback runs when the result is ready.

### How the event loop works

1. Run the current code until the **call stack** is empty.
2. Run **all** waiting **microtasks**: promise callbacks and the code after an `await`.
3. The browser may redraw the page.
4. Take **one** **task**: a timer, a click or a network event. Then go back to step 2.

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// A D C B
```

`A` and `D` are normal code and run first. `C` is a microtask, `B` is a task. `setTimeout(..., 0)` means "as soon as possible after the current work", not "now".

### Promises

A **promise** represents a result that will arrive later. It is *pending*, then either *fulfilled* with a value or *rejected* with an error, and it never changes again.

```js
async function loadOrder(id) {
  const res = await fetch(`/api/orders/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch does not reject on 404 or 500
  return res.json();
}
```

`await` pauses **this function**, not the thread. Other code keeps running. An `async` function always returns a promise.

### One after another, or together

```js
const user = await getUser();         // the second starts only
const orders = await getOrders();     // when the first is done

const [u, o] = await Promise.all([getUser(), getOrders()]);   // both start now
```

Use `Promise.all` when the calls do not depend on each other. It rejects as soon as one fails. `Promise.allSettled` waits for all of them and reports each result.

### Compared with C#

The syntax looks the same, but in ASP.NET Core the code after an `await` may continue on another thread of the pool. In JavaScript it always returns to the same thread. Two pieces of JavaScript never run at the same instant, although they can still interleave at every `await`.

# Common mistakes

- Forgetting `await`, then using a promise as if it were the value.
- Awaiting independent calls one by one, which adds up their waiting times.
- Using `await` inside `forEach`. It does not wait; use `for...of` or `Promise.all` with `map`.
- Assuming `fetch` throws on a 500 response.
- Thinking `async` moves heavy calculation off the main thread. It does not; a Web Worker does.

# In practice

When a page feels frozen, look for long synchronous work. When data appears in the wrong order, look for calls that overlap. The event loop explains both.

# Question: loop-order
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
In what order does this print?

```js
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
(async () => {
  console.log(4);
  await null;
  console.log(5);
})();
console.log(6);
```

## Choices
- [ ] `1 2 3 4 5 6` :: Callbacks never interrupt the code that is running.
- [x] `1 4 6 3 5 2` :: Normal code first, including the start of the async function, then microtasks in order, then the timer.
- [ ] `1 6 4 3 5 2` :: An async function runs immediately until its first `await`, so 4 comes before 6.

## Answer
The output is 1 4 6 3 5 2. First the synchronous code runs: 1, then 4, because an async function runs normally until its first `await`, then 6. Next come the microtasks in the order they were added: 3, then 5. The timer is a task, so 2 is last, even with a delay of 0.

## Key points
- Synchronous code first
- An async function is synchronous until its first await
- Microtasks run before the next task
- Timers come last

## Why it matters
The most popular JavaScript output question.

# Question: loop-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
JavaScript has one thread. How can a page load data from an API and still respond to clicks?

## Answer
The JavaScript thread does not do the network work. `fetch` hands the request to the browser and returns a promise at once, so my function pauses at `await` and the thread is free. The event loop then picks up other work, such as clicks and drawing. When the response arrives, the rest of my function is queued as a microtask and runs once the call stack is empty. This works for waiting, not for calculating. If I sort a million items in a loop, the thread is busy and the page freezes, even in an async function. For that I would do less work, split it into parts, or use a Web Worker.

## Key points
- The browser does the network work
- await pauses the function, not the thread
- The event loop runs callbacks when the stack is empty
- Heavy calculation still blocks

## Why it matters
Shows a real mental model rather than "async makes it faster".

# Question: loop-foreach
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
This prints "done" before any order is saved. Why, and how do you fix it?

```js
orders.forEach(async (order) => {
  await saveOrder(order);
});
console.log('done');
```

## Answer
`forEach` calls the function for each order and ignores what it returns. Each async callback returns a promise at its first `await`, so the loop finishes immediately and "done" is printed while the saves are still running. If a save fails, the rejection is not handled either. If the order matters, or I do not want to overload the server, I use `for (const order of orders) { await saveOrder(order); }`. If the saves are independent, I use `await Promise.all(orders.map(saveOrder))`, which starts them together and lets me catch an error. For a very long list I would limit how many run at once.

## Key points
- forEach ignores returned promises
- Errors become unhandled rejections
- for...of runs one after another
- Promise.all with map runs them together

## Why it matters
This bug is common in real code and is often missed in review.
