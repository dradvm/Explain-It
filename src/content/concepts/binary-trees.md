---
summary: A binary tree is a structure where each node has up to two children. A binary search tree keeps smaller values on the left and larger on the right, which makes search fast while the tree stays balanced.
prerequisites: recursion, big-o
related: indexes, binary-search
---

# Lesson

A **tree** is a hierarchy of nodes: one **root**, each node with children, and nodes without children called **leaves**. In a **binary tree** every node has at most two children: left and right.

```csharp
public class Node
{
    public int Value;
    public Node? Left, Right;
}
```

### Binary search tree (BST)

A BST adds a rule: for every node, all values in its **left** subtree are smaller and all values in its **right** subtree are larger.

```text
        8
      /   \
     3     10
    / \      \
   1   6      14
```

To find 6: start at 8, go left (6 < 8) to 3, go right (6 > 3) to 6. Each step discards half the remaining tree, so search, insert and delete are **O(log n)**, as long as the tree is **balanced**.

### Balance matters

Insert 1, 2, 3, 4, 5 in order into a plain BST and every node goes right: the tree becomes a linked list and operations degrade to **O(n)**. Self-balancing trees (red-black, AVL) fix this. In .NET, `SortedDictionary<TKey, TValue>` and `SortedSet<T>` are balanced trees.

### Traversal

Trees are naturally recursive: each child is itself the root of a smaller tree.

```csharp
void InOrder(Node? node, List<int> output)
{
    if (node is null) return;          // base case
    InOrder(node.Left, output);
    output.Add(node.Value);
    InOrder(node.Right, output);
}
```

- **In-order** (left, node, right) visits a BST's values in sorted order.
- **Pre-order** (node, left, right) and **post-order** (left, right, node) are other depth-first orders.
- **Breadth-first** (level by level) uses a queue.

# Common mistakes

- Claiming BST operations are always O(log n), forgetting the unbalanced worst case.
- Checking the BST rule only against direct children instead of the whole subtree.
- Forgetting the null base case in recursive traversals.

# In practice

You rarely write a tree by hand at work, but trees are everywhere: the DOM, folder structures, JSON, organisation charts, and database indexes (B-trees, a wider cousin of the BST). Understanding them explains why an indexed lookup is fast.

# Question: bt-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
What is a binary search tree, and why are its operations O(log n)? When are they not?

## Answer
A binary search tree is a binary tree where, for every node, all values in the left subtree are smaller and all values in the right subtree are larger. To search, you compare with the current node and go left or right, discarding about half of the remaining nodes at each step when the tree is balanced, so search, insert and delete take O(log n). If the tree becomes unbalanced, for example by inserting already sorted values into a plain BST, it degenerates into a chain and operations become O(n). Self-balancing trees such as red-black trees, used by `SortedDictionary`, keep it balanced.

## Key points
- The left-smaller, right-larger rule
- Each comparison discards half when balanced
- Sorted insertion degrades to O(n)
- Mentions self-balancing trees

## Why it matters
Trees underpin database indexes and many algorithm questions.

# Question: bt-traversal
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
For the tree in the lesson (root 8; left 3 with children 1 and 6; right 10 with right child 14), what does the in-order traversal produce?

## Choices
- [ ] `8 3 1 6 10 14` :: That is pre-order: node first, then left, then right.
- [x] `1 3 6 8 10 14` :: In-order visits left, node, right, which gives a BST's values in sorted order.
- [ ] `1 6 3 14 10 8` :: That is post-order: children before the node.

## Answer
`1 3 6 8 10 14`. In-order traversal visits the left subtree, then the node, then the right subtree; for a binary search tree that yields the values in ascending order.

## Key points
- In-order is left, node, right
- Gives sorted order for a BST

## Why it matters
A quick check of recursive traversal understanding.
