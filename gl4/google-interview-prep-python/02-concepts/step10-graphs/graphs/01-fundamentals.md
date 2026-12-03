# Graphs - Fundamentals

## Graph Representations

### Adjacency List (Most Common)
```python
adj = [[] for _ in range(n)]  # unweighted
adj[u].append(v)

adj = [[] for _ in range(n)]  # weighted
adj[u].append((v, weight))
```

### Adjacency Matrix
```python
matrix = [[0] * n for _ in range(n)]
matrix[u][v] = 1  # or weight
```

### Edge List
```python
edges = []  # list of (u, v, weight) tuples
edges.append((u, v, weight))
```

| Representation | Space | Check edge | Iterate neighbors |
|---|---|---|---|
| Adjacency List | O(V+E) | O(degree) | O(degree) |
| Adjacency Matrix | O(V²) | O(1) | O(V) |
| Edge List | O(E) | O(E) | O(E) |

## BFS Template

```python
from collections import deque


def bfs(adj: list[list[int]], start: int) -> list[int]:
    n = len(adj)
    dist = [-1] * n
    q = deque()
    dist[start] = 0
    q.append(start)

    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist
```

**Use BFS when**: Shortest path in unweighted graph, level-order traversal, minimum steps.

## DFS Template (Iterative)

```python
def dfs(adj: list[list[int]], start: int) -> None:
    n = len(adj)
    visited = [False] * n
    st = [start]  # a plain list works as a stack

    while st:
        u = st.pop()
        if visited[u]:
            continue
        visited[u] = True
        for v in adj[u]:
            if not visited[v]:
                st.append(v)
```

## DFS Template (Recursive)

```python
# sys.setrecursionlimit(...) may be needed for deep graphs
def dfs(adj: list[list[int]], u: int, visited: list[bool]) -> None:
    visited[u] = True
    for v in adj[u]:
        if not visited[v]:
            dfs(adj, v, visited)
```

**Use DFS when**: Connected components, cycle detection, topological sort, path finding, backtracking.

## Grid as Graph

```python
dirs = (0, 1, 0, -1, 0)  # 4-directional
for d in range(4):
    nr, nc = r + dirs[d], c + dirs[d + 1]
    if 0 <= nr < m and 0 <= nc < n and not visited[nr][nc]:
        pass  # process (nr, nc)
```

## When to Use BFS vs DFS

| BFS | DFS |
|-----|-----|
| Shortest path (unweighted) | Connected components |
| Level-by-level processing | Cycle detection |
| Minimum transformations | Topological ordering |
| Multi-source shortest path | Path existence |
| Bi-directional search | Backtracking/exhaustive search |

## Time & Space Complexity

- **BFS/DFS**: O(V + E) time, O(V) space
- **Grid BFS/DFS**: O(m × n) time, O(m × n) space
