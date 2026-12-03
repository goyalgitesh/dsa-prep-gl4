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

```cpp
// LC 127 Word Ladder — shortest transformation sequence length.
int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
    unordered_set<string> dict(wordList.begin(), wordList.end());
    if (!dict.count(endWord)) return 0;            // ALWAYS check first — cheap and load-bearing

    // BFS over the implicit graph. Neighbors are generated on the fly by mutating each
    // position through all 26 letters: O(L·26) per word, versus O(n·L) to scan the dictionary.
    // Which generator is cheaper depends on n vs 26·L — say that comparison out loud.
    queue<string> q{{beginWord}};
    dict.erase(beginWord);
    int steps = 1;                                  // the problem counts WORDS, not edges
    while (!q.empty()) {
        int level = q.size();                       // level-by-level so `steps` is meaningful
        while (level--) {
            string w = q.front(); q.pop();
            if (w == endWord) return steps;
            for (int i = 0; i < (int)w.size(); i++) {
                char orig = w[i];
                for (char c = 'a'; c <= 'z'; c++) {
                    if (c == orig) continue;
                    w[i] = c;
                    // ERASE ON VISIT, not on pop: prevents the same word entering the queue
                    // from two different parents at the same level (the classic TLE bug).
                    if (dict.erase(w)) q.push(w);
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
//  (b) WILDCARD BUCKETS — precompute unordered_map<string, vector<string>> keyed by
//      "h*t", "*ot", "ho*". Better when the alphabet is large; worse (more memory) for 26.
```

```cpp
// LC 126 Word Ladder II — return ALL shortest sequences. BFS to build a DAG, then DFS it.
vector<vector<string>> findLadders(string beginWord, string endWord, vector<string>& wordList) {
    unordered_set<string> dict(wordList.begin(), wordList.end());
    vector<vector<string>> res;
    if (!dict.count(endWord)) return res;
    dict.erase(beginWord);

    // PARENTS map: word -> all words at the PREVIOUS level that reach it. This is the DAG of
    // shortest paths — the reason we can't just track a single predecessor.
    unordered_map<string, vector<string>> parents;
    unordered_set<string> cur{beginWord};
    bool found = false;
    while (!cur.empty() && !found) {
        unordered_set<string> next;
        // Delete this whole level from the dict only AFTER processing it, so two words on the
        // same level can both claim the same child (that's what makes multiple paths appear).
        for (const string& w : cur) dict.erase(w);
        for (const string& w : cur) {
            string t = w;
            for (int i = 0; i < (int)t.size(); i++) {
                char orig = t[i];
                for (char c = 'a'; c <= 'z'; c++) {
                    t[i] = c;
                    if (t != w && dict.count(t)) {
                        next.insert(t);
                        parents[t].push_back(w);
                        if (t == endWord) found = true;
                    }
                }
                t[i] = orig;
            }
        }
        cur = std::move(next);
    }
    if (!found) return res;
    // Walk the DAG BACKWARDS from endWord; every root-to-leaf path is a shortest ladder.
    vector<string> path{endWord};
    function<void(const string&)> back = [&](const string& w) {
        if (w == beginWord) { res.push_back({path.rbegin(), path.rend()}); return; }
        for (const string& p : parents[w]) { path.push_back(p); back(p); path.pop_back(); }
    };
    back(endWord);
    return res;
}
// THE STRUCTURAL LESSON, which transfers to every "all shortest paths" problem: BFS computes
// the layered DAG, DFS enumerates paths in it. Never try to enumerate paths during the BFS —
// you'd hold exponentially many partial paths in the queue.
// The level-set (not queue) formulation is what lets you erase per level instead of per node.
// 433 Minimum Genetic Mutation is byte-for-byte the same as 127 with the alphabet "ACGT".
```

```cpp
// LC 815 Bus Routes — the hash map turns "stops" into "routes", which is the real graph.
int numBusesToDestination(vector<vector<int>>& routes, int source, int target) {
    if (source == target) return 0;                 // guard FIRST: zero buses needed
    // KEY INSIGHT: BFS over ROUTES, not stops. The answer counts buses, so each BFS level is
    // one bus ride. The map stop -> routes containing it supplies the transfer edges.
    unordered_map<int, vector<int>> stopToRoutes;
    for (int r = 0; r < (int)routes.size(); r++)
        for (int s : routes[r]) stopToRoutes[s].push_back(r);

    vector<bool> usedRoute(routes.size(), false);
    unordered_set<int> visitedStop;
    queue<int> q;                                   // queue of STOPS, levels = buses taken
    q.push(source);
    visitedStop.insert(source);
    int buses = 0;
    while (!q.empty()) {
        int level = q.size();
        buses++;                                    // boarding a bus at this level
        while (level--) {
            int stop = q.front(); q.pop();
            for (int r : stopToRoutes[stop]) {
                if (usedRoute[r]) continue;         // a route is worth riding at most once
                usedRoute[r] = true;
                for (int nxt : routes[r]) {
                    if (nxt == target) return buses;
                    if (visitedStop.insert(nxt).second) q.push(nxt);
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

```cpp
// LC 1345 Jump Game IV — the "clear the bucket after use" trick.
int minJumps(vector<int>& arr) {
    int n = arr.size();
    // Edges: i→i±1, plus i→j for every j with arr[j] == arr[i]. That value class can be huge,
    // so the map gives all same-value jumps at once.
    unordered_map<int, vector<int>> idx;
    for (int i = 0; i < n; i++) idx[arr[i]].push_back(i);
    vector<bool> vis(n, false);
    queue<int> q{{0}};
    vis[0] = true;
    int steps = 0;
    while (!q.empty()) {
        int level = q.size();
        while (level--) {
            int i = q.front(); q.pop();
            if (i == n - 1) return steps;
            for (int j : idx[arr[i]])
                if (!vis[j]) { vis[j] = true; q.push(j); }
            // CRITICAL: after expanding a value class once, ERASE it. Every member is now
            // enqueued at this level, so revisiting the list later is pure waste — and
            // without this the total work is O(n²) on input like [7,7,7,…,7,11].
            idx.erase(arr[i]);
            for (int j : {i - 1, i + 1})
                if (j >= 0 && j < n && !vis[j]) { vis[j] = true; q.push(j); }
        }
        steps++;
    }
    return -1;
}
// The amortization sentence: "each value class is expanded exactly once over the whole BFS, so
// the total edge work is O(n) even though the graph has O(n²) edges."
// 3629 Prime Teleportation is the same shape: build value/prime-class buckets, BFS over levels,
// and erase (or mark) a class after its first expansion so the linear bound holds.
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

```cpp
// LC 3532 Path Existence Queries in a Graph — no BFS needed once you sort.
// Edge i—j iff |nums[i] − nums[j]| <= maxDiff. Sort the values: connectivity becomes
// "consecutive sorted neighbors within maxDiff", so components are CONTIGUOUS RUNS.
vector<bool> pathExistenceQueries(int n, vector<int>& nums, int maxDiff,
                                  vector<vector<int>>& queries) {
    vector<int> ord(n);
    iota(ord.begin(), ord.end(), 0);
    sort(ord.begin(), ord.end(), [&](int a, int b) { return nums[a] < nums[b]; });
    vector<int> comp(n, 0);                          // original index -> component id
    int c = 0;
    for (int i = 0; i < n; i++) {
        if (i && nums[ord[i]] - nums[ord[i-1]] > maxDiff) c++;   // gap too big ⇒ new component
        comp[ord[i]] = c;
    }
    vector<bool> res;
    for (auto& q : queries) res.push_back(comp[q[0]] == comp[q[1]]);   // O(1) per query
    return res;
}
// The generalizable move: SORT to make an implicit dense graph sparse. Once components are
// contiguous runs, a component id acts as the canonical key and every query is O(1).
```

---

## 2. Hash + DSU — grouping in value or coordinate space

```cpp
// LC 305 Number of Islands II — DSU over a hash-mapped coordinate space.
vector<int> numIslands2(int m, int n, vector<vector<int>>& positions) {
    vector<int> parent(m * n), res;
    iota(parent.begin(), parent.end(), 0);
    vector<char> land(m * n, 0);
    int count = 0;
    function<int(int)> find = [&](int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (auto& p : positions) {
        int r = p[0], c = p[1], id = r * n + c;      // FLATTEN 2D → 1D: the coordinate "hash"
        if (land[id]) { res.push_back(count); continue; }   // duplicate add — must not recount
        land[id] = 1;
        count++;                                     // provisionally its own island
        static const int dr[] = {1,-1,0,0}, dc[] = {0,0,1,-1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int nid = nr * n + nc;
            if (!land[nid]) continue;
            int a = find(id), b = find(nid);
            if (a != b) { parent[a] = b; count--; }  // each successful merge removes an island
        }
        res.push_back(count);
    }
    return res;
}
// "count++ on add, count-- per successful union" is the incremental-connectivity idiom.
// `r * n + c` is the flattening hash; use an unordered_map<long long,int> keyed by
// ((long long)r << 32 | (unsigned)c) when the grid is huge or unbounded (an infinite-grid
// follow-up is common).
// Guard: the same position appearing twice must not increment the count.
// The full DSU struct (union by size, path compression) is in
// ../graph-master-framework/04-union-find-toolkit.md — reuse it, don't re-derive it.
```

```cpp
// LC 2421 Number of Good Paths — process values ASCENDING; the hash map counts per component.
int numberOfGoodPaths(vector<int>& vals, vector<vector<int>>& edges) {
    int n = vals.size();
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    // maxCount[root] = how many nodes in this component equal the component's MAXIMUM value.
    // That's the only statistic a good path needs: endpoints must both be the maximum.
    vector<int> maxCount(n, 1);
    function<int(int)> find = [&](int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    // Sort edges by the LARGER endpoint value: when we add an edge, every node already in the
    // two components has value <= that, so the component maxima are exactly comparable.
    sort(edges.begin(), edges.end(), [&](auto& a, auto& b) {
        return max(vals[a[0]], vals[a[1]]) < max(vals[b[0]], vals[b[1]]);
    });
    int ans = n;                                     // every single node is a good path
    for (auto& e : edges) {
        int a = find(e[0]), b = find(e[1]);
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

```cpp
// LC 987 Vertical Order Traversal — key by COLUMN, tie-break by (row, value).
vector<vector<int>> verticalTraversal(TreeNode* root) {
    // map<col, map<row, multiset<val>>> gives the full ordering with no post-sorting:
    //   columns ascending, then rows ascending, then values ascending. The statement
    //   specifies exactly that, and nested ordered containers encode it directly.
    map<int, map<int, multiset<int>>> grid;
    function<void(TreeNode*, int, int)> dfs = [&](TreeNode* n, int r, int c) {
        if (!n) return;
        grid[c][r].insert(n->val);
        dfs(n->left,  r + 1, c - 1);
        dfs(n->right, r + 1, c + 1);
    };
    dfs(root, 0, 0);
    vector<vector<int>> res;
    for (auto& [c, rows] : grid) {
        res.emplace_back();
        for (auto& [r, vals] : rows)
            for (int v : vals) res.back().push_back(v);
    }
    return res;
}
// `unordered_map` would force you to sort the columns afterwards — the ordered map IS the
// algorithm. Whenever the output ordering is multi-key, nest ordered containers in that exact
// key order and the traversal order stops mattering.
// 314 Vertical Order (no value tie-break) can use BFS + map<int, vector<int>>, since BFS
// already visits rows in order — cheaper, and worth mentioning as the specialization.
```

```cpp
// LC 863 All Nodes Distance K in Binary Tree — the map makes a tree into a graph.
vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
    // A binary tree has no parent pointers, but distance-K needs to walk UPWARD.
    // The map supplies the missing edges — then it's a plain BFS on an undirected graph.
    unordered_map<TreeNode*, TreeNode*> parent;
    function<void(TreeNode*, TreeNode*)> link = [&](TreeNode* n, TreeNode* p) {
        if (!n) return;
        parent[n] = p;
        link(n->left, n);
        link(n->right, n);
    };
    link(root, nullptr);

    queue<TreeNode*> q{{target}};
    unordered_set<TreeNode*> seen{target};
    int dist = 0;
    while (!q.empty()) {
        if (dist == k) {                             // check BEFORE expanding another level
            vector<int> res;
            while (!q.empty()) { res.push_back(q.front()->val); q.pop(); }
            return res;
        }
        int level = q.size();
        while (level--) {
            TreeNode* n = q.front(); q.pop();
            for (TreeNode* nb : {n->left, n->right, parent[n]})
                if (nb && seen.insert(nb).second) q.push(nb);
        }
        dist++;
    }
    return {};
}
// "Add parent pointers with a hash map, then BFS" is a complete answer to a whole family:
// 863, 1372, 742 (closest leaf), 2385 (time to infect). The `seen` set is what stops the BFS
// from bouncing back down the branch it came from.
```

```cpp
// LC 1110 Delete Nodes And Return Forest — a hash SET as the delete oracle.
vector<TreeNode*> delNodes(TreeNode* root, vector<int>& to_delete) {
    unordered_set<int> del(to_delete.begin(), to_delete.end());
    vector<TreeNode*> forest;
    // A node becomes a root iff it survives AND its parent was deleted (or it's the tree root).
    // Post-order: children are processed first, so `n` is deleted only after its subtrees have
    // already registered themselves as roots.
    function<TreeNode*(TreeNode*, bool)> dfs = [&](TreeNode* n, bool parentDeleted) -> TreeNode* {
        if (!n) return nullptr;
        bool deleted = del.count(n->val) > 0;
        if (!deleted && parentDeleted) forest.push_back(n);
        n->left  = dfs(n->left,  deleted);
        n->right = dfs(n->right, deleted);
        return deleted ? nullptr : n;                // returning nullptr severs the link upward
    };
    dfs(root, true);                                 // the real root has a "deleted parent"
    return forest;
}
// Passing `parentDeleted` down and returning nullptr up handles both directions of information
// in one traversal — that dual flow is the pattern. Values are unique (stated), which is what
// licenses keying the set by value instead of by pointer.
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

```cpp
// LC 36 Valid Sudoku — three arrays of bitmasks, one linear pass.
bool isValidSudoku(vector<vector<char>>& board) {
    int row[9] = {}, col[9] = {}, box[9] = {};       // 9-bit masks of digits already used
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == '.') continue;
            int d = board[r][c] - '1', bit = 1 << d;
            int b = (r / 3) * 3 + c / 3;             // the box index formula — memorize it
            if ((row[r] & bit) || (col[c] & bit) || (box[b] & bit)) return false;
            row[r] |= bit; col[c] |= bit; box[b] |= bit;
        }
    return true;
}

// LC 37 Sudoku Solver — the same three masks, now UNDONE on backtrack.
void solveSudoku(vector<vector<char>>& board) {
    int row[9] = {}, col[9] = {}, box[9] = {};
    auto boxOf = [](int r, int c) { return (r / 3) * 3 + c / 3; };
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (board[r][c] != '.') {
                int bit = 1 << (board[r][c] - '1');
                row[r] |= bit; col[c] |= bit; box[boxOf(r,c)] |= bit;
            }
    function<bool(int)> solve = [&](int pos) -> bool {
        if (pos == 81) return true;
        int r = pos / 9, c = pos % 9;
        if (board[r][c] != '.') return solve(pos + 1);
        int used = row[r] | col[c] | box[boxOf(r,c)];
        for (int d = 0; d < 9; d++) {
            int bit = 1 << d;
            if (used & bit) continue;                // O(1) feasibility — the whole point
            board[r][c] = '1' + d;
            row[r] |= bit; col[c] |= bit; box[boxOf(r,c)] |= bit;
            if (solve(pos + 1)) return true;
            row[r] ^= bit; col[c] ^= bit; box[boxOf(r,c)] ^= bit;   // UNDO, exactly mirrored
            board[r][c] = '.';
        }
        return false;
    };
    solve(0);
}
// The design lesson: the masks are an INCREMENTALLY MAINTAINED index over the constraints.
// Rescanning the row/column/box at each step would be O(27) per candidate; the mask is O(1).
// Every set on the way down needs an exact unset on the way up — write them as a mirrored pair
// on adjacent lines so a missing undo is visible.
// Optimization to mention: pick the cell with the FEWEST candidates next (`popcount` the mask)
// — most-constrained-variable ordering, a large practical speedup.
// Same shape: 51 N-Queens (col / diag / anti-diag masks, `r+c` and `r-c+n` as the diagonal keys).
```

```cpp
// LC 17 Letter Combinations of a Phone Number — the map IS the problem statement.
vector<string> letterCombinations(string digits) {
    if (digits.empty()) return {};                   // MUST return empty, not {""} 
    static const unordered_map<char,string> pad = {
        {'2',"abc"},{'3',"def"},{'4',"ghi"},{'5',"jkl"},
        {'6',"mno"},{'7',"pqrs"},{'8',"tuv"},{'9',"wxyz"}
    };
    vector<string> res;
    string cur;
    function<void(int)> back = [&](int i) {
        if (i == (int)digits.size()) { res.push_back(cur); return; }
        for (char c : pad.at(digits[i])) {
            cur.push_back(c);
            back(i + 1);
            cur.pop_back();                          // undo — mirrored with the push above
        }
    };
    back(0);
    return res;
}
// Table-driven lookup instead of arithmetic on the digit: 7 and 9 have four letters, so any
// formula you invent will be wrong. Hardcode the table — the same lesson as 13/12 Roman
// numerals (toolkit 01 §8).
```

---

## 5. Hash as the memo — string-keyed DP

```cpp
// LC 139 Word Break — reachability DP with a hash set as the dictionary.
bool wordBreak(string s, vector<string>& wordDict) {
    unordered_set<string> dict(wordDict.begin(), wordDict.end());
    int maxLen = 0;
    for (auto& w : wordDict) maxLen = max(maxLen, (int)w.size());
    int n = s.size();
    // dp[i] = "s[0..i-1] is segmentable". dp[0] = true is the empty-prefix seed — the same
    // seeding idea as cnt[0]=1 in prefix sums (toolkit 03 §1).
    vector<char> dp(n + 1, false);
    dp[0] = true;
    for (int i = 1; i <= n; i++)
        for (int j = max(0, i - maxLen); j < i; j++)   // capping by maxLen prunes hard
            if (dp[j] && dict.count(s.substr(j, i - j))) { dp[i] = true; break; }
    return dp[n];
}
// O(n² · L) with substr; the maxLen cap makes it O(n · maxLen · L) in practice. The trie
// alternative avoids building substrings at all — worth naming if the dictionary is large.

// LC 140 Word Break II — return all sentences. MEMOIZE ON THE SUFFIX STRING.
vector<string> wordBreakII(string s, vector<string>& wordDict) {
    unordered_set<string> dict(wordDict.begin(), wordDict.end());
    unordered_map<string, vector<string>> memo;      // suffix -> all its segmentations
    function<vector<string>(const string&)> solve = [&](const string& rest) -> vector<string> {
        auto it = memo.find(rest);
        if (it != memo.end()) return it->second;      // the memo is what kills the exponential
        vector<string> out;
        if (rest.empty()) { out.push_back(""); return memo[rest] = out; }
        for (int len = 1; len <= (int)rest.size(); len++) {
            string word = rest.substr(0, len);
            if (!dict.count(word)) continue;
            for (const string& tail : solve(rest.substr(len)))
                out.push_back(tail.empty() ? word : word + " " + tail);
        }
        return memo[rest] = out;
    };
    return solve(s);
}
// Keying the memo by the SUFFIX STRING (or equivalently its start index — cheaper) is the
// pattern. Note that the output can still be exponential; memoization removes REPEATED work,
// not the enumeration cost. Say that distinction — it's the difference between understanding
// the technique and reciting it.
// Same family: 472 Concatenated Words, 291 Word Pattern II, 3481 Apply Substitutions
// (memoize each key's fully-expanded value; detect cycles with an in-progress marker).
```

```cpp
// LC 3481 Apply Substitutions — memoized recursive expansion of %key% placeholders.
string applySubstitutions(vector<vector<string>>& replacements, string text) {
    unordered_map<string,string> raw;                // key -> its (unexpanded) template
    for (auto& r : replacements) raw[r[0]] = r[1];
    unordered_map<string,string> done;               // key -> fully expanded value (the MEMO)
    unordered_set<string> inProgress;                // cycle detection, if not guaranteed acyclic
    function<string(const string&)> expand = [&](const string& tpl) -> string {
        string out;
        for (size_t i = 0; i < tpl.size(); i++) {
            if (tpl[i] != '%') { out += tpl[i]; continue; }
            size_t j = tpl.find('%', i + 1);
            string key = tpl.substr(i + 1, j - i - 1);
            auto it = done.find(key);
            if (it == done.end()) {
                inProgress.insert(key);              // a re-entry here means a cycle
                it = done.emplace(key, expand(raw[key])).first;
                inProgress.erase(key);
            }
            out += it->second;
            i = j;                                   // skip past the closing '%'
        }
        return out;
    };
    return expand(text);
}
// Each key is expanded once and cached, so the work is linear in the total output size.
// This is the same skeleton as 1948/399-style "resolve definitions" problems: parse → recurse
// → memoize → detect cycles.
```

---

## 6. Hash sets that replace a whole algorithm

```cpp
// LC 128 Longest Consecutive Sequence — O(n) WITHOUT sorting or DSU.
int longestConsecutive(vector<int>& nums) {
    unordered_set<int> s(nums.begin(), nums.end());
    int best = 0;
    for (int x : s) {
        // ONLY start counting at a run's START. This single guard is what makes it O(n):
        // every element is walked at most once across all runs.
        if (s.count(x - 1)) continue;
        int len = 1;
        while (s.count(x + len)) len++;
        best = max(best, len);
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

```cpp
// LC 496 Next Greater Element I — stack finds it, MAP delivers it.
vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
    unordered_map<int,int> nxt;                      // value -> its next greater in nums2
    stack<int> st;                                   // decreasing stack of values
    for (int x : nums2) {
        while (!st.empty() && st.top() < x) { nxt[st.top()] = x; st.pop(); }
        st.push(x);
    }
    vector<int> res;
    for (int x : nums1) res.push_back(nxt.count(x) ? nxt[x] : -1);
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

```cpp
// LC 316/1081 Remove Duplicate Letters — the canonical "stack + two hash arrays" problem.
string removeDuplicateLetters(string s) {
    array<int,26> last{}, inRes{};
    for (int i = 0; i < (int)s.size(); i++) last[s[i]-'a'] = i;   // last occurrence index
    string st;
    for (int i = 0; i < (int)s.size(); i++) {
        int c = s[i] - 'a';
        if (inRes[c]) continue;                                   // already placed; skip
        // Pop a bigger letter only if it REAPPEARS later (last[...] > i) — otherwise dropping
        // it would lose it forever. That guard is the entire problem.
        while (!st.empty() && st.back() > s[i] && last[st.back()-'a'] > i) {
            inRes[st.back()-'a'] = 0;
            st.pop_back();
        }
        st.push_back(s[i]);
        inRes[c] = 1;
    }
    return st;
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
- 1110: post-order, and return `nullptr` to sever the parent link.
- 37/51: every mask set on the way down needs a mirrored unset on the way up.
- 17: empty input returns `{}`, not `{""}`; use the hardcoded pad table.
- 128: iterate the set, and only start at run starts.
- 496: value→answer is only valid when values are unique.
