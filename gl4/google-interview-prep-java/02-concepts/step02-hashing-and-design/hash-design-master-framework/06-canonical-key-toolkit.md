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
4. HASHABLE     — is it a string / integer / packed long, not a mutable object?
```

The standard canonicalizers:

| Equivalence | Canonical key | Cost |
|---|---|---|
| Anagrams | sorted string, or 26-count signature | O(L log L) / O(L) |
| "Same multiset of counts" | sorted count array | O(L + 26 log 26) |
| Ratios `w/h` | `(w/g, h/g)` with `g = gcd` | O(log) |
| Slopes / directions | reduced `(dx, dy)` with sign normalized | O(log) |
| Unordered pairs | `(min, max)` packed | O(1) |
| Rotations/reflections | lexicographically smallest rotation | O(L) or O(L²) |
| Subtrees | preorder serialization with null markers, or an id assigned per distinct shape | O(n) |
| Sets of items | sorted list joined by a delimiter, or a bitmask | O(k log k) |
| Words differing in one position | wildcard patterns `h*t`, `*ot`, `ho*` | O(L²) per word |

---

## 2. Anagram grouping — two keys, two complexities

```java
// LC 49 Group Anagrams — key = sorted string. O(n · L log L).
List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {
        char[] arr = s.toCharArray();
        Arrays.sort(arr);                         // canonical form of an anagram class
        String key = new String(arr);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(groups.values());
}
// The O(n·L) alternative when L is large: build a count signature instead of sorting.
//   StringBuilder key = new StringBuilder(); for (int i=0;i<26;i++) { key.append('#').append(f[i]); }
// The '#' delimiter is MANDATORY — without it counts {1,11} and {11,1} collide.
// Say both and pick: "sorting is simpler; the count key is O(L) if the words are long."
```

| Problem | Key |
|---|---|
| 49 Group Anagrams | sorted string / count signature |
| 242 Valid Anagram | compare counts directly (no map of groups needed) |
| 438 / 567 | count signature inside a sliding window → toolkit 04 §3 |
| 2001 Interchangeable Rectangles | reduced ratio, packed to `long` |
| 1657 Close Strings | letter-set mask + sorted count array (two invariants) → 02 §7 |
| 2840 Equal With Operations II | sorted even-index chars + sorted odd-index chars |
| 811 Subdomain Visit Count | every suffix of the domain is its own key |
| 3016 Min Pushes to Type Word | counts sorted descending, then greedy 8-key assignment |

```java
// LC 811 Subdomain Visit Count — one string yields SEVERAL keys. The pattern is "emit all
// canonical ancestors", which recurs in path/prefix problems.
List<String> subdomainVisits(String[] cpdomains) {
    Map<String, Integer> cnt = new HashMap<>();
    for (String s : cpdomains) {
        int sp = s.indexOf(' ');
        int num = Integer.parseInt(s.substring(0, sp));
        String dom = s.substring(sp + 1);
        cnt.merge(dom, num, Integer::sum);        // the full domain
        for (int i = 0; i < dom.length(); i++)
            if (dom.charAt(i) == '.') cnt.merge(dom.substring(i + 1), num, Integer::sum);   // every parent domain
    }
    List<String> res = new ArrayList<>();
    for (Map.Entry<String, Integer> e : cnt.entrySet()) res.add(e.getValue() + " " + e.getKey());
    return res;
}
```

---

## 3. Bijections — TWO maps, checked both ways, every step

The single most common wrong answer in this family is using one map.

```java
// LC 205 Isomorphic Strings.
boolean isIsomorphic(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] fwd = new int[128], bwd = new int[128]; // 0 = unset; store index+1
    for (int i = 0; i < s.length(); i++) {
        char a = s.charAt(i), b = t.charAt(i);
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
boolean wordPattern(String pattern, String s) {
    String[] words = s.trim().split("\\s+");       // split on runs of whitespace
    if (words.length != pattern.length()) return false;   // check FIRST — count mismatch is
                                                          // the most common failing test
    Map<Character, String> c2w = new HashMap<>();
    Map<String, Character> w2c = new HashMap<>();
    for (int i = 0; i < pattern.length(); i++) {
        char c = pattern.charAt(i); String w = words[i];
        String m1 = c2w.get(c); Character m2 = w2c.get(w);
        if (m1 == null && m2 == null) { c2w.put(c, w); w2c.put(w, c); }
        else if (m1 == null || m2 == null || !m1.equals(w) || m2 != c)
            return false;
    }
    return true;
}
// Guard: pattern "aaa" with s "a a" → the size check catches it. `split("\\s+")` is
// worth memorizing; it handles multiple spaces cleanly.
```

Related: 890 Word Pattern Matching (normalize each word to a canonical pattern like
`0,1,1,0` and group), 1153 String Transform (bijection + a spare-character feasibility check).

---

## 4. Geometric canonical keys — the normalization traps live here

```java
// LC 149 Max Points on a Line — for each anchor, group the others by normalized slope.
int maxPoints(int[][] points) {
    int n = points.length;
    if (n <= 2) return n;
    int best = 2;
    for (int i = 0; i < n; i++) {
        Map<Long, Integer> slopeCount = new HashMap<>();
        for (int j = i + 1; j < n; j++) {
            long dx = points[j][0] - points[i][0];
            long dy = points[j][1] - points[i][1];
            long g = gcd(Math.abs(dx), Math.abs(dy));
            if (g != 0) { dx /= g; dy /= g; }
            // SIGN NORMALIZATION: (1,2) and (-1,-2) are the same line through the anchor.
            if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }
            long key = dx * 100003L + dy;         // pack; ranges are small after reduction
            int c = slopeCount.merge(key, 1, Integer::sum);
            best = Math.max(best, c + 1);         // +1 for the anchor itself
        }
    }
    return best;
}
static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
// Three traps, each a wrong answer: (1) using a double slope (precision + vertical lines);
// (2) forgetting gcd reduction (2/4 vs 1/2); (3) forgetting sign normalization. Note that
// duplicate points reduce to (0,0) — with distinct points guaranteed you can ignore that,
// otherwise count duplicates separately and add them to every group.
// O(n²) is intended here (n ≤ 300).
```

```java
// LC 963 Minimum Area Rectangle II — key a DIAGONAL by (center, length).
double minAreaFreeRect(int[][] points) {
    int n = points.length;
    // Two segments form a rectangle's diagonals ⟺ they share a midpoint AND a length.
    // Key on (2·midX, 2·midY, len²) — doubling keeps everything integral, and len² avoids sqrt.
    // Java has no tuple type: use a String (or record) key.
    Map<String, List<int[]>> byDiag = new HashMap<>();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int cx = points[i][0] + points[j][0];          // 2 × midpoint
            int cy = points[i][1] + points[j][1];
            long dx = points[i][0] - points[j][0], dy = points[i][1] - points[j][1];
            String key = cx + "," + cy + "," + (dx*dx + dy*dy);
            byDiag.computeIfAbsent(key, k -> new ArrayList<>()).add(new int[]{i, j});
        }
    double best = 1e18;
    for (List<int[]> v : byDiag.values())
        for (int a = 0; a < v.size(); a++)
            for (int b = a + 1; b < v.size(); b++) {
                // Any two diagonals in the same bucket give a rectangle; sides are the
                // distances from one endpoint of one diagonal to the endpoints of the other.
                int[] p1 = points[v.get(a)[0]]; int[] p2 = points[v.get(b)[0]];
                int[] p3 = points[v.get(b)[1]];
                double s1 = Math.hypot(p1[0]-p2[0], p1[1]-p2[1]);
                double s2 = Math.hypot(p1[0]-p3[0], p1[1]-p3[1]);
                best = Math.min(best, s1 * s2);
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

```java
// LC 763 Partition Labels — cut wherever the prefix is "closed".
List<Integer> partitionLabels(String s) {
    int[] last = new int[26];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i)-'a'] = i;    // last index of each char
    List<Integer> res = new ArrayList<>();
    int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        end = Math.max(end, last[s.charAt(i)-'a']);   // this part must extend at least to here
        if (i == end) { res.add(end - start + 1); start = i + 1; }   // closed → cut
    }
    return res;
}
// The invariant: a partition can end at i only if every character inside it has its last
// occurrence ≤ i. Tracking a running max of last-occurrences is exactly that condition.
// Same machinery: 56/435-style interval merging, 452 minimum arrows, and 697 below.
```

```java
// LC 697 Degree of an Array — shortest subarray containing a most-frequent value.
int findShortestSubArray(int[] nums) {
    Map<Integer, Integer> first = new HashMap<>(), cnt = new HashMap<>();
    int degree = 0, best = 0;
    for (int i = 0; i < nums.length; i++) {
        int x = nums[i];
        first.putIfAbsent(x, i);                   // FIRST index, recorded once
        int c = cnt.merge(x, 1, Integer::sum);
        int len = i - first.get(x) + 1;
        if (c > degree)      { degree = c; best = len; }   // new max degree → its span wins
        else if (c == degree) best = Math.min(best, len);  // tie → shorter span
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

```java
// LC 721 Accounts Merge — emails are nodes; an account makes them one component.
List<List<String>> accountsMerge(List<List<String>> accounts) {
    Map<String, Integer> id = new HashMap<>();     // email -> node id (interning!)
    Map<String, String> owner = new HashMap<>();   // email -> account name
    // First pass: intern every email and union each account's emails to its FIRST email.
    List<int[]> edges = new ArrayList<>();
    for (List<String> acc : accounts) {
        int anchor = id.computeIfAbsent(acc.get(1), e -> id.size());
        owner.put(acc.get(1), acc.get(0));
        for (int i = 2; i < acc.size(); i++) {
            owner.put(acc.get(i), acc.get(0));
            edges.add(new int[]{anchor, id.computeIfAbsent(acc.get(i), e -> id.size())});
        }
    }
    DSU dsu = new DSU(id.size());                  // from the graph framework
    for (int[] e : edges) dsu.unite(e[0], e[1]);

    // Second pass: bucket emails by root, sort each bucket, prepend the name.
    Map<Integer, List<String>> groups = new HashMap<>();
    for (Map.Entry<String, Integer> en : id.entrySet())
        groups.computeIfAbsent(dsu.find(en.getValue()), k -> new ArrayList<>()).add(en.getKey());
    List<List<String>> res = new ArrayList<>();
    for (List<String> emails : groups.values()) {
        Collections.sort(emails);                  // required output order
        List<String> row = new ArrayList<>();
        row.add(owner.get(emails.get(0)));         // any email's owner works — same account
        row.addAll(emails);
        res.add(row);
    }
    return res;
}
// INTERNING (string → int id) is the reusable step: DSU wants integers, so map names to ids
// once and work numerically. This is the same move as "map node labels to indices" in graph
// problems (see ../graph-master-framework/04-union-find-toolkit.md).
// Why DSU and not a canonical key: two accounts sharing ANY email merge, and merges chain
// (A∩B ≠ ∅, B∩C ≠ ∅ ⇒ A,B,C one group). Transitivity is the DSU signal.
```

```java
// LC 947 Most Stones Removed with Same Row or Column — the namespace trick.
int removeStones(int[][] stones) {
    DSU dsu = new DSU(20002);                      // rows 0..10000, columns 10001..20001
    Set<Integer> used = new HashSet<>();
    for (int[] s : stones) {
        int r = s[0], c = s[1] + 10001;            // SHIFT columns into a separate range so
        dsu.unite(r, c);                           // "row 3" and "column 3" aren't confused
        used.add(r); used.add(c);
    }
    Set<Integer> roots = new HashSet<>();
    for (int x : used) roots.add(dsu.find(x));
    return stones.length - roots.size();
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

```java
// LC 572 Subtree of Another Tree — serialize and search, O(n + m).
String serialize(TreeNode t) {
    if (t == null) return "#";                     // null MARKER: mandatory for uniqueness
    // Delimiters matter: "^12" vs "^1^2" must differ.
    return "^" + t.val + serialize(t.left) + serialize(t.right);
}
boolean isSubtree(TreeNode root, TreeNode subRoot) {
    String a = serialize(root), b = serialize(subRoot);
    return a.contains(b);
}
// Why '^' before the value: without a separator, a tree with value 12 matches one with
// values 1,2 in the right arrangement. Without '#' for nulls, different shapes serialize
// identically. Those two markers ARE the canonicalization.
// The O(n·m) recursive isSameTree-at-every-node version is also accepted; mention that the
// serialize version is O(n+m) with string search (and O(n) with a proper string matcher).
// LC 652 Find Duplicate Subtrees is the same serialization plus a count map.
```

```java
// LC 2196 Create Binary Tree From Descriptions — value → node map + a "has parent" set.
TreeNode createBinaryTree(int[][] descriptions) {
    Map<Integer, TreeNode> node = new HashMap<>();
    Set<Integer> hasParent = new HashSet<>();
    for (int[] d : descriptions) {
        TreeNode p = node.computeIfAbsent(d[0], TreeNode::new);   // create on first mention
        TreeNode c = node.computeIfAbsent(d[1], TreeNode::new);
        if (d[2] != 0) p.left = c; else p.right = c;
        hasParent.add(d[1]);
    }
    for (Map.Entry<Integer, TreeNode> e : node.entrySet())
        if (!hasParent.contains(e.getKey())) return e.getValue();   // the unique root
    return null;
}
// The reusable shape: "get-or-create by key" + "the root is the node nobody claims".
// 1110 Delete Nodes And Return Forest is the mirror: a set of to-delete values, and a node
// becomes a new root exactly when its parent was deleted.

// LC 105 Construct Binary Tree from Preorder and Inorder — the hash map IS the optimization.
class BuildTreeSolution {
    Map<Integer, Integer> pos = new HashMap<>();   // value -> index in inorder: O(1) splits
    int[] preorder;
    int p = 0;                                     // moving cursor into preorder

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        this.preorder = preorder;
        for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
        return build(0, inorder.length - 1);
    }

    // Build the subtree whose inorder range is [lo, hi].
    TreeNode build(int lo, int hi) {
        if (lo > hi) return null;
        int val = preorder[p++];                   // preorder gives the ROOT next, always
        TreeNode root = new TreeNode(val);
        int mid = pos.get(val);                    // split inorder at the root
        root.left  = build(lo, mid - 1);           // LEFT FIRST — preorder demands it
        root.right = build(mid + 1, hi);
        return root;
    }
}
// Without the map you scan inorder for the root each time: O(n²). With it, O(n).
// 106 (inorder + postorder) is the mirror image: walk postorder BACKWARDS and build
// RIGHT before LEFT. Say that transformation instead of re-deriving.
// Requires distinct values — the map assumes it. Ask about duplicates.
```

---

## 8. "Map to a smaller universe" — ranking and compression

```java
// LC 1331 Rank Transform of an Array — coordinate compression in four lines.
int[] arrayRankTransform(int[] arr) {
    int[] s = Arrays.stream(arr).sorted().distinct().toArray();   // sort + distinct = distinct sorted
    Map<Integer, Integer> rank = new HashMap<>();
    for (int i = 0; i < s.length; i++) rank.put(s[i], i + 1);
    for (int i = 0; i < arr.length; i++) arr[i] = rank.get(arr[i]);
    return arr;
}
// `sorted()` + `distinct()` is THE coordinate-compression idiom. Memorize it: it's the
// precondition for BIT/segment-tree solutions on large or sparse values (307-style problems,
// 315, 3737), and for "rank" outputs.
// Alternative without a map: rank = binary search (lowerBound helper) in s for x, + 1.
// (Arrays.binarySearch on a distinct sorted array returns the index directly.)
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
- `Arrays.sort` + `distinct()` for compression; a lower-bound binary-search helper (or `Arrays.binarySearch` on the distinct array) to look up a rank.
