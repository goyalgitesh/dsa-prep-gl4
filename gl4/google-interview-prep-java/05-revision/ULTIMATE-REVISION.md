# ULTIMATE ONE-DAY REVISION GUIDE — Google L4

**Time budget**: Tier 1 (2h) → Tier 2 (2h) → Tier 3 (1.5h) → Tier 4 (30min)

---

## TIER 1: MUST KNOW (70%+ of Google interviews)

### 1. BFS (Grid + Multi-source)

**When**: Shortest path in unweighted graph, level-by-level processing, min steps

**Template: Grid BFS**
```java
// WHY: BFS guarantees shortest path in unweighted graphs
// Each cell is visited exactly once → O(m*n)
int[][] bfs(int[][] grid, int startR, int startC) {
    int m = grid.length, n = grid[0].length;
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, -1);
    Deque<int[]> q = new ArrayDeque<>();

    // WHY: mark visited BEFORE pushing to prevent duplicates in queue
    dist[startR][startC] = 0;
    q.offer(new int[]{startR, startC});

    int[] dirs = {0, 1, 0, -1, 0}; // WHY: compact 4-direction encoding
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int r = cur[0], c = cur[1];
        for (int d = 0; d < 4; d++) {
            int nr = r + dirs[d], nc = c + dirs[d + 1];
            // WHY: check bounds AND unvisited in one condition
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.offer(new int[]{nr, nc});
            }
        }
    }
    return dist;
}
```

**Template: Multi-source BFS**
```java
// WHY: instead of running BFS from each source separately O(k*m*n),
// push ALL sources at distance 0 → single O(m*n) pass
int[][] multiSourceBFS(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, -1);
    Deque<int[]> q = new ArrayDeque<>();

    // WHY: all sources start at distance 0 simultaneously
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            if (grid[i][j] == 1) { dist[i][j] = 0; q.offer(new int[]{i, j}); }

    int[] dirs = {0, 1, 0, -1, 0};
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int r = cur[0], c = cur[1];
        for (int d = 0; d < 4; d++) {
            int nr = r + dirs[d], nc = c + dirs[d + 1];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.offer(new int[]{nr, nc});
            }
        }
    }
    return dist;
}
```

**Dry Run: Rotting Oranges [[2,1,1],[1,1,0],[0,1,1]]**
```
Initial queue: [(0,0)] at dist=0
Level 0 done. Queue: [(0,1), (1,0)]  dist=1
Level 1 done. Queue: [(0,2), (1,1)]  dist=2
Level 2 done. Queue: [(2,1), (1,2)]  dist=3  ← but (1,2) is 0, skip
Actually: (2,1) pushed at dist=3
Level 3 done. Queue: [(2,2)]  dist=4
Answer: 4 minutes
```

**Complexity**: O(m×n) time, O(m×n) space
**Gotcha**: Mark visited BEFORE pushing (not after popping) to avoid duplicates in queue

---

### 2. Dijkstra (Standard + Minimax)

**When**: Weighted graph with non-negative edges

**Template: Standard Dijkstra**
```java
// WHY: greedy — always process the closest unfinished node
// Priority queue stores {distance, node}, min-heap extracts smallest first
int[] dijkstra(List<List<int[]>> adj, int src, int n) {   // adj[u] = list of {v, w}
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    // WHY: comparator on a[0] makes it a min-heap (smallest distance on top)
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

    dist[src] = 0;
    pq.offer(new int[]{0, src});

    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int d = top[0], u = top[1];

        // WHY: skip stale entries — this node was already processed with a shorter path
        if (d > dist[u]) continue;

        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            // WHY: relaxation — found a shorter path to v through u
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.offer(new int[]{dist[v], v});
            }
        }
    }
    return dist;
}
```

**Template: Minimax Dijkstra (minimize maximum along path)**
```java
// WHY: same structure as Dijkstra but cost = max(cost_so_far, edge_weight)
// Used for: Swim in Rising Water, Path With Minimum Effort
int minimaxPath(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    int[][] cost = new int[m][n];
    for (int[] row : cost) Arrays.fill(row, Integer.MAX_VALUE);
    // WHY: stores {max_value_on_path_so_far, row, col}
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

    cost[0][0] = grid[0][0];
    pq.offer(new int[]{grid[0][0], 0, 0});
    int[] dirs = {0, 1, 0, -1, 0};

    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int maxSoFar = top[0], r = top[1], c = top[2];
        if (r == m - 1 && c == n - 1) return maxSoFar; // WHY: first time we reach dest = optimal
        if (maxSoFar > cost[r][c]) continue; // WHY: stale entry

        for (int d = 0; d < 4; d++) {
            int nr = r + dirs[d], nc = c + dirs[d + 1];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                // WHY: cost to reach neighbor = max of (cost to reach here, neighbor's value)
                int newCost = Math.max(maxSoFar, grid[nr][nc]);
                if (newCost < cost[nr][nc]) {
                    cost[nr][nc] = newCost;
                    pq.offer(new int[]{newCost, nr, nc});
                }
            }
        }
    }
    return -1;
}
```

**Dry Run: graph with edges 0→1(2), 0→2(10), 1→2(3), 2→3(1), src=0**
```
Initial: dist=[0, ∞, ∞, ∞], pq={(0,0)}

Pop (0,0): relax 0→1: dist[1]=2, 0→2: dist[2]=10
  pq={(2,1), (10,2)}

Pop (2,1): relax 1→2: dist[2]=min(10,2+3)=5
  pq={(5,2), (10,2)}

Pop (5,2): relax 2→3: dist[3]=6
  pq={(6,3), (10,2)}

Pop (6,3): destination. Answer=6
Pop (10,2): 10 > dist[2]=5, SKIP (stale)
```

**Complexity**: O((V+E) log V) time, O(V) space
**Gotcha**: MUST skip stale entries. Never use Dijkstra with negative weights.

---

### 3. Interval Scheduling (Sweep Line + Two Heaps)

**When**: Meeting rooms, maximum overlap, resource allocation

**Template: Sweep Line (count max overlap)**
```java
// WHY: convert intervals to events, sort, sweep to find max concurrent
int minRooms(int[][] intervals) {
    List<int[]> events = new ArrayList<>();
    for (int[] iv : intervals) {
        events.add(new int[]{iv[0], +1});  // WHY: +1 = interval starts
        events.add(new int[]{iv[1], -1});  // WHY: -1 = interval ends
    }
    // WHY: sort by time; at same time, end (-1) before start (+1)
    // This handles half-open intervals [start, end) — touching is NOT overlap
    events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

    int current = 0, maxRooms = 0;
    for (int[] ev : events) {
        current += ev[1];
        maxRooms = Math.max(maxRooms, current);
    }
    return maxRooms;
}
```

**Template: Meeting Rooms III (assign to specific rooms with delays)**
```java
// WHY: two heaps — free rooms (by index) and busy rooms (by end time)
int mostBooked(int n, int[][] meetings) {
    Arrays.sort(meetings, (a, b) -> Integer.compare(a[0], b[0])); // WHY: process in start-time order

    // WHY: min-heap of room indices (smallest index = highest priority)
    PriorityQueue<Integer> freeRooms = new PriorityQueue<>();
    for (int i = 0; i < n; i++) freeRooms.offer(i);

    // WHY: min-heap of {end_time, room_id} — earliest available first
    PriorityQueue<long[]> busyRooms = new PriorityQueue<>((a, b) ->
        a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));

    int[] count = new int[n];

    for (int[] m : meetings) {
        long start = m[0], duration = m[1] - m[0];

        // WHY: release all rooms that are free by this meeting's start time
        while (!busyRooms.isEmpty() && busyRooms.peek()[0] <= start) {
            freeRooms.offer((int) busyRooms.poll()[1]);
        }

        if (!freeRooms.isEmpty()) {
            // WHY: assign to smallest-index free room
            int room = freeRooms.poll();
            busyRooms.offer(new long[]{start + duration, room});
            count[room]++;
        } else {
            // WHY: no free room — wait for the earliest one
            long[] top = busyRooms.poll();
            long endTime = top[0];
            int room = (int) top[1];
            // WHY: delayed meeting keeps same DURATION (not same end time!)
            busyRooms.offer(new long[]{endTime + duration, room});
            count[room]++;
        }
    }
    int best = 0;
    for (int i = 1; i < n; i++) if (count[i] > count[best]) best = i;
    return best;
}
```

**Dry Run: n=2, meetings=[[0,10],[1,5],[2,7],[3,4]]**
```
Meeting [0,10]: freeRooms={0,1}. Assign room 0. busy={(10,0)}, free={1}
Meeting [1,5]:  No rooms freed (10>1). Assign room 1. busy={(5,1),(10,0)}, free={}
Meeting [2,7]:  No rooms freed (5>2). No free room! Wait for (5,1).
                Delayed: starts at 5, duration=5, ends at 10. busy={(10,0),(10,1)}
                count=[1,2]
Meeting [3,4]:  No rooms freed (10>3). No free room! Wait for (10,0).
                Delayed: starts at 10, duration=1, ends at 11. busy={(10,1),(11,0)}
                count=[2,2]
Result: tie → smallest index → room 0
```

**Complexity**: O(n log n) time (sort + heap ops), O(n) space
**Gotcha**: Half-open [start,end) means end==start of next is NOT overlap. Delayed meetings keep same duration.

---

### 4. Prefix Sum + HashMap

**When**: Subarray sum equals k, divisible by k, longest with sum k

**Template: Count subarrays with sum = k**
```java
// WHY: prefix[j] - prefix[i] = k means subarray (i,j] has sum k
// Rearranged: prefix[i] = prefix[j] - k → count how many previous prefixes equal this
int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    // WHY: empty prefix (sum=0 before any element) exists once
    // Without this, we'd miss subarrays starting from index 0
    count.put(0, 1);

    int prefix = 0, result = 0;
    for (int num : nums) {
        prefix += num;
        // WHY: how many previous prefix sums equal (current - k)?
        // Each one represents a valid subarray ending here
        result += count.getOrDefault(prefix - k, 0);
        count.merge(prefix, 1, Integer::sum);
    }
    return result;
}
```

**Template: Longest subarray with sum = k**
```java
// WHY: same idea but store FIRST occurrence (for maximum length)
int maxSubArrayLen(int[] nums, int k) {
    Map<Integer, Integer> first = new HashMap<>(); // prefix_sum → first_index
    first.put(0, -1); // WHY: empty prefix at virtual index -1
    int prefix = 0, result = 0;
    for (int i = 0; i < nums.length; i++) {
        prefix += nums[i];
        if (first.containsKey(prefix - k))
            result = Math.max(result, i - first.get(prefix - k));
        // WHY: only store first occurrence (don't overwrite!)
        first.putIfAbsent(prefix, i);
    }
    return result;
}
```

**Dry Run: nums=[1,1,1], k=2**
```
count={0:1}, prefix=0, result=0

i=0: prefix=1. Look for 1-2=-1 → count[-1]=0. result=0. count={0:1, 1:1}
i=1: prefix=2. Look for 2-2=0  → count[0]=1.  result=1. count={0:1, 1:1, 2:1}
i=2: prefix=3. Look for 3-2=1  → count[1]=1.  result=2. count={0:1, 1:1, 2:1, 3:1}

Answer: 2 (subarrays [1,1] at positions 0-1 and 1-2)
```

**Complexity**: O(n) time, O(n) space
**Gotcha**: ALWAYS init count[0]=1. For modular: use ((prefix%k)+k)%k to handle negatives.

---

### 5. Sliding Window

**When**: Contiguous subarray/substring optimizing length or counting valid subarrays

**Template: Longest valid window (shrink while invalid)**
```java
int longestWithAtMostKDistinct(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    int left = 0, result = 0;
    for (int right = 0; right < nums.length; right++) {
        freq.merge(nums[right], 1, Integer::sum);
        // WHY: shrink from left until window becomes valid again
        while (freq.size() > k) {
            if (freq.merge(nums[left], -1, Integer::sum) == 0) freq.remove(nums[left]);
            left++;
        }
        // WHY: window [left, right] is now valid — check if it's the longest
        result = Math.max(result, right - left + 1);
    }
    return result;
}
```

**Template: Shortest valid window (shrink while valid)**
```java
int shortestWithSumAtLeast(int[] nums, int target) {
    int left = 0, sum = 0, result = Integer.MAX_VALUE;
    for (int right = 0; right < nums.length; right++) {
        sum += nums[right];
        // WHY: shrink while window SATISFIES condition (find minimum)
        while (sum >= target) {
            result = Math.min(result, right - left + 1); // WHY: update BEFORE shrinking
            sum -= nums[left++];
        }
    }
    return result == Integer.MAX_VALUE ? 0 : result;
}
```

**Template: Exactly K = atMost(K) - atMost(K-1)**
```java
// WHY: "exactly K distinct" isn't directly slideable, but atMost is
int subarraysWithExactlyK(int[] nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}
int atMost(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    int left = 0, count = 0;
    for (int right = 0; right < nums.length; right++) {
        if (freq.merge(nums[right], 1, Integer::sum) == 1) k--; // new distinct element
        while (k < 0) {
            if (freq.merge(nums[left], -1, Integer::sum) == 0) k++;
            left++;
        }
        count += right - left + 1; // WHY: all subarrays ending at right are valid
    }
    return count;
}
```

**Complexity**: O(n) time (each element enters/leaves once), O(k) space
**Gotcha**: For "longest" → shrink while INVALID. For "shortest" → shrink while VALID. count += right-left+1 for counting subarrays.

---

### 6. Union-Find

**When**: Dynamic connectivity, connected components, cycle detection in undirected graph

**Template: Complete Union-Find**
```java
class UnionFind {
    private final int[] parent, rank;
    int components;

    UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        components = n;
        for (int i = 0; i < n; i++) parent[i] = i; // WHY: each node is its own root initially
    }

    int find(int x) {
        // WHY: path compression — make every node point directly to root
        // Amortizes future finds to nearly O(1)
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }

    boolean unite(int x, int y) {
        int px = find(x), py = find(y);
        if (px == py) return false; // WHY: already connected — would create cycle
        // WHY: union by rank — attach shorter tree under taller tree
        if (rank[px] < rank[py]) { int t = px; px = py; py = t; }
        parent[py] = px;
        if (rank[px] == rank[py]) rank[px]++;
        components--;
        return true;
    }

    boolean connected(int x, int y) { return find(x) == find(y); }
}
```

**Dry Run: edges [(0,1), (1,2), (3,4), (2,4)]**
```
Initial: parent=[0,1,2,3,4], components=5

unite(0,1): px=0, py=1 → parent=[0,0,2,3,4], components=4
unite(1,2): find(1)=0, px=0, py=2 → parent=[0,0,0,3,4], components=3
unite(3,4): px=3, py=4 → parent=[0,0,0,3,3], components=2
unite(2,4): find(2)=0, find(4)=3 → parent=[0,0,0,0,3], components=1
```

**Complexity**: O(α(n)) ≈ O(1) per operation
**Gotcha**: Cannot efficiently handle deletions. For UNFRIEND-type problems, need rebuild or different approach.

---

### 7. Topological Sort (Kahn's BFS)

**When**: Dependencies, ordering, detect cycles in directed graph

**Template:**
```java
List<Integer> topoSort(int n, List<List<Integer>> adj) {
    int[] indegree = new int[n];
    // WHY: count incoming edges for each node
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) indegree[v]++;

    Deque<Integer> q = new ArrayDeque<>();
    // WHY: nodes with no dependencies can be processed immediately
    for (int i = 0; i < n; i++)
        if (indegree[i] == 0) q.offer(i);

    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u)) {
            // WHY: removing u removes its outgoing edges
            if (--indegree[v] == 0) q.offer(v); // all deps satisfied
        }
    }
    // WHY: if we couldn't process all nodes, there's a cycle
    return order.size() == n ? order : new ArrayList<>();
}
```

**Dry Run: 4 nodes, edges: 0→1, 0→2, 1→3, 2→3**
```
indegree = [0, 1, 1, 2]
Queue: [0] (only node with indegree 0)

Pop 0: order=[0]. Reduce indegree of 1→0, 2→0. Push both.
  indegree=[0,0,0,2], queue=[1,2]

Pop 1: order=[0,1]. Reduce indegree of 3→1.
  indegree=[0,0,0,1], queue=[2]

Pop 2: order=[0,1,2]. Reduce indegree of 3→0. Push 3.
  indegree=[0,0,0,0], queue=[3]

Pop 3: order=[0,1,2,3]. Done!
```

**Complexity**: O(V+E) time, O(V) space
**Gotcha**: Empty result means CYCLE exists. Use for "parallel courses" → answer = number of BFS levels.

---

### 8. Binary Search on Answer

**When**: Minimize/maximize value where feasibility is monotonic

**Template: Minimize answer**
```java
// WHY: search space = [lo, hi] of possible answers
// Predicate: feasible(mid) is monotonic (F,F,...,F,T,T,...,T)
// We find the leftmost TRUE
int binarySearchOnAnswer(int[] data, int constraint) {
    int lo = MIN_POSSIBLE, hi = MAX_POSSIBLE;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (feasible(data, mid, constraint))
            hi = mid;       // WHY: mid works, try smaller
        else
            lo = mid + 1;   // WHY: mid doesn't work, need larger
    }
    return lo;
}

// WHY: check function is always greedy O(n) simulation
boolean feasible(int[] piles, int speed, int hours) {
    long totalHours = 0;
    for (int pile : piles)
        totalHours += (pile + speed - 1) / speed; // WHY: ceil division
    return totalHours <= hours;
}
```

**Template: Maximize answer (round UP mid)**
```java
int lo = MIN_POSSIBLE, hi = MAX_POSSIBLE;
while (lo < hi) {
    int mid = lo + (hi - lo + 1) / 2; // WHY: round UP to avoid infinite loop
    if (feasible(mid))
        lo = mid;       // WHY: mid works, try larger
    else
        hi = mid - 1;   // WHY: mid doesn't work, need smaller
}
return lo;
```

**Dry Run: Koko Bananas, piles=[3,6,7,11], h=8**
```
lo=1, hi=11

mid=6: hours=ceil(3/6)+ceil(6/6)+ceil(7/6)+ceil(11/6)=1+1+2+2=6 ≤ 8 ✓ → hi=6
mid=3: hours=1+2+3+4=10 > 8 ✗ → lo=4
mid=5: hours=1+2+2+3=8 ≤ 8 ✓ → hi=5
mid=4: hours=1+2+2+3=8 ≤ 8 ✓ → hi=4
lo==hi==4 → answer=4
```

**Complexity**: O(log(range) × check_cost) time, O(1) space
**The 3 Questions**: What's the search space? What's the predicate? Which boundary (leftmost TRUE or rightmost TRUE)?

---

## TIER 2: HIGH VALUE (40%+ of interviews)

### 9. Monotonic Stack

**When**: Next/Previous Greater/Smaller Element, boundaries, contributions

**Template: Next Greater Element (decreasing stack)**
```java
int[] nextGreater(int[] nums) {
    int n = nums.length;
    int[] result = new int[n];
    Arrays.fill(result, -1);
    Deque<Integer> st = new ArrayDeque<>(); // WHY: stores INDICES, not values

    for (int i = 0; i < n; i++) {
        // WHY: pop elements smaller than current — current IS their next greater
        while (!st.isEmpty() && nums[st.peek()] < nums[i]) {
            result[st.peek()] = nums[i];
            st.pop();
        }
        st.push(i);
    }
    return result;
}
```

**Template: Sum of Subarray Minimums (contribution technique)**
```java
// WHY: for each element, count how many subarrays it's the minimum of
// Answer = sum of (nums[i] * leftCount * rightCount)
long sumSubarrayMins(int[] arr) {
    int n = arr.length;
    final int MOD = 1_000_000_007;
    int[] left = new int[n], right = new int[n]; // distances to previous/next smaller
    Deque<Integer> st = new ArrayDeque<>();

    // WHY: find Previous Smaller Element distances
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && arr[st.peek()] >= arr[i]) st.pop();
        left[i] = st.isEmpty() ? i + 1 : i - st.peek();
        st.push(i);
    }
    st.clear();

    // WHY: find Next Smaller Element distances (strict < to handle duplicates)
    for (int i = n - 1; i >= 0; i--) {
        while (!st.isEmpty() && arr[st.peek()] > arr[i]) st.pop();
        right[i] = st.isEmpty() ? n - i : st.peek() - i;
        st.push(i);
    }

    long result = 0;
    for (int i = 0; i < n; i++)
        result = (result + (long) arr[i] * left[i] * right[i]) % MOD;
    return result;
}
```

**Complexity**: O(n) time (each element pushed/popped once), O(n) space
**Key insight**: When element is popped: incoming element = next answer, element below = previous answer.

---

### 10. Two Pointers

**Template: 3Sum**
```java
List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> result = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue; // WHY: skip duplicate i
        int left = i + 1, right = nums.length - 1;
        while (left < right) {
            int sum = nums[i] + nums[left] + nums[right];
            if (sum == 0) {
                result.add(Arrays.asList(nums[i], nums[left], nums[right]));
                while (left < right && nums[left] == nums[left + 1]) left++;
                while (left < right && nums[right] == nums[right - 1]) right--;
                left++; right--;
            } else if (sum < 0) left++;
            else right--;
        }
    }
    return result;
}
```

**Template: Fast-Slow Cycle Detection (Floyd's)**
```java
ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            slow = head; // WHY: math proves distance from head = distance from meeting point
            while (slow != fast) { slow = slow.next; fast = fast.next; }
            return slow;
        }
    }
    return null;
}
```

**Complexity**: O(n) for two-pointer, O(n²) for 3Sum (n iterations × n two-pointer)

---

### 11. DFS on Trees

**Template: Bottom-up (return info to parent)**
```java
// Example: diameter — return height, update global with left+right
class Solution {
    private int diameter = 0;

    public int diameterOfBinaryTree(TreeNode root) { height(root); return diameter; }

    private int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        int right = height(node.right);
        diameter = Math.max(diameter, left + right); // WHY: path through this node
        return 1 + Math.max(left, right); // WHY: return height to parent
    }
}
```

**Template: Rerooting (Sum of Distances in Tree)**
```java
// Pass 1: compute answer for root 0 (bottom-up)
// Pass 2: propagate to all children (top-down)
void dfs1(int u, int parent) { // bottom-up: compute subtree sizes + root's answer
    for (int v : adj.get(u)) if (v != parent) {
        dfs1(v, u);
        count[u] += count[v];
        result[u] += result[v] + count[v]; // WHY: each node in v's subtree contributes 1 more distance
    }
}
void dfs2(int u, int parent) { // top-down: derive child's answer from parent's
    for (int v : adj.get(u)) if (v != parent) {
        // WHY: moving root from u to v:
        // count[v] nodes get 1 closer, (n - count[v]) nodes get 1 farther
        result[v] = result[u] - count[v] + (n - count[v]);
        dfs2(v, u);
    }
}
```

---

### 12. Backtracking

**Template: Subsets**
```java
void backtrack(int[] nums, int start, List<Integer> current, List<List<Integer>> result) {
    result.add(new ArrayList<>(current)); // WHY: every state is a valid subset (copy it!)
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue; // WHY: skip duplicates
        current.add(nums[i]);
        backtrack(nums, i + 1, current, result); // WHY: i+1 prevents reuse
        current.remove(current.size() - 1); // WHY: undo choice (backtrack)
    }
}
```

**Template: Permutations**
```java
void permute(int[] nums, boolean[] used, List<Integer> current, List<List<Integer>> result) {
    if (current.size() == nums.length) { result.add(new ArrayList<>(current)); return; }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue; // WHY: skip duplicate permutations
        used[i] = true;
        current.add(nums[i]);
        permute(nums, used, current, result);
        current.remove(current.size() - 1);
        used[i] = false;
    }
}
```

---

### 13. Dynamic Programming (Core Patterns)

**Template: LIS O(n log n)**
```java
int lengthOfLIS(int[] nums) {
    List<Integer> tails = new ArrayList<>(); // WHY: tails[i] = smallest tail element for LIS of length i+1
    for (int num : nums) {
        // WHY: find first tail >= num (where num can extend or replace)
        int lo = 0, hi = tails.size();           // hand-written lowerBound
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails.get(mid) < num) lo = mid + 1; else hi = mid;
        }
        if (lo == tails.size()) tails.add(num); // WHY: extends longest LIS
        else tails.set(lo, num); // WHY: makes existing LIS length achievable with smaller tail
    }
    return tails.size();
}
```

**Template: Edit Distance**
```java
int minDistance(String word1, String word2) {
    int m = word1.length(), n = word2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i; // WHY: delete all chars
    for (int j = 0; j <= n; j++) dp[0][j] = j; // WHY: insert all chars

    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++) {
            if (word1.charAt(i - 1) == word2.charAt(j - 1))
                dp[i][j] = dp[i - 1][j - 1]; // WHY: chars match, no operation needed
            else
                dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
                //                      replace            delete             insert
        }
    return dp[m][n];
}
```

---

### 14. Design (LRU Cache)

**Template:**
```java
// Simplest idiomatic Java: LinkedHashMap in access order gives O(1) move-to-front + eviction
class LRUCache extends LinkedHashMap<Integer, Integer> {
    private final int capacity;

    LRUCache(int cap) {
        super(cap, 0.75f, true); // WHY: accessOrder=true -> get/put move entry to most-recent (doubly linked list inside)
        this.capacity = cap;
    }

    int get(int key) {
        return super.getOrDefault(key, -1); // WHY: getOrDefault also counts as access
    }

    void put(int key, int value) {
        super.put(key, value);
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
        // WHY: evict from head = least recently used
        return size() > capacity;
    }
}
```

---

## COMPLEXITY CHEAT SHEET

| Algorithm | Time | Space | Signal |
|-----------|------|-------|--------|
| BFS/DFS | O(V+E) | O(V) | Shortest unweighted, components |
| Dijkstra | O((V+E)logV) | O(V) | Weighted non-negative |
| Bellman-Ford | O(VE) | O(V) | Negative edges, K stops |
| Union-Find | O(α(n))≈O(1) | O(n) | Dynamic connectivity |
| Topo Sort | O(V+E) | O(V) | Dependencies, ordering |
| Binary Search | O(log n) | O(1) | Monotonic predicate |
| Sweep Line | O(n log n) | O(n) | Max overlap, intervals |
| Prefix+HashMap | O(n) | O(n) | Subarray sum = k |
| Sliding Window | O(n) | O(k) | Contiguous + constraint |
| Monotonic Stack | O(n) | O(n) | Next/prev greater/smaller |
| LIS (patience) | O(n log n) | O(n) | Longest increasing |
| KMP | O(n+m) | O(m) | Pattern matching |
| Merge Sort | O(n log n) | O(n) | Stable sort, inversions |

---

## INTERVIEW EXECUTION

```
1. READ (2 min): Restate. Clarify edge cases. Ask about constraints.
2. THINK (5 min): Pattern → Approach → Complexity. Say it out loud.
3. CODE (25 min): Template first. Fill in details. Meaningful names.
4. TEST (5 min): Trace given example. Try empty/single/boundary.
5. OPTIMIZE (3 min): Only if asked. Usually: hashmap or binary search.
```

**When stuck**:
- "What data structure gives O(1) for [the bottleneck operation]?"
- "What if I sort first?"
- "Can I reduce this to a problem I know?"
- "What's the brute force? Where's the repeated work?"
