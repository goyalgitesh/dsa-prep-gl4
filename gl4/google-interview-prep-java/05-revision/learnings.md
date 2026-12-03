## 1. Don't Use Sliding Window if Array Values Can Be Negative -> Use Prefix Sum + Hashmap

When an array contains negative numbers, the sliding window loses its monotonic property (expanding the window doesn't guarantee the sum increases).

* **How the Code Works:** We track the running `prefix` sum. The hashmap stores how many times we've seen each prefix sum. If `prefix - k` exists in the map, it means there is a previous point in the array we can "chop off" to leave a valid subarray of exactly sum `k`.

```java
int validSubarrays(int[] nums, int k) {
  Map<Integer, Integer> count = new HashMap<>();
  int ans = 0;
  count.put(0, 1); // Base case: an empty subarray sums to 0

  int prefix = 0;
  for (int num : nums) {
    prefix += num;
    ans += count.getOrDefault(prefix - k, 0); // Check if a valid prefix exists to chop off
    count.merge(prefix, 1, Integer::sum);     // Record this prefix for future elements
  }
  return ans;
}
```

## 2. Don't Step Up Tree Pointers Blindly -> Align Depths First (Intersection of Linked Lists)

When finding a Lowest Common Ancestor using only `parent` pointers, do not step both pointers up in a synchronous DFS. If nodes are at different depths, they will miss each other.

* **Tip:** Avoid global variables for results; they carry over between LeetCode test cases.
* **How the Code Works:** By calculating the depths first and moving the deeper pointer up, we perfectly align both nodes. From there, stepping them up 1-by-1 guarantees they will collide exactly at the LCA.

```java
static int getDepth(int[] parent, int node) {
    int depth = 0;
    while (node != -1) { depth++; node = parent[node]; }
    return depth;
}

static int getCheapestCommonAncestor(int[] parent, int[] prices, int a, int b) {
    int depthA = getDepth(parent, a), depthB = getDepth(parent, b);

    // 1. Align to same depth
    while (depthA > depthB) { a = parent[a]; depthA--; }
    while (depthB > depthA) { b = parent[b]; depthB--; }

    // 2. Step up together to find LCA
    while (a != b) { a = parent[a]; b = parent[b]; }

    // 3. Traverse from LCA to root to find target (cheapest, max, etc.)
    int minPrice = Integer.MAX_VALUE, bestAncestor = -1;
    int curr = a;
    while (curr != -1) {
        if (prices[curr] < minPrice) { // '<' ensures deepest tie-break
            minPrice = prices[curr];
            bestAncestor = curr;
        }
        curr = parent[curr];
    }
    return bestAncestor;
}
```

## 3. Don't Reallocate Memory in LRU Cache -> Use a Hand-Rolled Doubly Linked List

When moving a recently accessed item to the front of a Java list, using `remove` + `addFirst` on a `LinkedList` (or creating a new node) allocates heap memory and can cost O(n) to find the node.

* **Tip:** In `put`, always check if the key *already exists* before checking if the cache is at capacity to avoid storing duplicates.
* **How the Code Works:** `lookups` maps an integer key to a direct reference to the list node. Unlinking the node and re-linking it at the front (`unlink` + `addToFront`) runs in strict $O(1)$ time with zero memory reallocation.

```java
// Node is a doubly linked list node: class Node { int key, value; Node prev, next; }
// head/tail are dummy sentinels; lookups is Map<Integer, Node>
void put(int key, int value) {
    // 1. If key exists, update and move to front
    if (lookups.containsKey(key)) {
        Node node = lookups.get(key);
        node.value = value;
        unlink(node);
        addToFront(node); // O(1) in-place move (no new node allocated)
        return;
    }

    // 2. If at capacity, evict the least recently used (the back)
    if (lookups.size() == capacity) {
        Node leastUsed = tail.prev;
        lookups.remove(leastUsed.key);
        unlink(leastUsed);
    }

    // 3. Insert the new node
    Node node = new Node(key, value);
    addToFront(node);
    lookups.put(key, node);
}
```

## 4. Don't Send Nested String Repeats Directly to Result -> Use a `Deque<String>`

When parsing strings with nested brackets `a(b(c){2}){3}`, appending intermediate repeats directly to the final result breaks the nesting.

* **How the Code Works:** `current_str` always holds the string for your *current nesting level*. When you hit `(`, you push your progress to the stack to save it, and start fresh. When you hit `)`, you multiply your current level, pop the previous level from the stack, and combine them.

```java
String decompressString(String encoded) {
    Deque<String> st = new ArrayDeque<>();
    String currentStr = "";

    for (int i = 0; i < encoded.length(); i++) {
        if (encoded.charAt(i) == '(') {
            st.push(currentStr); // Save outer context
            currentStr = "";     // Reset for inner context
        }
        else if (encoded.charAt(i) == ')') {
            // ... extract count into `num` ...
            // i = j; // CRITICAL: advance outer pointer past the braces!

            StringBuilder repeatedStr = new StringBuilder();
            while (num-- > 0) repeatedStr.append(currentStr);

            // Pop outer context and append the newly multiplied inner context
            currentStr = st.pop() + repeatedStr;
        }
        else {
            currentStr += encoded.charAt(i);
        }
    }
    return currentStr;
}
```

## 5. Don't Size Graphs by Edge Count & Beware DFS Stack Overflow

When building an adjacency list, size it using `n` (number of nodes), not `edges.size()`.

* **Tip:** If the graph is **directed**, an edge `u -> v` means you *only* `add` into `u`'s list. If it is **undirected**, you add to both.
* **How the Code Works:** By using a `Queue` for BFS, we store state on the heap memory. A deep recursive DFS on $10^5$ nodes will cause a Java `StackOverflowError`.

```java
boolean canReachBFS(int n, int[][] edges, int src, int target, boolean directed) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>()); // Size by N!
    for (int[] edge : edges) {
        adj.get(edge[0]).add(edge[1]);
        if (!directed) {
            adj.get(edge[1]).add(edge[0]); // Only add reverse if NOT directed
        }
    }

    // ... standard queue-based BFS ...
}
```

## 6. Don't Over-Rely on `TreeMap` for Simple Sweep Lines

While a Java `TreeMap` brilliantly handles Sweep Line logic automatically, it has high constant-factor overhead due to tree allocations.

* **How the Code Works:** Extracting starts and ends into two independent arrays gives us $O(N \log N)$ sorting without tree overhead. We use a two-pointer approach: if a meeting starts before the earliest ending meeting, we need a room. Otherwise, a meeting ended, so a room frees up.

```java
int minMeetingRooms(int[][] meetings) {
    int n = meetings.length;
    int[] starts = new int[n], ends = new int[n];

    for (int i = 0; i < n; i++) {
        starts[i] = meetings[i][0]; ends[i] = meetings[i][1];
    }

    Arrays.sort(starts); Arrays.sort(ends);

    int minRooms = 0, active = 0, sPtr = 0, ePtr = 0;
    while (sPtr < n) {
        if (starts[sPtr] < ends[ePtr]) { // Meeting started
            active++; minRooms = Math.max(minRooms, active); sPtr++;
        } else {                         // Meeting ended
            active--; ePtr++;
        }
    }
    return minRooms;
}
```

## 7. Beware the DP Red Herring -> Look for Independent Lanes

If a problem asks to maximize items with fixed $+K$ step jumps, the board is naturally partitioned into independent modulo lanes.

* **How the Code Works:** If tokens don't truly block each other (because you can move them right-to-left), no Dynamic Programming is needed. Just scan each lane linearly. If you see a Token, any Coin after it in the same lane is collectible.

```java
int maxCoins(String board) {
    int n = board.length(), totalCoins = 0;

    // Fixed jumps of 3 mean exactly 3 independent lanes
    for (int lane = 0; lane < 3; lane++) {
        boolean seenToken = false;
        for (int i = lane; i < n; i += 3) {
            if (board.charAt(i) == 'T') seenToken = true;
            else if (board.charAt(i) == 'C' && seenToken) totalCoins++;
        }
    }
    return totalCoins;
}
```

## 8. Don't Default to `0` in Binary Search on Answer -> Use Physical Bounds

When using Binary Search + BFS/DFS to find a minimum threshold path in a grid, initializing `low = 0` will fail if grid values can be negative.

* **How the Code Works:** The threshold can *never* be smaller than the start cell or the end cell, because you are physically forced to step on them. Setting `low = max(start, end)` avoids negative number bugs and aggressively shrinks the search space.

```java
int minimumThreshold(int[][] grid) {
    int m = grid.length, n = grid[0].length;

    // Tighter lower bound based on mandatory start/end points
    int low = Math.max(grid[0][0], grid[m - 1][n - 1]);
    int high = maxValueInGrid;
    int ans = high;

    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (hasPathBFS(grid, mid)) { // Valid threshold found
            ans = mid;               // Save it
            high = mid - 1;          // Try to find a smaller (tighter) one
        } else {
            low = mid + 1;           // Too strict, increase threshold
        }
    }
    return ans;
}
```

## 9. Don't Sort Everything for Top-K -> Use Min-Heap + String Hack

When finding the "Top K" elements among a massive dataset of distinct points, sorting takes $O(D \log D)$. Using a Priority Queue (Min-Heap) drops it to $O(D \log K)$.

* **How the Code Works:** To avoid writing custom `equals`/`hashCode` for a pair class, convert coordinates to a string (`"X,Y"`) to safely use `HashMap`. For the heap, invert your comparator to push the "worst" items to the top so they get popped when size exceeds $K$.

```java
record PointInfo(int x, int y, int freq, long dist) {}

// Min-Heap Comparator: Java's PriorityQueue pops the SMALLEST element per the comparator.
// So order the WORSE elements first, which forces them to the top of the heap to be popped!
Comparator<PointInfo> compare = (a, b) -> {
    if (a.freq() != b.freq()) return Integer.compare(a.freq(), b.freq()); // lower freq is worse
    if (a.dist() != b.dist()) return Long.compare(b.dist(), a.dist());    // larger dist is worse
    if (a.x() != b.x()) return Integer.compare(b.x(), a.x());             // larger x is worse
    return Integer.compare(b.y(), a.y());                                 // larger y is worse
};
PriorityQueue<PointInfo> heap = new PriorityQueue<>(compare);

// Map population trick
Map<String, Integer> counts = new HashMap<>();
for (int[] p : points) {
    counts.merge(p[0] + "," + p[1], 1, Integer::sum);
}
// Unpack string inside loop using Integer.parseInt() and split(",") ...
```

## 10. Don't Write Raw Closest Match Binary Search -> Use a Lower-Bound Helper

Writing custom binary search loops to find the *closest* number is highly prone to off-by-one errors.

* **How the Code Works:** The lower-bound helper safely finds the first element $\ge$ your target (`it`). Therefore, the closest element is strictly either `it` or `it - 1`. Just compare distances! The `<=` guarantees that ties break towards the smaller timestamp.

```java
// Entry is a record Entry(int time, String value); history is a List<Entry> sorted by time
// 1. lower bound: first index whose time >= target (hand-written binary search;
//    Arrays.binarySearch gives no first-element-not-less guarantee with duplicates)
int lo = 0, hi = history.size();
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (history.get(mid).time() < targetTime) lo = mid + 1;
    else hi = mid;
}
int it = lo;

// Handle edge cases: it == history.size() or it == 0 ...

// 2. The Sandwich Check
int prevIt = it - 1;
int diffRight = history.get(it).time() - timestamp;
int diffLeft = timestamp - history.get(prevIt).time();

// 3. The Decision ('<=' naturally fulfills the "smaller timestamp wins" tiebreaker)
if (diffLeft <= diffRight) return history.get(prevIt).value();
else return history.get(it).value();
```

## 11. Optimizing $O(N^2)$ Subarray Searches $\rightarrow$ Track the Minimum Prefix

If a problem asks you to maximize a subarray sum under certain endpoint constraints, do not use nested loops to evaluate all valid pairs.

* **The Math:** $Sum = Prefix[Right] - Prefix[Left]$. To maximize the Sum, you simply need to minimize $Prefix[Left]$.
* **The Strategy:** Use a Hash Map to store only the *best* (minimum) prefix sum index you've seen so far.
* **The Tie-Breaker Trick:** Use `<` instead of `<=` when updating the map (`if (prefix[j] < prefix[min_prefix_idx[val]])`). This naturally preserves the *smallest possible index* `i` for any tie-breakers without writing complex conditional logic.

```java
// Inside your loop:
if (!minPrefixIdx.containsKey(val) || prefix[j] < prefix[minPrefixIdx.get(val)]) {
    minPrefixIdx.put(val, j);
}
// Calculate best sum ending at 'j' using the saved optimal 'i'
int i = minPrefixIdx.get(val);
long currSum = prefix[j + 1] - prefix[i]; // prefix is a long[]
```

## 12. Online/Streaming Target-Sum Subarrays $\rightarrow$ Prefix Sum + Hash Map

When asked to find contiguous subarrays that sum to `k` as numbers arrive dynamically, do not recompute from scratch. Use the mathematical property: `Current_Prefix - k = Target_Prefix_To_Remove`.

* **The Base Case Trap:** Always initialize your Hash Map with `map[0] = 1` to account for subarrays that start at index `0`.
* **The Integer Overflow Trap:** If array values are $10^9$, `prefix_sum` will overflow a 32-bit integer rapidly. Always use `long` for the prefix sum and the hash map keys!

```java
long currentPrefix = 0;
long totalCount = 0;

for (int num : stream) {
    currentPrefix += num;
    long targetToRemove = currentPrefix - k;

    if (prefixMap.containsKey(targetToRemove)) {
        totalCount += prefixMap.get(targetToRemove);
    }
    prefixMap.merge(currentPrefix, 1, Integer::sum); // Map<Long, Integer>
    result.add(totalCount);
}
```

## 13. Dijkstra's Algorithm: The "Strong Hire" Optimizations & Traps

A raw Priority Queue is not enough for an optimal Dijkstra implementation. Interviewers look for these three things:

1. **The $10^{14}$ Overflow Trap:** If graph weights can be $10^9$, the total distance will overflow a 32-bit `int`. Your distances array and priority queue **must** use `long`.
2. **Stale Node Check ($O(1)$ speedup):** A Min-Heap holds old, worse distances for nodes. Skip them immediately to avoid TLE errors on dense graphs.
3. **Early Exit:** The moment you pop the target node from a Min-Heap, it is mathematically guaranteed to be the absolute shortest path. Exit immediately.

```java
PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0])); // {dist, u}
final long INF = (long) 1e18; // Safe infinity for long

while (!pq.isEmpty()) {
    long[] top = pq.poll();
    long dist = top[0];
    int u = (int) top[1];

    if (dist > distances[u]) continue; // 1. Stale Node Check
    if (u == target) return dist;      // 2. Early Exit

    // ... standard relaxation loop ...
}
```

## 14. Graph Modularity: "Must Pass Through Intermediate Node"

If a path must go `src` $\rightarrow$ `mid` $\rightarrow$ `target`, do not copy-paste Dijkstra logic twice. Write a reusable `getShortestPath(start, end)` helper function.

* **The `INF + INF` Trap:** Always check if the first leg (`src` $\rightarrow$ `mid`) is unreachable *before* running the second leg. If you just return `distToMid + distToTarget` and both are unreachable, `1e18 + 1e18` can overflow a 64-bit signed integer and return a massive negative number instead of `-1`.

## 15. Trie Deletion Complexity is Strictly $O(L)$ Time & $O(1)$ Space

Deleting a word from a Trie does **not** depend on the number of words stored in the Trie.

* **Time Complexity:** $O(L)$ where $L$ is the length of the word. You traverse down $L$ steps, and backtrack at most $L$ steps.
* **Space Complexity:** $O(1)$ auxiliary space if done iteratively, or $O(L)$ call stack space if done recursively.

## 16. Subsequence Enumeration & The $N \le 20$ Magic Number

When generating all combinations or subsequences:

* **The Base Case Bug:** Reaching `i == s.length()` means you successfully built a subsequence. Do not `return false;`! Check if the string is valid and `return true;`.
* **The Memory Bug:** Do not use `temp + s.charAt(i)` in recursion. It creates a brand-new string copy in memory at every level. Use actual backtracking: `temp.append(s.charAt(i))`, recurse, then `temp.deleteCharAt(temp.length() - 1)`.
* **The "Hire" Optimization (Bitmasking):** If $N \le 20$, skip recursion entirely. Use a Bitmask (`1 << n`) to iterate through all combinations sequentially. It is faster, avoids Call Stack Overflows, and shows deep systems-level knowledge.

```java
// O(2^N * N) Iterative Bitmask Enumeration
int n = s.length();
int totalSubsequences = 1 << n; // 2^n combinations

for (int mask = 0; mask < totalSubsequences; mask++) {
    StringBuilder sub = new StringBuilder();
    for (int i = 0; i < n; i++) {
        // If the i-th bit is a 1, include the character
        if ((mask & (1 << i)) != 0) sub.append(s.charAt(i));
    }

    // ... evaluate subsequence ...
}
```


Here is the complete update for your master **Learnings Doc**. I have added **Point 17** (The integer-sum overflow trick) and fully expanded **Point 18** (The Pivot Subarray Pattern) to include a comprehensive mastery guide, a step-by-step dry run table, and production-ready code.

---

## 17. The Integer-Sum Overflow Trap

If an array's total sum can exceed the 32-bit integer limit ($2 \times 10^9$), summing into an `int` will cause a silent arithmetic overflow and return a corrupted negative number.

* **The Fix:** The type of the accumulator decides the precision. You **must** declare it as `long` (`long total = 0L;`) instead of `int` so the sum is computed using 64-bit precision. Beware that `Arrays.stream(nums).sum()` on an `int[]` still returns an `int` and overflows; use `.asLongStream().sum()`.

```java
// ❌ WRONG: Will overflow if the sum exceeds 2*10^9
int total = 0;
for (int x : nums) total += x;

//  RIGHT: Forces 64-bit safe addition
long total = Arrays.stream(nums).asLongStream().sum(); // or: long total = 0L; for (int x : nums) total += x;
```

## 18. The "Pivot" Subarray Pattern (Strict Exclusion & Deletions)

When a problem asks you to analyze an array by splitting it into two balancing sides around a changing central element, you are dealing with a **Moving Wall / Pivot** pattern.

### 🧠 The Mental Model: The Moving Wall

Instead of thinking about indexing elements, visualize a physical scale containing a Left Pan and a Right Pan. The candidate pivot index `i` acts as a wall that belongs to **neither** pan.

As you iterate from left to right, elements must gracefully transition across states in a precise sequence:

1. **Right Pan $\rightarrow$ Wall:** The current element `nums[i]` is lifted out of the Right Pan.
2. **Evaluation:** The balance calculation is performed *strictly* excluding the wall.
3. **Wall $\rightarrow$ Left Pan:** The wall drops down into the Left Pan, becoming part of the left side inventory for the next turn.

### 📐 The Mathematical Mechanics

To check if removing *exactly one* element balances the scales, use basic algebra on the current strict pan sums:

* **Scenario A (Remove from Left):** To make the left side match the right, you must find a left element $x$ such that:

$$\text{LeftSum} - x = \text{RightSum} \implies x = \text{LeftSum} - \text{RightSum}$$


* **Scenario B (Remove from Right):** To make the right side match the left, you must find a right element $y$ such that:

$$\text{LeftSum} = \text{RightSum} - y \implies y = \text{RightSum} - \text{LeftSum}$$



By maintaining a `leftFreq` map and a `rightFreq` map, you can verify if $x$ or $y$ exists in your inventory in $O(1)$ time.

---

### 🔍 Step-by-Step Dry Run

Let's dry run the array `nums = [2, 1, 4, 1, 2]` with a `total = 10`.

* **Initial State:** `leftSum = 0`, `leftFreq = {}`, `rightFreq = {2:2, 1:2, 4:1}`

| Index (`i`) | Pivot Value | `rightFreq` Update | Strict `rightSum` Calculation | Target from Left (`LeftSum - RightSum`) | Target from Right (`RightSum - LeftSum`) | Inventory Match? | Final Loop Action (Shift state to left) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **0** | `2` | `{2:1, 1:2, 4:1}` | $10 - 0 - 2 = \mathbf{8}$ | $0 - 8 = -8$ *(N/A)* | $8 - 0 = \mathbf{8}$ | Check `rightFreq[8]` $\rightarrow$ **No** | `leftSum` becomes 2; `leftFreq = {2:1}` |
| **1** | `1` | `{2:1, 1:1, 4:1}` | $10 - 2 - 1 = \mathbf{7}$ | $2 - 7 = -5$ *(N/A)* | $7 - 2 = \mathbf{5}$ | Check `rightFreq[5]` $\rightarrow$ **No** | `leftSum` becomes 3; `leftFreq = {2:1, 1:1}` |
| **2** | `4` | `{2:1, 1:1, 4:0}` | $10 - 3 - 4 = \mathbf{3}$ | $3 - 3 = \mathbf{0}$ *(N/A)* | $3 - 3 = \mathbf{0}$ *(N/A)* | Balanced without deleting! *(Not matching problem constraint of exactly 1 deletion)* | `leftSum` becomes 7; `leftFreq = {2:1, 1:1, 4:1}` |
| **3** | `1` | `{2:1, 1:0, 4:0}` | $10 - 7 - 1 = \mathbf{2}$ | $7 - 2 = \mathbf{5}$ | $2 - 7 = -5$ *(N/A)* | Check `leftFreq[5]` $\rightarrow$ **No** | `leftSum` becomes 8; `leftFreq = {2:1, 1:2, 4:1}` |
| **4** | `2` | `{2:0, 1:0, 4:0}` | $10 - 8 - 2 = \mathbf{0}$ | $8 - 0 = \mathbf{8}$ | $0 - 8 = -8$ *(N/A)* | Check `leftFreq[8]` $\rightarrow$ **No** | Loop Ends |

---

### 💻 Production-Ready Java Implementation

```java
import java.util.*;

class Solution {
    public boolean checkPivotExistence(int[] nums) {
        int n = nums.length;

        // Edge case: An array of size 2 or less will always work.
        // Removing 1 element leaves a single element array where LeftSum(0) == RightSum(0).
        if (n <= 2) return true;

        // Pillar 1: Safe 64-bit accumulator summation
        long total = 0L;
        for (int x : nums) total += x;

        Map<Long, Integer> leftFreq = new HashMap<>();
        Map<Long, Integer> rightFreq = new HashMap<>();

        // Populate the initial right pan inventory
        for (int x : nums) {
            rightFreq.merge((long) x, 1, Integer::sum);
        }

        long leftSum = 0;

        // Pillar 4: The State Transition Loop
        for (int i = 0; i < n; i++) {
            long pivotVal = nums[i];

            // Step 1: Extract the pivot from the right pan inventory
            rightFreq.merge(pivotVal, -1, Integer::sum);
            if (rightFreq.get(pivotVal) == 0) rightFreq.remove(pivotVal);

            // Step 2: Calculate strict rightSum completely excluding the pivot
            long rightSum = total - leftSum - pivotVal;

            // Step 3: Apply the Algebraic Mechanics
            // Scenario A: Can we delete an element from the left side?
            long neededFromLeft = leftSum - rightSum;
            if (leftFreq.containsKey(neededFromLeft)) {
                return true;
            }

            // Scenario B: Can we delete an element from the right side?
            long neededFromRight = rightSum - leftSum;
            if (rightFreq.containsKey(neededFromRight)) {
                return true;
            }

            // Step 4: Drop the wall into the left pan inventory for the next iteration
            leftSum += pivotVal;
            leftFreq.merge(pivotVal, 1, Integer::sum);
        }

        return false;
    }
}
```






## continue