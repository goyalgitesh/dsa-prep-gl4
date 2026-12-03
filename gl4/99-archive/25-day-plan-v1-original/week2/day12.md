# Day 12 (Sun Aug 23) — Topo Sort + Union-Find + Weighted Graphs — 9 problems (weekend)

Concepts: `concepts/graphs/`, `concepts/graph-master-framework/`
**Weekly checkpoint day** — after the problems, spend 30 min clearing the AGAIN pile from D6–D11.

**Warm-up (10 min):** re-derive LC 1631 from memory — *both* attacks (binary search + BFS, and Dijkstra with `max` relaxation).

**Today's thesis:** three templates, nine problems. Kahn's BFS (3 dials), one DSU struct (used by 4 problems), and Dijkstra (used by 3, with one problem that *looks* like Dijkstra and provably isn't). Write each template once, cleanly, and everything after it is a delta.

---

## Template 1 — Kahn's topological sort (write from memory first)

```cpp
// Edge u -> v means "u must come BEFORE v".
vector<vector<int>> adj(V);
vector<int> indeg(V, 0);
for (auto& e : edges) {
    adj[e.u].push_back(e.v);
    ++indeg[e.v];                       // in-degree of the DEPENDENT node
}

queue<int> q;
for (int v = 0; v < V; ++v)
    if (indeg[v] == 0) q.push(v);        // everything with no unmet prerequisite

vector<int> order;
while (!q.empty()) {
    int u = q.front(); q.pop();
    order.push_back(u);
    for (int v : adj[u])
        if (--indeg[v] == 0) q.push(v);  // decrement, and enqueue exactly when it hits 0
}
// order.size() == V  <=>  the graph is a DAG. Otherwise a cycle held the rest hostage.
```

**Three dials on the same loop — this is the whole topo family:**

| You want | Read this |
|---|---|
| Is there a cycle? | `order.size() == V` (LC 207) |
| A valid order | `order` itself, `{}` if incomplete (LC 210) |
| Is the order **unique**? | `q.size() == 1` at *every* iteration — two ready nodes = a genuine choice = ≥2 valid orders (LC 444) |

**Edge direction is the #1 bug.** Say the direction out loud before you type the loop: for LC 207, `prerequisites[i] = [course, prereq]`, so the edge is `prereq → course` and it is `indeg[course]` you increment.

---

## Template 2 — DSU (union by size + path compression)

```cpp
// One struct, four problems today (721, 1584, 547-family, 2492-family).
// Amortised ~O(α(n)) ≈ O(1) per operation.
struct DSU {
    vector<int> parent, sz;
    int components;

    explicit DSU(int n) : parent(n), sz(n, 1), components(n) {
        iota(parent.begin(), parent.end(), 0);   // every node is its own root
    }

    int find(int x) {                    // ITERATIVE: no stack-depth risk at n = 1e5
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];       // path halving — compression, one line
            x = parent[x];
        }
        return x;
    }

    // Returns false if a and b were ALREADY in the same set.
    // That boolean is the cycle detector (Kruskal) and the merge counter.
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);           // attach the smaller tree under the larger
        parent[b] = a;
        sz[a] += sz[b];
        --components;
        return true;
    }

    bool connected(int a, int b) { return find(a) == find(b); }
};
```

**Reach for DSU instead of DFS when:** edges arrive **incrementally** (you cannot re-run DFS after each one), you need "are these two connected" queries interleaved with additions, or you are running Kruskal. For a static graph where you just want components, DFS is fewer lines — say so.

**Non-integer nodes?** Map them to ids first: `unordered_map<string,int> id; if (!id.count(s)) { id[s] = id.size(); }`. Never templatise DSU on strings in an interview.

---

## LC 207 — Course Schedule

**Recognize (target <2 min):**
"Can you finish all courses given prerequisites" = **is this directed graph acyclic**. Kahn's, count how many you managed to pop.

**Plan (say aloud before coding):**
- Build `adj` and `indeg` with the edge `prereq → course`.
- Pop everything with in-degree 0; each pop "takes" a course and relaxes its dependents.
- `taken == numCourses` ⇒ no cycle ⇒ true.
- Time **O(V + E)**, space **O(V + E)**.
- Mention the alternative: DFS with a 3-colour (white/grey/black) visited array; grey-on-grey = back edge = cycle. Same complexity; Kahn's is easier to get right under pressure and reuses today's template.

**Edge cases to state:**
- No prerequisites → true.
- Self-loop `[i, i]` → in-degree never reaches 0 → false. (Constraints say pairs are distinct, not that `a != b` — ask.)
- Duplicate prerequisite pairs would inflate `indeg` and *also* appear twice in `adj`, so the decrements still balance — safe here, but say it.
- Disconnected components are fine; Kahn's handles them because we seed *all* zero-in-degree nodes.
- `numCourses = 1`, empty edges → true.

**C++ reference:**
```cpp
class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        vector<int> indeg(numCourses, 0);
        for (auto& p : prerequisites) {          // p = {course, prereq}
            adj[p[1]].push_back(p[0]);           // prereq -> course
            ++indeg[p[0]];
        }

        queue<int> q;
        for (int v = 0; v < numCourses; ++v)
            if (indeg[v] == 0) q.push(v);

        int taken = 0;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            ++taken;
            for (int v : adj[u])
                if (--indeg[v] == 0) q.push(v);
        }
        return taken == numCourses;              // anything left is inside a cycle
    }
};
```

**Dry run:** `numCourses = 2, prereq = [[1,0],[0,1]]`
- Edges `0→1` and `1→0`; `indeg = [1,1]`. Queue starts **empty**, `taken = 0 ≠ 2` → **false**. ✓
- With only `[[1,0]]`: `indeg = [0,1]`, pop 0 (taken=1) → `indeg[1]→0`, pop 1 (taken=2) → **true**.

**Unlocks:** 210 (print the order) · 2115 Find All Possible Recipes (same Kahn's, ingredients as nodes) · 1462 Course Schedule IV (transitive closure via topo order or Floyd–Warshall on booleans).

---

## LC 210 — Course Schedule II

**Recognize (target <2 min):**
Byte-identical to 207 with dial #2: keep the popped sequence, and return `{}` when it is short.

**Plan (say aloud before coding):**
- Same build, same loop, `order.push_back(u)` on every pop.
- `order.size() == numCourses ? order : vector<int>{}`.
- Time **O(V + E)**, space **O(V + E)**.

**Edge cases to state:**
- Cycle → return **empty vector**, not a partial order.
- No prerequisites → *any* permutation is valid; `0..n-1` is fine.
- Multiple valid orders exist and the judge accepts any — don't try to match the sample output exactly.
- Reserve `order` to `numCourses` (trivial, but shows care).

**C++ reference:**
```cpp
class Solution {
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        vector<int> indeg(numCourses, 0);
        for (auto& p : prerequisites) {          // {course, prereq} => prereq -> course
            adj[p[1]].push_back(p[0]);
            ++indeg[p[0]];
        }

        queue<int> q;
        for (int v = 0; v < numCourses; ++v)
            if (indeg[v] == 0) q.push(v);

        vector<int> order;
        order.reserve(numCourses);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            order.push_back(u);                  // DELTA vs 207: record the node
            for (int v : adj[u])
                if (--indeg[v] == 0) q.push(v);
        }
        if ((int)order.size() != numCourses) return {};   // cycle
        return order;
    }
};
```

**Dry run:** `numCourses = 4, prereq = [[1,0],[2,0],[3,1],[3,2]]`
- `indeg = [0,1,1,2]`, q = `{0}`.
- Pop 0 → order `[0]`, `indeg[1]→0` push, `indeg[2]→0` push.
- Pop 1 → order `[0,1]`, `indeg[3]→1`.
- Pop 2 → order `[0,1,2]`, `indeg[3]→0` push.
- Pop 3 → order `[0,1,2,3]`, size 4 → return it. ✓

**Unlocks:** 269 (build the edges yourself, then this exact loop) · 2192-type ancestor lists (topo order + set union) · 1857 Largest Color Value (DP *along* the topo order).

---

### 45-min SIM

> **Full interview run.** Clarify → examples → approach + complexity **before typing** → code → dry run → edge sweep. This problem is chosen as the SIM specifically because the *edge cases are the problem* — the graph build and the topo sort are boilerplate you already own. Budget: 8 min clarifying and enumerating the traps, 20 min coding, 10 min dry run + edges.

## LC 269 — Alien Dictionary

**Recognize (target <2 min):**
"Sorted in an unknown alphabet, recover the order." Each **adjacent pair** of words yields **exactly one** ordering constraint: the first position where they differ. That's a DAG on ≤26 letters → topo sort. Two things separate a hire from a no-hire here, and neither is the topo sort:

1. **The prefix trap.** If `words[i-1]` is a strict prefix of… no — if `words[i]` is a **prefix of** `words[i-1]` (e.g. `"abc"` then `"ab"`), the input is **invalid in any alphabet**, because a prefix always sorts first lexicographically. Return `""`. Candidates who skip this fail the hidden test.
2. **The presence set.** The answer must contain every letter that appears **anywhere** in `words`, including letters that participate in zero constraints (they are isolated nodes with in-degree 0). Sizing your check against 26 instead of the *present* count returns `""` on valid inputs.

**Plan (say aloud before coding):**
- 26×26 adjacency **matrix** — it deduplicates repeated edges for free, so `indeg` can never be over-counted. (With adjacency lists you must dedupe explicitly or a repeated constraint breaks the decrement balance.)
- `indeg[26]` initialised to `-1` meaning "letter absent"; first pass over all characters sets present letters to `0`.
- For each adjacent pair: walk to the first differing index `j < min(la, lb)` → add edge `a[j] → b[j]`. If no differing index exists and `a.size() > b.size()` → return `""`.
- Kahn's over the present letters; if the produced string is shorter than the present count, there is a cycle → `""`.
- Time **O(total characters + 26²)**, space **O(26²)** = O(1). Say "linear in the input" — the 676 is a constant.

**Edge cases to state:**
- `"abc"` before `"ab"` → `""` (the prefix trap).
- `"ab"` before `"abc"` → **valid**, contributes **no** edge.
- Single word `["z"]` → `"z"`. Repeated word `["ab","ab"]` → valid, no edge.
- Cycle: `["a","b","a"]` → `""`.
- Letters with no constraints must still appear: `["z","x"]` → `"zx"`; `["ab","adc"]` → order `a`, then `b` before `d`, plus `c` free → any valid permutation.
- Multiple valid answers are accepted — do not sort for prettiness.

**C++ reference:**
```cpp
class Solution {
public:
    string alienOrder(vector<string>& words) {
        // adjacency MATRIX: dedupes repeated constraints, so indeg stays correct
        vector<vector<char>> adj(26, vector<char>(26, 0));
        vector<int> indeg(26, -1);                    // -1 = letter never seen

        // 1) presence set — every letter in the input MUST appear in the answer
        for (const string& w : words)
            for (char ch : w)
                if (indeg[ch - 'a'] < 0) indeg[ch - 'a'] = 0;

        // 2) one constraint per ADJACENT pair of words
        for (size_t i = 1; i < words.size(); ++i) {
            const string& a = words[i - 1];
            const string& b = words[i];
            size_t j = 0, lim = min(a.size(), b.size());
            while (j < lim && a[j] == b[j]) ++j;
            if (j < lim) {                            // first difference => one edge
                int u = a[j] - 'a', v = b[j] - 'a';
                if (!adj[u][v]) { adj[u][v] = 1; ++indeg[v]; }
            } else if (a.size() > b.size()) {
                return "";                            // PREFIX TRAP: "abc" before "ab"
            }
            // else: b extends a ("ab" then "abc") — valid, contributes NO edge
        }

        // 3) Kahn's over the present letters only
        queue<int> q;
        int present = 0;
        for (int c = 0; c < 26; ++c) {
            if (indeg[c] < 0) continue;
            ++present;
            if (indeg[c] == 0) q.push(c);             // isolated letters land here too
        }

        string order;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            order += char('a' + u);
            for (int v = 0; v < 26; ++v)
                if (adj[u][v] && --indeg[v] == 0) q.push(v);   // && short-circuits: only real edges
        }
        return (int)order.size() == present ? order : "";       // short => cycle
    }
};
```

**Dry run:** `words = ["wrt","wrf","er","ett","rftt"]`
- Present letters: `w r t f e`, `present = 5`.
- `"wrt"` vs `"wrf"` → first diff at `j=2` → edge `t → f`.
- `"wrf"` vs `"er"` → `j=0` → edge `w → e`.
- `"er"` vs `"ett"` → `j=1` → edge `r → t`.
- `"ett"` vs `"rftt"` → `j=0` → edge `e → r`.
- `indeg`: `w=0, e=1, r=1, t=1, f=1` → q = `{w}`.
- Pop `w` → `"w"`, `e→0` push. Pop `e` → `"we"`, `r→0` push. Pop `r` → `"wer"`, `t→0` push. Pop `t` → `"wert"`, `f→0` push. Pop `f` → `"wertf"`. Size 5 == present → **"wertf"**. ✓
- Now the trap: `["abc","ab"]` → `j` runs to `lim=2` with no difference, `a.size()=3 > b.size()=2` → **`""`**. ✓

**Unlocks:** 444 (same "constraints → DAG", plus a uniqueness check) · 953 Verify Alien Dictionary (the inverse: given the order, validate) · any "recover a total order from pairwise evidence" question.

---

## LC 444 — Sequence Reconstruction

**Recognize (target <2 min):**
"Is `nums` the **only** valid topological order?" Dial #3: at every iteration the queue must hold **exactly one** node. Two ready nodes = a real choice = at least two valid orders = not unique. And the single popped node must equal `nums[idx]` at each step — otherwise the unique order exists but isn't the one we were handed.

**Plan (say aloud before coding):**
- Values are `1..n`, so index arrays directly by value (size `n+1`), no hash map.
- Build edges from **consecutive** elements within each sequence only (`s[i-1] → s[i]`); a sequence of length 3 gives 2 edges, not 3 — the non-adjacent constraint is implied transitively.
- Loop: `if (q.size() > 1) return false;` → pop → must match `nums[idx++]` → relax.
- `idx == n` at the end also proves acyclicity (a cycle would have starved the queue early).
- Time **O(n + total sequence length)**, space same.

**Edge cases to state:**
- `n == 1`: `nums = [1]`, `sequences = [[1]]` → true; `sequences = [[]]`/empty → the single element still has to be *forced*, and a lone node with no constraints **is** unique → true. Confirm the intended semantics with the interviewer.
- Empty queue at the start (every node has an incoming edge) → cycle → false.
- Values outside `1..n` in `sequences` → guard, or you index out of bounds. **This is the crash bug in this problem.**
- Duplicate edges inflate `indeg` but appear the same number of times in `adj`, so the decrements balance — safe.
- A sequence of length 1 contributes no edges but does confirm the value exists.

**C++ reference:**
```cpp
class Solution {
public:
    bool sequenceReconstruction(vector<int>& nums, vector<vector<int>>& sequences) {
        int n = nums.size();
        vector<vector<int>> adj(n + 1);              // values are 1..n => index directly
        vector<int> indeg(n + 1, 0);

        for (auto& s : sequences)
            for (size_t i = 1; i < s.size(); ++i) {
                int u = s[i - 1], v = s[i];
                if (u < 1 || u > n || v < 1 || v > n) return false;   // out-of-range guard
                adj[u].push_back(v);                 // only CONSECUTIVE pairs
                ++indeg[v];
            }

        queue<int> q;
        for (int v = 1; v <= n; ++v)
            if (indeg[v] == 0) q.push(v);

        int idx = 0;
        while (!q.empty()) {
            if (q.size() > 1) return false;          // two ready nodes => >1 valid order
            int u = q.front(); q.pop();
            if (idx >= n || u != nums[idx++]) return false;   // must match the given order
            for (int v : adj[u])
                if (--indeg[v] == 0) q.push(v);
        }
        return idx == n;                             // all placed => unique AND acyclic
    }
};
```

**Dry run:** `nums = [1,2,3]`, `sequences = [[1,2],[1,3]]`
- Edges `1→2`, `1→3`; `indeg = [_,0,1,1]`, q = `{1}`.
- q.size()==1, pop 1, matches `nums[0]` → `indeg[2]→0` push, `indeg[3]→0` push. q = `{2,3}`.
- Next iteration: `q.size() == 2` → **false**. ✓ (Both `[1,2,3]` and `[1,3,2]` are valid, so `nums` is not the unique order.)
- With `sequences = [[1,2],[1,3],[2,3]]`: `indeg[3] = 2`; pop 1 → only 2 becomes ready; pop 2 → 3 ready; pop 3 → idx=3 → **true**.

**Unlocks:** 269 (sibling) · any "is the solution unique" graph question → the answer is almost always "was there ever a choice point".

---

## LC 721 — Accounts Merge

**Recognize (target <2 min):**
"Merge groups that share any element" = connected components under an equivalence relation = **DSU**. The graph is implicit: two accounts are connected iff they share ≥1 email. Do **not** build the O(n²) pairwise "do these share an email" graph.

**Plan (say aloud before coding):**
- **Node choice matters:** make the node an **account index** (`0..n-1`), not an email. Then the DSU is over ints with no string→id table at all, and the `owner` map (`email → first account index that had it`) does double duty as the string→id mapping *and* the merge trigger.
- Pass 1: for each account `i`, for each email — if unseen, `owner[email] = i`; if seen, `unite(i, owner[email])`.
- Pass 2: regroup — `merged[find(owner[email])].insert(email)`, using `std::set<string>` so emails come out sorted and deduped for free.
- Pass 3: emit `{ name, sorted emails... }`; the name comes from *any* member of the component (all members of a merged component share the name).
- Time **O(Σ E · α + Σ E · log E)** dominated by the sorting inside the sets. Space **O(Σ E)**.

**Edge cases to state:**
- **Same name, no shared email → separate accounts.** Never key anything on the name. This is the trap the problem is built around.
- The same email listed twice inside one account → the `set` and the `owner` lookup both absorb it.
- An account with a name and zero emails → produces nothing in the output (or a name-only row — clarify).
- Output row order is unspecified; **emails within a row must be sorted** (that's what the `set` buys).
- Chained merges: A–B share e1, B–C share e2 ⇒ all three merge. DSU handles this transitively; a naive "compare pairs once" pass does not.

**C++ reference:**
```cpp
// Uses the DSU struct from Template 2 above.
class Solution {
public:
    vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
        int n = accounts.size();
        DSU dsu(n);                                   // node = ACCOUNT index, not email

        // email -> the first account index that claimed it (this IS the string->id map)
        unordered_map<string, int> owner;
        for (int i = 0; i < n; ++i)
            for (size_t j = 1; j < accounts[i].size(); ++j) {   // j = 1: index 0 is the name
                const string& mail = accounts[i][j];
                auto it = owner.find(mail);
                if (it == owner.end()) owner[mail] = i;
                else dsu.unite(i, it->second);        // shared email => same person
            }

        // regroup every email under its component ROOT; set<> => sorted + deduped
        unordered_map<int, set<string>> merged;
        for (auto& [mail, idx] : owner)
            merged[dsu.find(idx)].insert(mail);

        vector<vector<string>> res;
        res.reserve(merged.size());
        for (auto& [root, mails] : merged) {
            vector<string> row;
            row.reserve(mails.size() + 1);
            row.push_back(accounts[root][0]);         // name from any member — all equal
            row.insert(row.end(), mails.begin(), mails.end());
            res.push_back(std::move(row));
        }
        return res;
    }
};
```
> **Variant worth naming out loud:** you can instead make the **email** the node (`unordered_map<string,int> id` assigning fresh ids, then unite all emails within one account to the first one, and keep `emailToName`). It is equally correct and is the version most write-ups show — but it needs two maps and `n + ΣE` DSU slots instead of `n`. Mention it, then code the account-index version.

**Dry run:** `[["John","a","b"],["John","c"],["John","a"],["Mary","m"]]`
- Account 0: `a→0`, `b→0`. Account 1: `c→1`. Account 2: sees `a`, already owned by 0 → `unite(2, 0)`. Account 3: `m→3`.
- Components: `{0,2}`, `{1}`, `{3}`.
- Regroup: root(0) → `{a, b}`; root(1) → `{c}`; root(3) → `{m}`.
- Output `[["John","a","b"], ["John","c"], ["Mary","m"]]` — note the two Johns stay split. ✓

**Unlocks:** 547 Number of Provinces · 1101 Earliest Moment Friends · 947 Most Stones Removed · 2492 Min Score of Path (all four in the delta table below).

---

## LC 1584 — Min Cost to Connect All Points

**Recognize (target <2 min):**
"Connect all nodes at minimum total cost" = **minimum spanning tree**. Complete graph on ≤1000 points with Manhattan weights. Kruskal = sort all edges + DSU, and the `unite() == false` return *is* the cycle rejection.

**Plan (say aloud before coding):**
- Materialise all `n(n-1)/2` edges as `{w, u, v}` in an `array<int,3>` so the default lexicographic comparison sorts by weight — no custom comparator.
- Sort, then greedily `unite`; accumulate cost on success; stop at `n-1` accepted edges (early exit, and it documents the MST invariant).
- Time **O(n² log n)** — 5·10⁵ edges at n=1000, comfortable. Space **O(n²)**.
- **Name Prim as the better fit and say why:** on a *dense/complete* graph, Prim with an O(n²) adjacency scan (no heap) beats Kruskal's `n² log n` and uses O(n) space. Kruskal is what I'll write because DSU is already on the board and it's less error-prone; Prim-with-heap here is `O(n² log n)` too, so it buys nothing over Kruskal.

**Edge cases to state:**
- `n == 1` → **0** (already connected, no edges needed).
- Duplicate points → weight-0 edges, absorbed correctly.
- Coordinates can be negative → `abs()` on the differences.
- Overflow: max edge weight is 4·10⁶ and at most 999 edges are used ⇒ under 4·10⁹… **that exceeds `int`** in the worst theoretical case, but the actual MST total is bounded well under 2³¹ for these constraints; still, say "I'd use `long long` for the accumulator if the bound were tighter" — the safe habit.
- Reserve the edge vector; 5·10⁵ pushes without it is measurable.

**C++ reference:**
```cpp
// Uses the DSU struct from Template 2 above.
class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& points) {
        int n = points.size();
        if (n < 2) return 0;                          // single point: nothing to connect

        vector<array<int,3>> edges;                   // {weight, u, v}
        edges.reserve(size_t(n) * (n - 1) / 2);
        for (int i = 0; i < n; ++i)
            for (int j = i + 1; j < n; ++j) {
                int w = abs(points[i][0] - points[j][0])
                      + abs(points[i][1] - points[j][1]);   // Manhattan
                edges.push_back({w, i, j});
            }
        sort(edges.begin(), edges.end());             // array<> compares lexicographically => by weight

        DSU dsu(n);
        long long total = 0;
        int used = 0;
        for (auto& [w, u, v] : edges) {
            if (!dsu.unite(u, v)) continue;           // false => would create a cycle, skip
            total += w;
            if (++used == n - 1) break;               // MST has exactly n-1 edges
        }
        return (int)total;
    }
};
```

**Dry run:** `points = [[0,0],[2,2],[3,10],[5,2],[7,0]]`, expected **20**.
- Edge weights include `(0,1)=4`, `(1,3)=3`, `(3,4)=4`, `(1,2)=9`, `(2,3)=10`, `(0,3)=7`, …
- Sorted: `3 (1-3)`, `4 (0-1)`, `4 (3-4)`, `7 (0-3)`, `9 (1-2)`, …
- Accept 3 `{1,3}`; accept 4 `{0,1,3}`; accept 4 `{0,1,3,4}`; reject 7 (0 and 3 already joined); accept 9 → all 5 joined, `used = 4 = n-1`, stop.
- Total `3+4+4+9 = 20`. ✓

**Unlocks:** 1489 Critical/Pseudo-critical MST Edges · 3600 (MST with a stability objective) · 1135 Connecting Cities With Minimum Cost (Kruskal verbatim + a connectivity check).

---

## LC 743 — Network Delay Time

**Recognize (target <2 min):**
Weighted, non-negative, single source, shortest path to **all** nodes ⇒ **Dijkstra**. The answer is the *maximum* of the finished distances (the last node to hear the signal), and `-1` if any node is unreachable.

**Plan (say aloud before coding):**
- Adjacency list of `(neighbour, weight)`. Nodes are **1-indexed** → size `n+1` and loop `1..n`.
- Min-heap of `(dist, node)`; `greater<>` makes `priority_queue` a min-heap.
- **Lazy deletion guard** `if (d > dist[u]) continue;` — `priority_queue` has no decrease-key, so stale entries must be skipped. Without it you re-expand nodes and the complexity degrades.
- Time **O(E log V)**, space **O(V + E)**.

**Edge cases to state:**
- Any node unreachable from `k` → `-1`. Check *all* of `1..n`, including `k` itself (`dist[k] = 0`).
- `n == 1` → 0.
- Multiple edges between the same pair → the relaxation naturally keeps the cheaper.
- Self-loops → harmless (`0 + w < 0` is false).
- Weights can be 0 here → still fine for Dijkstra (non-negative is the requirement, not positive).
- Directed graph — do **not** add the reverse edge.

**C++ reference:**
```cpp
class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int,int>>> adj(n + 1);          // 1-indexed nodes
        for (auto& t : times)
            adj[t[0]].push_back({t[1], t[2]});             // directed: u -> v, weight w

        const int INF = INT_MAX;
        vector<int> dist(n + 1, INF);
        // min-heap of (distance, node)
        priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
        dist[k] = 0;
        pq.push({0, k});

        while (!pq.empty()) {
            auto [d, u] = pq.top(); pq.pop();
            if (d > dist[u]) continue;                     // STALE entry (no decrease-key)
            for (auto& [v, w] : adj[u])
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.push({dist[v], v});
                }
        }

        int ans = 0;
        for (int v = 1; v <= n; ++v) {
            if (dist[v] == INF) return -1;                 // someone never gets the signal
            ans = max(ans, dist[v]);
        }
        return ans;
    }
};
```

**Dry run:** `times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2`
- `dist = [_, INF, 0, INF, INF]`, pq = `{(0,2)}`.
- Pop `(0,2)` → relax 1 to 1, 3 to 1. pq = `{(1,1),(1,3)}`.
- Pop `(1,1)` → no outgoing edges.
- Pop `(1,3)` → relax 4 to 2.
- Pop `(2,4)` → done. `dist = [_,1,0,1,2]`, max = **2**. ✓

**Unlocks:** 1514 (same skeleton, max-heap and multiply) · 2045 Second Minimum Time (BFS levels twice) · 1631 (yesterday: `max` instead of `+`) · 1976 Number of Ways to Arrive (Dijkstra + a counting DP on the shortest-path DAG).

---

## LC 787 — Cheapest Flights Within K Stops

**Recognize (target <2 min):**
Shortest path **with a hop budget**. The instant a constraint counts *edges*, plain Dijkstra keyed on the node alone is **wrong** — and being able to say precisely why is the point of this problem. Use **Bellman-Ford run for exactly `K+1` rounds**: round `i` computes "cheapest cost reachable using at most `i` edges", so `K` stops = `K+1` edges = `K+1` rounds. The algorithm's *structure* enforces the constraint, so you never track it explicitly.

**Why plain Dijkstra fails — say this out loud:**
Dijkstra's correctness rests on the invariant that *once a node is popped with the smallest tentative distance, that distance is final and can never be improved*. Under a stop-count budget that invariant breaks: **a more expensive path with fewer edges can be strictly better**, because it leaves budget to keep going. Keying `dist[]` on the node alone throws that path away.

Concrete counterexample — `dst = 3`, `k = 1` (so at most 2 edges):
```
0 -> 1 (cost 1)      0 -> 2 (cost 10)
1 -> 2 (cost 1)      2 -> 3 (cost 1)
```
Node-keyed Dijkstra records `dist[2] = 2` via `0→1→2` (2 edges used) and discards the `0→2` route at cost 10 (1 edge). Extending the stored route to 3 needs a 3rd edge — over budget — so it reports "no path" or an infeasible 3. The real answer is `0→2→3 = 11`, using exactly 2 edges. The optimal *prefix* was pruned.
**The fix is a state change, not an algorithm change:** the state is `(node, edgesUsed)`, not `node`. You can make Dijkstra work by pushing `(cost, node, stopsUsed)` and only pruning when you have previously reached that node with *both* lower cost **and** fewer-or-equal stops (in practice: keep `bestStops[node]` and allow re-expansion when arriving with fewer stops). Bellman-Ford enumerates edge counts by construction, so it needs no such bookkeeping — that is why it is the cleaner answer here.

**Plan (say aloud before coding):**
- `dist[src] = 0`, everything else `INF`.
- `K+1` rounds; each round works off a **snapshot** of the previous round (`vector<int> next = dist;`). Without the snapshot, an edge relaxed earlier in the same round is reused later in the same round — you'd allow more than one hop per round and silently overshoot the budget.
- Copying `dist` into `next` (rather than starting from `INF`) makes each round mean "at most `round+1` edges", which is monotone — exactly what we want, since using fewer edges is always allowed.
- Time **O(K · E)**, space **O(V)**. With n ≤ 100, E ≤ 10⁴, K ≤ 100 → trivially fast.

**Edge cases to state:**
- `src == dst` → **0** (zero edges used).
- `k == 0` → only direct flights.
- Unreachable → `-1`.
- `if (dist[u] == INF) continue;` before relaxing — otherwise `INF + w` **overflows** `int`. This is the crash bug in this problem.
- No negative weights here, so no need for a negative-cycle check — but note Bellman-Ford is *also* what you'd use if there were.
- Duplicate routes / multiple edges between the same pair: fine, `min` handles it.

**C++ reference:**
```cpp
class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
        const int INF = INT_MAX;
        vector<int> dist(n, INF);
        dist[src] = 0;

        // k STOPS == k+1 EDGES == exactly k+1 relaxation rounds
        for (int round = 0; round <= k; ++round) {
            vector<int> next = dist;              // SNAPSHOT: max one new edge per round
            for (auto& f : flights) {
                int u = f[0], v = f[1], w = f[2];
                if (dist[u] == INF) continue;     // guard: INF + w would overflow int
                next[v] = min(next[v], dist[u] + w);
            }
            dist = std::move(next);               // dist[x] = cheapest using <= round+1 edges
        }
        return dist[dst] == INF ? -1 : dist[dst];
    }
};
```

**Dry run:** `n=4, flights=[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src=0, dst=3, k=1`
- Start `dist = [0, INF, INF, INF]`.
- Round 0 (≤1 edge): `next[1] = 100`. → `[0,100,INF,INF]`.
- Round 1 (≤2 edges): from `dist[0]=0` → `next[1]=100`; from `dist[1]=100` → `next[2]=200`, `next[3]=700`. → `[0,100,200,700]`.
- Rounds stop (`k=1` ⇒ 2 rounds). `dist[3] = 700`. ✓ (The cheaper 0→1→2→3 = 400 needs 3 edges = 2 stops, correctly excluded.)

**Unlocks:** any "shortest path with ≤ K of something" → put the budget **in the state** or enumerate it in rounds · 1102/1631-style constrained paths · negative-weight graphs (Bellman-Ford is the only tool in this set that tolerates them).

---

## LC 1514 — Path with Maximum Probability

**Recognize (target <2 min):**
Maximise a **product** of edge probabilities. Dijkstra still applies because every factor is in `[0,1]`, so extending a path can only *decrease* the value — the exact monotonicity Dijkstra needs (the analogue of non-negative weights). Three deltas from 743: **max-heap**, **multiply**, initialise to `0.0` (the product identity is 1, but 0 is the "unreachable" floor since we are maximising).

**Plan (say aloud before coding):**
- Undirected graph → push both directions.
- Max-heap: plain `priority_queue<pair<double,int>>` (the default is a max-heap, so no comparator).
- Early return on popping `end_node` — it is provably the best product for that node.
- Stale guard `if (p < best[u]) continue;`.
- Time **O(E log V)**, space **O(V + E)**.
- **Name the alternative:** take `-log(p)` of each edge and you get non-negative additive weights → literal textbook Dijkstra, minimising the sum. Equivalent, but introduces floating-point error and needless work; the direct max-product form is cleaner. Worth saying because it demonstrates you know *why* Dijkstra is legal here.

**Edge cases to state:**
- No path → **0.0** (not -1).
- `start_node == end_node` → **1.0** (the empty path); handled by the early return.
- Probability 0 edges → allowed; they simply never beat the initial 0.
- Floating-point: never compare probabilities for equality; strict `>` in the relaxation is correct and avoids infinite requeueing.
- `succProb` is a parallel array to `edges` — index them together, a classic off-by-one.

**C++ reference:**
```cpp
class Solution {
public:
    double maxProbability(int n, vector<vector<int>>& edges, vector<double>& succProb,
                          int start_node, int end_node) {
        vector<vector<pair<int,double>>> adj(n);
        for (size_t i = 0; i < edges.size(); ++i) {        // UNDIRECTED: both directions
            adj[edges[i][0]].push_back({edges[i][1], succProb[i]});
            adj[edges[i][1]].push_back({edges[i][0], succProb[i]});
        }

        vector<double> best(n, 0.0);                       // 0 = unreachable (we MAXIMISE)
        priority_queue<pair<double,int>> pq;               // default = MAX-heap: (prob, node)
        best[start_node] = 1.0;
        pq.push({1.0, start_node});

        while (!pq.empty()) {
            auto [p, u] = pq.top(); pq.pop();
            if (u == end_node) return p;                   // first pop is optimal (also covers start==end)
            if (p < best[u]) continue;                     // stale entry
            for (auto& [v, w] : adj[u]) {
                double cand = p * w;                       // MULTIPLY, and keep the larger
                if (cand > best[v]) {
                    best[v] = cand;
                    pq.push({cand, v});
                }
            }
        }
        return 0.0;                                        // end_node never reached
    }
};
```

**Dry run:** `n=3, edges=[[0,1],[1,2],[0,2]], succProb=[0.5,0.5,0.2], start=0, end=2`
- `best = [1.0, 0, 0]`, pq = `{(1.0, 0)}`.
- Pop `(1.0, 0)` → relax 1 to `0.5`, 2 to `0.2`. pq = `{(0.5,1), (0.2,2)}`.
- Pop `(0.5, 1)` → relax 2: `0.5 * 0.5 = 0.25 > 0.2` → `best[2] = 0.25`, push.
- Pop `(0.25, 2)` → `u == end` → return **0.25**. ✓ (The stale `(0.2, 2)` entry is never reached.)

**Unlocks:** 1631 (yesterday — same "non-additive but monotone relaxation" family) · 2699-type modified Dijkstra · 399 Evaluate Division (D13 — ratios along paths, weighted DSU or DFS).

---

## Deltas & briefs — 25-minute sweep

### Off the DSU struct
| LC | The delta |
|---|---|
| **547** Number of Provinces | The purest DSU: `isConnected` is an adjacency **matrix**; `unite(i,j)` for every `i<j` with `isConnected[i][j]`, answer = `dsu.components`. O(n²). Plain DFS over the matrix is equally fine — say both, pick one. |
| **1101** Earliest Moment Everyone Becomes Friends | Sort `logs` by timestamp, unite in order, and return the timestamp at which `dsu.components == 1`. Return `-1` if never. The "answer is the first time a condition flips" shape — check the condition *after* each unite, not before. |
| **947** Most Stones Removed | The insight is the node set: union **row `r`** with **column `c + 10000`** for every stone (offset so row and column ids never collide). The answer is `stones.size() − (number of components containing at least one stone)` — every component can be collapsed to one survivor. Count components over *used* ids only. |
| **2492** Min Score of a Path Between Two Cities | Because you may traverse edges repeatedly and in any direction, the answer is simply the **minimum edge weight in the connected component containing 1** (which also contains n, guaranteed). Unite all edges, then one pass: `if (dsu.connected(u, 1)) ans = min(ans, w);`. No shortest path at all — recognising that is the whole problem. |

### Off MST
| LC | The delta |
|---|---|
| **1489** Find Critical and Pseudo-Critical Edges in MST | Compute the baseline MST weight `W`. Then per edge `e`: (a) run Kruskal **excluding** `e` — if the result is > `W` or fails to connect, `e` is **critical**; (b) run Kruskal **forcing** `e` first — if the result == `W`, `e` is **pseudo-critical**. Keep the original indices when you sort (sort an index array, or carry the index in the tuple) — losing them is the standard bug. O(E² α). |
| **3600** Maximize Spanning Tree Stability | Read the statement carefully — it is a recent contest problem and the exact wording matters. The transferable core: when the objective is "maximise the **minimum** edge in a spanning structure" you either (a) binary search the threshold and test connectivity with DSU using only edges ≥ threshold (honouring any mandatory edges first), or (b) sort edges **descending** and Kruskal until connected. Low frequency; know the shape, don't memorise the problem. |

### Off Dijkstra
| LC | The delta |
|---|---|
| **2045** Second Minimum Time to Reach Destination | Unit edges, so **BFS not Dijkstra** — but track the two best distinct arrival levels per node (`dist1[]`, `dist2[]`), allowing a node to be enqueued twice. Then simulate the traffic lights over the resulting step count: at each step, `if ((t / change) % 2 == 1) t = (t/change + 1) * change;` before adding `time`. Two independent sub-problems; state them separately. |

### Briefs (20-min read, no coding)
- **310 Minimum Height Trees** — **topological peeling on an undirected tree.** Not Kahn's on a DAG: seed the queue with all degree-1 leaves, strip a whole layer at a time, decrement neighbours' degrees, and stop when `remaining ≤ 2`. The last layer standing is the answer (a tree has at most 2 centroids). Edge case `n == 1` → `[0]`; `n == 2` → `[0,1]`.
- **1376 Time Needed to Inform All Employees** — build children lists from `manager[]` (skip the head, whose manager is `-1`), then DFS from the head accumulating `informTime`; the answer is the maximum root-to-leaf accumulated time. Iterative/memoised bottom-up (`timeTo(i) = timeTo(manager[i]) + informTime[manager[i]]`) avoids deep recursion at n = 10⁵.
- **1466 Reorder Routes to Make All Paths Lead to City Zero** — store each edge **twice** in the adjacency list with an orientation flag (`+1` = as given, `0` = the synthetic reverse). BFS/DFS from city 0 over the undirected view; every time you traverse an edge whose flag says it points *away* from 0, count a reversal. Answer = that count.

---

## 60-second recap

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ DAY 12 — TOPO SORT · UNION-FIND · WEIGHTED GRAPHS                            │
├──────────────────────────────────────────────────────────────────────────────┤
│ DECIDE IN 30 SECONDS                                                         │
│   ordering / prerequisites / cycle in a DAG ..... Kahn's BFS   (207,210,269,  │
│                                                                 444, 310)     │
│   "merge groups sharing an element", edges                                    │
│     arriving incrementally, connectivity queries  DSU          (721,547,1101, │
│                                                                 947,2492,305) │
│   connect everything at min total cost .......... MST/Kruskal   (1584,1489)    │
│   weighted shortest path, non-negative .......... Dijkstra      (743,1514,1631)│
│   shortest path with an EDGE-COUNT budget ....... Bellman-Ford  (787)          │
│     (or Dijkstra with (node, edgesUsed) in the state)                         │
│                                                                              │
│ KAHN'S — THREE DIALS ON ONE LOOP                                             │
│   cycle?  order.size() == V     order?  the vector                            │
│   UNIQUE order?  q.size() must be 1 at every single pop                       │
│                                                                              │
│ TOP BUGS TO PRE-EMPT                                                         │
│   • 207/210: prerequisites[i] = {course, prereq} → edge is prereq → course    │
│   • 269: "abc" before "ab" ⇒ return ""  (prefix trap)                         │
│     and the answer must include letters with ZERO constraints                 │
│   • 444: guard values outside 1..n or you index out of bounds                 │
│   • 721: same NAME ≠ same person — only shared emails merge                   │
│   • 1584: n == 1 → 0; stop Kruskal at exactly n-1 accepted edges              │
│   • 743/1514: keep the stale-entry guard (no decrease-key in priority_queue)   │
│   • 787: `if (dist[u] == INF) continue;` or INF + w overflows int;             │
│     snapshot dist each round or you use 2 edges in one round                   │
│                                                                              │
│ WHY DIJKSTRA FAILS UNDER A STOP LIMIT: a costlier path with fewer edges can    │
│ be strictly better (it leaves budget). State must be (node, edgesUsed).       │
│ WHY DIJKSTRA STILL WORKS ON PRODUCTS (1514): factors ≤ 1, so extending a path  │
│ never improves it — same monotonicity as non-negative weights.                │
│                                                                              │
│ ► WEEKLY CHECKPOINT: clear the AGAIN pile (D6–D11). Binary search index-vs-   │
│   answer instant? Graph templates written bug-free from memory? Tick D12 in   │
│   PROGRESS.md.                                                                │
└──────────────────────────────────────────────────────────────────────────────┘
```
