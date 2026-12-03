# Day 13 (Mon Aug 24) — BFS on State Spaces — 5 problems

**Skill of the day: REDEFINING THE STATE.**

Every problem today is "shortest something" and every one is solved by plain
level-order BFS. The only hard part — the *entire* difficulty — is deciding
**what a node is**. If you pick the wrong node, BFS is either exponential or
wrong. Nothing else changes: same queue, same `seen` set, same level counter.

| LC | The naive state (wrong/slow) | The state that works |
|---|---|---|
| 127 | word, edges = compare all pairs O(N²L) | word, edges via `h*t` wildcard buckets |
| 815 | **stop** | **route** (bus you are riding) |
| 1345 | index, edges = every same-value index every time | index, but each value-group is consumed **once** |
| 847 | node | `(node, visitedMask)` |
| 399 | — (not BFS) | variable with a **ratio to its root** |

Reflex to build: when BFS looks too slow or gives a wrong answer, do not reach
for Dijkstra/A*. Ask "**what is my node?**" first. All five edges below cost 1,
so BFS is optimal the moment the state is right.

Concepts folder: `concepts/graphs/`, `concepts/graph-master-framework/`.

---

## LC 127 — Word Ladder

**Recognize (target <2 min):**
Shortest transformation sequence, one letter at a time, all intermediate words
must be in the dictionary. Unweighted shortest path on an implicit graph ⇒ BFS.
The trap is edge construction: comparing every pair of words is O(N²·L) and TLEs
on the big cases. Signal for the wildcard bucket: *"differ by exactly one
character at a known position"* — replace that position with `*` and two words are
neighbours **iff** they share a pattern key.

**Plan (say aloud before coding):**
- Put `wordList` in a hash set. If `endWord` is not in it, return 0 immediately — no path can exist.
- Build `buckets: pattern -> vector<word>`. For each word, for each position `i`, key = word with `word[i] = '*'`. `hit` → `*it`, `h*t`, `hi*`.
- Level-order BFS from `beginWord`, `dist = 1` (the problem counts *words*, not edges, so the answer is nodes-in-path).
- Expand a node by generating its `L` patterns and pulling every word out of the matching bucket.
- **Clear the bucket after expanding it.** Once a pattern is used at level `d`, every member is enqueued at level `d+1`; re-reading it later can only produce a longer path. This turns the total work into a single linear pass over the bucket contents.
- Complexity: build O(N·L²) (L string copies of length L per word), BFS O(N·L²) amortised, memory O(N·L²) for the bucket keys.
- Follow-up: **bidirectional BFS**. Keep `frontA` (from begin) and `frontB` (from end) as sets; each round expand the *smaller* frontier and stop when the new frontier intersects the other. Branching factor `b`, depth `d` ⇒ `2·b^(d/2)` instead of `b^d`. Say the words "always expand the smaller side" — that is the whole trick, and it is what makes it beat the one-directional version in practice.

**Edge cases to state:**
- `endWord` not in `wordList` → `0`. This is the #1 failed submission.
- `beginWord` may or may not be in `wordList`; it must **not** be counted as an already-visited target incorrectly — mark it seen but do not require it in the dict.
- `wordList` empty → `0`.
- Duplicate words in `wordList` (set dedupes them).
- All words length 1 (`"a" -> "c"`, list `["a","b","c"]`): patterns are all `"*"`, single bucket — must still work.
- `beginWord == endWord` is excluded by constraints; if asked, answer 1.
- A word reachable but disconnected from `endWord` → `0` after the queue drains.

**C++ reference:**
```cpp
class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        unordered_set<string> dict(wordList.begin(), wordList.end());
        if (!dict.count(endWord)) return 0;          // no path can exist

        const int L = beginWord.size();

        // pattern with one position wildcarded -> every word matching it
        unordered_map<string, vector<string>> buckets;
        for (const string& w : dict) {
            for (int i = 0; i < L; ++i) {
                string key = w;
                key[i] = '*';
                buckets[key].push_back(w);
            }
        }
        // beginWord needs no bucket entry: we only ever *look up* patterns,
        // never require the source itself to be a bucket member.

        unordered_set<string> seen{beginWord};
        queue<string> q;
        q.push(beginWord);

        int dist = 1;                                // answer counts words
        while (!q.empty()) {
            for (int sz = q.size(); sz > 0; --sz) {  // one BFS level
                string cur = q.front();
                q.pop();
                if (cur == endWord) return dist;

                for (int i = 0; i < L; ++i) {
                    string key = cur;
                    key[i] = '*';
                    auto it = buckets.find(key);
                    if (it == buckets.end()) continue;

                    for (const string& nxt : it->second)
                        if (seen.insert(nxt).second)  // insert==true => first time
                            q.push(nxt);

                    it->second.clear();  // bucket is useful exactly once
                }
            }
            ++dist;
        }
        return 0;                                    // endWord unreachable
    }
};
```

**Dry run:**
`begin="hit"`, `end="cog"`, list `["hot","dot","dog","lot","log","cog"]`.
Buckets: `*ot -> {hot,dot,lot}`, `h*t -> {hot}`, `ho* -> {hot}`, `d*t->{dot}`,
`do* -> {dot,dog}`, `*og -> {dog,log,cog}`, `l*t->{lot}`, `lo*->{lot,log}`,
`c*g->{cog}`, `co*->{cog}`, `*og` as above, `dog`→`d*g`, etc.
- `dist=1`, queue `[hit]`. `hit≠cog`. Patterns `*it`(miss), `h*t`→`hot` (seen, push), `hi*`(miss). Bucket `h*t` cleared.
- `dist=2`, queue `[hot]`. Patterns `*ot`→`dot,lot` pushed; `h*t` now empty; `ho*`→`hot` already seen.
- `dist=3`, queue `[dot,lot]`. `dot`: `do*`→`dog` pushed. `lot`: `lo*`→`log` pushed.
- `dist=4`, queue `[dog,log]`. `dog`: `*og`→`log`(seen),`cog` pushed; bucket `*og` cleared so `log` does no duplicate work.
- `dist=5`, queue `[cog]` → equals `endWord` → return **5**. ✓

**Unlocks:**
433 Minimum Genetic Mutation = same BFS with alphabet `{A,C,G,T}` and fixed length 8 (buckets optional, 8·4 neighbours is cheap) · 126 Word Ladder II = same BFS but store `parents[word] -> vector<prev>` per level, then DFS the parent DAG backwards from `endWord` to enumerate **all** shortest paths — never reconstruct with a single-parent pointer, and never DFS forward from begin without the BFS depth map.

---

### 45-min SIM

> ⏱ **SIM problem — run this one as a full interview.**
> Clarify → 2 examples → state approach + complexity **before** typing → code →
> dry run the given example line by line → edge sweep. Talk continuously.
> Timer at 45:00. This is the day's "state redefinition" showcase: the interviewer
> is watching for whether you can *notice* that stops are the wrong node.

## LC 815 — Bus Routes

**Recognize (target <2 min):**
"Fewest buses" — the cost is **1 per bus boarded**, not 1 per stop travelled.
Riding a bus between any two of its stops is free. So the unit-cost edge is
*"transfer from route A to route B"*, and the node must be a **route**, not a
stop. If you BFS over stops you either count stops (wrong answer) or need
zero-weight edges within a route (0-1 BFS / deque) — needless complexity. Say the
sentence out loud: **"the state is which bus I am on."**

**Plan (say aloud before coding):**
- `source == target` → `0` (board nothing).
- Build `stopToRoutes: stop -> vector<routeId>`.
- If `source` or `target` is served by no route → `-1`.
- Seed the queue with **every route serving `source`**, mark those routes used, and set `buses = 1` (you have already boarded one bus).
- Level-order: pop a route, walk its stops. If any stop is `target` → return `buses`. Otherwise for each *newly seen* stop, enqueue every unused route serving it.
- Two visited sets, both required: `usedRoute` (never ride the same bus twice) and `visitedStop` (never re-expand the same transfer point). Without `visitedStop` you rescan hot stops served by many routes.
- Complexity: O(S + R) where `S = Σ|routes[i]|` — each route's stop list is scanned once, each stop's route list once. Memory O(S).
- Contrast to have ready: the stop-based graph has Σ|routes[i]|² edges (clique per route) — that is the blow-up you avoided.

**Edge cases to state:**
- `source == target` → `0`, checked **before** anything else.
- `target` exists but is unreachable → `-1` after the queue drains.
- `source` not present in any route → `-1`.
- A single route containing both source and target → `1`.
- Routes with duplicate stops, and two routes with identical stop sets.
- One route only, source on it, target not → `-1`.
- Large: 500 routes × 10⁵ stops — this is why the route-node version is required.

**C++ reference:**
```cpp
class Solution {
public:
    int numBusesToDestination(vector<vector<int>>& routes, int source, int target) {
        if (source == target) return 0;              // board nothing

        const int R = routes.size();
        unordered_map<int, vector<int>> stopToRoutes;
        for (int r = 0; r < R; ++r)
            for (int s : routes[r]) stopToRoutes[s].push_back(r);

        if (!stopToRoutes.count(source) || !stopToRoutes.count(target)) return -1;

        vector<char> usedRoute(R, 0);       // never ride the same bus twice
        unordered_set<int> visitedStop;     // never re-expand a transfer point
        queue<int> q;                       // NOTE: queue of ROUTE ids

        for (int r : stopToRoutes[source]) { usedRoute[r] = 1; q.push(r); }
        visitedStop.insert(source);

        int buses = 1;                      // already boarded the first bus
        while (!q.empty()) {
            for (int sz = q.size(); sz > 0; --sz) {   // one transfer level
                int r = q.front();
                q.pop();
                for (int s : routes[r]) {
                    if (s == target) return buses;    // arrived on this bus
                    if (!visitedStop.insert(s).second) continue;
                    for (int nr : stopToRoutes[s])
                        if (!usedRoute[nr]) { usedRoute[nr] = 1; q.push(nr); }
                }
            }
            ++buses;                        // pay for the next transfer
        }
        return -1;
    }
};
```

**Dry run:**
`routes = [[1,2,7],[3,6,7]]`, `source = 1`, `target = 6`.
`stopToRoutes = {1:[0], 2:[0], 7:[0,1], 3:[1], 6:[1]}`.
Seed: routes serving stop 1 → `[0]`, `usedRoute=[1,0]`, `visitedStop={1}`, `buses=1`.
- Level 1: pop route 0, stops `1,2,7`. `1` already visited. `2` new, its routes `[0]` all used. `7` new, its routes `[0,1]` → route 1 unused → push. None equalled 6. `buses=2`.
- Level 2: pop route 1, stops `3,6,7`. `3` new, nothing to add. `6 == target` → return **2**. ✓

Counter-dry-run to mention aloud: with a stop-based BFS counting levels you would
get 3 (`1→7→6` is 2 hops, `1→2→7→6` is 3) and the level number would answer the
wrong question entirely.

**Unlocks:**
The pattern generalises to any "free movement inside a group, pay to switch
groups" problem — group-node BFS. Same shape as 1697/2612-style *layer* graphs and
the classic "teleporter network" phrasing; also the mental cousin of 0-1 BFS
(deque) when the two costs are 0 and 1 instead of 0 and "new group".

---

## LC 1345 — Jump Game IV

**Recognize (target <2 min):**
Minimum number of jumps, each jump costs 1, moves are `i±1` and *any* `j` with
`arr[j] == arr[i]`. Unweighted ⇒ BFS on indices. The trap is the same-value edge
set: a value appearing 10⁵ times creates a 10¹⁰-edge clique, so a naive
`for (j : group[arr[i]])` on every pop is quadratic.

**Plan (say aloud before coding):**
- `n <= 1` → `0`.
- Precompute `group: value -> vector<index>`.
- Level-order BFS from index 0, `steps = 0`, return `steps` when index `n-1` is popped.
- On popping `i`: push the **whole** `group[arr[i]]`, then **erase that group from the map**. Every member is now at distance `steps+1`, which is optimal for all of them; a later visit to the same value could only offer an equal-or-worse distance. So the group's edges are needed exactly once.
- Then push `i+1` and `i-1` if in range and unseen.
- **Why this is linear:** each group is scanned once over the entire run, so all same-value work sums to `Σ|group| = n`. Plus ≤2 neighbour edges per index. Total O(n) time, O(n) memory. Without the erase it is O(n²).
- Alternative to the erase (say it as the equivalent formulation): keep the group but mark the *value* as exhausted in a `usedValue` set — same effect, one bit instead of a map erase.

**Edge cases to state:**
- `n == 1` → `0` (already at the last index).
- All elements identical → answer 1 (one teleport), and the erase is what stops the O(n²) blow-up.
- All distinct → degenerates to walking `i+1`, answer `n-1`.
- `arr = [7,7]` → 1. `arr = [7,6,9,6,9,6,9,7]` → 1 (teleport 0→7).
- Negative values / duplicates of the last element's value — the last index is always reachable via `i+1`, so `-1` is unreachable in practice; still write the return for total-function hygiene.
- Do not forget `i-1`: some optimal paths step **backwards** into a teleport hub.

**C++ reference:**
```cpp
class Solution {
public:
    int minJumps(vector<int>& arr) {
        const int n = arr.size();
        if (n <= 1) return 0;

        unordered_map<int, vector<int>> group;       // value -> indices
        for (int i = 0; i < n; ++i) group[arr[i]].push_back(i);

        vector<char> seen(n, 0);
        seen[0] = 1;
        queue<int> q;
        q.push(0);

        int steps = 0;
        while (!q.empty()) {
            for (int sz = q.size(); sz > 0; --sz) {  // one jump level
                int i = q.front();
                q.pop();
                if (i == n - 1) return steps;

                // same-value teleports: consume the group ONCE, ever
                auto it = group.find(arr[i]);
                if (it != group.end()) {
                    for (int j : it->second)
                        if (!seen[j]) { seen[j] = 1; q.push(j); }
                    group.erase(it);                 // keeps the total work O(n)
                }

                if (i + 1 < n && !seen[i + 1]) { seen[i + 1] = 1; q.push(i + 1); }
                if (i - 1 >= 0 && !seen[i - 1]) { seen[i - 1] = 1; q.push(i - 1); }
            }
            ++steps;
        }
        return -1;   // unreachable in practice: i+1 always walks to the end
    }
};
```

**Dry run:**
`arr = [100,-23,-23,404,100,23,23,23,3,404]`, `n = 10`, answer 3.
`group = {100:[0,4], -23:[1,2], 404:[3,9], 23:[5,6,7], 3:[8]}`.
- `steps=0`, pop 0. Not 9. Group `100` → push 4, erase `100`. Push 1. Queue `[4,1]`.
- `steps=1`, pop 4: group `100` gone (erased) — this is the saved work. Push 5 and 3. Pop 1: group `-23` → push 2, erase. `i+1=2` already seen; `i-1=0` seen. Queue `[5,3,2]`.
- `steps=2`, pop 5: group `23` → push 6,7, erase. Push 6? already seen. Pop 3: group `404` → push **9**, erase. Pop 2: nothing new. Queue `[6,7,9,...]`.
- `steps=3`, pop 6, 7 … then pop **9 == n-1** → return **3**. ✓

**Unlocks:**
2059 Minimum Operations to Convert Number (BFS over reachable values with a
`seen[0..1000]` bitmap — same "state is a value, visit once" discipline) · 1306
Jump Game III (plain 2-neighbour BFS) · 863 All Nodes Distance K (BFS after
re-rooting) — all instances of "collapse an implicit clique into a
consumed-once group".

---

## LC 847 — Shortest Path Visiting All Nodes

**Recognize (target <2 min):**
`n <= 12`, revisiting nodes and edges is allowed, minimise the walk length that
touches every node. `n <= 12` screams **bitmask**. "Node alone" is not a valid
state — you can stand on node 3 having visited `{0,3}` or `{0,1,2,3}` and those
are genuinely different situations. So the state is `(node, visitedMask)`. Edges
still cost 1 ⇒ BFS, not DP-over-subsets (though TSP-style Dijkstra/DP also works;
BFS is shorter to write because all weights are 1).

**Plan (say aloud before coding):**
- `full = (1 << n) - 1`. `n == 1` → `0`.
- **Seed every start:** push `(i, 1<<i)` for all `i` and mark all seen. The path may begin anywhere, so a multi-source BFS over all starts is exactly right — do not loop `n` separate BFS runs.
- Pop `(u, mask)`; if `mask == full` return `steps`. Else for each neighbour `v`, `nmask = mask | (1<<v)`, push if `seen[v][nmask]` is unset.
- `seen` is `n × 2^n` (a `vector<vector<char>>` or a `bitset`), not `n` — the mask is *part of the identity*.
- Complexity: states `n·2^n`, each with ≤ `n` edges ⇒ O(n²·2^n) time, O(n·2^n) memory. For `n=12`: 12·4096 = 49 152 states, ~590 K edge relaxations — trivially fast.
- Why revisiting nodes is harmless: revisiting `u` with a *strictly larger* mask is a different state; revisiting with the same mask is blocked by `seen`.

**Edge cases to state:**
- `n == 1` → `0` (the empty walk already covers everything).
- Graph is guaranteed connected by constraints — if it were not, the answer would be `-1` and the queue would drain; keep the trailing `return -1`.
- Self-loops / duplicate edges in the adjacency list: harmless, `seen` absorbs them.
- Star graph `[[1,2,3],[0],[0],[0]]` → `4` (out and back twice).
- Marking `seen` at **push** time, not pop time — pop-time marking lets duplicates pile into the queue.
- Counting: `steps` counts **edges**, and the answer is edges, unlike LC 127.

**C++ reference:**
```cpp
class Solution {
public:
    int shortestPathLength(vector<vector<int>>& graph) {
        const int n = graph.size();
        if (n == 1) return 0;
        const int full = (1 << n) - 1;

        // seen[node][mask] : identity is the PAIR, not the node
        vector<vector<char>> seen(n, vector<char>(1 << n, 0));
        queue<pair<int, int>> q;                    // (node, visitedMask)

        for (int i = 0; i < n; ++i) {               // any node may be the start
            q.push({i, 1 << i});
            seen[i][1 << i] = 1;
        }

        int steps = 0;
        while (!q.empty()) {
            for (int sz = q.size(); sz > 0; --sz) {
                auto [u, mask] = q.front();
                q.pop();
                if (mask == full) return steps;     // covered everything

                for (int v : graph[u]) {
                    int nmask = mask | (1 << v);
                    if (seen[v][nmask]) continue;   // same node, same coverage
                    seen[v][nmask] = 1;
                    q.push({v, nmask});
                }
            }
            ++steps;                                // one more edge traversed
        }
        return -1;                                  // disconnected (not per constraints)
    }
};
```

**Dry run:**
`graph = [[1,2,3],[0],[0],[0]]` (star centred at 0), answer 4.
- Seed: `(0,0001) (1,0010) (2,0100) (3,1000)`, `steps=0`. None is `1111`.
- `steps=1`: from `(1,0010)` → `(0,0011)`; from `(2,0100)` → `(0,0101)`; from `(3,1000)` → `(0,1001)`; from `(0,0001)` → `(1,0011) (2,0101) (3,1001)`.
- `steps=2`: `(0,0011)` → `(2,0111) (3,1011)`; `(0,0101)` → `(1,0111) (3,1101)`; `(0,1001)` → `(1,1011) (2,1101)`. No `1111` yet.
- `steps=3`: e.g. `(2,0111)` → `(0,0111)`; `(3,1011)` → `(0,1011)`; and `(1,0111)`→`(0,0111)` blocked as duplicate.
- `steps=4`: `(0,0111)` → `(3,1111)` → mask is full → return **4**. ✓ (walk `1→0→2→0→3`.)

**Unlocks:**
864 Shortest Path to Get All Keys — identical skeleton with state
`(r, c, keyMask)`; grid BFS where a lock `'A'` is passable only if
`keyMask >> (c-'A') & 1`, and picking up `'a'` sets that bit. `seen` is
`R × C × 2^k`. · 1723/698 (DP over the same mask, no BFS) · 943/526 — once the
mask is part of the state, TSP-flavoured problems all collapse to this template.

---

## LC 399 — Evaluate Division

**Recognize (target <2 min):**
Not a shortest-path problem at all — the *value* of a query is a **product along
any path**, and consistency guarantees every path gives the same product. So this
is connectivity + a multiplicative potential. Two clean answers:
1. **Weighted union-find** — near-O(1) per query, the answer you want to be able to write.
2. **DFS/BFS with ratio accumulation** — build `adj: a -> [(b, val)]` and `b -> [(a, 1/val)]`, then DFS from the numerator carrying the running product; O(V+E) per query. Easier to write under pressure; say it as your fallback.

**Plan (say aloud before coding):**
- Weighted UF invariant, stated precisely: **`ratio[x] = value(x) / value(parent[x])`**. After `find(x)` path-compresses, `ratio[x] = value(x) / value(root)`.
- `find(x)`: recurse to the root **first**, then `ratio[x] *= ratio[parent[x]]` (parent's ratio is already root-relative), then `parent[x] = root`. Order matters — multiply after the recursion, never before.
- `unite(a, b, val)` for `a/b = val`: let `ra=find(a)`, `rb=find(b)`; if equal, nothing to do (input is consistent). Else `parent[ra] = rb` and
  `ratio[ra] = val * ratio[b] / ratio[a]`.
  Derivation to say aloud: `value(ra) = value(a)/ratio[a]`, `value(rb) = value(b)/ratio[b]`, so
  `ratio[ra] = value(ra)/value(rb) = (value(a)/ratio[a])·(ratio[b]/value(b)) = val·ratio[b]/ratio[a]`.
- Query `a/b`: unknown variable → `-1.0`; different roots → `-1.0`; else `ratio[a] / ratio[b]`.
- Complexity: O((E + Q)·α) ≈ linear with path compression; O(V) memory. DFS variant: O(Q·(V+E)).
- Do **not** use `==` on doubles anywhere; compare roots (strings), never ratios.

**Edge cases to state:**
- Query on an unknown variable, either side → `-1.0` (`"x/x"` where `x` was never mentioned is `-1.0`, **not** `1.0`).
- Query `a/a` where `a` **is** known → `1.0` (falls out of `ratio[a]/ratio[a]`).
- Two variables in different components → `-1.0`.
- Reversed query `b/a` → must give `1/val`.
- Chained query across ≥3 hops (`a/d` from `a/b, b/c, c/d`) → the product.
- Values are guaranteed `> 0`, so no division by zero and no sign flips — say that you checked.
- Floating-point drift across long chains: acceptable at `1e-5` tolerance; path compression actually *shortens* the chains and helps.

**C++ reference:**
```cpp
class Solution {
    // ratio[x] = value(x) / value(parent[x])
    // after find(x) path-compresses: ratio[x] = value(x) / value(root)
    unordered_map<string, string> parent;
    unordered_map<string, double> ratio;

    void add(const string& x) {
        if (!parent.count(x)) { parent[x] = x; ratio[x] = 1.0; }
    }

    string find(const string& x) {
        if (parent[x] == x) return x;
        const string root = find(parent[x]);   // recurse FIRST
        ratio[x] *= ratio[parent[x]];          // parent is now root-relative
        parent[x] = root;                      // path compression
        return root;
    }

    void unite(const string& a, const string& b, double val) {   // a / b == val
        add(a); add(b);
        const string ra = find(a), rb = find(b);
        if (ra == rb) return;                  // input is consistent; nothing to do
        parent[ra] = rb;
        // want ratio[ra] = value(ra)/value(rb) = val * ratio[b] / ratio[a]
        ratio[ra] = val * ratio[b] / ratio[a];
    }

public:
    vector<double> calcEquation(vector<vector<string>>& equations,
                                vector<double>& values,
                                vector<vector<string>>& queries) {
        for (size_t i = 0; i < equations.size(); ++i)
            unite(equations[i][0], equations[i][1], values[i]);

        vector<double> ans;
        ans.reserve(queries.size());
        for (const auto& q : queries) {
            const string& a = q[0];
            const string& b = q[1];
            if (!parent.count(a) || !parent.count(b)) { ans.push_back(-1.0); continue; }
            if (find(a) != find(b))               { ans.push_back(-1.0); continue; }
            ans.push_back(ratio[a] / ratio[b]);   // both are root-relative now
        }
        return ans;
    }
};
```

**DFS-with-ratio fallback** (write this if the UF algebra deserts you):
```cpp
// adj[a] = {(b, val), ...} meaning a / b == val
double dfs(const string& cur, const string& dst, double acc,
           unordered_map<string, vector<pair<string,double>>>& adj,
           unordered_set<string>& seen) {
    if (cur == dst) return acc;
    seen.insert(cur);
    for (auto& [nxt, w] : adj[cur]) {
        if (seen.count(nxt)) continue;
        double r = dfs(nxt, dst, acc * w, adj, seen);
        if (r > 0) return r;                 // values are strictly positive
    }
    return -1.0;
}
// build with adj[a].push_back({b, v}) and adj[b].push_back({a, 1.0/v});
// guard unknown variables before calling, and answer a/a == 1.0 for known a.
```

**Dry run:**
`equations = [["a","b"],["b","c"]]`, `values = [2.0, 3.0]`, queries
`[["a","c"],["b","a"],["a","e"],["a","a"],["x","x"]]`.
- `unite(a,b,2)`: add both, `ra=a`, `rb=b`, `parent[a]=b`, `ratio[a] = 2·1/1 = 2` (a is 2× b ✓).
- `unite(b,c,3)`: `find(b)=b`, `find(c)=c`, `parent[b]=c`, `ratio[b] = 3·1/1 = 3`.
- Query `a/c`: `find(a)` → recurse `find(b)`=c, `ratio[a] *= ratio[b]` → `2·3 = 6`, `parent[a]=c`. `find(c)=c`, roots match, `ratio[a]/ratio[c] = 6/1 = 6.0` ✓.
- Query `b/a`: roots both `c`; `ratio[b]/ratio[a] = 3/6 = 0.5` ✓.
- Query `a/e`: `e` unknown → `-1.0` ✓.
- Query `a/a`: `6/6 = 1.0` ✓. Query `x/x`: `x` unknown → `-1.0` ✓ (the classic gotcha).

**Unlocks:**
3481 Apply Substitutions — same "compose values along a chain", but with string
expansion; topological order + memo instead of a numeric product · 990 Satisfiability
of Equality Equations (plain UF, no weights) · 1101/721 (UF with string→id
mapping) · 2374/1719 — any problem where a component carries a **potential**
(offset for additive, ratio for multiplicative) hangs off this template.

---

## 60-second recap

```
┌─────────────────────────────────────────────────────────────────────────┐
│  DAY 13 — BFS ON STATE SPACES: the algorithm is fixed, the STATE isn't. │
├─────────────────────────────────────────────────────────────────────────┤
│  Fixed skeleton (all 4 BFS problems):                                   │
│    seen.insert(start); q.push(start); d = 0                             │
│    while q:  for sz = q.size(); sz--;   ← LEVEL boundary                │
│                pop; if goal return d;   ← test on POP                   │
│                for each nbr: if seen.insert(nbr) then q.push(nbr)       │
│              ++d                        ← mark on PUSH, never on pop    │
├─────────────────────────────────────────────────────────────────────────┤
│  127  state = word.  Edges via h*t wildcard buckets; CLEAR a bucket     │
│       after use. Answer counts WORDS so start d = 1. endWord not in     │
│       dict ⇒ 0. Follow-up: bidirectional, always expand the SMALLER.    │
│  815  state = ROUTE, not stop. Cost is per bus boarded. Seed all routes │
│       at source with buses = 1. Two visited sets: usedRoute + visited-  │
│       Stop. source==target ⇒ 0. O(Σ|routes|), not the O(Σ|r|²) clique.  │
│  1345 state = index. ERASE group[value] after expanding it once ⇒ total │
│       same-value work is Σ|group| = n ⇒ O(n). Don't forget i-1.         │
│  847  state = (node, visitedMask). seen is n × 2^n. Seed ALL starts     │
│       (multi-source). Stop when mask == full. O(n²·2^n), n ≤ 12.        │
│  399  not BFS: weighted UF with ratio[x] = value(x)/value(parent[x]).   │
│       find multiplies AFTER recursing; unite: ratio[ra]=val*r[b]/r[a].  │
│       Unknown var ⇒ -1.0 (even for "x/x"). Fallback: DFS × product.     │
├─────────────────────────────────────────────────────────────────────────┤
│  If BFS looks exponential or answers the wrong question:                │
│  DO NOT switch algorithm — REDEFINE THE NODE.                           │
└─────────────────────────────────────────────────────────────────────────┘
```

**Log in `PROGRESS.md`:** recognition time per problem, bugs the dry run caught,
verdict AGAIN / OK / FAST. Tomorrow's warm-up = re-derive **847** from memory.
