---
summary: When rendering a list, each item needs a stable, unique key so React can tell which items were added, removed or moved. Using the array index as a key breaks when the list is reordered or filtered.
prerequisites: state-and-rendering
related: controlled-components
---

# Lesson

```tsx
function TodoList({ todos }: { todos: Todo[] }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

### Why keys exist

When the list changes, React compares old and new items. The **key** is how it matches them: "the item with key 7 is the same item as before". Without good keys, React matches items by position.

### What makes a good key

- **Stable:** the same item has the same key across renders.
- **Unique** among siblings.
- Usually an ID from your data (`todo.id`, `product.sku`). If items have no ID, generate one when the item is **created**, for example with `crypto.randomUUID()`, not during render.

### Why the index is a bad key

With `key={index}`, keys belong to positions, not items. Delete the first todo and every remaining item's key shifts by one. React then thinks item 0 *changed* rather than that item 0 was removed, and any **state inside** list items, such as an input's text, a checkbox, or an expanded panel, stays with the position and appears on the wrong item.

The index is acceptable only when the list is static: never reordered, filtered, or edited.

### Never generate keys during render

`key={Math.random()}` gives every item a new key on every render, so React destroys and recreates every item each time: slow, and all their state is lost.

### Keys can reset components

A changed key tells React "this is a different component". `<ProfileForm key={userId} />` resets the form's internal state whenever the user changes, a useful trick.

# Common mistakes

- Using the array index for lists that change.
- Using `Math.random()` or `Date.now()` as keys.
- Putting the key on a child element instead of the outermost element returned from `map`.
- Ignoring the "each child should have a unique key" warning.

# In practice

Lists come from APIs with IDs, so `key={item.id}` is almost always right. When you see input values jumping to the wrong row after a delete, check the keys first.

# Question: keys-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Why does React need a `key` when rendering lists, and why is using the array index often a bad idea?

## Answer
When a list re-renders, React uses keys to match each new item with the previous one, so it can tell which items were added, removed or moved and update the DOM efficiently while keeping each item's state. A key must be stable and unique among siblings, typically the item's ID. With the index as a key, the key belongs to a position rather than an item, so when an item is inserted, deleted or the list is sorted, items get different keys. React then updates the wrong elements, and state inside list items, like typed input text or a checked box, ends up attached to a different item. The index is only safe for static lists that never change order.

## Key points
- Keys match items between renders
- Stable and unique, typically an ID
- Index keys follow positions, not items
- State attaches to the wrong item after changes

## Why it matters
Asked very often, and a real source of UI bugs.

# Question: keys-bug
intent: Debugging
format: SingleChoice
difficulty: 2
parent: keys-explain

## Prompt
Each row in a list has a text input. After deleting the first row, the text that was in row 2 now appears in row 1, but row 1's label is correct. What is the most likely cause?

## Choices
- [x] The list uses `key={index}` :: After deletion, the keys shift, so React keeps the old input state with the old position.
- [ ] The input is missing a `name` attribute :: `name` does not affect how React matches elements.
- [ ] React does not support inputs in lists :: It does, with stable keys.

## Answer
Index keys. When the first row is removed, the row that was at index 1 now has key 0. React matches by key, so it reuses the old first row's DOM and state for it. Using a stable ID as the key fixes it.

## Key points
- Index keys follow positions
- Stable IDs keep state with the right item

## Why it matters
Recognising the symptom is a practical debugging skill.
