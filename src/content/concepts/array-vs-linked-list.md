---
summary: An array stores items side by side, so reading by index is instant but inserting in the middle shifts everything. A linked list chains nodes, so inserting is cheap once you are there but finding a position is slow.
prerequisites: big-o
related: stacks-queues, hash-maps
---

# Lesson

Both store a sequence of items. They differ in how the items sit in memory, and that decides which operations are fast.

### Array (and `List<T>`)

Items sit in one **contiguous block** of memory. The address of item `i` is simply `start + i × size`, so:

- Read or write by index: **O(1)**.
- Insert or remove at the end: **O(1)** on average (`List<T>` grows by allocating a bigger array and copying, occasionally).
- Insert or remove in the middle or at the front: **O(n)**, because every later item shifts.
- Very cache-friendly: neighbouring items are next to each other in memory, which makes loops fast in practice.

`List<T>` in C# is a resizable array.

### Linked list

Each **node** holds a value and a reference to the next node (and the previous one in a doubly linked list, like C#'s `LinkedList<T>`).

- Access by index: **O(n)**: you walk from the head.
- Insert or remove when you already hold the node: **O(1)**: just relink neighbours.
- Insert at the front: **O(1)**.
- Extra memory per item for the references, and nodes are scattered in memory, so iterating is slower than over an array.

```text
Array:       [ 10 | 20 | 30 | 40 ]

Linked list: [10]→[20]→[30]→[40]→null
```

### Which to use

| Operation | Array / `List<T>` | Linked list |
|---|---|---|
| Get item i | O(1) | O(n) |
| Add at end | O(1) amortised | O(1) |
| Insert at front | O(n) | O(1) |
| Insert in middle (position known) | O(n) | O(1) |
| Find a value | O(n) | O(n) |

In practice `List<T>` is the right default almost always. Linked lists win only when you insert or remove in the middle very often *and* already hold a reference to the node, as in an LRU cache.

# Common mistakes

- Saying linked lists are faster "for inserting" without noting you must first find the position, which is O(n).
- Forgetting that `List<T>` is backed by an array.
- Ignoring memory locality: arrays are often faster in practice than Big-O alone suggests.

# In practice

You will use `List<T>` and arrays daily and rarely use `LinkedList<T>`. The interview value is explaining why: the trade-off between indexed access and cheap insertion, and how memory layout affects speed.

# Question: avl-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Compare an array and a linked list. When would you choose each?

## Answer
An array stores elements contiguously in memory, so accessing an element by index is O(1), and iterating is fast because of cache locality, but inserting or removing in the middle or at the front is O(n) because later elements must shift. A linked list stores nodes that point to the next node, so inserting or removing is O(1) once you hold the node, and adding at the front is O(1), but accessing by index is O(n) because you have to walk from the head, and each node uses extra memory. I choose an array or `List<T>` by default, especially when I read by index or iterate a lot. A linked list is worth it only when I frequently insert or remove in the middle and already have a reference to the node, as in an LRU cache.

## Key points
- Contiguous memory vs linked nodes
- Index access O(1) vs O(n)
- Middle insertion O(n) vs O(1) when the node is known
- Default to arrays/`List<T>`, with a case for linked lists

## Why it matters
A standard data structures opener.

# Question: avl-front
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
You call `list.Insert(0, item)` on a `List<int>` with n elements, n times in a loop. What is the total time complexity?

## Choices
- [ ] O(n) :: Each insert at index 0 is itself O(n), not O(1).
- [ ] O(n log n) :: Nothing here halves the work.
- [x] O(n²) :: Each insert at the front shifts every existing element, and you do it n times.

## Answer
O(n²). `List<T>` is backed by an array, so inserting at index 0 shifts all existing elements one place, an O(n) operation, repeated n times. Adding to the end and reversing once, or using a structure with cheap front insertion, avoids it.

## Key points
- `List<T>` is an array underneath
- Front insertion shifts every element
- Repeated n times gives O(n²)

## Why it matters
Connects data structure knowledge to real performance.
