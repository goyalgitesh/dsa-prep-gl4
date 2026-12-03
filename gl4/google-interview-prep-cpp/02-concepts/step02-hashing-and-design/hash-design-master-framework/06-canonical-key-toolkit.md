# Toolkit 06 — Canonical Keys, Grouping & Bijections

> Covers: designing a canonical key, anagram grouping, two-way bijections (isomorphic /
> word pattern), geometric keys (slopes, rectangles, ratios), DSU keyed by strings/rows,
> subtree identity, last-occurrence greedy partitioning, and the "map to a smaller universe"
> reflex.

**Trigger phrases:** "group", "same", "equivalent", "isomorphic", "follows the pattern",
"interchangeable", "on the same line", "merge accounts", "same row or column", "subtree of",
"duplicate", "partition into as many parts as possible".

**The core skill:** *design a key such that two objects are equivalent **iff** their keys are
byte-identical.* Get that right and the code is four lines. Get it wrong (forgot a
normalization) and you fail on a case you can't see.

---

## 1. The canonical-key design checklist

Before committing to a key, ask all four:

```
1. COMPLETE     — do two equivalent objects ALWAYS produce the same key?
                  (missed a normalization ⇒ false negatives)
2. SOUND        — do two DIFFERENT objects ever produce the same key?
                  (missing delimiter, symmetric hash ⇒ false positives)
3. CHEAP        — key construction cost × number of objects is within budget?
4. HASHABLE     — is it a string / integer / packed long long, not a raw struct?
```

The standard canonicalizers:

| Equivalence | Canonical key | Cost |
|---|---|---|
| Anagrams | sorted string, or 26-count signature | O(L log L) / O(L) |
| "Same multiset of counts" | sorted count vector | O(L + 26 log 26) |
| Ratios `w/h` | `(w/g, h/g)` with `g = gcd` | O(log) |
| Slopes / directions | reduced `(dx, dy)` with sign normalized | O(log) |
| Unordered pairs | `(min, max)` packed | O(1) |
| Rotations/reflections | lexicographically smallest rotation | O(L) or O(L²) |
| Subtrees | preorder serialization with null markers, or an id assigned per distinct shape | O(n) |
| Sets of items | sorted list joined by a delimiter, or a bitmask | O(k log k) |
| Words differing in one position | wildcard patterns `h*t`, `*ot`, `ho*` | O(L²) per word |

---

## 2. Anagram grouping — two keys, two complexities

```cpp
// LC 49 Group Anagrams — key = sorted string. O(n · L log L).
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (auto& s : strs) {
        string key = s;
        sort(key.begin(), key.end());             // canonical form of an anagram class
        groups[key].push_back(s);
    }
    vector<vector<string>> res;
    res.reserve(groups.size());
    for (auto& [k, v] : groups) res.push_back(move(v));
    return res;
}
// The O(n·L) alternative when L is large: build a count signature instead of sorting.
//   string key; for (int i=0;i<26;i++) { key += '#'; key += to_string(f[i]); }
// The '#' delimiter is MANDATORY — without it counts {1,11} and {11,1} collide.
// Say both and pick: "sorting is simpler; the count key is O(L) if the words are long."
```

| Problem | Key |
|---|---|
| 49 Group Anagrams | sorted string / count signature |
| 242 Valid Anagram | compare counts directly (no map of groups needed) |
| 438 / 567 | count signature inside a sliding window → toolkit 04 §3 |
| 2001 Interchangeable Rectangles | reduced ratio, packed to `long long` |
| 1657 Close Strings | letter-set mask + sorted count vector (two invariants) → 02 §7 |
| 2840 Equal With Operations II | sorted even-index chars + sorted odd-index chars |
| 811 Subdomain Visit Count | every suffix of the domain is its own key |
| 3016 Min Pushes to Type Word | counts sorted descending, then greedy 8-key assignment |

```cpp
// LC 811 Subdomain Visit Count — one string yields SEVERAL keys. The pattern is "emit all
// canonical ancestors", which recurs in path/prefix problems.
vector<string> subdomainVisits(vector<string>& cpdomains) {
    unordered_map<string,int> cnt;
    for (auto& s : cpdomains) {
        int sp = s.find(' ');
        int num = stoi(s.substr(0, sp));
        string dom = s.substr(sp + 1);
        cnt[dom] += num;                          // the full domain
        for (int i = 0; i < (int)dom.size(); i++)
            if (dom[i] == '.') cnt[dom.substr(i + 1)] += num;   // every parent domain
    }
    vector<string> res;
    for (auto& [d, c] : cnt) res.push_back(to_string(c) + " " + d);
    return res;
}
```

---

## 3. Bijections — TWO maps, checked both ways, every step

The single most common wrong answer in this family is using one map.

```cpp
// LC 205 Isomorphic Strings.
bool isIsomorphic(string s, string t) {
    if (s.size() != t.size()) return false;
    array<int,128> fwd{}, bwd{};                  // 0 = unset; store index+1
    for (int i = 0; i < (int)s.size(); i++) {
        unsigned char a = s[i], b = t[i];
        if (fwd[a] == 0 && bwd[b] == 0) { fwd[a] = i + 1; bwd[b] = i + 1; }
        else if (fwd[a] != bwd[b]) return false;  // they must have been bound TOGETHER
    }
    return true;
}
// Why one map fails: s="ab", t="aa". Forward a→a, b→a is consistent; only the reverse map
// catches that 'a' is already claimed by 'b'. Always both directions.
// The "last seen index" trick above binds them in one comparison — an elegant way to say
// "these two characters were introduced at the same moment".

// LC 290 Word Pattern — same logic, one side is words.
bool wordPattern(string pattern, string s) {
    vector<string> words;
    { stringstream ss(s); string w; while (ss >> w) words.push_back(w); }
    if (words.size() != pattern.size()) return false;   // check FIRST — count mismatch is
                                                        // the most common failing test
    unordered_map<char,string> c2w;
    unordered_map<string,char> w2c;
    for (int i = 0; i < (int)pattern.size(); i++) {
        char c = pattern[i]; const string& w = words[i];
        auto i1 = c2w.find(c), i2 = w2c.find(w);
        if (i1 == c2w.end() && i2 == w2c.end()) { c2w[c] = w; w2c[w] = c; }
        else if (i1 == c2w.end() || i2 == w2c.end() || i1->second != w || i2->second != c)
            return false;
    }
    return true;
}
// Guard: pattern "aaa" with s "a a" → the size check catches it. `stringstream` splitting is
// worth memorizing; it handles multiple spaces cleanly.
```

Related: 890 Word Pattern Matching (normalize each word to a canonical pattern like
`0,1,1,0` and group), 1153 String Transform (bijection + a spare-character feasibility check).

---

## 4. Geometric canonical keys — the normalization traps live here

```cpp
// LC 149 Max Points on a Line — for each anchor, group the others by normalized slope.
int maxPoints(vector<vector<int>>& points) {
    int n = points.size();
    if (n <= 2) return n;
    int best = 2;
    for (int i = 0; i < n; i++) {
        unordered_map<long long,int> slopeCount;
        for (int j = i + 1; j < n; j++) {
            long long dx = points[j][0] - points[i][0];
            long long dy = points[j][1] - points[i][1];
            long long g = __gcd(llabs(dx), llabs(dy));
            if (g) { dx /= g; dy /= g; }
            // SIGN NORMALIZATION: (1,2) and (-1,-2) are the same line through the anchor.
            if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }
            long long key = dx * 100003LL + dy;   // pack; ranges are small after reduction
            best = max(best, ++slopeCount[key] + 1);   // +1 for the anchor itself
        }
    }
    return best;
}
// Three traps, each a wrong answer: (1) using a double slope (precision + vertical lines);
// (2) forgetting gcd reduction (2/4 vs 1/2); (3) forgetting sign normalization. Note that
// duplicate points reduce to (0,0) — with distinct points guaranteed you can ignore that,
// otherwise count duplicates separately and add them to every group.
// O(n²) is intended here (n ≤ 300).
```

```cpp
// LC 963 Minimum Area Rectangle II — key a DIAGONAL by (center, length).
double minAreaFreeRect(vector<vector<int>>& points) {
    int n = points.size();
    // Two segments form a rectangle's diagonals ⟺ they share a midpoint AND a length.
    // Key on (2·midX, 2·midY, len²) — doubling keeps everything integral, and len² avoids sqrt.
    map<tuple<int,int,long long>, vector<pair<int,int>>> byDiag;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int cx = points[i][0] + points[j][0];          // 2 × midpoint
            int cy = points[i][1] + points[j][1];
            long long dx = points[i][0] - points[j][0], dy = points[i][1] - points[j][1];
            byDiag[{cx, cy, dx*dx + dy*dy}].push_back({i, j});
        }
    double best = 1e18;
    for (auto& [k, v] : byDiag)
        for (int a = 0; a < (int)v.size(); a++)
            for (int b = a + 1; b < (int)v.size(); b++) {
                // Any two diagonals in the same bucket give a rectangle; sides are the
                // distances from one endpoint of one diagonal to the endpoints of the other.
                auto& p1 = points[v[a].first]; auto& p2 = points[v[b].first];
                auto& p3 = points[v[b].second];
                double s1 = hypot(p1[0]-p2[0], p1[1]-p2[1]);
                double s2 = hypot(p1[0]-p3[0], p1[1]-p3[1]);
                best = min(best, s1 * s2);
            }
    return best == 1e18 ? 0.0 : best;
}
// The generalizable trick: key an object by its INVARIANTS (midpoint + length), keep all
// integer (double the midpoint, square the length), and only touch floating point at the end.
// The axis-aligned version (939) keys on a diagonal PAIR of corners and checks the other two
// in a point set — simpler, and worth mentioning as the easier cousin.
```

---

## 5. Last-occurrence greedy — grouping along a sequence

```cpp
// LC 763 Partition Labels — cut wherever the prefix is "closed".
vector<int> partitionLabels(string s) {
    array<int,26> last{};
    for (int i = 0; i < (int)s.size(); i++) last[s[i]-'a'] = i;    // last index of each char
    vector<int> res;
    int start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        end = max(end, last[s[i]-'a']);           // this part must extend at least to here
        if (i == end) { res.push_back(end - start + 1); start = i + 1; }   // closed → cut
    }
    return res;
}
// The invariant: a partition can end at i only if every character inside it has its last
// occurrence ≤ i. Tracking a running max of last-occurrences is exactly that condition.
// Same machinery: 56/435-style interval merging, 452 minimum arrows, and 697 below.
```

```cpp
// LC 697 Degree of an Array — shortest subarray containing a most-frequent value.
int findShortestSubArray(vector<int>& nums) {
    unordered_map<int,int> first, cnt;
    int degree = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        int x = nums[i];
        if (!first.count(x)) first[x] = i;         // FIRST index, recorded once
        int c = ++cnt[x];
        int len = i - first[x] + 1;
        if (c > degree)      { degree = c; best = len; }   // new max degree → its span wins
        else if (c == degree) best = min(best, len);       // tie → shorter span
    }
    return best;
}
// One pass, three maps' worth of information (first index, count, running best) — note how
// "first occurrence" plus "current index" gives the span without a second pass.
```

Also here: 3121 Count Special Characters II (a letter counts iff its *first uppercase* index is
after its *last lowercase* index — two position maps), 3488 / 3741 / 2615 (value → index list,
toolkit 02 §4), 1indexOf-style closest-occurrence queries.

---

## 6. DSU keyed by strings and by row/column — grouping that is transitive

When "same group" is **transitive and discovered incrementally**, a canonical key isn't enough;
you need Union-Find. Reuse the DSU from `../graph-master-framework/04-union-find-toolkit.md`.

```cpp
// LC 721 Accounts Merge — emails are nodes; an account makes them one component.
vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
    unordered_map<string,int> id;                  // email -> node id (interning!)
    unordered_map<string,string> owner;            // email -> account name
    auto getId = [&](const string& e) {
        auto it = id.find(e);
        if (it != id.end()) return it->second;
        int v = id.size(); id[e] = v; return v;
    };
    // First pass: intern every email and union each account's emails to its FIRST email.
    vector<pair<int,int>> edges;
    for (auto& acc : accounts) {
        int anchor = getId(acc[1]);
        owner[acc[1]] = acc[0];
        for (int i = 2; i < (int)acc.size(); i++) {
            owner[acc[i]] = acc[0];
            edges.push_back({anchor, getId(acc[i])});
        }
    }
    DSU dsu(id.size());                            // from the graph framework
    for (auto& [a, b] : edges) dsu.unite(a, b);

    // Second pass: bucket emails by root, sort each bucket, prepend the name.
    unordered_map<int, vector<string>> groups;
    for (auto& [email, v] : id) groups[dsu.find(v)].push_back(email);
    vector<vector<string>> res;
    for (auto& [root, emails] : groups) {
        sort(emails.begin(), emails.end());        // required output order
        vector<string> row{owner[emails[0]]};      // any email's owner works — same account
        for (auto& e : emails) row.push_back(e);
        res.push_back(move(row));
    }
    return res;
}
// INTERNING (string → int id) is the reusable step: DSU wants integers, so map names to ids
// once and work numerically. This is the same move as "map node labels to indices" in graph
// problems (see ../graph-master-framework/04-union-find-toolkit.md).
// Why DSU and not a canonical key: two accounts sharing ANY email merge, and merges chain
// (A∩B ≠ ∅, B∩C ≠ ∅ ⇒ A,B,C one group). Transitivity is the DSU signal.
```

```cpp
// LC 947 Most Stones Removed with Same Row or Column — the namespace trick.
int removeStones(vector<vector<int>>& stones) {
    DSU dsu(20002);                                // rows 0..10000, columns 10001..20001
    unordered_set<int> used;
    for (auto& s : stones) {
        int r = s[0], c = s[1] + 10001;            // SHIFT columns into a separate range so
        dsu.unite(r, c);                           // "row 3" and "column 3" aren't confused
        used.insert(r); used.insert(c);
    }
    unordered_set<int> roots;
    for (int x : used) roots.insert(dsu.find(x));
    return (int)stones.size() - (int)roots.size();
    // Each connected component of size k can be reduced to 1 stone (remove k−1), so the
    // answer is stones − components. Proving "any component reduces to one" is the interview:
    // a spanning tree of the component has a leaf order you can remove inward.
}
// The "two kinds of things in one DSU → offset the second kind" trick reappears in
// 2421-style problems and in bipartite-by-DSU (graph framework 04 §6).
```

Also: 305 Number of Islands II (grid DSU, graph framework 04 §2a), 2421 Number of Good Paths
(sort by value, union upward, count pairs per component), 1296 / 846 (ordered greedy instead —
toolkit 07 §3), 2196 Create Binary Tree From Descriptions (§7 below).

---

## 7. Structural identity — subtrees and reconstruction

```cpp
// LC 572 Subtree of Another Tree — serialize and search, O(n + m).
string serialize(TreeNode* t) {
    if (!t) return "#";                            // NULL MARKER: mandatory for uniqueness
    // Delimiters matter: "^12" vs "^1^2" must differ.
    return "^" + to_string(t->val) + serialize(t->left) + serialize(t->right);
}
bool isSubtree(TreeNode* root, TreeNode* subRoot) {
    string a = serialize(root), b = serialize(subRoot);
    return a.find(b) != string::npos;
}
// Why '^' before the value: without a separator, a tree with value 12 matches one with
// values 1,2 in the right arrangement. Without '#' for nulls, different shapes serialize
// identically. Those two markers ARE the canonicalization.
// The O(n·m) recursive isSameTree-at-every-node version is also accepted; mention that the
// serialize version is O(n+m) with string search (and O(n) with a proper string matcher).
// LC 652 Find Duplicate Subtrees is the same serialization plus a count map.
```

```cpp
// LC 2196 Create Binary Tree From Descriptions — value → node map + a "has parent" set.
TreeNode* createBinaryTree(vector<vector<int>>& descriptions) {
    unordered_map<int, TreeNode*> node;
    unordered_set<int> hasParent;
    auto get = [&](int v) {
        auto it = node.find(v);
        if (it != node.end()) return it->second;
        return node[v] = new TreeNode(v);          // create on first mention
    };
    for (auto& d : descriptions) {
        TreeNode* p = get(d[0]); TreeNode* c = get(d[1]);
        if (d[2]) p->left = c; else p->right = c;
        hasParent.insert(d[1]);
    }
    for (auto& [v, n] : node) if (!hasParent.count(v)) return n;   // the unique root
    return nullptr;
}
// The reusable shape: "get-or-create by key" + "the root is the node nobody claims".
// 1110 Delete Nodes And Return Forest is the mirror: a set of to-delete values, and a node
// becomes a new root exactly when its parent was deleted.

// LC 105 Construct Binary Tree from Preorder and Inorder — the hash map IS the optimization.
TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
    unordered_map<int,int> pos;                    // value -> index in inorder: O(1) splits
    for (int i = 0; i < (int)inorder.size(); i++) pos[inorder[i]] = i;
    int p = 0;                                     // moving cursor into preorder
    // Build the subtree whose inorder range is [lo, hi].
    function<TreeNode*(int,int)> build = [&](int lo, int hi) -> TreeNode* {
        if (lo > hi) return nullptr;
        int val = preorder[p++];                   // preorder gives the ROOT next, always
        TreeNode* root = new TreeNode(val);
        int mid = pos[val];                        // split inorder at the root
        root->left  = build(lo, mid - 1);          // LEFT FIRST — preorder demands it
        root->right = build(mid + 1, hi);
        return root;
    };
    return build(0, (int)inorder.size() - 1);
}
// Without the map you scan inorder for the root each time: O(n²). With it, O(n).
// 106 (inorder + postorder) is the mirror image: walk postorder BACKWARDS and build
// RIGHT before LEFT. Say that transformation instead of re-deriving.
// Requires distinct values — the map assumes it. Ask about duplicates.
```

---

## 8. "Map to a smaller universe" — ranking and compression

```cpp
// LC 1331 Rank Transform of an Array — coordinate compression in four lines.
vector<int> arrayRankTransform(vector<int>& arr) {
    vector<int> s = arr;
    sort(s.begin(), s.end());
    s.erase(unique(s.begin(), s.end()), s.end());        // sort + unique = distinct sorted
    unordered_map<int,int> rank;
    for (int i = 0; i < (int)s.size(); i++) rank[s[i]] = i + 1;
    for (int& x : arr) x = rank[x];
    return arr;
}
// `sort` + `unique` + `erase` is THE coordinate-compression idiom. Memorize it: it's the
// precondition for BIT/segment-tree solutions on large or sparse values (307-style problems,
// 315, 3737), and for "rank" outputs.
// Alternative without a map: rank = lower_bound(s.begin(), s.end(), x) - s.begin() + 1.
```

Other "shrink the universe" moves on your list: 953 Verifying an Alien Dictionary
(`char → rank` array, then pairwise word compare), 1207 Unique Number of Occurrences (counts →
set of counts), 2225 Find Players With Zero or One Losses (loss counts, then two sorted lists),
1512/2364 (index algebra → smaller key space).

---

## Edge-case quick list for this toolkit

- **Delimiters** in composite string keys (`'#'`, `'^'`, `','`) — always.
- **Null markers** in tree serialization — always.
- **gcd reduction + sign normalization** for any ratio or slope key.
- Bijections need **two** maps and a size check first.
- DSU wants integers: **intern** strings to ids; offset the second namespace (rows vs columns).
- Grouping output order is often specified (721 sorts emails) — reread the statement.
- 105/106 assume distinct values; ask.
- `sort` + `unique` + `erase` for compression; `lower_bound` to look up a rank.
