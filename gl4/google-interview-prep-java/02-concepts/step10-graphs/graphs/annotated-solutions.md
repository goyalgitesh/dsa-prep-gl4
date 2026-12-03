# Graph Problems — Annotated Solutions with Inline Visualization

---

## 1. Number of Islands (LC 200) — BFS Flood Fill

**One-line:** Count connected components of '1's in a 2D grid using BFS to "sink" each island once discovered.

**Visual Example:**
```
Input grid:         Output: 3 islands
1 1 0 0 0
1 1 0 0 0          Island A = top-left 2x2 block
0 0 1 0 0          Island B = center '1'
0 0 0 1 1          Island C = bottom-right 1x2 block
```

```java
import java.util.*;

class Solution {
    public int numIslands(char[][] grid) {
        int totalRows = grid.length;
        int totalCols = grid[0].length;
        int islandCount = 0;

        // Direction arrays: right, down, left, up
        // We use these to explore all 4 neighbors of any cell
        int[][] directions = {{0,1},{1,0},{0,-1},{-1,0}};

        for (int row = 0; row < totalRows; row++) {
            for (int col = 0; col < totalCols; col++) {

                // Only start BFS from unvisited land cells
                // Each time we find a '1' that hasn't been sunk, it's a NEW island
                if (grid[row][col] == '1') {
                    islandCount++;

                    // ┌─────────────────────────────────────────────┐
                    // │ BFS STARTS HERE                              │
                    // │ We "sink" (mark '0') every cell reachable    │
                    // │ from (row, col) so we never count it again   │
                    // └─────────────────────────────────────────────┘
                    ArrayDeque<int[]> bfsQueue = new ArrayDeque<>();
                    bfsQueue.add(new int[]{row, col});

                    // Mark as visited immediately when ENQUEUING, not when DEQUEUING
                    // This prevents duplicate entries in the queue
                    grid[row][col] = '0';

                    while (!bfsQueue.isEmpty()) {
                        int[] current = bfsQueue.poll();
                        int currentRow = current[0], currentCol = current[1];

                        // Explore all 4 neighbors
                        for (int[] delta : directions) {
                            int neighborRow = currentRow + delta[0];
                            int neighborCol = currentCol + delta[1];

                            // Bounds check + land check in one condition
                            // Skip if out of bounds OR if it's water/already visited
                            if (neighborRow < 0 || neighborRow >= totalRows ||
                                neighborCol < 0 || neighborCol >= totalCols ||
                                grid[neighborRow][neighborCol] == '0') {
                                continue;
                            }

                            // Sink the neighbor BEFORE pushing to queue
                            // This is our "visited" marker — no separate visited array needed
                            grid[neighborRow][neighborCol] = '0';
                            bfsQueue.add(new int[]{neighborRow, neighborCol});
                        }
                    }
                    // After BFS completes, the entire island is sunk to '0'
                }
            }
        }
        return islandCount;
    }
}
```

### DRY RUN

```
Input:
  1 1 0
  0 1 0
  0 0 1

Step-by-step for island discovery:

--- Scanning cell (0,0): grid[0][0] = '1' → NEW ISLAND (islandCount = 1) ---

  Queue state:         Grid state after sinking:
  ┌───────────┐
  │ (0,0)     │        0 1 0
  └───────────┘        0 1 0
                       0 0 1

  Pop (0,0) → check neighbors:
    (0,1) is '1' → sink it, enqueue
    (1,0) is '0' → skip

  Queue: [(0,1)]       Grid:
                       0 0 0
                       0 1 0
                       0 0 1

  Pop (0,1) → check neighbors:
    (0,0) is '0' → skip
    (0,2) is '0' → skip
    (1,1) is '1' → sink it, enqueue

  Queue: [(1,1)]       Grid:
                       0 0 0
                       0 0 0
                       0 0 1

  Pop (1,1) → check neighbors:
    all neighbors are '0' → skip

  Queue: EMPTY → BFS done for island 1

--- Continue scanning... cell (2,2): grid[2][2] = '1' → NEW ISLAND (islandCount = 2) ---

  Queue: [(2,2)]       Grid:
                       0 0 0
                       0 0 0
                       0 0 0

  Pop (2,2) → no '1' neighbors → done

FINAL ANSWER: 2 islands
```

---

## 2. Rotting Oranges (LC 994) — Multi-source BFS

**One-line:** All rotten oranges spread simultaneously each minute; find how many minutes until all oranges are rotten (or return -1 if impossible).

**Visual Example:**
```
Input:              Minute 0    Minute 1    Minute 2    Minute 3    Minute 4
2 1 1               R f f       R R f       R R R       R R R       R R R
1 1 0     →         f f .       R f .       R R .       R R .       R R .
0 1 2               . f R       . R R       . R R       . R R       . R R

Output: 4 minutes
(R = rotten, f = fresh, . = empty)
```

```java
import java.util.*;

class Solution {
    public int orangesRotting(int[][] grid) {
        int totalRows = grid.length;
        int totalCols = grid[0].length;
        int freshCount = 0;
        int minutesElapsed = 0;

        // BFS queue stores {row, col}
        // We enqueue ALL initially rotten oranges FIRST — this is "multi-source" BFS
        // Think of it as: all rotten oranges start spreading at time 0 simultaneously
        ArrayDeque<int[]> bfsQueue = new ArrayDeque<>();

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 1: Census — count fresh oranges, enqueue rotten ones   │
        // │ The multi-source trick: all sources go in at "level 0"       │
        // └──────────────────────────────────────────────────────────────┘
        for (int row = 0; row < totalRows; row++) {
            for (int col = 0; col < totalCols; col++) {
                if (grid[row][col] == 2) {
                    // Every initially rotten orange is a BFS source
                    bfsQueue.add(new int[]{row, col});
                } else if (grid[row][col] == 1) {
                    freshCount++;
                }
            }
        }

        // Edge case: no fresh oranges → already done, 0 minutes
        if (freshCount == 0) return 0;

        int[][] directions = {{0,1},{1,0},{0,-1},{-1,0}};

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 2: BFS level-by-level                                  │
        // │ Each "level" = one minute of rot spreading                   │
        // │ We process all oranges at the current time step together     │
        // └──────────────────────────────────────────────────────────────┘
        while (!bfsQueue.isEmpty()) {
            int orangesAtThisMinute = bfsQueue.size();

            // Process ALL oranges that became rotten at the same minute
            // This ensures we count time correctly (level-order traversal)
            for (int i = 0; i < orangesAtThisMinute; i++) {
                int[] current = bfsQueue.poll();
                int currentRow = current[0], currentCol = current[1];

                for (int[] delta : directions) {
                    int neighborRow = currentRow + delta[0];
                    int neighborCol = currentCol + delta[1];

                    // Only rot FRESH oranges (value 1)
                    // Rotten (2) and empty (0) are skipped
                    if (neighborRow < 0 || neighborRow >= totalRows ||
                        neighborCol < 0 || neighborCol >= totalCols ||
                        grid[neighborRow][neighborCol] != 1) {
                        continue;
                    }

                    // This fresh orange becomes rotten — decrement our counter
                    grid[neighborRow][neighborCol] = 2;
                    freshCount--;
                    bfsQueue.add(new int[]{neighborRow, neighborCol});
                }
            }

            // Only increment time if we actually processed a full level
            // AND there are more oranges to process (avoids off-by-one)
            if (!bfsQueue.isEmpty()) {
                minutesElapsed++;
            }
        }

        // If any fresh orange is unreachable (isolated), freshCount > 0
        return (freshCount == 0) ? minutesElapsed : -1;
    }
}
```

### DRY RUN

```
Input:
  2 1 1
  0 1 1
  1 0 1

Initial state:
  freshCount = 6
  Queue (all initially rotten): [(0,0)]

--- Minute 0 → processing level with 1 orange ---

  Pop (0,0):
    neighbor (0,1) is fresh → rot it, freshCount=5, enqueue
    neighbor (1,0) is 0    → skip

  Queue after level: [(0,1)]
  minutesElapsed = 1
  Grid:
    2 2 1
    0 1 1
    1 0 1

--- Minute 1 → processing level with 1 orange ---

  Pop (0,1):
    (0,2) is fresh → rot, freshCount=4, enqueue
    (1,1) is fresh → rot, freshCount=3, enqueue
    (0,0) is 2     → skip

  Queue after level: [(0,2), (1,1)]
  minutesElapsed = 2
  Grid:
    2 2 2
    0 2 1
    1 0 1

--- Minute 2 → processing level with 2 oranges ---

  Pop (0,2):
    (1,2) is fresh → rot, freshCount=2, enqueue
  Pop (1,1):
    (2,1) is 0 → skip  (already not fresh)

  Queue after level: [(1,2)]
  minutesElapsed = 3
  Grid:
    2 2 2
    0 2 2
    1 0 1

--- Minute 3 → processing level with 1 orange ---

  Pop (1,2):
    (2,2) is fresh → rot, freshCount=1, enqueue

  Queue after level: [(2,2)]
  minutesElapsed = 4
  Grid:
    2 2 2
    0 2 2
    1 0 2

--- Minute 4 → processing level with 1 orange ---

  Pop (2,2):
    no fresh neighbors

  Queue: EMPTY
  minutesElapsed stays at 4

freshCount = 1 (cell (2,0) is unreachable!)
RETURN -1
```

---

## 3. Course Schedule II (LC 210) — Kahn's Topological Sort

**One-line:** Given prerequisites, return a valid order to take all courses, or empty array if a cycle exists (impossible to finish).

**Visual Example:**
```
numCourses = 4
prerequisites = [[1,0],[2,0],[3,1],[3,2]]

Graph:
  0 → 1 → 3
  0 → 2 → 3

Valid order: [0, 1, 2, 3] or [0, 2, 1, 3]
(Must take 0 before 1 and 2; must take 1 and 2 before 3)
```

```java
import java.util.*;

class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        // adjacencyList[course] = list of courses that DEPEND on 'course'
        // inDegree[course] = number of prerequisites not yet completed
        List<List<Integer>> adjacencyList = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adjacencyList.add(new ArrayList<>());
        int[] inDegree = new int[numCourses];

        // ┌──────────────────────────────────────────────────────────────┐
        // │ BUILD GRAPH                                                   │
        // │ Edge from prerequisite → dependent course                     │
        // │ "To take course[0], you must first complete course[1]"        │
        // │ So edge goes: course[1] → course[0]                           │
        // └──────────────────────────────────────────────────────────────┘
        for (int[] prereq : prerequisites) {
            int dependentCourse = prereq[0];
            int prerequisiteCourse = prereq[1];
            adjacencyList.get(prerequisiteCourse).add(dependentCourse);
            inDegree[dependentCourse]++;
        }

        // ┌──────────────────────────────────────────────────────────────┐
        // │ INITIALIZE: Enqueue all courses with NO prerequisites         │
        // │ These can be taken immediately — they are our starting points │
        // │                                                               │
        // │ State visualization for the example:                          │
        // │   inDegree = [0, 1, 1, 2]                                     │
        // │              ↑              Course 0 has no prereqs            │
        // │   Queue: [0]                                                  │
        // └──────────────────────────────────────────────────────────────┘
        ArrayDeque<Integer> readyCourses = new ArrayDeque<>();
        for (int course = 0; course < numCourses; course++) {
            if (inDegree[course] == 0) {
                readyCourses.add(course);
            }
        }

        List<Integer> topologicalOrder = new ArrayList<>();

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PROCESS: Take one ready course at a time                      │
        // │ After completing a course, reduce inDegree of dependents      │
        // │ When a dependent's inDegree hits 0, it becomes "ready"        │
        // └──────────────────────────────────────────────────────────────┘
        while (!readyCourses.isEmpty()) {
            int currentCourse = readyCourses.poll();

            // "Take" this course — add to our ordering
            topologicalOrder.add(currentCourse);

            // For every course that depends on currentCourse,
            // one of its prerequisites is now satisfied
            for (int dependentCourse : adjacencyList.get(currentCourse)) {
                inDegree[dependentCourse]--;

                // If ALL prerequisites for dependentCourse are satisfied,
                // it's now ready to be taken
                if (inDegree[dependentCourse] == 0) {
                    readyCourses.add(dependentCourse);
                }
            }
        }

        // If we couldn't take all courses, a cycle exists (deadlock)
        // Example cycle: A requires B, B requires A → neither can start
        if (topologicalOrder.size() != numCourses) {
            return new int[0];  // impossible
        }

        return topologicalOrder.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

### DRY RUN

```
Input: numCourses=4, prerequisites=[[1,0],[2,0],[3,1],[3,2]]

After building graph:
  adjacencyList:
    0 → [1, 2]    (completing 0 unlocks 1 and 2)
    1 → [3]       (completing 1 unlocks 3)
    2 → [3]       (completing 2 unlocks 3)
    3 → []

  inDegree: [0, 1, 1, 2]
             ↑  ↑  ↑  ↑
             │  │  │  └─ needs 2 prereqs (courses 1 and 2)
             │  │  └──── needs 1 prereq  (course 0)
             │  └─────── needs 1 prereq  (course 0)
             └────────── FREE to take!

Initial Queue: [0]
topologicalOrder: []

--- Iteration 1 ---
  Pop course 0
  topologicalOrder: [0]
  Reduce dependents of 0:
    inDegree[1]: 1 → 0  ← NOW READY! Enqueue 1
    inDegree[2]: 1 → 0  ← NOW READY! Enqueue 2
  Queue: [1, 2]
  inDegree: [0, 0, 0, 2]

--- Iteration 2 ---
  Pop course 1
  topologicalOrder: [0, 1]
  Reduce dependents of 1:
    inDegree[3]: 2 → 1  (still has unmet prereq)
  Queue: [2]
  inDegree: [0, 0, 0, 1]

--- Iteration 3 ---
  Pop course 2
  topologicalOrder: [0, 1, 2]
  Reduce dependents of 2:
    inDegree[3]: 1 → 0  ← NOW READY! Enqueue 3
  Queue: [3]
  inDegree: [0, 0, 0, 0]

--- Iteration 4 ---
  Pop course 3
  topologicalOrder: [0, 1, 2, 3]
  No dependents
  Queue: EMPTY

topologicalOrder.size() == 4 == numCourses → valid!
RETURN [0, 1, 2, 3]
```

---

## 4. Network Delay Time (LC 743) — Dijkstra's Algorithm

**One-line:** Find the minimum time for a signal to reach ALL nodes from a source; return -1 if any node is unreachable.

**Visual Example:**
```
times = [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2 (source=node 2)

Graph (directed, weighted):
  2 --1--> 1
  2 --1--> 3 --1--> 4

Shortest paths from node 2:
  to 1: cost 1
  to 3: cost 1
  to 4: cost 2 (via 3)

Answer: max(1, 1, 2) = 2
```

```java
import java.util.*;

class Solution {
    public int networkDelayTime(int[][] times, int numNodes, int sourceNode) {
        // Build adjacency list: node → [(neighbor, weight), ...]
        List<List<int[]>> adjacencyList = new ArrayList<>();
        for (int i = 0; i <= numNodes; i++) adjacencyList.add(new ArrayList<>());
        for (int[] edge : times) {
            int fromNode = edge[0];
            int toNode = edge[1];
            int travelTime = edge[2];
            adjacencyList.get(fromNode).add(new int[]{toNode, travelTime});
        }

        // ┌──────────────────────────────────────────────────────────────┐
        // │ DIJKSTRA SETUP                                                │
        // │ shortestDist[node] = minimum time to reach 'node' from source │
        // │ Initialize all to Integer.MAX_VALUE (unreachable) except source = 0 │
        // │                                                               │
        // │ Min-heap stores {distance, node} — smallest distance on top   │
        // │ WHY min-heap? We always want to process the closest           │
        // │ unfinalized node first (greedy choice that makes Dijkstra     │
        // │ correct for non-negative weights)                             │
        // └──────────────────────────────────────────────────────────────┘
        int[] shortestDist = new int[numNodes + 1];
        Arrays.fill(shortestDist, Integer.MAX_VALUE);
        shortestDist[sourceNode] = 0;

        // Min-heap: {distance_from_source, node_id}
        // Java's PriorityQueue is a min-heap by default; the comparator orders by distance
        PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        minHeap.add(new int[]{0, sourceNode});

        while (!minHeap.isEmpty()) {
            int[] top = minHeap.poll();
            int currentDist = top[0], currentNode = top[1];

            // ┌────────────────────────────────────────────────────────┐
            // │ STALE ENTRY CHECK                                       │
            // │ If we've already found a shorter path to currentNode,   │
            // │ this heap entry is outdated — skip it.                   │
            // │ This replaces the need for a "visited" set.             │
            // │ WHY: We might push multiple entries for the same node   │
            // │ when we discover shorter paths; only the first pop      │
            // │ (shortest) matters.                                      │
            // └────────────────────────────────────────────────────────┘
            if (currentDist > shortestDist[currentNode]) {
                continue;
            }

            // Relax all edges from currentNode
            for (int[] edge : adjacencyList.get(currentNode)) {
                int neighbor = edge[0], edgeWeight = edge[1];
                int candidateDist = currentDist + edgeWeight;

                // Only update if we found a STRICTLY shorter path
                // This is the "relaxation" step — core of Dijkstra
                if (candidateDist < shortestDist[neighbor]) {
                    shortestDist[neighbor] = candidateDist;
                    minHeap.add(new int[]{candidateDist, neighbor});
                }
            }
        }

        // The answer is the MAXIMUM shortest-path among all nodes
        // because we need ALL nodes to receive the signal
        int maxDelay = 0;
        for (int node = 1; node <= numNodes; node++) {
            if (shortestDist[node] == Integer.MAX_VALUE) {
                return -1;  // This node is unreachable
            }
            maxDelay = Math.max(maxDelay, shortestDist[node]);
        }
        return maxDelay;
    }
}
```

### DRY RUN

```
Input: times=[[2,1,1],[2,3,1],[3,4,1]], n=4, source=2

Adjacency list:
  1 → []
  2 → [(1,1), (3,1)]
  3 → [(4,1)]
  4 → []

Initial state:
  shortestDist: [_, INF, 0, INF, INF]  (index 0 unused, source=2 is 0)
  MinHeap: [(0, 2)]

--- Pop (dist=0, node=2) ---
  0 == shortestDist[2]? YES → process it
  Relax edges from node 2:
    → neighbor 1: candidateDist = 0+1 = 1 < INF → UPDATE shortestDist[1]=1, push (1,1)
    → neighbor 3: candidateDist = 0+1 = 1 < INF → UPDATE shortestDist[3]=1, push (1,3)

  shortestDist: [_, 1, 0, 1, INF]
  MinHeap: [(1,1), (1,3)]

--- Pop (dist=1, node=1) ---
  1 == shortestDist[1]? YES → process it
  Node 1 has no outgoing edges → nothing to relax

  MinHeap: [(1,3)]

--- Pop (dist=1, node=3) ---
  1 == shortestDist[3]? YES → process it
  Relax edges from node 3:
    → neighbor 4: candidateDist = 1+1 = 2 < INF → UPDATE shortestDist[4]=2, push (2,4)

  shortestDist: [_, 1, 0, 1, 2]
  MinHeap: [(2,4)]

--- Pop (dist=2, node=4) ---
  2 == shortestDist[4]? YES → process it
  Node 4 has no outgoing edges → nothing to relax

  MinHeap: EMPTY → done

Final shortestDist: [_, 1, 0, 1, 2]
Max among nodes 1..4 (excluding source dist 0): max(1, 0, 1, 2) = 2
RETURN 2
```

---

## 5. Accounts Merge (LC 721) — Union-Find

**One-line:** Merge accounts that share any email address (same person), return sorted merged accounts.

**Visual Example:**
```
Input:
  ["John", "john@mail.com", "john_work@mail.com"]   ← account 0
  ["John", "john@mail.com", "john_home@mail.com"]   ← account 1
  ["Mary", "mary@mail.com"]                          ← account 2

john@mail.com appears in accounts 0 AND 1 → same person → merge!

Output:
  ["John", "john@mail.com", "john_home@mail.com", "john_work@mail.com"]
  ["Mary", "mary@mail.com"]
```

```java
import java.util.*;

class Solution {
    // ┌──────────────────────────────────────────────────────────────┐
    // │ UNION-FIND DATA STRUCTURE                                     │
    // │ parent[i] = the representative (root) of i's group           │
    // │ rank[i] = tree height heuristic for balancing                 │
    // │                                                               │
    // │ WHY Union-Find? We need to group accounts dynamically as we   │
    // │ discover shared emails. Union-Find does this in near-O(1)     │
    // │ amortized per operation.                                       │
    // └──────────────────────────────────────────────────────────────┘
    int[] parent;
    int[] rank;

    // Find with PATH COMPRESSION
    // Every node along the path gets directly connected to root
    // This flattens the tree → future finds are O(1)
    int find(int node) {
        if (parent[node] != node) {
            parent[node] = find(parent[node]);  // path compression
        }
        return parent[node];
    }

    // Union by RANK — attach shorter tree under taller tree
    // This keeps the tree balanced → find stays near O(1)
    void unite(int nodeA, int nodeB) {
        int rootA = find(nodeA);
        int rootB = find(nodeB);
        if (rootA == rootB) return;  // already in same group

        // Attach smaller-rank tree under larger-rank tree
        if (rank[rootA] < rank[rootB]) {
            parent[rootA] = rootB;
        } else if (rank[rootA] > rank[rootB]) {
            parent[rootB] = rootA;
        } else {
            parent[rootB] = rootA;
            rank[rootA]++;  // only increases when both ranks are equal
        }
    }

    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        int numAccounts = accounts.size();

        // Initialize Union-Find: each account is its own group initially
        parent = new int[numAccounts];
        rank = new int[numAccounts];
        for (int i = 0; i < numAccounts; i++) {
            parent[i] = i;
        }

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 1: Map each email to the FIRST account that owns it     │
        // │ If an email was seen before in a different account,            │
        // │ UNION those two accounts (they belong to the same person)     │
        // │                                                               │
        // │ emailToAccountId:                                             │
        // │   "john@mail.com"      → 0  (first seen in account 0)        │
        // │   "john_work@mail.com" → 0  (first seen in account 0)        │
        // │                                                               │
        // │ When processing account 1:                                    │
        // │   "john@mail.com" already mapped to 0 → UNION(1, 0)          │
        // └──────────────────────────────────────────────────────────────┘
        Map<String, Integer> emailToAccountId = new HashMap<>();

        for (int accountIdx = 0; accountIdx < numAccounts; accountIdx++) {
            // accounts[i][0] is the name; emails start at index 1
            for (int emailIdx = 1; emailIdx < accounts.get(accountIdx).size(); emailIdx++) {
                String email = accounts.get(accountIdx).get(emailIdx);

                if (emailToAccountId.containsKey(email)) {
                    // This email exists in another account → same person!
                    unite(accountIdx, emailToAccountId.get(email));
                } else {
                    // First time seeing this email — claim it for this account
                    emailToAccountId.put(email, accountIdx);
                }
            }
        }

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 2: Group all emails by their root account               │
        // │ Use a TreeSet to automatically sort and deduplicate emails     │
        // └──────────────────────────────────────────────────────────────┘
        Map<Integer, TreeSet<String>> rootToEmails = new TreeMap<>();

        for (Map.Entry<String, Integer> entry : emailToAccountId.entrySet()) {
            int rootAccount = find(entry.getValue());
            rootToEmails.computeIfAbsent(rootAccount, k -> new TreeSet<>()).add(entry.getKey());
        }

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 3: Build result — name + sorted emails for each group   │
        // └──────────────────────────────────────────────────────────────┘
        List<List<String>> mergedAccounts = new ArrayList<>();
        for (Map.Entry<Integer, TreeSet<String>> entry : rootToEmails.entrySet()) {
            int rootIdx = entry.getKey();
            List<String> account = new ArrayList<>();
            account.add(accounts.get(rootIdx).get(0));  // name from root account
            for (String email : entry.getValue()) {
                account.add(email);
            }
            mergedAccounts.add(account);
        }

        return mergedAccounts;
    }
}
```

### DRY RUN

```
Input:
  Account 0: ["John", "A@mail", "B@mail"]
  Account 1: ["John", "B@mail", "C@mail"]
  Account 2: ["Mary", "D@mail"]

Initial Union-Find:
  parent: [0, 1, 2]   (each is its own root)
  rank:   [0, 0, 0]

--- Processing Account 0 ---
  email "A@mail": not seen → emailToAccountId["A@mail"] = 0
  email "B@mail": not seen → emailToAccountId["B@mail"] = 0

  emailToAccountId: {A@mail→0, B@mail→0}
  parent: [0, 1, 2]  (no unions yet)

--- Processing Account 1 ---
  email "B@mail": ALREADY SEEN in account 0!
    → unite(1, 0)
    → rootA=1, rootB=0, same rank → parent[0] = 1, rank[1]++

  parent: [1, 1, 2]   ← accounts 0 and 1 are merged!
  rank:   [0, 1, 0]

  email "C@mail": not seen → emailToAccountId["C@mail"] = 1

--- Processing Account 2 ---
  email "D@mail": not seen → emailToAccountId["D@mail"] = 2

  Final emailToAccountId: {A@mail→0, B@mail→0, C@mail→1, D@mail→2}
  Final parent: [1, 1, 2]

--- PHASE 2: Group by root ---
  "A@mail" → account 0 → find(0) = 1 → group 1
  "B@mail" → account 0 → find(0) = 1 → group 1
  "C@mail" → account 1 → find(1) = 1 → group 1
  "D@mail" → account 2 → find(2) = 2 → group 2

  rootToEmails:
    1 → {A@mail, B@mail, C@mail}
    2 → {D@mail}

--- PHASE 3: Build result ---
  Group 1: name = accounts[1][0] = "John"
    → ["John", "A@mail", "B@mail", "C@mail"]
  Group 2: name = accounts[2][0] = "Mary"
    → ["Mary", "D@mail"]

RETURN [["John","A@mail","B@mail","C@mail"], ["Mary","D@mail"]]
```

---

## 6. Shortest Bridge (LC 934) — DFS to Find + BFS to Expand

**One-line:** Find the shortest bridge (minimum flips of 0→1) to connect two islands in a binary grid.

**Visual Example:**
```
Input:              Step 1: DFS finds island A    Step 2: BFS expands outward
0 1 0               0 A 0                         BFS level 0: all A cells
0 0 0               0 0 0                         BFS level 1: neighbors of A (distance 1)
0 0 1               0 0 1                         BFS level 2: hits island B → answer = 1

Output: 2 (need to flip 2 zeros)

Actually for this grid:
  Shortest path from island A (cell 0,1) to island B (cell 2,2):
  (0,1)→(1,1)→(1,2)→(2,2) = cross 2 water cells
  Answer: 2
```

```java
import java.util.*;

class Solution {
    private int[][] grid;
    private int gridSize;
    private final int[][] directions = {{0,1},{1,0},{0,-1},{-1,0}};
    private final ArrayDeque<int[]> bfsQueue = new ArrayDeque<>();

    // DFS helper (replaces the C++ lambda) — marks island cells as 2 and adds to queue
    // Using a stack-based approach to avoid stack overflow on large grids
    private void dfsMarkIsland(int startRow, int startCol) {
        // Use a DFS stack instead of recursion for safety
        ArrayDeque<int[]> dfsStack = new ArrayDeque<>();
        dfsStack.push(new int[]{startRow, startCol});
        grid[startRow][startCol] = 2;  // mark as "island A"

        while (!dfsStack.isEmpty()) {
            int[] cell = dfsStack.pop();
            int row = cell[0], col = cell[1];

            // Every cell of island A becomes a BFS source
            bfsQueue.add(new int[]{row, col});

            for (int[] d : directions) {
                int newRow = row + d[0];
                int newCol = col + d[1];
                if (newRow >= 0 && newRow < gridSize &&
                    newCol >= 0 && newCol < gridSize &&
                    grid[newRow][newCol] == 1) {
                    // Mark before pushing to avoid revisiting
                    grid[newRow][newCol] = 2;
                    dfsStack.push(new int[]{newRow, newCol});
                }
            }
        }
    }

    public int shortestBridge(int[][] grid) {
        this.grid = grid;
        gridSize = grid.length;
        bfsQueue.clear();
        boolean foundFirstIsland = false;

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 1: Find any cell of island A, then DFS to mark ALL     │
        // │ cells of island A with value 2                                │
        // │ Simultaneously, push all island A cells into BFS queue        │
        // │ WHY? Island A's border cells are our multi-source BFS starts  │
        // └──────────────────────────────────────────────────────────────┘

        // Find the first '1' cell — it belongs to island A
        for (int row = 0; row < gridSize && !foundFirstIsland; row++) {
            for (int col = 0; col < gridSize && !foundFirstIsland; col++) {
                if (grid[row][col] == 1) {
                    dfsMarkIsland(row, col);
                    foundFirstIsland = true;
                }
            }
        }

        // ┌──────────────────────────────────────────────────────────────┐
        // │ PHASE 2: Multi-source BFS expanding outward from island A     │
        // │                                                               │
        // │ Grid state after DFS:                                         │
        // │   2 = island A (already found and marked)                     │
        // │   1 = island B (target — stop when we reach it!)              │
        // │   0 = water (we expand through this)                          │
        // │                                                               │
        // │ Each BFS level = one unit of bridge length                     │
        // │ When BFS touches a '1' cell, we've reached island B!          │
        // └──────────────────────────────────────────────────────────────┘
        int bridgeLength = 0;

        while (!bfsQueue.isEmpty()) {
            int cellsAtThisLevel = bfsQueue.size();

            for (int i = 0; i < cellsAtThisLevel; i++) {
                int[] cell = bfsQueue.poll();
                int row = cell[0], col = cell[1];

                for (int[] d : directions) {
                    int newRow = row + d[0];
                    int newCol = col + d[1];

                    // Bounds check
                    if (newRow < 0 || newRow >= gridSize ||
                        newCol < 0 || newCol >= gridSize) {
                        continue;
                    }

                    // If we hit island B (still marked as 1), we're done!
                    if (grid[newRow][newCol] == 1) {
                        return bridgeLength;
                    }

                    // If it's water (0), expand into it
                    // Mark as 2 to avoid revisiting
                    if (grid[newRow][newCol] == 0) {
                        grid[newRow][newCol] = 2;
                        bfsQueue.add(new int[]{newRow, newCol});
                    }
                    // If it's 2 (already part of island A or visited), skip
                }
            }

            // One full level of expansion = one bridge cell
            bridgeLength++;
        }

        return bridgeLength;  // should not reach here for valid input
    }
}
```

### DRY RUN

```
Input:
  1 1 0
  0 0 0
  0 0 1

--- PHASE 1: DFS from (0,0) to mark island A ---

  DFS starts at (0,0), marks it as 2
  Stack: [(0,0)]

  Pop (0,0):
    push to BFS queue
    neighbor (0,1) is 1 → mark as 2, push to DFS stack
    neighbor (1,0) is 0 → skip

  Stack: [(0,1)]

  Pop (0,1):
    push to BFS queue
    all neighbors are 0 or 2 → skip

  DFS complete.

  Grid after DFS:         BFS Queue (all island A cells):
    2 2 0                  [(0,0), (0,1)]
    0 0 0
    0 0 1

--- PHASE 2: BFS expanding from island A ---

  bridgeLength = 0, Queue size = 2

  Level 0 processing (bridgeLength will become 1 after this level):
    Pop (0,0): neighbors (1,0) is 0 → mark 2, enqueue
    Pop (0,1): neighbors (1,1) is 0 → mark 2, enqueue
                          (0,2) is 0 → mark 2, enqueue

  Grid:                   Queue: [(1,0), (1,1), (0,2)]
    2 2 2
    2 2 0
    0 0 1

  bridgeLength = 1

  Level 1 processing (bridgeLength will become 2 after this level):
    Pop (1,0): neighbor (2,0) is 0 → mark 2, enqueue
    Pop (1,1): neighbor (1,2) is 0 → mark 2, enqueue
               neighbor (2,1) is 0 → mark 2, enqueue
    Pop (0,2): neighbor (1,2) already handled

  Grid:                   Queue: [(2,0), (1,2), (2,1)]
    2 2 2
    2 2 2
    2 2 1

  bridgeLength = 2

  Level 2 processing:
    Pop (2,0): neighbor (2,1) is 2 → skip
    Pop (1,2): neighbor (2,2) is 1 → FOUND ISLAND B!

  RETURN bridgeLength = 2

Answer: 2 (we need to flip 2 water cells to connect the islands)
```

---

## Summary of Patterns

| Problem | Technique | Key Insight |
|---------|-----------|-------------|
| Number of Islands | BFS flood fill | Sink visited cells to avoid extra space |
| Rotting Oranges | Multi-source BFS | All sources start at level 0 simultaneously |
| Course Schedule II | Kahn's (BFS topo sort) | Process nodes with inDegree 0; detect cycles via count |
| Network Delay Time | Dijkstra | Greedy: always expand cheapest unfinalized node |
| Accounts Merge | Union-Find | Union accounts sharing an email; path compression for speed |
| Shortest Bridge | DFS + BFS | DFS identifies one component; BFS measures distance to other |
