# Binary Search and Dynamic Programming -- Google Interview Problems

---

## 1. Find Maximum Envelope Nesting (Russian Doll Envelopes, LC 354)

**Pattern:** Sort + Longest Increasing Subsequence (LIS) via patience sorting (binary search)

**Key Insight:** Sort envelopes by width ascending, and for ties in width, sort by height DESCENDING.
Then the problem reduces to finding the LIS on the heights array. The descending sort for same-width
envelopes is critical: it prevents selecting two envelopes with the same width (since their heights
are in decreasing order, you can never pick both in an increasing subsequence).

```java
import java.util.*;

int maxEnvelopes(int[][] envelopes) {   // envelopes[i] = {width, height}
    /*
    Given list of (width, height) envelopes, find the maximum number
    that can be nested (each must be strictly larger in BOTH dimensions).

    Algorithm:
      1. Sort by width ASC. For same width, sort by height DESC.
         - ASC on width ensures we process narrower envelopes first.
         - DESC on height for same width prevents picking two envelopes
           with the same width in our LIS (since decreasing heights can't
           both appear in an increasing subsequence).
      2. Extract the heights after sorting.
      3. Find the LIS on these heights using patience sorting (binary search).
         This gives O(n log n) time.

    Patience sorting for LIS:
      - Maintain a list `tails` where tails[i] = smallest tail element of all
        increasing subsequences of length i+1.
      - For each height h:
        * Binary search for the leftmost position in tails where tails[pos] >= h.
        * If pos == tails.size(), h extends the longest subsequence -> add.
        * Otherwise, replace tails[pos] with h (h is a better/smaller tail for that length).
      - The length of tails at the end = length of LIS.
    */

    // Step 1: Sort envelopes
    // Primary key: width ascending
    // Secondary key: height DESCENDING (for same width)
    Arrays.sort(envelopes, (a, b) -> {
        if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
        return Integer.compare(b[1], a[1]);   // descending height for same width
    });

    // Step 2: Extract heights
    int[] heights = new int[envelopes.length];
    for (int i = 0; i < envelopes.length; i++) {
        heights[i] = envelopes[i][1];
    }

    // Step 3: LIS on heights using patience sorting
    int[] tails = new int[heights.length];   // tails[i] = smallest possible tail of an increasing subseq of length i+1
    int size = 0;

    for (int h : heights) {
        // Find leftmost index in tails where tails[idx] >= h
        // (hand-written lowerBound: first index in [0, size) with tails[idx] >= h)
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] < h) lo = mid + 1; else hi = mid;
        }

        if (lo == size) {
            // h is larger than all tails -> extends the longest subsequence
            tails[size++] = h;
        } else {
            // Replace tails[pos] with h (h is a smaller tail for subsequences of length pos+1)
            tails[lo] = h;
        }
    }

    // The number of piles = length of LIS = max nesting depth
    return size;
}


// ---------- DRY RUN ----------
// envelopes = [[5,4],[6,4],[6,7],[2,3]]
//
// Step 1: Sort by (width ASC, height DESC)
//   [2,3] -> (2, -3)
//   [5,4] -> (5, -4)
//   [6,7] -> (6, -7)   <-- 6,7 before 6,4 because -7 < -4
//   [6,4] -> (6, -4)
//
//   Sorted: [[2,3], [5,4], [6,7], [6,4]]
//
// Step 2: Heights = [3, 4, 7, 4]
//
// Step 3: LIS via patience sorting
//   tails = []
//
//   h=3: lowerBound([], 3) = end, pos=0 == tails.size()=0 -> add
//     tails = [3]
//     (Subsequence of length 1 ending with 3)
//
//   h=4: lowerBound([3], 4) = end, pos=1 == tails.size()=1 -> add
//     tails = [3, 4]
//     (Subsequence of length 2 ending with 4, e.g., [3, 4])
//
//   h=7: lowerBound([3, 4], 7) = end, pos=2 == tails.size()=2 -> add
//     tails = [3, 4, 7]
//     (Subsequence of length 3 ending with 7, e.g., [3, 4, 7])
//
//   h=4: lowerBound([3, 4, 7], 4) = iterator to 4 (index 1), pos=1 < tails.size()=3 -> replace tails[1]
//     tails[1] = 4 (same value, no visible change)
//     tails = [3, 4, 7]
//     (We replaced the tail for length-2 subsequences. If 4 had been 3.5, we'd see
//      tails change to [3, 3.5, 7], keeping the option open for future smaller values.)
//
//   Done. tails.size() = 3.
//
// Answer: 3
// The nested sequence: [2,3] fits inside [5,4] fits inside [6,7].
//   2<5 and 3<4? Yes. 5<6 and 4<7? Yes. Valid nesting of 3.
//
// WHY descending height for same width matters:
//   Without it, sorted might be [[2,3],[5,4],[6,4],[6,7]].
//   Heights = [3,4,4,7]. LIS could pick 3,4,7 (length 3) -- same here.
//   But consider [[3,1],[3,2]]: sorted without DESC would give heights [1,2],
//   LIS=2. But you can't nest [3,1] inside [3,2] because widths are equal!
//   With DESC: heights=[2,1], LIS=1. Correct!
//
// Time: O(n log n) -- sorting + LIS with binary search
// Space: O(n) for tails array
```

---

## 2. Maximize Sum Without Choosing Adjacent (House Robber, LC 198)

**Pattern:** Linear DP with O(1) space optimization

**Key Insight:** At each house i, the robber either skips it (take dp[i-1]) or robs it
(take dp[i-2] + nums[i]). The recurrence is `dp[i] = max(dp[i-1], dp[i-2] + nums[i])`.
Since dp[i] depends only on the previous two values, we can use O(1) space.

```java
int rob(int[] nums) {
    /*
    Given a list of non-negative integers representing money at each house,
    return the maximum amount you can rob without robbing two adjacent houses.

    Recurrence:
      dp[i] = max(dp[i-1], dp[i-2] + nums[i])
      - dp[i-1]: skip house i, best we can do from houses 0..i-1
      - dp[i-2] + nums[i]: rob house i, best from houses 0..i-2 plus current

    Space optimization: we only need the last two dp values.
      - prev_prev (dp[i-2])
      - prev      (dp[i-1])
    After processing house i:
      - new prev = dp[i]
      - new prev_prev = old prev
    */

    int n = nums.length;
    if (n == 0) return 0;
    if (n == 1) return nums[0];

    // Initialize:
    // prevPrev = dp[-1] = 0 (no houses before the first one)
    // prev     = dp[0]  = nums[0] (best from just the first house)
    int prevPrev = 0;           // dp[i-2], starts as 0 (nothing before house 0)
    int prev = nums[0];         // dp[i-1], starts as nums[0] (just house 0)

    for (int i = 1; i < n; i++) {
        // Option 1: skip house i -> take prev (dp[i-1])
        // Option 2: rob house i  -> take prevPrev (dp[i-2]) + nums[i]
        int current = Math.max(prev, prevPrev + nums[i]);

        // Slide the window forward
        prevPrev = prev;        // old dp[i-1] becomes new dp[i-2]
        prev = current;         // dp[i] becomes new dp[i-1]
    }

    return prev;   // dp[n-1], the answer
}


// ---------- DRY RUN ----------
// nums = [2, 7, 9, 3, 1]
//
// Initialize:
//   prev_prev = 0
//   prev = nums[0] = 2
//
// i=1, nums[1]=7:
//   current = max(prev, prev_prev + 7)
//           = max(2, 0 + 7) = max(2, 7) = 7
//   Decision: ROB house 1 (7 > 2)
//   prev_prev = 2, prev = 7
//
// i=2, nums[2]=9:
//   current = max(prev, prev_prev + 9)
//           = max(7, 2 + 9) = max(7, 11) = 11
//   Decision: ROB house 2 (skip house 1, take houses 0 and 2: 2+9=11)
//   prev_prev = 7, prev = 11
//
// i=3, nums[3]=3:
//   current = max(prev, prev_prev + 3)
//           = max(11, 7 + 3) = max(11, 10) = 11
//   Decision: SKIP house 3 (11 >= 10)
//   prev_prev = 11, prev = 11
//
// i=4, nums[4]=1:
//   current = max(prev, prev_prev + 1)
//           = max(11, 11 + 1) = max(11, 12) = 12
//   Decision: ROB house 4 (skip house 3, take best-up-to-house-2 + house 4: 11+1=12)
//   prev_prev = 11, prev = 12
//
// Return 12
//
// Optimal selection: houses 0, 2, 4 -> 2 + 9 + 1 = 12
// (Note: houses 0 and 2 give 11, and adding house 4 gives 12.)
//
// Alternative check: houses 1 and 2 are adjacent so can't pick both.
//   {0,2,4} = 2+9+1 = 12
//   {1,3}   = 7+3   = 10
//   {0,2}   = 2+9   = 11
//   {1,4}   = 7+1   = 8
// 12 is indeed the max.
//
// Time: O(n) -- single pass
// Space: O(1) -- only two variables
```

---

## 3. Optimize 0/1 to Bounded Knapsack

**Pattern:** 0/1 Knapsack + Binary Decomposition for bounded quantities

**Key Insight:** In the standard 0/1 knapsack, each item appears once. In bounded knapsack,
item i has count[i] copies. Naively treating each copy as a separate item gives O(n * W * sum(count)).
Binary decomposition reduces this: decompose count[i] copies into groups of 1, 2, 4, 8, ...,
and a remainder. Each group becomes a single "virtual item." This reduces the item count from
count[i] to O(log(count[i])).

```java
import java.util.*;

int boundedKnapsack(int[] weights, int[] values, int[] counts, int W) {
    /*
    Given:
      - weights[i]: weight of item i
      - values[i]: value of item i
      - counts[i]: max number of copies of item i available
      - W: knapsack capacity
    Return: maximum value achievable.

    Approach:
      1. Binary decomposition: break each item's count into powers of 2.
         E.g., count=7 -> groups of 1, 2, 4 (since 1+2+4=7).
         count=10 -> groups of 1, 2, 4, 3 (since 1+2+4=7, remainder=10-7=3).
         Each group is treated as a single item with multiplied weight and value.

      2. Run standard 0/1 knapsack on the decomposed items.
         dp[w] = max value achievable with capacity w.
         For each virtual item (vw, vv), update dp in reverse order:
           dp[w] = max(dp[w], dp[w - vw] + vv)
    */

    // --- Step 1: Binary decomposition ---
    // For each item, create virtual items with grouped weights and values.
    List<int[]> virtualItems = new ArrayList<>();   // list of {weight, value} for each virtual item

    int n = weights.length;
    for (int i = 0; i < n; i++) {
        int remaining = counts[i];   // how many copies left to decompose
        int k = 1;                   // current group size (1, 2, 4, 8, ...)

        while (remaining > 0) {
            // Take min(k, remaining) copies as one group
            int groupSize = Math.min(k, remaining);
            virtualItems.add(new int[]{
                weights[i] * groupSize,   // total weight of this group
                values[i] * groupSize     // total value of this group
            });
            remaining -= groupSize;       // reduce remaining copies
            k *= 2;                       // double the group size
        }
    }

    // --- Step 2: Standard 0/1 knapsack on virtual items ---
    // dp[w] = maximum value achievable with exactly capacity w available
    int[] dp = new int[W + 1];

    for (int[] item : virtualItems) {
        int vw = item[0], vv = item[1];
        // Process in REVERSE order to ensure each virtual item is used at most once
        // (This is the standard 0/1 knapsack trick: going backwards prevents
        //  using the same item multiple times in the same pass.)
        for (int w = W; w >= vw; w--) {
            dp[w] = Math.max(dp[w], dp[w - vw] + vv);
        }
    }

    return dp[W];
}


// ---------- DRY RUN ----------
// weights = [2, 3, 4]
// values  = [4, 5, 10]
// counts  = [3, 2, 1]
// W = 7
//
// --- Step 1: Binary decomposition ---
//
// Item 0: weight=2, value=4, count=3
//   remaining=3, k=1: groupSize=min(1,3)=1 -> virtual(2*1=2, 4*1=4), remaining=2, k=2
//   remaining=2, k=2: groupSize=min(2,2)=2 -> virtual(2*2=4, 4*2=8), remaining=0, k=4
//   Virtual items so far: [(2,4), (4,8)]
//   Meaning: "1 copy of item 0" and "2 copies of item 0 bundled"
//   Together these can represent 0, 1, 2, or 3 copies of item 0.
//
// Item 1: weight=3, value=5, count=2
//   remaining=2, k=1: groupSize=min(1,2)=1 -> virtual(3,5), remaining=1, k=2
//   remaining=1, k=2: groupSize=min(2,1)=1 -> virtual(3,5), remaining=0, k=4
//   Virtual items: [(2,4), (4,8), (3,5), (3,5)]
//   Meaning: "1 copy" and "1 copy" of item 1 (since count=2 = 1+1).
//
// Item 2: weight=4, value=10, count=1
//   remaining=1, k=1: groupSize=min(1,1)=1 -> virtual(4,10), remaining=0, k=2
//   Virtual items: [(2,4), (4,8), (3,5), (3,5), (4,10)]
//
// --- Step 2: 0/1 knapsack with W=7 ---
// dp = [0, 0, 0, 0, 0, 0, 0, 0]   (indices 0..7)
//
// Process virtual item (2, 4):
//   w=7: dp[7] = max(dp[7], dp[5]+4) = max(0, 0+4) = 4
//   w=6: dp[6] = max(0, dp[4]+4) = max(0, 0+4) = 4
//   w=5: dp[5] = max(0, dp[3]+4) = max(0, 0+4) = 4
//   w=4: dp[4] = max(0, dp[2]+4) = max(0, 0+4) = 4
//   w=3: dp[3] = max(0, dp[1]+4) = max(0, 0+4) = 4
//   w=2: dp[2] = max(0, dp[0]+4) = max(0, 0+4) = 4
//   dp = [0, 0, 4, 4, 4, 4, 4, 4]
//
// Process virtual item (4, 8):   (represents 2 copies of item 0)
//   w=7: dp[7] = max(4, dp[3]+8) = max(4, 4+8) = 12
//   w=6: dp[6] = max(4, dp[2]+8) = max(4, 4+8) = 12
//   w=5: dp[5] = max(4, dp[1]+8) = max(4, 0+8) = 8
//   w=4: dp[4] = max(4, dp[0]+8) = max(4, 0+8) = 8
//   dp = [0, 0, 4, 4, 8, 8, 12, 12]
//
// Process virtual item (3, 5):   (1 copy of item 1)
//   w=7: dp[7] = max(12, dp[4]+5) = max(12, 8+5) = 13
//   w=6: dp[6] = max(12, dp[3]+5) = max(12, 4+5) = 12
//   w=5: dp[5] = max(8, dp[2]+5) = max(8, 4+5) = 9
//   w=4: dp[4] = max(8, dp[1]+5) = max(8, 0+5) = 8
//   w=3: dp[3] = max(4, dp[0]+5) = max(4, 0+5) = 5
//   dp = [0, 0, 4, 5, 8, 9, 12, 13]
//
// Process virtual item (3, 5):   (another 1 copy of item 1)
//   w=7: dp[7] = max(13, dp[4]+5) = max(13, 8+5) = 13
//   w=6: dp[6] = max(12, dp[3]+5) = max(12, 5+5) = 12
//   w=5: dp[5] = max(9, dp[2]+5) = max(9, 4+5) = 9
//   w=4: dp[4] = max(8, dp[1]+5) = max(8, 0+5) = 8
//   w=3: dp[3] = max(5, dp[0]+5) = max(5, 0+5) = 5
//   dp = [0, 0, 4, 5, 8, 9, 12, 13]
//   (No improvement -- 2 copies of item 1 don't help beyond 1 copy with this capacity)
//
// Process virtual item (4, 10):  (item 2)
//   w=7: dp[7] = max(13, dp[3]+10) = max(13, 5+10) = 15
//   w=6: dp[6] = max(12, dp[2]+10) = max(12, 4+10) = 14
//   w=5: dp[5] = max(9, dp[1]+10) = max(9, 0+10) = 10
//   w=4: dp[4] = max(8, dp[0]+10) = max(8, 0+10) = 10
//   dp = [0, 0, 4, 5, 10, 10, 14, 15]
//
// Answer: dp[7] = 15
//
// What does 15 correspond to?
//   weight=2 (1 copy item 0, value=4) + weight=3 (item 1, value=5) + already have...
//   Actually: item 0 x1 (w=2, v=4) + item 2 (w=4, v=10) = w=6, v=14. Fits w=7.
//   Or: item 0 x1 (w=2, v=4) + item 1 (w=3, v=5) + item 0 x1 more? w=2+3+2=7, v=4+5+4=13.
//   Hmm. dp[3]+10 = 5+10 = 15. dp[3]=5 means item 1 (w=3, v=5).
//   So: item 1 (w=3, v=5) + item 2 (w=4, v=10) = w=7, v=15. Correct!
//
// Time: O(W * sum(log(count[i]))) -- for each virtual item, we scan dp[0..W]
// Space: O(W + sum(log(count[i])))
```

---

## 4. Min Boards to Cover Roof Holes (Bipartite Matching / Konig's Theorem)

**Pattern:** Minimum Vertex Cover via Maximum Bipartite Matching (Konig's theorem)

**Key Insight:** Holes are at grid positions (i, j). A row-board covers all holes in row i.
A column-board covers all holes in column j. We need to pick the minimum number of boards
(rows + columns) such that every hole is covered. This is exactly the Minimum Vertex Cover
problem on a bipartite graph where rows are on one side, columns on the other, and each hole
(i, j) is an edge. By Konig's theorem, min vertex cover = max matching in bipartite graphs.

```java
import java.util.*;

/*
Given:
  - holes: list of (row, col) positions of holes
  - num_rows, num_cols: grid dimensions
Return: minimum number of row-boards + column-boards to cover all holes.

Key theorem: In a bipartite graph, min vertex cover = max matching (Konig's theorem).

Bipartite graph construction:
  - Left vertices: rows that contain at least one hole
  - Right vertices: columns that contain at least one hole
  - Edges: hole at (r, c) creates an edge between row-vertex r and col-vertex c

A matching selects edges (row-column pairs) such that no row and no column
appears twice. Max matching = min vertex cover = min boards.

We use the Hopcroft-Karp inspired augmenting-path method (Hungarian algorithm
simplified for bipartite matching):
  - For each unmatched row, try to find an augmenting path using DFS.
  - An augmenting path alternates between unmatched and matched edges.
*/

// --- Build adjacency list (bipartite graph) ---
// adj[row] = set of columns connected to this row via holes

// --- Hungarian algorithm for max bipartite matching ---
// matchCol[c] = row matched to column c, or -1 if unmatched

boolean dfs(int row,
            Map<Integer, Set<Integer>> adj,
            Map<Integer, Integer> matchCol,
            Set<Integer> visited) {
    /*
    Try to find an augmenting path starting from `row`.
    visited: set of columns already tried in this DFS (to avoid infinite loops).

    For each column c adjacent to row:
      - If c is unmatched (matchCol[c] == -1), match row with c. Augmenting path found!
      - If c is matched to some other row r', try to find an alternative augmenting path
        from r'. If r' can be rematched, then we free c for row.
    */
    for (int col : adj.getOrDefault(row, Collections.emptySet())) {
        if (visited.contains(col))
            continue;                    // skip already-visited columns
        visited.add(col);                // mark column as visited

        // If col is free, or the row currently matched to col can be rematched
        if (matchCol.get(col) == -1 || dfs(matchCol.get(col), adj, matchCol, visited)) {
            matchCol.put(col, row);      // match this column to row
            return true;                 // augmenting path found
        }
    }
    return false;                        // no augmenting path from this row
}

int minBoardsToCover(int[][] holes, int numRows, int numCols) {   // holes[i] = {row, col}

    Map<Integer, Set<Integer>> adj = new HashMap<>();
    for (int[] h : holes) {
        adj.computeIfAbsent(h[0], x -> new HashSet<>()).add(h[1]);
    }

    Map<Integer, Integer> matchCol = new HashMap<>();
    for (int c = 0; c < numCols; c++) {
        matchCol.put(c, -1);
    }

    // --- Find max matching ---
    int matching = 0;
    Set<Integer> allRowsWithHoles = new TreeSet<>();   // only try rows that have holes
    for (int[] h : holes) {
        allRowsWithHoles.add(h[0]);
    }

    for (int row : allRowsWithHoles) {
        Set<Integer> visited = new HashSet<>();   // fresh visited set for each DFS attempt
        if (dfs(row, adj, matchCol, visited)) {
            matching++;                  // found an augmenting path, matching increased by 1
        }
    }

    // By Konig's theorem: min vertex cover = max matching
    return matching;
}


// ---------- DRY RUN ----------
// Grid (4x4), holes at: (0,1), (1,0), (1,2), (2,1)
//
//     col: 0  1  2  3
// row 0:   .  X  .  .
// row 1:   X  .  X  .
// row 2:   .  X  .  .
// row 3:   .  .  .  .
//
// Bipartite graph:
//   Row vertices: {0, 1, 2}
//   Col vertices: {0, 1, 2}
//   Edges: (row0, col1), (row1, col0), (row1, col2), (row2, col1)
//
//   Visually:
//     row0 --- col1
//     row1 --- col0
//     row1 --- col2
//     row2 --- col1
//
// adj = {0: {1}, 1: {0, 2}, 2: {1}}
// matchCol = {0: -1, 1: -1, 2: -1, 3: -1}
//
// Process row 0:
//   dfs(0, {}):
//     col=1, visited={1}
//     matchCol[1] == -1 -> free! matchCol[1] = 0. Return True.
//   matching = 1
//   matchCol = {0:-1, 1:0, 2:-1, 3:-1}
//
// Process row 1:
//   dfs(1, {}):
//     col=0, visited={0}
//     matchCol[0] == -1 -> free! matchCol[0] = 1. Return True.
//   matching = 2
//   matchCol = {0:1, 1:0, 2:-1, 3:-1}
//
// Process row 2:
//   dfs(2, {}):
//     col=1, visited={1}
//     matchCol[1] == 0, col 1 is matched to row 0. Try to rematch row 0.
//     dfs(0, {1}):
//       col=1, but 1 is in visited -> skip
//       No more columns for row 0. Return False.
//     Can't rematch row 0. No augmenting path from row 2. Return False.
//   matching stays at 2
//
// Max matching = 2
// By Konig's theorem: min vertex cover = 2
//
// Interpretation: We can cover all 4 holes with 2 boards.
// One solution: place board on row 1 (covers holes (1,0) and (1,2))
//               and board on col 1 (covers holes (0,1) and (2,1)).
// That's 2 boards covering all 4 holes. Optimal!
//
// Time: O(V * E) where V = rows + cols, E = number of holes
//   Each DFS is O(E) in worst case, and we do V DFS calls.
// Space: O(V + E) for adjacency list and matching array
```

---

## 5. Determine Winner in Stack-Merging Game (Game Theory with Memoization)

**Pattern:** Minimax game theory with state memoization

**Key Insight:** With n <= 12 stacks, the game state can be represented as a sorted list of
(height, color) pairs. Two stacks can merge if they share the same color, producing a taller stack.
A position is a losing position if ALL moves lead to winning positions for the opponent.
A position is a winning position if ANY move leads to a losing position for the opponent.
We memoize states using a `Map<String, Boolean>` keyed by the sorted state's string form (canonical sorted form so equivalent
orderings share cache entries).

```java
import java.util.*;

/*
Given a list of stacks, each described as (height, color).
Two players alternate turns. On each turn, a player MUST merge two stacks
of the same color into one (the new stack has combined height, same color).
If a player cannot move (no two stacks share a color), they LOSE.

Return: "First" if the first player wins with optimal play, else "Second".

Approach:
  - State: sorted list of (height, color) pairs.
    Sorting makes the state canonical (order doesn't matter, only the multiset).
  - For a given state, enumerate all valid merges.
  - A state is LOSING if no moves exist (current player can't move) OR if
    every move leads to a WINNING state for the opponent.
  - A state is WINNING if at least one move leads to a LOSING state for the opponent.
  - Memoize results keyed by the canonical state.

Note on encoding: We use a sorted List<int[]> as the state, and its
Arrays.deepToString(...) string as the key of a HashMap<String, Boolean>
(int[] has identity equals/hashCode, so it can't be a map key directly).
The color is encoded as an int (e.g., 'R' = 0, 'B' = 1, or simply use the char cast to int).
This captures the multiset of stacks exactly.
*/

// Memoization cache: maps canonical state -> whether current player wins
Map<String, Boolean> memo = new HashMap<>();

boolean isWinning(List<int[]> state) {
    /*
    Return true if the current player (whose turn it is) can WIN from this state.
    */

    // Check memo first
    String key = Arrays.deepToString(state.toArray());
    Boolean cached = memo.get(key);
    if (cached != null) return cached;

    int n = state.size();
    boolean hasAnyMove = false;      // track if any move exists

    // Try all pairs of stacks that can merge (same color)
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (state.get(i)[1] != state.get(j)[1])
                continue;   // different colors, can't merge

            hasAnyMove = true;

            // Merge stacks i and j:
            // New stack has combined height, same color
            int mergedHeight = state.get(i)[0] + state.get(j)[0];
            int mergedColor = state.get(i)[1];
            int[] mergedStack = {mergedHeight, mergedColor};

            // Build new state: remove i and j, add merged stack
            List<int[]> newStacks = new ArrayList<>();
            for (int k = 0; k < n; k++) {
                if (k != i && k != j) {
                    newStacks.add(state.get(k));
                }
            }
            newStacks.add(mergedStack);

            // Sort to get canonical form
            newStacks.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

            // If this move leads to a LOSING state for opponent, we WIN
            if (!isWinning(newStacks)) {
                memo.put(key, true);
                return true;
            }
        }
    }

    // If no moves exist, current player loses (return false = losing)
    // If all moves lead to winning states for opponent, current player also loses
    memo.put(key, false);
    return false;
}

String determineWinner(List<int[]> stacks) {
    // Build initial state as sorted list
    stacks.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    memo.clear();

    if (isWinning(stacks))
        return "First";
    else
        return "Second";
}


// ---------- DRY RUN ----------
// stacks = [(1, 'R'), (2, 'R'), (1, 'B')]
//
// State: ((1,'B'), (1,'R'), (2,'R'))   (sorted)
//
// Current player's moves:
//   Can merge (1,'R') and (2,'R') -> (3,'R')
//     New state: ((1,'B'), (3,'R'))
//   Can NOT merge (1,'B') with either 'R' stack (different color)
//
// So only one move: state becomes ((1,'B'), (3,'R'))
//
// Opponent's turn with state ((1,'B'), (3,'R')):
//   (1,'B') and (3,'R') have different colors -> NO valid merge
//   hasAnyMove = false -> this is a LOSING position for opponent
//   isWinning(((1,'B'), (3,'R'))) = false
//
// Back in first player's evaluation:
//   isWinning(new_state) = false -> found a move leading to opponent losing!
//   Return true
//
// First player wins -> return "First"
//
// More complex example: stacks = [(1,'R'), (1,'R'), (1,'R'), (1,'R')]
//   4 stacks, all red. Possible merges: any pair.
//   After one merge: 3 stacks, e.g. ((1,'R'), (1,'R'), (2,'R'))
//   After two merges: 2 stacks, e.g. ((1,'R'), (3,'R')) or ((2,'R'), (2,'R'))
//   After three merges: 1 stack -> no more moves possible.
//   Total merges = 3 (from 4 stacks to 1). Odd number -> player 1 makes moves 1,3;
//   player 2 makes move 2. Player who can't move loses.
//   After 3 merges, the player whose turn it is faces 1 stack -> can't merge -> loses.
//   Player 1 moves: merge #1, merge #3. Player 2 moves: merge #2. After merge #3,
//   player 2 faces 1 stack and loses. So First player wins.
//
// Time: O(states * n^2) where states can be exponential but bounded by distinct multisets
// Space: O(states) for memoization cache
```

---

## 6. Return Top-K Subset Sums in Descending Order

**Pattern:** Heap-based enumeration of subset sums

**Key Insight:** Start with the total sum (all items included) and systematically generate
the next-largest subset sums by "excluding" items. Sort weights in ascending order (so we
exclude the smallest items first for the largest sums). Use a max-heap (or min-heap with
negated values) to always extract the current largest sum. For each extracted sum, generate
candidates by excluding the next item or swapping which item is excluded.

The key transition: if we have a sum S formed by excluding item at index i, the next candidates are:
1. Exclude item i+1 instead of item i (swap: include i back, exclude i+1)
2. Additionally exclude item i+1 (exclude both i and i+1)

This generates all subsets without duplicates.

```java
import java.util.*;

List<Integer> topKSubsetSums(int[] weights, int k) {
    /*
    Given a list of positive weights and an integer k,
    return the top-k subset sums in descending order.

    Approach:
      1. Sort weights in ascending order.
      2. Compute totalSum = sum of all weights.
      3. The largest subset sum is totalSum itself (include everything).
      4. Use a max-heap to explore next-largest sums by excluding items.

    Generating candidates without duplicates:
      We represent each state as (current_sum, index_of_last_excluded_item).
      From a state where we excluded item at index i:
        - Candidate A: "swap" exclusion -- include item i back, exclude item i+1 instead.
          newSum = current_sum + weights[i] - weights[i+1]
        - Candidate B: "extend" exclusion -- also exclude item i+1.
          newSum = current_sum - weights[i+1]
      This tree of candidates covers every subset exactly once.

    We use a max-heap via PriorityQueue with a reversed comparator (Java's default is a min-heap).
    State: (current_sum, last_excluded_index).
    */

    if (weights.length == 0) {
        return (k >= 1) ? new ArrayList<>(List.of(0)) : new ArrayList<>();
    }

    Arrays.sort(weights);                     // sort ascending: smallest first
    int totalSum = Arrays.stream(weights).sum();
    int n = weights.length;
    List<Integer> result = new ArrayList<>();

    // Max-heap: store (sum, last_excluded_index)
    // PriorityQueue is a min-heap by default, so the comparator is reversed (max-heap, ordered by sum then index)
    // Start with totalSum (nothing excluded). Use index -1 as sentinel.
    // The first "real" exclusion will be at index 0 (the smallest item).
    // Actually, we handle the first step specially: from totalSum, we exclude item 0.
    result.add(totalSum);                     // the #1 largest sum is always totalSum
    if (k == 1)
        return result;

    // Push the first candidate: exclude item 0 from totalSum
    // State: (sum_after_exclusion, index_of_excluded_item)
    // Comparator is reversed for max-heap behavior -- no negation needed
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) ->
        a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    int firstCandidateSum = totalSum - weights[0];
    heap.offer(new int[]{firstCandidateSum, 0});

    while (!heap.isEmpty() && result.size() < k) {
        int[] top = heap.poll();
        int currentSum = top[0], lastExcl = top[1];
        result.add(currentSum);

        int nextIdx = lastExcl + 1;          // the next item index to consider

        if (nextIdx < n) {
            // Candidate A: "Swap" -- undo exclusion of item lastExcl, exclude item nextIdx instead.
            // sum = currentSum + weights[lastExcl] - weights[nextIdx]
            int swapSum = currentSum + weights[lastExcl] - weights[nextIdx];
            heap.offer(new int[]{swapSum, nextIdx});

            // Candidate B: "Extend" -- keep item lastExcl excluded, also exclude item nextIdx.
            // sum = currentSum - weights[nextIdx]
            int extendSum = currentSum - weights[nextIdx];
            heap.offer(new int[]{extendSum, nextIdx});
        }
    }

    return result;
}


// ---------- DRY RUN ----------
// weights = [3, 1, 5, 2], k = 6
//
// Step 1: Sort ascending -> weights = [1, 2, 3, 5]
// Step 2: totalSum = 1 + 2 + 3 + 5 = 11
//
// result = [11]   (the largest subset sum: include all items)
//
// Push first candidate: exclude item 0 (weight=1)
//   sum = 11 - 1 = 10, push (10, 0)
// heap = [(10, 0)]
//
// --- Iteration 1 ---
// Pop (10, 0) -> currentSum=10, lastExcl=0
// result = [11, 10]
// nextIdx = 1
//
// Candidate A (swap): include item 0 back, exclude item 1 instead
//   swapSum = 10 + weights[0] - weights[1] = 10 + 1 - 2 = 9
//   push (9, 1)
//   Meaning: exclude only item 1 -> subset {0,2,3} = 1+3+5 = 9  Correct!
//
// Candidate B (extend): also exclude item 1
//   extendSum = 10 - weights[1] = 10 - 2 = 8
//   push (8, 1)
//   Meaning: exclude items 0 AND 1 -> subset {2,3} = 3+5 = 8  Correct!
//
// heap = [(9, 1), (8, 1)]
//
// --- Iteration 2 ---
// Pop (9, 1) -> currentSum=9, lastExcl=1
// result = [11, 10, 9]
// nextIdx = 2
//
// Candidate A (swap): include item 1 back, exclude item 2
//   swapSum = 9 + weights[1] - weights[2] = 9 + 2 - 3 = 8
//   push (8, 2)
//   Meaning: exclude only item 2 -> subset {0,1,3} = 1+2+5 = 8  Correct!
//
// Candidate B (extend): also exclude item 2
//   extendSum = 9 - weights[2] = 9 - 3 = 6
//   push (6, 2)
//   Meaning: exclude items 1 AND 2 -> subset {0,3} = 1+5 = 6  Correct!
//
// heap = [(8, 1), (8, 2), (6, 2)]
//
// --- Iteration 3 ---
// Pop (8, 1) -> currentSum=8, lastExcl=1
//   (This is "exclude items 0 and 1" -> subset {2,3} = 3+5 = 8)
// result = [11, 10, 9, 8]
// nextIdx = 2
//
// Candidate A: swapSum = 8 + weights[1] - weights[2] = 8 + 2 - 3 = 7
//   push (7, 2)
//   Meaning: exclude items 0 and 2 -> subset {1,3} = 2+5 = 7  Correct!
//
// Candidate B: extendSum = 8 - weights[2] = 8 - 3 = 5
//   push (5, 2)
//   Meaning: exclude items 0, 1, 2 -> subset {3} = 5  Correct!
//
// heap = [(8, 2), (7, 2), (6, 2), (5, 2)]
//
// --- Iteration 4 ---
// Pop (8, 2) -> currentSum=8, lastExcl=2
//   (This is "exclude only item 2" -> subset {0,1,3} = 1+2+5 = 8)
// result = [11, 10, 9, 8, 8]
//   (Two subsets have sum 8: {2,3} and {0,1,3})
// nextIdx = 3
//
// Candidate A: swapSum = 8 + weights[2] - weights[3] = 8 + 3 - 5 = 6
//   push (6, 3)
//   Meaning: exclude only item 3 -> subset {0,1,2} = 1+2+3 = 6  Correct!
//
// Candidate B: extendSum = 8 - weights[3] = 8 - 5 = 3
//   push (3, 3)
//   Meaning: exclude items 2 and 3 -> subset {0,1} = 1+2 = 3  Correct!
//
// heap = [(7, 2), (6, 3), (6, 2), (5, 2), (3, 3)]
//
// --- Iteration 5 ---
// Pop (7, 2) -> currentSum=7, lastExcl=2
// result = [11, 10, 9, 8, 8, 7]
//
// We have k=6 results. Done!
//
// Final answer: [11, 10, 9, 8, 8, 7]
//
// Verification (all subset sums sorted descending):
//   {0,1,2,3} = 11
//   {1,2,3}   = 10     (exclude item 0, weight 1)
//   {0,2,3}   = 9      (exclude item 1, weight 2)
//   {0,1,3}   = 8      (exclude item 2, weight 3)
//   {2,3}     = 8      (exclude items 0,1)
//   {0,1,2}   = 6, {1,3}=7, {0,3}=6, {0,2}=4, {3}=5, {1,2}=5, {0,1}=3, ...
//   Sorted: 11, 10, 9, 8, 8, 7, 6, 6, 5, 5, 4, 3, 3, 2, 1, 0
//   Top 6: [11, 10, 9, 8, 8, 7]  Matches!
//
// Time: O(n log n + k log k)
//   Sorting: O(n log n). Heap operations: each of k extractions does O(log k) work,
//   and each extraction pushes at most 2 items.
// Space: O(n + k) for the sorted array and heap (heap has at most 2k entries)
```
