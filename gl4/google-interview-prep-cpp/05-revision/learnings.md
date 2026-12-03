## 1. Don't Use Sliding Window if Array Values Can Be Negative -> Use Prefix Sum + Hashmap

When an array contains negative numbers, the sliding window loses its monotonic property (expanding the window doesn't guarantee the sum increases).

* **How the Code Works:** We track the running `prefix` sum. The hashmap stores how many times we've seen each prefix sum. If `prefix - k` exists in the map, it means there is a previous point in the array we can "chop off" to leave a valid subarray of exactly sum `k`.

```cpp
int validSubarrays(vector<int> &nums, int k) {
  unordered_map<int,int> count;
  int ans = 0;
  count[0] = 1; // Base case: an empty subarray sums to 0
  
  int prefix = 0;
  for(auto &num : nums) {
    prefix += num;
    ans += count[prefix - k]; // Check if a valid prefix exists to chop off
    count[prefix]++;          // Record this prefix for future elements
  }
  return ans;
}

```

## 2. Don't Step Up Tree Pointers Blindly -> Align Depths First (Intersection of Linked Lists)

When finding a Lowest Common Ancestor using only `parent` pointers, do not step both pointers up in a synchronous DFS. If nodes are at different depths, they will miss each other.

* **Tip:** Avoid global variables for results; they carry over between LeetCode test cases.
* **How the Code Works:** By calculating the depths first and moving the deeper pointer up, we perfectly align both nodes. From there, stepping them up 1-by-1 guarantees they will collide exactly at the LCA.

```cpp
int getDepth(const vector<int>& parent, int node) {
    int depth = 0;
    while (node != -1) { depth++; node = parent[node]; }
    return depth;
}

int getCheapestCommonAncestor(vector<int>& parent, vector<int>& prices, int a, int b) {
    int depthA = getDepth(parent, a), depthB = getDepth(parent, b);

    // 1. Align to same depth
    while (depthA > depthB) { a = parent[a]; depthA--; }
    while (depthB > depthA) { b = parent[b]; depthB--; }

    // 2. Step up together to find LCA
    while (a != b) { a = parent[a]; b = parent[b]; }
    
    // 3. Traverse from LCA to root to find target (cheapest, max, etc.)
    int minPrice = INT_MAX, bestAncestor = -1;
    int curr = a;
    while(curr != -1) {
        if(prices[curr] < minPrice) { // '<' ensures deepest tie-break
            minPrice = prices[curr];
            bestAncestor = curr;
        }
        curr = parent[curr];
    }
    return bestAncestor;
}

```

## 3. Don't Reallocate Memory in LRU Cache -> Use `std::list::splice`

When moving a recently accessed item to the front of a C++ `std::list`, using `erase` + `push_front` destroys and creates heap memory.

* **Tip:** In `put`, always check if the key *already exists* before checking if the cache is at capacity to avoid storing duplicates.
* **How the Code Works:** `lookups` maps an integer key to a direct list iterator (a pointer to the node). `splice(target_position, list, node_iterator)` unlinks the physical node and reattaches it to the front in strict $O(1)$ time with zero memory reallocation.

```cpp
void put(int key, int value) {
    // 1. If key exists, update and splice to front
    if (lookups.count(key)) {
        auto it = lookups[key];
        it->second = value; 
        lru.splice(lru.begin(), lru, it); // O(1) in-place move
        return; 
    }
      
    // 2. If at capacity, evict the least recently used (the back)
    if (lru.size() == capacity) {
        auto leastUsed = lru.back();
        lookups.erase(leastUsed.first); 
        lru.pop_back(); 
    }

    // 3. Insert the new node
    lru.push_front({key, value});
    lookups[key] = lru.begin();
}

```

## 4. Don't Send Nested String Repeats Directly to Result -> Use a `stack<string>`

When parsing strings with nested brackets `a(b(c){2}){3}`, appending intermediate repeats directly to the final result breaks the nesting.

* **How the Code Works:** `current_str` always holds the string for your *current nesting level*. When you hit `(`, you push your progress to the stack to save it, and start fresh. When you hit `)`, you multiply your current level, pop the previous level from the stack, and combine them.

```cpp
string decompressString(string& encoded) {
    stack<string> st;
    string current_str = "";

    for (int i = 0; i < encoded.length(); i++) {
        if (encoded[i] == '(') {
            st.push(current_str); // Save outer context
            current_str = "";     // Reset for inner context
        } 
        else if (encoded[i] == ')') {
            // ... extract count into `num` ...
            // i = j; // CRITICAL: advance outer pointer past the braces!
            
            string repeated_str = "";
            while (num--) repeated_str += current_str;

            // Pop outer context and append the newly multiplied inner context
            current_str = st.top() + repeated_str;
            st.pop();
        } 
        else {
            current_str += encoded[i];
        }
    }
    return current_str;
}

```

## 5. Don't Size Graphs by Edge Count & Beware DFS Stack Overflow

When building an adjacency list, size it using `n` (number of nodes), not `edges.size()`.

* **Tip:** If the graph is **directed**, an edge `u -> v` means you *only* `push_back` into `u`. If it is **undirected**, you push to both.
* **How the Code Works:** By using a `queue` for BFS, we store state on the heap memory. A deep recursive DFS on $10^5$ nodes will cause a C++ Call Stack Overflow.

```cpp
bool canReachBFS(int n, vector<vector<int>>& edges, int src, int target, bool directed) {
    vector<vector<int>> adj(n); // Size by N!
    for(auto &edge : edges) {
        adj[edge[0]].push_back(edge[1]);
        if(!directed) {
            adj[edge[1]].push_back(edge[0]); // Only add reverse if NOT directed
        }
    }
    
    // ... standard queue-based BFS ...
}

```

## 6. Don't Over-Rely on `std::map` for Simple Sweep Lines

While a C++ `std::map` brilliantly handles Sweep Line logic automatically, it has high constant-factor overhead due to tree allocations.

* **How the Code Works:** Extracting starts and ends into two independent arrays gives us $O(N \log N)$ sorting without tree overhead. We use a two-pointer approach: if a meeting starts before the earliest ending meeting, we need a room. Otherwise, a meeting ended, so a room frees up.

```cpp
int minMeetingRooms(vector<vector<int>>& meetings) {
    int n = meetings.size();
    vector<int> starts(n), ends(n);

    for (int i = 0; i < n; i++) {
        starts[i] = meetings[i][0]; ends[i] = meetings[i][1];
    }

    sort(starts.begin(), starts.end()); sort(ends.begin(), ends.end());

    int minRooms = 0, active = 0, s_ptr = 0, e_ptr = 0;
    while (s_ptr < n) {
        if (starts[s_ptr] < ends[e_ptr]) { // Meeting started
            active++; minRooms = max(minRooms, active); s_ptr++;
        } else {                           // Meeting ended
            active--; e_ptr++;
        }
    }
    return minRooms;
}

```

## 7. Beware the DP Red Herring -> Look for Independent Lanes

If a problem asks to maximize items with fixed $+K$ step jumps, the board is naturally partitioned into independent modulo lanes.

* **How the Code Works:** If tokens don't truly block each other (because you can move them right-to-left), no Dynamic Programming is needed. Just scan each lane linearly. If you see a Token, any Coin after it in the same lane is collectible.

```cpp
int maxCoins(string board) {
    int n = board.size(), totalCoins = 0;
    
    // Fixed jumps of 3 mean exactly 3 independent lanes
    for (int lane = 0; lane < 3; lane++) {
        bool seenToken = false;
        for (int i = lane; i < n; i += 3) {
            if (board[i] == 'T') seenToken = true; 
            else if (board[i] == 'C' && seenToken) totalCoins++;
        }
    }
    return totalCoins;
}

```

## 8. Don't Default to `0` in Binary Search on Answer -> Use Physical Bounds

When using Binary Search + BFS/DFS to find a minimum threshold path in a grid, initializing `low = 0` will fail if grid values can be negative.

* **How the Code Works:** The threshold can *never* be smaller than the start cell or the end cell, because you are physically forced to step on them. Setting `low = max(start, end)` avoids negative number bugs and aggressively shrinks the search space.

```cpp
int minimumThreshold(vector<vector<int>>& grid) {
    int m = grid.size(), n = grid[0].size();
    
    // Tighter lower bound based on mandatory start/end points
    int low = max(grid[0][0], grid[m - 1][n - 1]);
    int high = max_value_in_grid;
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

* **How the Code Works:** To avoid compiling custom hash functions for `std::pair`, convert coordinates to a string (`"X,Y"`) to safely use `unordered_map`. For the heap, invert your comparator to push the "worst" items to the top so they get popped when size exceeds $K$.

```cpp
struct PointInfo { int x, y, freq; long long dist; };

// Min-Heap Comparator: Return TRUE if 'a' is BETTER than 'b'.
// This forces the WORSE elements to the top of the heap to be popped!
struct Compare {
    bool operator()(const PointInfo& a, const PointInfo& b) {
        if (a.freq != b.freq) return a.freq > b.freq; 
        if (a.dist != b.dist) return a.dist < b.dist; 
        if (a.x != b.x) return a.x < b.x;             
        return a.y < b.y;                             
    }
};

// Map population trick
unordered_map<string, int> counts;
for (auto& p : points) {
    counts[to_string(p[0]) + "," + to_string(p[1])]++;
}
// Unpack string inside loop using stoi() and substr() ...

```

## 10. Don't Write Raw Closest Match Binary Search -> Use `std::lower_bound`

Writing custom binary search loops to find the *closest* number is highly prone to off-by-one errors.

* **How the Code Works:** `std::lower_bound` safely finds the first element $\ge$ your target (`it`). Therefore, the closest element is strictly either `it` or `it - 1`. Just compare distances! The `<=` guarantees that ties break towards the smaller timestamp.

```cpp
// 1. lower_bound with a custom lambda to only compare the timestamps
auto it = lower_bound(history.begin(), history.end(), make_pair(target_time, ""), 
    [](const pair<int, string>& a, const pair<int, string>& b) {
        return a.first < b.first;
    });

// Handle edge cases: it == history.end() or it == history.begin() ...

// 2. The Sandwich Check
auto prev_it = it - 1;
int diff_right = it->first - timestamp;
int diff_left = timestamp - prev_it->first;

// 3. The Decision ('<=' naturally fulfills the "smaller timestamp wins" tiebreaker)
if (diff_left <= diff_right) return prev_it->second;
else return it->second;

```

## 11. Optimizing $O(N^2)$ Subarray Searches $\rightarrow$ Track the Minimum Prefix

If a problem asks you to maximize a subarray sum under certain endpoint constraints, do not use nested loops to evaluate all valid pairs.

* **The Math:** $Sum = Prefix[Right] - Prefix[Left]$. To maximize the Sum, you simply need to minimize $Prefix[Left]$.
* **The Strategy:** Use a Hash Map to store only the *best* (minimum) prefix sum index you've seen so far.
* **The Tie-Breaker Trick:** Use `<` instead of `<=` when updating the map (`if (prefix[j] < prefix[min_prefix_idx[val]])`). This naturally preserves the *smallest possible index* `i` for any tie-breakers without writing complex conditional logic.

```cpp
// Inside your loop:
if (!min_prefix_idx.count(val) || prefix[j] < prefix[min_prefix_idx[val]]) {
    min_prefix_idx[val] = j; 
}
// Calculate best sum ending at 'j' using the saved optimal 'i'
int i = min_prefix_idx[val];
long long curr_sum = prefix[j + 1] - prefix[i];

```

## 12. Online/Streaming Target-Sum Subarrays $\rightarrow$ Prefix Sum + Hash Map

When asked to find contiguous subarrays that sum to `k` as numbers arrive dynamically, do not recompute from scratch. Use the mathematical property: `Current_Prefix - k = Target_Prefix_To_Remove`.

* **The Base Case Trap:** Always initialize your Hash Map with `map[0] = 1` to account for subarrays that start at index `0`.
* **The Integer Overflow Trap:** If array values are $10^9$, `prefix_sum` will overflow a 32-bit integer rapidly. Always use `long long` for the prefix sum and the hash map keys!

```cpp
long long current_prefix = 0;
long long total_count = 0;

for (int num : stream) {
    current_prefix += num;
    long long target_to_remove = current_prefix - k;
    
    if (prefix_map.count(target_to_remove)) {
        total_count += prefix_map[target_to_remove];
    }
    prefix_map[current_prefix]++;
    result.push_back(total_count);
}

```

## 13. Dijkstra's Algorithm: The "Strong Hire" Optimizations & Traps

A raw Priority Queue is not enough for an optimal Dijkstra implementation. Interviewers look for these three things:

1. **The $10^{14}$ Overflow Trap:** If graph weights can be $10^9$, the total distance will overflow a 32-bit `int`. Your distances array and priority queue **must** use `long long`.
2. **Stale Node Check ($O(1)$ speedup):** A Min-Heap holds old, worse distances for nodes. Skip them immediately to avoid TLE errors on dense graphs.
3. **Early Exit:** The moment you pop the target node from a Min-Heap, it is mathematically guaranteed to be the absolute shortest path. Exit immediately.

```cpp
priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;
const long long INF = 1e18; // Safe infinity for long long

while (!pq.empty()) {
    auto [dist, u] = pq.top(); pq.pop();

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

* **The Base Case Bug:** Reaching `i == s.size()` means you successfully built a subsequence. Do not `return false;`! Check if the string is valid and `return true;`.
* **The Memory Bug:** Do not use `temp + s[i]` in recursion. It creates a brand-new string copy in memory at every level. Use actual backtracking: `temp.push_back(s[i])`, recurse, then `temp.pop_back()`.
* **The "Hire" Optimization (Bitmasking):** If $N \le 20$, skip recursion entirely. Use a Bitmask (`1 << n`) to iterate through all combinations sequentially. It is faster, avoids Call Stack Overflows, and shows deep systems-level knowledge.

```cpp
// O(2^N * N) Iterative Bitmask Enumeration
int n = s.size();
int totalSubsequences = 1 << n; // 2^n combinations

for (int mask = 0; mask < totalSubsequences; mask++) {
    string sub = "";
    for (int i = 0; i < n; i++) {
        // If the i-th bit is a 1, include the character
        if (mask & (1 << i)) sub += s[i];
    }
    
    // ... evaluate subsequence ...
}

```


Here is the complete update for your master **Learnings Doc**. I have added **Point 17** (The `accumulate` integer overflow trick) and fully expanded **Point 18** (The Pivot Subarray Pattern) to include a comprehensive mastery guide, a step-by-step dry run table, and production-ready code.

---

## 17. The `std::accumulate` Integer Overflow Trap

If an array's total sum can exceed the 32-bit integer limit ($2 \times 10^9$), calling `accumulate(arr.begin(), arr.end(), 0)` will cause a silent arithmetic overflow and return a corrupted negative number.

* **The Fix:** The return type of `std::accumulate` is strictly determined by the data type of its third argument (the initial value). You **must** pass `0LL` instead of `0` to force the internal engine to compute the sum using 64-bit `long long` precision.

```cpp
// ❌ WRONG: Will overflow if the sum exceeds 2*10^9
int total = accumulate(nums.begin(), nums.end(), 0);

//  RIGHT: Forces 64-bit safe addition
long long total = accumulate(nums.begin(), nums.end(), 0LL);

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

### 💻 Production-Ready C++ Implementation

```cpp
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool checkPivotExistence(vector<int>& nums) {
        int n = nums.size();
        
        // Edge case: An array of size 2 or less will always work.
        // Removing 1 element leaves a single element array where LeftSum(0) == RightSum(0).
        if (n <= 2) return true;

        // Pillar 1: Safe 64-bit accumulator summation
        long long total = accumulate(nums.begin(), nums.end(), 0LL);

        unordered_map<long long, int> leftFreq;
        unordered_map<long long, int> rightFreq;

        // Populate the initial right pan inventory
        for (int x : nums) {
            rightFreq[x]++;
        }

        long long leftSum = 0;

        // Pillar 4: The State Transition Loop
        for (int i = 0; i < n; i++) {
            long long pivot_val = nums[i];

            // Step 1: Extract the pivot from the right pan inventory
            rightFreq[pivot_val]--;
            if (rightFreq[pivot_val] == 0) rightFreq.erase(pivot_val);

            // Step 2: Calculate strict rightSum completely excluding the pivot
            long long rightSum = total - leftSum - pivot_val;

            // Step 3: Apply the Algebraic Mechanics
            // Scenario A: Can we delete an element from the left side?
            long long neededFromLeft = leftSum - rightSum;
            if (leftFreq.count(neededFromLeft)) {
                return true; 
            }

            // Scenario B: Can we delete an element from the right side?
            long long neededFromRight = rightSum - leftSum;
            if (rightFreq.count(neededFromRight)) {
                return true;
            }

            // Step 4: Drop the wall into the left pan inventory for the next iteration
            leftSum += pivot_val;
            leftFreq[pivot_val]++;
        }

        return false;
    }
};

```






## continue