# Graphs - Visual Walkthroughs

## Walkthrough 1: BFS - Rotting Oranges

**Input**:
```
2 1 1
1 1 0
0 1 1
```

```
Time 0: Queue = [(0,0)], Fresh = 6
  [2] 1  1
   1  1  0
   0  1  1

Time 1: Process (0,0) → rot (0,1) and (1,0). Queue = [(0,1),(1,0)], Fresh = 4
  [2][2] 1
  [2] 1  0
   0  1  1

Time 2: Process (0,1)→(0,2), (1,0)→(1,1). Queue = [(0,2),(1,1)], Fresh = 2
  [2][2][2]
  [2][2] 0
   0  1  1

Time 3: Process (0,2)→nothing, (1,1)→(2,1). Queue = [(2,1)], Fresh = 1
  [2][2][2]
  [2][2] 0
   0 [2] 1

Time 4: Process (2,1)→(2,2). Queue = [(2,2)], Fresh = 0
  [2][2][2]
  [2][2] 0
   0 [2][2]

Fresh = 0 → return time = 4 ✓
```

---

## Walkthrough 2: Dijkstra - Network Delay Time

**Input**: `times = [[2,1,1],[2,3,1],[3,4,1]]`, `n=4`, `k=2`

```
Graph: 2→1(1), 2→3(1), 3→4(1)
Initial: dist = [∞, ∞, 0, ∞, ∞] (1-indexed), pq = {(0,2)}

Pop (0,2): Process neighbors
  2→1: dist[1] = 0+1 = 1. pq = {(1,1), (1,3)}
  2→3: dist[3] = 0+1 = 1. 

Pop (1,1): No outgoing edges.
  pq = {(1,3)}

Pop (1,3): Process neighbors
  3→4: dist[4] = 1+1 = 2. pq = {(2,4)}

Pop (2,4): No outgoing edges.
  pq = {}

dist = [_, 1, 0, 1, 2]. max = 2.
Answer: 2
```

---

## Walkthrough 3: Topological Sort (Kahn's)

**Input**: `numCourses=4`, `prerequisites = [[1,0],[2,0],[3,1],[3,2]]`

```
Graph: 0→1, 0→2, 1→3, 2→3
Indegree: [0, 1, 1, 2]

Queue = [0] (indegree 0)

Pop 0: order = [0]
  Process 0→1: indegree[1] = 0 → push 1
  Process 0→2: indegree[2] = 0 → push 2
  Queue = [1, 2]

Pop 1: order = [0, 1]
  Process 1→3: indegree[3] = 1

Pop 2: order = [0, 1, 2]
  Process 2→3: indegree[3] = 0 → push 3
  Queue = [3]

Pop 3: order = [0, 1, 2, 3]

Answer: [0, 1, 2, 3] (valid topological order)
```

---

## Walkthrough 4: Union-Find - Redundant Connection

**Input**: `edges = [[1,2],[1,3],[2,3]]`

```
Initial: parent = [0,1,2,3], each node is its own root

Edge [1,2]: find(1)=1, find(2)=2. Different → unite. parent[2]=1.
  Components: {1,2}, {3}

Edge [1,3]: find(1)=1, find(3)=3. Different → unite. parent[3]=1.
  Components: {1,2,3}

Edge [2,3]: find(2)=1, find(3)=1. SAME! → This edge creates cycle.

Answer: [2,3]
```

---

## Walkthrough 5: DFS Cycle Detection (Directed Graph)

**Input**: `numCourses=3`, `prerequisites = [[0,1],[1,2],[2,0]]`

```
Graph: 1→0, 2→1, 0→2
Color: [white, white, white]

DFS(0): color[0] = gray
  Visit 2: color[2] = white → DFS(2)
    DFS(2): color[2] = gray
      Visit 1: color[1] = white → DFS(1)
        DFS(1): color[1] = gray
          Visit 0: color[0] = GRAY → CYCLE DETECTED!

Return false (cannot finish all courses)
```
