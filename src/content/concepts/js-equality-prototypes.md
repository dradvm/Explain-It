---
summary: Use === because == converts types first. Only a short list of values is falsy, objects are compared by reference, and classes are built on prototypes, the chain JavaScript follows to find a property.
prerequisites: js-scope
related: equality, value-vs-reference, js-closures-this
---

# Lesson

### `===` and `==`

`===` is true only when both the type and the value match. `==` converts the values first, using rules that few people remember.

```js
1 === '1'           // false
1 == '1'            // true: the string becomes a number
0 == ''             // true
null == undefined   // true
NaN === NaN         // false: use Number.isNaN(value)
```

Use `===` everywhere. The one common exception is `value == null`, which checks for `null` and `undefined` together.

### Truthy and falsy

In a condition, every value counts as true or false. The **falsy** values are:

`false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`

Everything else is **truthy**, including `'0'`, `'false'`, `[]` and `{}`.

This matters for default values:

```js
const a = 0 || 10;   // 10: 0 is falsy, so the real value is lost
const b = 0 ?? 10;   // 0: ?? replaces only null and undefined
```

Use `??` for defaults when `0` or an empty string is a valid value, and `?.` to read through something that may be missing: `user?.address?.city`.

### Objects are compared by reference

```js
({ id: 1 }) === ({ id: 1 })   // false: two different objects
const x = { id: 1 };
const y = x;
x === y                   // true: the same object
```

React compares state and dependencies in a similar way, with `Object.is`. That is why you create a new array or object instead of changing the old one.

### `null` and `undefined`

`undefined` means "no value was given": a missing property or argument. `null` means "deliberately empty". For historical reasons `typeof null` is `'object'`, and `typeof []` is too, so use `Array.isArray(value)`.

### Prototypes

Every object has a link to another object, its **prototype**. When you read a property that the object does not have, JavaScript follows the link, and the next one, until it finds the property or reaches `null`.

```js
class Animal {
  speak() { return 'sound'; }
}
class Dog extends Animal {}

const d = new Dog();
d.speak();                                   // found on Animal.prototype
Object.hasOwn(d, 'speak');                   // false: it is not on d itself
Object.getPrototypeOf(d) === Dog.prototype;  // true
```

`class` is a cleaner way to write this. A method exists once, on the prototype, and all instances share it. In C#, a class is a fixed description used by the compiler. In JavaScript, a prototype is an ordinary object that exists while the program runs.

# Common mistakes

- Using `if (count)` to check whether `count` exists, which fails when it is 0.
- Using `||` for a default when 0 or an empty string is valid.
- Comparing two objects or arrays with `===` and expecting their content to be compared.
- Adding methods to built-in prototypes such as `Array.prototype`, which can break other code.

# In practice

A lint rule such as `eqeqeq` catches `==`. The bug you will meet most often is the falsy zero: a price, a quantity or a page index of 0 treated as "missing".

# Question: coer-equal
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between `==` and `===` in JavaScript?

## Answer
`===` compares without converting: different types are never equal. `==` converts the operands first, so `1 == '1'` and `0 == ''` are true, which hides bugs. I use `===` everywhere. The only `==` I accept is `value == null`, a short check for both `null` and `undefined`. In both cases objects are compared by reference, so two objects with the same content are not equal. `NaN` is not equal to itself, so I use `Number.isNaN`.

## Key points
- === does not convert, == does
- An example of a surprising ==
- Objects compare by reference in both
- === by default, with == null as the exception

## Why it matters
A quick question where a good example separates candidates.

# Question: coer-zero
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
A form allows a discount from 0 to 50. This line should use 10 only when no discount was given, but customers with a discount of 0 get 10: `const discount = input.discount || 10;` What is the best fix?

## Choices
- [ ] `input.discount == false ? 10 : input.discount` :: `0 == false` is true, so the bug stays.
- [x] `input.discount ?? 10` :: Right. It uses 10 only for `null` and `undefined`, and keeps 0.
- [ ] `input.discount && 10` :: This returns 10 for every non-zero discount.

## Answer
`||` replaces every falsy value, and 0 is falsy. `??` replaces only `null` and `undefined`, so a real 0 is kept.

## Key points
- 0 is falsy
- The or operator replaces any falsy value
- ?? replaces only null and undefined

## Why it matters
A small operator that causes wrong prices in real shops.

# Question: coer-proto
intent: Conceptual
format: OpenEnded
difficulty: 3

## Prompt
How does inheritance work in JavaScript? Is `class` the same as in C#?

## Answer
JavaScript uses prototypes. Each object has a link to a prototype object. When I read a property that is not on the object itself, the engine follows this chain until it finds it or reaches `null`. With `class Dog extends Animal`, an instance links to `Dog.prototype`, which links to `Animal.prototype`, so `dog.speak()` is found on the parent. The `class` syntax looks like C#, but underneath methods are properties of an object that exists at runtime and can even be changed. In C# the type is fixed at compile time and the compiler checks it. In both languages methods are shared, not copied into each instance.

## Key points
- Objects link to a prototype object
- Property lookup follows the chain
- class is syntax over prototypes
- A runtime object, unlike a compile-time C# type

## Why it matters
Useful for candidates who know C# and must show they understand JavaScript itself.
