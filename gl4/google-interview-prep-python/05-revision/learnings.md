## 1. Don't Use Sliding Window if Array Values Can Be Negative -> Use Prefix Sum + Hashmap

When an array contains negative numbers, the sliding window loses its monotonic property (expanding the window doesn't guarantee the sum increases).

* **How the Code Works:** We track the running `prefix` sum. The hashmap stores how many times we've seen each prefix sum. If `prefix - k` exists in the map, it means there is a previous point in the array we can "chop off" to leave a valid subarray of exactly sum `k`.

```python
def valid_subarrays(nums: list[int], k: int) -> int:
    count = defaultdict(int)
    ans = 0
    count[0] = 1  # Base case: an empty subarray sums to 0

    prefix = 0
    for num in nums:
        prefix += num
        ans += count[prefix - k]  # Check if a valid prefix exists to chop off
        count[prefix] += 1        # Record this prefix for future elements
    return ans
```

## 2. Don't Step Up Tree Pointers Blindly -> Align Depths First (Intersection of Linked Lists)

When finding a Lowest Common Ancestor using only `parent` pointers, do not step both pointers up in a synchronous DFS. If nodes are at different depths, they will miss each other.

* **Tip:** Avoid global variables for results; they carry over between LeetCode test cases.
* **How the Code Works:** By calculating the depths first and moving the deeper pointer up, we perfectly align both nodes. From there, stepping them up 1-by-1 guarantees they will collide exactly at the LCA.

```python
def get_depth(parent: list[int], node: int) -> int:
    depth = 0
    while node != -1:
        depth += 1
        node = parent[node]
    return depth


def get_cheapest_common_ancestor(parent: list[int], prices: list[int], a: int, b: int) -> int:
    depth_a, depth_b = get_depth(parent, a), get_depth(parent, b)

    # 1. Align to same depth
    while depth_a > depth_b:
        a = parent[a]
        depth_a -= 1
    while depth_b > depth_a:
        b = parent[b]
        depth_b -= 1

    # 2. Step up together to find LCA
    while a != b:
        a = parent[a]
        b = parent[b]

    # 3. Traverse from LCA to root to find target (cheapest, max, etc.)
    min_price, best_ancestor = float('inf'), -1
    curr = a
    while curr != -1:
        if prices[curr] < min_price:  # '<' ensures deepest tie-break
            min_price = prices[curr]
            best_ancestor = curr
        curr = parent[curr]
    return best_ancestor
```

## 3. Don't Reallocate Memory in LRU Cache -> Use a Linked List / `OrderedDict.move_to_end`

When moving a recently accessed item to the front of a Python linked list or list, using `remove` + `insert(0, ...)` costs O(n) and creates new objects.

* **Tip:** In `put`, always check if the key *already exists* before checking if the cache is at capacity to avoid storing duplicates.
* **How the Code Works:** `lookups` maps an integer key to a direct reference to the list node. Unlinking the node and re-linking it at the front (or `OrderedDict.move_to_end`) runs in strict $O(1)$ time with zero memory reallocation.

```python
# self.lookups: dict key -> node; self.lru: doubly linked list of nodes with dummy head/tail
# (or simply use collections.OrderedDict with move_to_end for the same O(1) behaviour)
def put(self, key: int, value: int) -> None:
    # 1. If key exists, update and move to front
    if key in self.lookups:
        node = self.lookups[key]
        node.value = value
        self._unlink(node)
        self._add_to_front(node)  # O(1) in-place move (no new node allocated)
        return

    # 2. If at capacity, evict the least recently used (the back)
    if len(self.lookups) == self.capacity:
        least_used = self.tail.prev
        del self.lookups[least_used.key]
        self._unlink(least_used)

    # 3. Insert the new node
    node = Node(key, value)
    self._add_to_front(node)
    self.lookups[key] = node
```

## 4. Don't Send Nested String Repeats Directly to Result -> Use a Stack of Strings (`list[str]`)

When parsing strings with nested brackets `a(b(c){2}){3}`, appending intermediate repeats directly to the final result breaks the nesting.

* **How the Code Works:** `current_str` always holds the string for your *current nesting level*. When you hit `(`, you push your progress to the stack to save it, and start fresh. When you hit `)`, you multiply your current level, pop the previous level from the stack, and combine them.

```python
def decompress_string(encoded: str) -> str:
    st: list[str] = []
    current_str = ""

    i = 0
    while i < len(encoded):
        if encoded[i] == '(':
            st.append(current_str)  # Save outer context
            current_str = ""        # Reset for inner context
        elif encoded[i] == ')':
            # ... extract count into `num` ...
            # i = j  # CRITICAL: advance outer pointer past the braces!

            repeated_str = current_str * num

            # Pop outer context and append the newly multiplied inner context
            current_str = st.pop() + repeated_str
        else:
            current_str += encoded[i]
        i += 1
    return current_str
```

## 5. Don't Size Graphs by Edge Count & Beware DFS Stack Overflow

When building an adjacency list, size it using `n` (number of nodes), not `len(edges)`.

* **Tip:** If the graph is **directed**, an edge `u -> v` means you *only* `append` into `adj[u]`. If it is **undirected**, you append to both.
* **How the Code Works:** By using a `deque` for BFS, we store state on the heap memory. A deep recursive DFS on $10^5$ nodes will cause a Python `RecursionError` (default limit ~1000; `sys.setrecursionlimit` helps only so far).

```python
def can_reach_bfs(n: int, edges: list[list[int]], src: int, target: int, directed: bool) -> bool:
    adj = [[] for _ in range(n)]  # Size by N!
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)  # Only add reverse if NOT directed

    # ... standard queue-based BFS (collections.deque) ...
```

## 6. Don't Over-Rely on `SortedDict` / Ordered Maps for Simple Sweep Lines

While an ordered map such as `sortedcontainers.SortedDict` brilliantly handles Sweep Line logic automatically, it has high constant-factor overhead.

* **How the Code Works:** Extracting starts and ends into two independent arrays gives us $O(N \log N)$ sorting without tree overhead. We use a two-pointer approach: if a meeting starts before the earliest ending meeting, we need a room. Otherwise, a meeting ended, so a room frees up.

```python
def min_meeting_rooms(meetings: list[list[int]]) -> int:
    n = len(meetings)
    starts = [0] * n
    ends = [0] * n

    for i in range(n):
        starts[i] = meetings[i][0]
        ends[i] = meetings[i][1]

    starts.sort()
    ends.sort()

    min_rooms = active = s_ptr = e_ptr = 0
    while s_ptr < n:
        if starts[s_ptr] < ends[e_ptr]:  # Meeting started
            active += 1
            min_rooms = max(min_rooms, active)
            s_ptr += 1
        else:                            # Meeting ended
            active -= 1
            e_ptr += 1
    return min_rooms
```

## 7. Beware the DP Red Herring -> Look for Independent Lanes

If a problem asks to maximize items with fixed $+K$ step jumps, the board is naturally partitioned into independent modulo lanes.

* **How the Code Works:** If tokens don't truly block each other (because you can move them right-to-left), no Dynamic Programming is needed. Just scan each lane linearly. If you see a Token, any Coin after it in the same lane is collectible.

```python
def max_coins(board: str) -> int:
    n, total_coins = len(board), 0

    # Fixed jumps of 3 mean exactly 3 independent lanes
    for lane in range(3):
        seen_token = False
        for i in range(lane, n, 3):
            if board[i] == 'T':
                seen_token = True
            elif board[i] == 'C' and seen_token:
                total_coins += 1
    return total_coins
```

## 8. Don't Default to `0` in Binary Search on Answer -> Use Physical Bounds

When using Binary Search + BFS/DFS to find a minimum threshold path in a grid, initializing `low = 0` will fail if grid values can be negative.

* **How the Code Works:** The threshold can *never* be smaller than the start cell or the end cell, because you are physically forced to step on them. Setting `low = max(start, end)` avoids negative number bugs and aggressively shrinks the search space.

```python
def minimum_threshold(grid: list[list[int]]) -> int:
    m, n = len(grid), len(grid[0])

    # Tighter lower bound based on mandatory start/end points
    low = max(grid[0][0], grid[m - 1][n - 1])
    high = max_value_in_grid
    ans = high

    while low <= high:
        mid = low + (high - low) // 2
        if has_path_bfs(grid, mid):  # Valid threshold found
            ans = mid                # Save it
            high = mid - 1           # Try to find a smaller (tighter) one
        else:
            low = mid + 1            # Too strict, increase threshold
    return ans
```

## 9. Don't Sort Everything for Top-K -> Use Min-Heap + String Hack

When finding the "Top K" elements among a massive dataset of distinct points, sorting takes $O(D \log D)$. Using a Priority Queue (Min-Heap) drops it to $O(D \log K)$.

* **How the Code Works:** Python tuples are hashable, but to mirror the string trick, convert coordinates to a string (`"X,Y"`) to safely use a `dict`. For the heap, invert your key (negate values) to push the "worst" items to the top so they get popped when size exceeds $K$.

```python
# PointInfo is a tuple (x, y, freq, dist); heapq is a min-heap, so the heap key must put
# the WORSE elements at the top (index 0) to be popped!
# Worse = lower freq, then larger dist, then larger x, then larger y.
def heap_key(x: int, y: int, freq: int, dist: int) -> tuple:
    return (freq, -dist, -x, -y)

heap = []
heapq.heappush(heap, (heap_key(x, y, freq, dist), x, y))

# Map population trick
counts = defaultdict(int)
for p in points:
    counts[f"{p[0]},{p[1]}"] += 1
# Unpack string inside loop using int() and split(",") ...
# (Python tuples are hashable, so counts[(p[0], p[1])] += 1 also works directly)
```

## 10. Don't Write Raw Closest Match Binary Search -> Use `bisect.bisect_left`

Writing custom binary search loops to find the *closest* number is highly prone to off-by-one errors.

* **How the Code Works:** `bisect.bisect_left` safely finds the first element $\ge$ your target (`it`). Therefore, the closest element is strictly either `it` or `it - 1`. Just compare distances! The `<=` guarantees that ties break towards the smaller timestamp.

```python
# history is a list of (timestamp, value) sorted by timestamp
# 1. bisect_left with a key function (Python 3.10+) to only compare the timestamps
it = bisect.bisect_left(history, target_time, key=lambda p: p[0])

# Handle edge cases: it == len(history) or it == 0 ...

# 2. The Sandwich Check
prev_it = it - 1
diff_right = history[it][0] - timestamp
diff_left = timestamp - history[prev_it][0]

# 3. The Decision ('<=' naturally fulfills the "smaller timestamp wins" tiebreaker)
if diff_left <= diff_right:
    return history[prev_it][1]
else:
    return history[it][1]
```

## 11. Optimizing $O(N^2)$ Subarray Searches $\rightarrow$ Track the Minimum Prefix

If a problem asks you to maximize a subarray sum under certain endpoint constraints, do not use nested loops to evaluate all valid pairs.

* **The Math:** $Sum = Prefix[Right] - Prefix[Left]$. To maximize the Sum, you simply need to minimize $Prefix[Left]$.
* **The Strategy:** Use a Hash Map to store only the *best* (minimum) prefix sum index you've seen so far.
* **The Tie-Breaker Trick:** Use `<` instead of `<=` when updating the map (`if (prefix[j] < prefix[min_prefix_idx[val]])`). This naturally preserves the *smallest possible index* `i` for any tie-breakers without writing complex conditional logic.

```python
# Inside your loop:
if val not in min_prefix_idx or prefix[j] < prefix[min_prefix_idx[val]]:
    min_prefix_idx[val] = j
# Calculate best sum ending at 'j' using the saved optimal 'i'
i = min_prefix_idx[val]
curr_sum = prefix[j + 1] - prefix[i]  # Python ints never overflow
```

## 12. Online/Streaming Target-Sum Subarrays $\rightarrow$ Prefix Sum + Hash Map

When asked to find contiguous subarrays that sum to `k` as numbers arrive dynamically, do not recompute from scratch. Use the mathematical property: `Current_Prefix - k = Target_Prefix_To_Remove`.

* **The Base Case Trap:** Always initialize your Hash Map with `map[0] = 1` to account for subarrays that start at index `0`.
* **The Integer Overflow Trap:** If array values are $10^9$, `prefix_sum` would overflow a 32-bit integer in C++/Java; Python ints are arbitrary precision, so no overflow occurs, but keep the hash map keyed on the full prefix sum!

```python
current_prefix = 0  # Python ints are arbitrary precision (no long long needed)
total_count = 0

for num in stream:
    current_prefix += num
    target_to_remove = current_prefix - k

    if target_to_remove in prefix_map:
        total_count += prefix_map[target_to_remove]
    prefix_map[current_prefix] += 1  # prefix_map = defaultdict(int)
    result.append(total_count)
```

## 13. Dijkstra's Algorithm: The "Strong Hire" Optimizations & Traps

A raw Priority Queue is not enough for an optimal Dijkstra implementation. Interviewers look for these three things:

1. **The $10^{14}$ Overflow Trap:** If graph weights can be $10^9$, the total distance would overflow a 32-bit `int` in C++/Java. Python ints do not overflow, so your distances list and heap are safe as-is.
2. **Stale Node Check ($O(1)$ speedup):** A Min-Heap holds old, worse distances for nodes. Skip them immediately to avoid TLE errors on dense graphs.
3. **Early Exit:** The moment you pop the target node from a Min-Heap, it is mathematically guaranteed to be the absolute shortest path. Exit immediately.

```python
pq: list[tuple[int, int]] = []  # heapq min-heap of (dist, u)
INF = 10**18  # Safe infinity (Python ints don't overflow; float('inf') also works)

while pq:
    dist, u = heapq.heappop(pq)

    if dist > distances[u]:  # 1. Stale Node Check
        continue
    if u == target:          # 2. Early Exit
        return dist

    # ... standard relaxation loop ...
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

* **The Base Case Bug:** Reaching `i == len(s)` means you successfully built a subsequence. Do not `return False`! Check if the string is valid and `return True`.
* **The Memory Bug:** Do not use `temp + s[i]` in recursion. It creates a brand-new string copy in memory at every level. Use actual backtracking: `temp.append(s[i])`, recurse, then `temp.pop()`.
* **The "Hire" Optimization (Bitmasking):** If $N \le 20$, skip recursion entirely. Use a Bitmask (`1 << n`) to iterate through all combinations sequentially. It is faster, avoids Call Stack Overflows, and shows deep systems-level knowledge.

```python
# O(2^N * N) Iterative Bitmask Enumeration
n = len(s)
total_subsequences = 1 << n  # 2^n combinations

for mask in range(total_subsequences):
    sub = []
    for i in range(n):
        # If the i-th bit is a 1, include the character
        if mask & (1 << i):
            sub.append(s[i])
    sub = "".join(sub)

    # ... evaluate subsequence ...
```


Here is the complete update for your master **Learnings Doc**. I have added **Point 17** (The integer-sum overflow note) and fully expanded **Point 18** (The Pivot Subarray Pattern) to include a comprehensive mastery guide, a step-by-step dry run table, and production-ready code.

---

## 17. The Integer-Sum Overflow Trap (C++/Java; not an issue in Python)

If an array's total sum can exceed the 32-bit integer limit ($2 \times 10^9$), summing into a 32-bit int in C++/Java causes a silent arithmetic overflow and returns a corrupted negative number. Python's `sum()` returns an arbitrary-precision int, so this cannot happen.

* **The Fix:** In C++ you must pass `0LL` instead of `0` to `std::accumulate`, and in Java declare the accumulator as `long`. In Python no fix is needed: `sum(nums)` is always exact.

```python
# ❌ WRONG (C++/Java only): a 32-bit int accumulator overflows if the sum exceeds 2*10^9
# Python ints never overflow, so plain sum() is already safe:
total = sum(nums)

# RIGHT: 64-bit safe addition (in Python this is automatic; no 0LL needed)
total = sum(nums)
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

### 💻 Production-Ready Python Implementation

```python
from collections import defaultdict


class Solution:
    def checkPivotExistence(self, nums: list[int]) -> bool:
        n = len(nums)

        # Edge case: An array of size 2 or less will always work.
        # Removing 1 element leaves a single element array where LeftSum(0) == RightSum(0).
        if n <= 2:
            return True

        # Pillar 1: Safe accumulator summation (Python ints never overflow)
        total = sum(nums)

        left_freq: dict[int, int] = defaultdict(int)
        right_freq: dict[int, int] = defaultdict(int)

        # Populate the initial right pan inventory
        for x in nums:
            right_freq[x] += 1

        left_sum = 0

        # Pillar 4: The State Transition Loop
        for i in range(n):
            pivot_val = nums[i]

            # Step 1: Extract the pivot from the right pan inventory
            right_freq[pivot_val] -= 1
            if right_freq[pivot_val] == 0:
                del right_freq[pivot_val]

            # Step 2: Calculate strict rightSum completely excluding the pivot
            right_sum = total - left_sum - pivot_val

            # Step 3: Apply the Algebraic Mechanics
            # Scenario A: Can we delete an element from the left side?
            needed_from_left = left_sum - right_sum
            if needed_from_left in left_freq:
                return True

            # Scenario B: Can we delete an element from the right side?
            needed_from_right = right_sum - left_sum
            if needed_from_right in right_freq:
                return True

            # Step 4: Drop the wall into the left pan inventory for the next iteration
            left_sum += pivot_val
            left_freq[pivot_val] += 1

        return False
```






## continue