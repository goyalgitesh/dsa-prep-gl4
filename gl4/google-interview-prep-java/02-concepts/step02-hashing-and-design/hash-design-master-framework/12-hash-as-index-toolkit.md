# Toolkit 12 — Hash Map as the Index Into Another Algorithm (Hybrid Patterns)

> Covers: the hybrids — hash + BFS (word ladder, bus routes, jump game IV), hash + DFS/DP
> (word break, letter combinations), hash + backtracking (sudoku), hash + DSU (islands II,
> good paths), hash + tree traversal (vertical order, distance K, delete nodes), hash +
> memoized expansion, and hash + monotonic stack.

**The pattern behind all of them:** the hash map is **not the algorithm** — it's the *adjacency
oracle*, the *memo*, the *bucket index*, or the *coordinate translator* that makes a second
algorithm run fast. Two sentences to say when you spot one:

> *"The graph/DP here is standard. The interesting part is that the edges aren't given — I have
> to build the neighbor relation with a hash map, and doing it naively is what blows up the
> complexity."*

**How to recognize a hybrid:** the problem gives you **values or strings**, not indices, and asks
a **shortest-path / count-ways / feasibility** question. That mismatch — value space vs index
space — is exactly the gap a hash map closes.

---

## 1. Hash-bucketed BFS — the "don't compare all pairs" move

The single most valuable idea in this file. When BFS neighbors are "differs in one position",
comparing every pair is O(n²·L). Instead, **invert the relation with a hash map**: bucket every
word under each of its wildcard patterns, so two words share a bucket iff they're neighbors.

```java
// LC 127 Word Ladder — shortest transformation sequence length.
int ladderLength(String beginWord, String endWord, List<String> wordList) {
    Set<String> dict = new HashSet<>(wordList);
    if (!dict.contains(endWord)) return 0;         // ALWAYS check first — cheap and load-bearing

    // BFS over the implicit graph. Neighbors are generated on the fly by mutating each
    // position through all 26 letters: O(L·26) per word, versus O(n·L) to scan the dictionary.
    // Which generator is cheaper depends on n vs 26·L — say that comparison out loud.
    Queue<String> q = new ArrayDeque<>();
    q.offer(beginWord);
    dict.remove(beginWord);
    int steps = 1;                                  // the problem counts WORDS, not edges
    while (!q.isEmpty()) {
        int level = q.size();                       // level-by-level so `steps` is meaningful
        while (level-- > 0) {
            String word = q.poll();
            if (word.equals(endWord)) return steps;
            char[] w = word.toCharArray();
            for (int i = 0; i < w.length; i++) {
                char orig = w[i];
                for (char c = 'a'; c <= 'z'; c++) {
                    if (c == orig) continue;
                    w[i] = c;
                    // REMOVE ON VISIT, not on poll: prevents the same word entering the queue
                    // from two different parents at the same level (the classic TLE bug).
                    String nxt = new String(w);
                    if (dict.remove(nxt)) q.offer(nxt);
                }
                w[i] = orig;                        // restore before moving to the next position
            }
        }
        steps++;
    }
    return 0;
}
// O(n · L · 26) time. Two upgrades to mention:
//  (a) BIDIRECTIONAL BFS — expand from both ends, always the smaller frontier. Cuts the
//      explored volume from b^d to 2·b^(d/2). This is the expected optimization at Google.
//  (b) WILDCARD BUCKETS — precompute Map<String, List<String>> keyed by
//      "h*t", "*ot", "ho*". Better when the alphabet is large; worse (more memory) for 26.
```

```java
// LC 126 Word Ladder II — return ALL shortest sequences. BFS to build a DAG, then DFS it.
class LadderII {
    List<List<String>> res = new ArrayList<>();
    Map<String, List<String>> parents = new HashMap<>();
    LinkedList<String> path = new LinkedList<>();
    String beginWord;

    List<List<String>> findLadders(String beginWord, String endWord, List<String> wordList) {
        this.beginWord = beginWord;
        Set<String> dict = new HashSet<>(wordList);
        if (!dict.contains(endWord)) return res;
        dict.remove(beginWord);

        // PARENTS map: word -> all words at the PREVIOUS level that reach it. This is the DAG of
        // shortest paths — the reason we can't just track a single predecessor.
        Set<String> cur = new HashSet<>();
        cur.add(beginWord);
        boolean found = false;
        while (!cur.isEmpty() && !found) {
            Set<String> next = new HashSet<>();
            // Delete this whole level from the dict only AFTER processing it, so two words on the
            // same level can both claim the same child (that's what makes multiple paths appear).
            for (String w : cur) dict.remove(w);
            for (String w : cur) {
                char[] t = w.toCharArray();
                for (int i = 0; i < t.length; i++) {
                    char orig = t[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        t[i] = c;
                        String ts = new String(t);
                        if (!ts.equals(w) && dict.contains(ts)) {
                            next.add(ts);
                            parents.computeIfAbsent(ts, k -> new ArrayList<>()).add(w);
                            if (ts.equals(endWord)) found = true;
                        }
                    }
                    t[i] = orig;
                }
            }
            cur = next;
        }
        if (!found) return res;
        // Walk the DAG BACKWARDS from endWord; every root-to-leaf path is a shortest ladder.
        path.addFirst(endWord);
        back(endWord);
        return res;
    }

    // `path` is kept in forward order by pushing each parent at the FRONT.
    void back(String w) {
        if (w.equals(beginWord)) { res.add(new ArrayList<>(path)); return; }
        for (String p : parents.get(w)) { path.addFirst(p); back(p); path.removeFirst(); }
    }
}
// THE STRUCTURAL LESSON, which transfers to every "all shortest paths" problem: BFS computes
// the layered DAG, DFS enumerates paths in it. Never try to enumerate paths during the BFS —
// you'd hold exponentially many partial paths in the queue.
// The level-set (not queue) formulation is what lets you remove per level instead of per node.
// 433 Minimum Genetic Mutation is byte-for-byte the same as 127 with the alphabet "ACGT".
```

```java
// LC 815 Bus Routes — the hash map turns "stops" into "routes", which is the real graph.
int numBusesToDestination(int[][] routes, int source, int target) {
    if (source == target) return 0;                 // guard FIRST: zero buses needed
    // KEY INSIGHT: BFS over ROUTES, not stops. The answer counts buses, so each BFS level is
    // one bus ride. The map stop -> routes containing it supplies the transfer edges.
    Map<Integer, List<Integer>> stopToRoutes = new HashMap<>();
    for (int r = 0; r < routes.length; r++)
        for (int s : routes[r]) stopToRoutes.computeIfAbsent(s, k -> new ArrayList<>()).add(r);

    boolean[] usedRoute = new boolean[routes.length];
    Set<Integer> visitedStop = new HashSet<>();
    Queue<Integer> q = new ArrayDeque<>();          // queue of STOPS, levels = buses taken
    q.offer(source);
    visitedStop.add(source);
    int buses = 0;
    while (!q.isEmpty()) {
        int level = q.size();
        buses++;                                    // boarding a bus at this level
        while (level-- > 0) {
            int stop = q.poll();
            for (int r : stopToRoutes.getOrDefault(stop, List.of())) {
                if (usedRoute[r]) continue;         // a route is worth riding at most once
                usedRoute[r] = true;
                for (int nxt : routes[r]) {
                    if (nxt == target) return buses;
                    if (visitedStop.add(nxt)) q.offer(nxt);
                }
            }
        }
    }
    return -1;
}
// Both visited sets are required: `usedRoute` keeps the total work O(total stops) — without it
// you re-expand a long route once per stop on it. Two-level dedup (routes AND stops) is the
// signature of this problem family.
```

```java
// LC 1345 Jump Game IV — the "clear the bucket after use" trick.
int minJumps(int[] arr) {
    int n = arr.length;
    // Edges: i→i±1, plus i→j for every j with arr[j] == arr[i]. That value class can be huge,
    // so the map gives all same-value jumps at once.
    Map<Integer, List<Integer>> idx = new HashMap<>();
    for (int i = 0; i < n; i++) idx.computeIfAbsent(arr[i], k -> new ArrayList<>()).add(i);
    boolean[] vis = new boolean[n];
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(0);
    vis[0] = true;
    int steps = 0;
    while (!q.isEmpty()) {
        int level = q.size();
        while (level-- > 0) {
            int i = q.poll();
            if (i == n - 1) return steps;
            for (int j : idx.getOrDefault(arr[i], List.of()))
                if (!vis[j]) { vis[j] = true; q.offer(j); }
            // CRITICAL: after expanding a value class once, REMOVE it. Every member is now
            // enqueued at this level, so revisiting the list later is pure waste — and
            // without this the total work is O(n²) on input like [7,7,7,…,7,11].
            idx.remove(arr[i]);
            for (int j : new int[]{i - 1, i + 1})
                if (j >= 0 && j < n && !vis[j]) { vis[j] = true; q.offer(j); }
        }
        steps++;
    }
    return -1;
}
// The amortization sentence: "each value class is expanded exactly once over the whole BFS, so
// the total edge work is O(n) even though the graph has O(n²) edges."
// 3629 Prime Teleportation is the same shape: build value/prime-class buckets, BFS over levels,
// and remove (or mark) a class after its first expansion so the linear bound holds.
```

| Problem | The map that builds the edges | Level = |
|---|---|---|
| 127 / 126 / 433 | wildcard pattern → words, or on-the-fly mutation | one transformation |
| 815 Bus Routes | stop → routes | one bus |
| 1345 Jump Game IV | value → indices (erase after use) | one jump |
| 3629 Prime Teleportation | prime/value class → indices | one teleport |
| 3532 Path Existence Queries | sorted values + reachability prefix, or DSU by gap ≤ maxDiff | — |
| 909 Snakes and Ladders | board position → destination | one dice roll |
| 752 Open the Lock | digit turns; deadends as a hash set | one turn |

```java
// LC 3532 Path Existence Queries in a Graph — no BFS needed once you sort.
// Edge i—j iff |nums[i] − nums[j]| <= maxDiff. Sort the values: connectivity becomes
// "consecutive sorted neighbors within maxDiff", so components are CONTIGUOUS RUNS.
boolean[] pathExistenceQueries(int n, int[] nums, int maxDiff, int[][] queries) {
    Integer[] ord = new Integer[n];
    for (int i = 0; i < n; i++) ord[i] = i;
    Arrays.sort(ord, (a, b) -> Integer.compare(nums[a], nums[b]));
    int[] comp = new int[n];                         // original index -> component id
    int c = 0;
    for (int i = 0; i < n; i++) {
        if (i > 0 && nums[ord[i]] - nums[ord[i-1]] > maxDiff) c++;   // gap too big ⇒ new component
        comp[ord[i]] = c;
    }
    boolean[] res = new boolean[queries.length];
    for (int i = 0; i < queries.length; i++)
        res[i] = comp[queries[i][0]] == comp[queries[i][1]];   // O(1) per query
    return res;
}
// The generalizable move: SORT to make an implicit dense graph sparse. Once components are
// contiguous runs, a component id acts as the canonical key and every query is O(1).
```

---

## 2. Hash + DSU — grouping in value or coordinate space

```java
// LC 305 Number of Islands II — DSU over a hash-mapped coordinate space.
static int find(int[] parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}
List<Integer> numIslands2(int m, int n, int[][] positions) {
    int[] parent = new int[m * n];
    List<Integer> res = new ArrayList<>();
    for (int i = 0; i < m * n; i++) parent[i] = i;
    boolean[] land = new boolean[m * n];
    int count = 0;
    final int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
    for (int[] p : positions) {
        int r = p[0], c = p[1], id = r * n + c;      // FLATTEN 2D → 1D: the coordinate "hash"
        if (land[id]) { res.add(count); continue; }  // duplicate add — must not recount
        land[id] = true;
        count++;                                     // provisionally its own island
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int nid = nr * n + nc;
            if (!land[nid]) continue;
            int a = find(parent, id), b = find(parent, nid);
            if (a != b) { parent[a] = b; count--; }  // each successful merge removes an island
        }
        res.add(count);
    }
    return res;
}
// "count++ on add, count-- per successful union" is the incremental-connectivity idiom.
// `r * n + c` is the flattening hash; use a HashMap<Long,Integer> keyed by
// (((long) r << 32) | (c & 0xFFFFFFFFL)) when the grid is huge or unbounded (an infinite-grid
// follow-up is common).
// Guard: the same position appearing twice must not increment the count.
// The full DSU class (union by size, path compression) is in
// ../graph-master-framework/04-union-find-toolkit.md — reuse it, don't re-derive it.
```

```java
// LC 2421 Number of Good Paths — process values ASCENDING; the hash map counts per component.
int numberOfGoodPaths(int[] vals, int[][] edges) {
    int n = vals.length;
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    // maxCount[root] = how many nodes in this component equal the component's MAXIMUM value.
    // That's the only statistic a good path needs: endpoints must both be the maximum.
    int[] maxCount = new int[n];
    Arrays.fill(maxCount, 1);
    // Sort edges by the LARGER endpoint value: when we add an edge, every node already in the
    // two components has value <= that, so the component maxima are exactly comparable.
    Arrays.sort(edges, (a, b) ->
        Integer.compare(Math.max(vals[a[0]], vals[a[1]]), Math.max(vals[b[0]], vals[b[1]])));
    int ans = n;                                     // every single node is a good path
    for (int[] e : edges) {
        int a = find(parent, e[0]), b = find(parent, e[1]);
        if (a == b) continue;
        if (vals[a] == vals[b]) {                    // (vals[root] is the component max here)
            ans += maxCount[a] * maxCount[b];        // every cross pair is a good path
            maxCount[a] += maxCount[b];
        } else if (vals[a] > vals[b]) {
            /* b's nodes are all smaller: they add no new maxima */
        } else {
            maxCount[a] = maxCount[b];               // b's max dominates
        }
        parent[b] = a;                               // keep `a` as the root either way
        // NOTE: for `vals[a]` to be the component max, unions must keep the max-valued node as
        // root — which the sorted processing order guarantees.
    }
    return ans;
}
// The transferable idea: PROCESS IN VALUE ORDER so that a constraint about maxima becomes a
// constraint about "everything merged so far". Also: 1697/1102/778 (merge by increasing weight),
// 1631 Path With Minimum Effort.
```

| Problem | Why DSU + a map | The map's role |
|---|---|---|
| 721 Accounts Merge | transitivity ⇒ not a canonical key (toolkit 06 §6) | email → interned id |
| 947 Most Stones Removed | row/col as nodes | `c + 10001` namespace offset |
| 305 Islands II | incremental connectivity | `r*n+c` flatten |
| 2421 Good Paths | value-ordered merging | per-root max count |
| 3532 Path Existence | sorted runs beat DSU here | value → component |
| 128 Longest Consecutive | *don't* use DSU — see §6 | value set + "start of run" test |

---

## 3. Hash + tree traversal — when the answer is keyed by something other than shape

```java
// LC 987 Vertical Order Traversal — key by COLUMN, tie-break by (row, value).
class VerticalOrder {
    // TreeMap<col, TreeMap<row, List<val>>> gives the full ordering with little post-sorting:
    //   columns ascending, then rows ascending, then values ascending (sort each small cell
    //   list; Java has no multiset). The statement specifies exactly that, and nested ordered
    //   containers encode it directly.
    TreeMap<Integer, TreeMap<Integer, List<Integer>>> grid = new TreeMap<>();

    void dfs(TreeNode n, int r, int c) {
        if (n == null) return;
        grid.computeIfAbsent(c, k -> new TreeMap<>()).computeIfAbsent(r, k -> new ArrayList<>()).add(n.val);
        dfs(n.left,  r + 1, c - 1);
        dfs(n.right, r + 1, c + 1);
    }

    List<List<Integer>> verticalTraversal(TreeNode root) {
        dfs(root, 0, 0);
        List<List<Integer>> res = new ArrayList<>();
        for (TreeMap<Integer, List<Integer>> rows : grid.values()) {
            List<Integer> col = new ArrayList<>();
            for (List<Integer> vals : rows.values()) {
                Collections.sort(vals);
                col.addAll(vals);
            }
            res.add(col);
        }
        return res;
    }
}
// `HashMap` would force you to sort the columns afterwards — the ordered map IS the
// algorithm. Whenever the output ordering is multi-key, nest ordered containers in that exact
// key order and the traversal order stops mattering.
// 314 Vertical Order (no value tie-break) can use BFS + TreeMap<Integer, List<Integer>>, since BFS
// already visits rows in order — cheaper, and worth mentioning as the specialization.
```

```java
// LC 863 All Nodes Distance K in Binary Tree — the map makes a tree into a graph.
Map<TreeNode, TreeNode> parent = new HashMap<>();
void link(TreeNode n, TreeNode p) {
    if (n == null) return;
    parent.put(n, p);
    link(n.left, n);
    link(n.right, n);
}
List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
    // A binary tree has no parent pointers, but distance-K needs to walk UPWARD.
    // The map supplies the missing edges — then it's a plain BFS on an undirected graph.
    link(root, null);

    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(target);
    Set<TreeNode> seen = new HashSet<>();
    seen.add(target);
    int dist = 0;
    while (!q.isEmpty()) {
        if (dist == k) {                             // check BEFORE expanding another level
            List<Integer> res = new ArrayList<>();
            for (TreeNode t : q) res.add(t.val);
            return res;
        }
        int level = q.size();
        while (level-- > 0) {
            TreeNode n = q.poll();
            for (TreeNode nb : new TreeNode[]{n.left, n.right, parent.get(n)})
                if (nb != null && seen.add(nb)) q.offer(nb);
        }
        dist++;
    }
    return new ArrayList<>();
}
// "Add parent pointers with a hash map, then BFS" is a complete answer to a whole family:
// 863, 1372, 742 (closest leaf), 2385 (time to infect). The `seen` set is what stops the BFS
// from bouncing back down the branch it came from.
```

```java
// LC 1110 Delete Nodes And Return Forest — a hash SET as the delete oracle.
class DelNodes {
    Set<Integer> del = new HashSet<>();
    List<TreeNode> forest = new ArrayList<>();

    List<TreeNode> delNodes(TreeNode root, int[] to_delete) {
        for (int v : to_delete) del.add(v);
        dfs(root, true);                             // the real root has a "deleted parent"
        return forest;
    }

    // A node becomes a root iff it survives AND its parent was deleted (or it's the tree root).
    // Post-order: children are processed first, so `n` is deleted only after its subtrees have
    // already registered themselves as roots.
    TreeNode dfs(TreeNode n, boolean parentDeleted) {
        if (n == null) return null;
        boolean deleted = del.contains(n.val);
        if (!deleted && parentDeleted) forest.add(n);
        n.left  = dfs(n.left,  deleted);
        n.right = dfs(n.right, deleted);
        return deleted ? null : n;                   // returning null severs the link upward
    }
}
// Passing `parentDeleted` down and returning null up handles both directions of information
// in one traversal — that dual flow is the pattern. Values are unique (stated), which is what
// licenses keying the set by value instead of by reference.
```

| Problem | Map/set role |
|---|---|
| 987 / 314 | column key + multi-key output ordering |
| 863 / 742 / 2385 | node → parent, converting tree to graph |
| 1110 | delete-set oracle + parent-deleted flag |
| 105 / 106 | value → inorder index, making construction O(n) — toolkit 06 §9 |
| 572 / 652 | subtree serialization as a key — toolkit 06 §7 |
| 2196 Create Binary Tree From Descriptions | value → node, get-or-create; root is unclaimed — toolkit 06 §8 |
| 653 Two Sum IV | seen-set during traversal — the complement pattern on a tree (toolkit 02 §1) |
| 1483 Kth Ancestor | binary lifting — toolkit 10 §5 |

---

## 4. Hash + backtracking — the constraint index

```java
// LC 36 Valid Sudoku — three arrays of bitmasks, one linear pass.
boolean isValidSudoku(char[][] board) {
    int[] row = new int[9], col = new int[9], box = new int[9];   // 9-bit masks of digits already used
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == '.') continue;
            int d = board[r][c] - '1', bit = 1 << d;
            int b = (r / 3) * 3 + c / 3;             // the box index formula — memorize it
            if ((row[r] & bit) != 0 || (col[c] & bit) != 0 || (box[b] & bit) != 0) return false;
            row[r] |= bit; col[c] |= bit; box[b] |= bit;
        }
    return true;
}

// LC 37 Sudoku Solver — the same three masks, now UNDONE on backtrack.
class SudokuSolver {
    int[] row = new int[9], col = new int[9], box = new int[9];
    char[][] board;

    static int boxOf(int r, int c) { return (r / 3) * 3 + c / 3; }

    void solveSudoku(char[][] board) {
        this.board = board;
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++)
                if (board[r][c] != '.') {
                    int bit = 1 << (board[r][c] - '1');
                    row[r] |= bit; col[c] |= bit; box[boxOf(r, c)] |= bit;
                }
        solve(0);
    }

    boolean solve(int pos) {
        if (pos == 81) return true;
        int r = pos / 9, c = pos % 9;
        if (board[r][c] != '.') return solve(pos + 1);
        int used = row[r] | col[c] | box[boxOf(r, c)];
        for (int d = 0; d < 9; d++) {
            int bit = 1 << d;
            if ((used & bit) != 0) continue;         // O(1) feasibility — the whole point
            board[r][c] = (char) ('1' + d);
            row[r] |= bit; col[c] |= bit; box[boxOf(r, c)] |= bit;
            if (solve(pos + 1)) return true;
            row[r] ^= bit; col[c] ^= bit; box[boxOf(r, c)] ^= bit;   // UNDO, exactly mirrored
            board[r][c] = '.';
        }
        return false;
    }
}
// The design lesson: the masks are an INCREMENTALLY MAINTAINED index over the constraints.
// Rescanning the row/column/box at each step would be O(27) per candidate; the mask is O(1).
// Every set on the way down needs an exact unset on the way up — write them as a mirrored pair
// on adjacent lines so a missing undo is visible.
// Optimization to mention: pick the cell with the FEWEST candidates next (`Integer.bitCount` the mask)
// — most-constrained-variable ordering, a large practical speedup.
// Same shape: 51 N-Queens (col / diag / anti-diag masks, `r+c` and `r-c+n` as the diagonal keys).
```

```java
// LC 17 Letter Combinations of a Phone Number — the map IS the problem statement.
class LetterCombos {
    static final Map<Character, String> pad = Map.of(
        '2', "abc", '3', "def", '4', "ghi", '5', "jkl",
        '6', "mno", '7', "pqrs", '8', "tuv", '9', "wxyz");
    List<String> res = new ArrayList<>();
    StringBuilder cur = new StringBuilder();
    String digits;

    List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return new ArrayList<>();   // MUST return empty, not [""]
        this.digits = digits;
        back(0);
        return res;
    }
    void back(int i) {
        if (i == digits.length()) { res.add(cur.toString()); return; }
        for (char c : pad.get(digits.charAt(i)).toCharArray()) {
            cur.append(c);
            back(i + 1);
            cur.deleteCharAt(cur.length() - 1);      // undo — mirrored with the append above
        }
    }
}
// Table-driven lookup instead of arithmetic on the digit: 7 and 9 have four letters, so any
// formula you invent will be wrong. Hardcode the table — the same lesson as 13/12 Roman
// numerals (toolkit 01 §8).
```

---

## 5. Hash as the memo — string-keyed DP

```java
// LC 139 Word Break — reachability DP with a hash set as the dictionary.
boolean wordBreak(String s, List<String> wordDict) {
    Set<String> dict = new HashSet<>(wordDict);
    int maxLen = 0;
    for (String w : wordDict) maxLen = Math.max(maxLen, w.length());
    int n = s.length();
    // dp[i] = "s[0..i-1] is segmentable". dp[0] = true is the empty-prefix seed — the same
    // seeding idea as cnt[0]=1 in prefix sums (toolkit 03 §1).
    boolean[] dp = new boolean[n + 1];
    dp[0] = true;
    for (int i = 1; i <= n; i++)
        for (int j = Math.max(0, i - maxLen); j < i; j++)   // capping by maxLen prunes hard
            if (dp[j] && dict.contains(s.substring(j, i))) { dp[i] = true; break; }
    return dp[n];
}
// O(n² · L) with substring; the maxLen cap makes it O(n · maxLen · L) in practice. The trie
// alternative avoids building substrings at all — worth naming if the dictionary is large.

// LC 140 Word Break II — return all sentences. MEMOIZE ON THE SUFFIX STRING.
class WordBreakII {
    Set<String> dict;
    Map<String, List<String>> memo = new HashMap<>();   // suffix -> all its segmentations

    List<String> wordBreakII(String s, List<String> wordDict) {
        dict = new HashSet<>(wordDict);
        return solve(s);
    }
    List<String> solve(String rest) {
        List<String> cached = memo.get(rest);
        if (cached != null) return cached;            // the memo is what kills the exponential
        List<String> out = new ArrayList<>();
        if (rest.isEmpty()) { out.add(""); memo.put(rest, out); return out; }
        for (int len = 1; len <= rest.length(); len++) {
            String word = rest.substring(0, len);
            if (!dict.contains(word)) continue;
            for (String tail : solve(rest.substring(len)))
                out.add(tail.isEmpty() ? word : word + " " + tail);
        }
        memo.put(rest, out);
        return out;
    }
}
// Keying the memo by the SUFFIX STRING (or equivalently its start index — cheaper) is the
// pattern. Note that the output can still be exponential; memoization removes REPEATED work,
// not the enumeration cost. Say that distinction — it's the difference between understanding
// the technique and reciting it.
// Same family: 472 Concatenated Words, 291 Word Pattern II, 3481 Apply Substitutions
// (memoize each key's fully-expanded value; detect cycles with an in-progress marker).
```

```java
// LC 3481 Apply Substitutions — memoized recursive expansion of %key% placeholders.
class ApplySubs {
    Map<String, String> raw = new HashMap<>();         // key -> its (unexpanded) template
    Map<String, String> done = new HashMap<>();        // key -> fully expanded value (the MEMO)
    Set<String> inProgress = new HashSet<>();          // cycle detection, if not guaranteed acyclic

    String applySubstitutions(List<List<String>> replacements, String text) {
        for (List<String> r : replacements) raw.put(r.get(0), r.get(1));
        return expand(text);
    }
    String expand(String tpl) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < tpl.length(); i++) {
            if (tpl.charAt(i) != '%') { out.append(tpl.charAt(i)); continue; }
            int j = tpl.indexOf('%', i + 1);
            String key = tpl.substring(i + 1, j);
            String val = done.get(key);
            if (val == null) {
                inProgress.add(key);                   // a re-entry here means a cycle
                val = expand(raw.get(key));
                done.put(key, val);
                inProgress.remove(key);
            }
            out.append(val);
            i = j;                                     // skip past the closing '%'
        }
        return out.toString();
    }
}
// Each key is expanded once and cached, so the work is linear in the total output size.
// This is the same skeleton as 1948/399-style "resolve definitions" problems: parse → recurse
// → memoize → detect cycles.
```

---

## 6. Hash sets that replace a whole algorithm

```java
// LC 128 Longest Consecutive Sequence — O(n) WITHOUT sorting or DSU.
int longestConsecutive(int[] nums) {
    Set<Integer> s = new HashSet<>();
    for (int x : nums) s.add(x);
    int best = 0;
    for (int x : s) {
        // ONLY start counting at a run's START. This single guard is what makes it O(n):
        // every element is walked at most once across all runs.
        if (s.contains(x - 1)) continue;
        int len = 1;
        while (s.contains(x + len)) len++;
        best = Math.max(best, len);
    }
    return best;
}
// The complexity argument is the interview: "the inner while only runs for run starts, and the
// runs are disjoint, so the total inner work is O(n)." Without the `x-1` guard it's O(n²).
// Iterate the SET, not the array — duplicates in the array would redo work.
```

| Problem | The set/map replaces | Note |
|---|---|---|
| 128 Longest Consecutive | sorting / DSU | run-start guard is the O(n) proof |
| 217 / 219 / 220 | pairwise comparison | 220 needs an *ordered* set (bucket or `set`) |
| 2965 Missing and Repeated | second pass | or index-as-hash, toolkit 05 §3 |
| 2840 / 2913 / 1684 | substring/subset re-checking | count signature or bitmask |
| 2540 Minimum Common Value | nested scan | two pointers is better on sorted input |
| 349 / 350 | nested loops | hash the smaller side (toolkit 02 §2) |
| 3020 / 2215 / 2001 | pair enumeration | see toolkit 02 |
| 1763 Longest Nice Substring | full recheck | two masks (upper/lower) must be equal |
| 3548 / 2768 | recomputing submatrices | 2D prefix sums + a set of seen sums |

---

## 7. Hash + monotonic stack — the "next greater" designs

Monotonic stacks answer *next greater / previous smaller*; the hash map is what carries the
answer back to the right element when the input order and the answer order differ.

```java
// LC 496 Next Greater Element I — stack finds it, MAP delivers it.
int[] nextGreaterElement(int[] nums1, int[] nums2) {
    Map<Integer, Integer> nxt = new HashMap<>();     // value -> its next greater in nums2
    Deque<Integer> st = new ArrayDeque<>();          // decreasing stack of values
    for (int x : nums2) {
        while (!st.isEmpty() && st.peek() < x) { nxt.put(st.pop(), x); }
        st.push(x);
    }
    int[] res = new int[nums1.length];
    for (int i = 0; i < nums1.length; i++) res[i] = nxt.getOrDefault(nums1[i], -1);
    return res;
}
// nums1 is a SUBSET in arbitrary order, so the answers must be looked up by value — that's the
// map's whole job, and it's only sound because the values are stated to be unique.
// 739/503/901 use the same stack with indices instead. 901 Online Stock Span and 496's design
// wrapper are in toolkit 08 §8.
```

| Problem | Stack holds | Map's role |
|---|---|---|
| 496 | decreasing values | value → answer (unique values required) |
| 739 Daily Temperatures | indices | none (answer written in place) |
| 901 Stock Span | (price, span) pairs | none; merge spans on pop |
| 1603 Parking System | — | just three counters (toolkit 08) |
| 402 / 316 / 1081 | result chars | count-remaining + in-result set |

```java
// LC 316/1081 Remove Duplicate Letters — the canonical "stack + two hash arrays" problem.
String removeDuplicateLetters(String s) {
    int[] last = new int[26], inRes = new int[26];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i)-'a'] = i;   // last occurrence index
    StringBuilder st = new StringBuilder();          // used as a stack of chars
    for (int i = 0; i < s.length(); i++) {
        int c = s.charAt(i) - 'a';
        if (inRes[c] != 0) continue;                                  // already placed; skip
        // Pop a bigger letter only if it REAPPEARS later (last[...] > i) — otherwise dropping
        // it would lose it forever. That guard is the entire problem.
        while (st.length() > 0 && st.charAt(st.length() - 1) > s.charAt(i)
               && last[st.charAt(st.length() - 1) - 'a'] > i) {
            inRes[st.charAt(st.length() - 1) - 'a'] = 0;
            st.deleteCharAt(st.length() - 1);
        }
        st.append(s.charAt(i));
        inRes[c] = 1;
    }
    return st.toString();
}
// Two indices maintained by hand: "does it appear again later?" and "is it already in the
// result?" Both are hash arrays; the stack does the ordering. 402 Remove K Digits is the same
// loop with a pop budget instead of the reappearance test.
```

---

## 8. The hybrid recognition table

| You see… | The hidden algorithm | The map supplies |
|---|---|---|
| "minimum steps/transformations" over strings or values | BFS by levels | the neighbor relation |
| "all shortest paths" | BFS to a DAG, then DFS | parent lists |
| "count ways to segment/build" | DP | the dictionary + the memo |
| "merge these groups" with transitivity | DSU | id interning / coordinate flattening |
| "process in value order and merge" | sorted DSU | per-component statistics |
| grid queries added one at a time | incremental DSU | `r*n+c` flattening |
| "positions in a tree by column/distance" | traversal | the non-shape key, or parent links |
| fill a board under row/col/box constraints | backtracking | incrementally maintained masks |
| "next greater / previous smaller" for a *subset* | monotonic stack | value → answer |
| "resolve nested definitions" | recursion | memo + cycle marker |

---

## Edge-case quick list for this toolkit

- BFS: `endWord` in the dictionary? `source == target`? Mark visited **on enqueue**, never on
  pop.
- 126: erase a whole level only *after* processing it, or you lose parallel paths.
- 1345 / 3629: erase (or flag) a value class after its first expansion — that's the O(n) bound.
- 815: dedup **both** routes and stops.
- 305: repeated positions must not increment the island count.
- 2421: unions must keep the maximum-valued node as the root.
- 863: the visited set is what stops the BFS from walking back down.
- 1110: post-order, and return `null` to sever the parent link.
- 37/51: every mask set on the way down needs a mirrored unset on the way up.
- 17: empty input returns `{}`, not `{""}`; use the hardcoded pad table.
- 128: iterate the set, and only start at run starts.
- 496: value→answer is only valid when values are unique.
