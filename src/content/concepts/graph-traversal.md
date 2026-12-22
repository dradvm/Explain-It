---
summary: A graph is a set of nodes joined by edges. Breadth-first search explores level by level with a queue and finds the fewest steps, while depth-first search follows one path to the end with a stack or recursion. Both must remember visited nodes.
prerequisites: binary-trees, stacks-queues
related: recursion, hash-maps, dynamic-programming
---

# Lesson

### What a graph is

**Nodes** joined by **edges**: friends in a social network, cities and roads, pages and links. A tree is a graph with one root and no cycles.

- **Directed**: the edge has a direction (A follows B). **Undirected**: it goes both ways.
- **Weighted**: edges have a cost, such as a distance.

Most graphs are stored as an **adjacency list**, which keeps the neighbours of each node:

```csharp
var graph = new Dictionary<string, List<string>>
{
    ["A"] = ["B", "C"],
    ["B"] = ["A", "D"],
    ["C"] = ["A", "D"],
    ["D"] = ["B", "C", "E"],
    ["E"] = ["D"],
};
```

### Breadth-first search (BFS)

Visit the start, then everything one step away, then two steps away. It uses a **queue**.

```csharp
int ShortestSteps(Dictionary<string, List<string>> graph, string start, string goal)
{
    var queue = new Queue<string>([start]);
    var distance = new Dictionary<string, int> { [start] = 0 };   // also marks visited

    while (queue.Count > 0)
    {
        var node = queue.Dequeue();
        if (node == goal) return distance[node];
        foreach (var next in graph[node])
            if (distance.TryAdd(next, distance[node] + 1))
                queue.Enqueue(next);
    }
    return -1;   // not reachable
}
```

From A to E the result is 3. Because BFS goes level by level, the first time it reaches a node is along a path with the **fewest edges**.

### Depth-first search (DFS)

Follow one path as far as it goes, then step back. It uses recursion or a **stack**.

```csharp
void Visit(Dictionary<string, List<string>> graph, string node, HashSet<string> visited)
{
    if (!visited.Add(node)) return;      // already seen
    foreach (var next in graph[node]) Visit(graph, next, visited);
}
```

### Which one?

| Goal | Use |
|---|---|
| Fewest steps, edges without weights | BFS |
| Is there a path? Which nodes are connected? | Either |
| Find a cycle, order tasks by dependency, try all options | DFS |
| Cheapest path with weights | Dijkstra: BFS with a priority queue, no negative weights |

Both take **O(V + E)** time, for V nodes and E edges, and O(V) memory.

### Remember visited nodes

A graph can have cycles, so without a visited set you walk around forever. In BFS, mark a node **when you add it to the queue**, not when you take it out, or it can be added many times.

### A grid is a graph too

Many interview problems give you a grid, such as "count the islands". Each cell is a node and its four neighbours are the edges. Start a search from each unvisited land cell; the number of searches is the number of islands.

# Common mistakes

- No visited set, which causes an endless loop.
- Using DFS for the shortest path. It finds a path, not necessarily the shortest one.
- Going outside the grid because the limits are not checked first.
- A stack overflow from deep recursion on a large graph. Use your own `Stack<T>` instead.

# In practice

You already use graphs: npm packages depending on each other, database tables linked by foreign keys, the prerequisites on this roadmap. Finding a loop in dependencies is a depth-first search.

# Question: gr-bfs-dfs
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Compare breadth-first and depth-first search. When would you use each?

## Answer
BFS explores level by level with a queue: first all neighbours, then their neighbours. So it reaches every node by the fewest edges, and I use it for the shortest path when edges have no weights, such as the smallest number of connections between two people. DFS goes as deep as it can before it steps back, using recursion or a stack. I use it to detect cycles, to order tasks by their dependencies, or to try all combinations. Both visit each node and edge once, so they take O(V + E) time, and both need a visited set because graphs can have cycles. On memory, BFS can hold a whole wide level, while DFS holds the current path. If edges have different costs, I need Dijkstra instead of plain BFS.

## Key points
- BFS: queue, level by level, fewest edges
- DFS: stack or recursion, goes deep first
- Both O(V + E) with a visited set
- An example use for each
- Weighted edges need Dijkstra

## Why it matters
The most common graph question at fresher level.

# Question: gr-islands
intent: Application
format: OpenEnded
difficulty: 2
parent: gr-bfs-dfs

## Prompt
A grid contains `1` for land and `0` for water. Describe how you would count the islands, where cells connect up, down, left and right.

## Answer
I treat each land cell as a node, connected to its land neighbours. I go through every cell. When I find land that I have not visited, it belongs to a new island, so I increase the counter and start a DFS or BFS from it that marks every connected land cell as visited. Those cells will not be counted again. At the end the counter is the number of islands. For each neighbour I first check that it is inside the grid, then that it is land and not visited. Each cell is visited once, so the time is O(rows × columns), and the memory is the same in the worst case. I would ask whether I may change the grid; if so, I can mark visited land as `0` instead of keeping a separate set. For a very large grid I would use a queue rather than recursion, to avoid a stack overflow.

## Key points
- Cells are nodes, neighbours are edges
- Each unvisited land cell starts a new island
- The search marks the whole island
- Check the limits before reading a cell
- O(rows × columns)

## Why it matters
A very popular exercise that tests whether you see the graph behind the grid.

# Question: gr-shortest
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
In a social network you want the smallest number of friendships that connect two people. Which approach fits?

## Choices
- [ ] DFS, and return the first path found :: The first path can be much longer than the shortest one.
- [x] BFS from one person until you reach the other :: Right. It checks everyone at distance 1, then 2, so the first hit is the shortest.
- [ ] Sort the people by name and use binary search :: Sorting says nothing about who is connected to whom.

## Answer
Friendships have no weights, so the shortest path is the one with the fewest edges. BFS visits people in order of distance, so it can stop as soon as it reaches the target.

## Key points
- Unweighted shortest path means BFS
- Nodes are visited in order of distance
- DFS does not guarantee the shortest path

## Why it matters
Checks that you choose the algorithm by its property.
