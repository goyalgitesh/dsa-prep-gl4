# Toolkit 10 — Design with Trees, Tries, Intervals & Index Structures

> Covers: trie (+ per-node aggregates and autocomplete), binary trie for XOR, ordered-map
> interval containers (Range Module), Fenwick tree / BIT for mutable prefix sums, binary
> lifting for kth ancestor, serialization, and iterator/deep-copy designs.

These are the "second structure" designs: the hash map alone can't answer the query, so you
bring a tree-shaped index.

---

## 1. Trie — prefix queries

```java
// LC 208 Implement Trie (Prefix Tree).
class Trie {
    private static class Node {
        Node[] child = new Node[26];              // all 26 links start as null
        boolean terminal = false;                 // is a WORD, not just a prefix
    }
    private final Node root = new Node();

    // Walk the trie; return null the moment a link is missing.
    private Node walk(String s) {
        Node cur = root;
        for (char c : s.toCharArray()) {
            cur = cur.child[c - 'a'];
            if (cur == null) return null;
        }
        return cur;
    }

    public Trie() {}
    public void insert(String word) {
        Node cur = root;
        for (char c : word.toCharArray()) {
            if (cur.child[c - 'a'] == null) cur.child[c - 'a'] = new Node();   // create in place
            cur = cur.child[c - 'a'];
        }
        cur.terminal = true;                      // the ONLY difference between a word and a prefix
    }
    public boolean search(String word)    { Node n = walk(word); return n != null && n.terminal; }
    public boolean startsWith(String pre) { return walk(pre) != null; }
}
// The `terminal` flag is the whole design: without it "app" would match inside "apple".
// Complexity: O(L) per operation, O(total chars × 26) space. Say the space tradeoff and the
// alternative: `Map<Character, Node>` children (HashMap) for a large/unknown alphabet (Unicode,
// or when most nodes are sparse) at the cost of a hash per step.
// Where a trie beats a hash set: PREFIX queries (a hash set can only answer exact matches),
// and lexicographic traversal (children in order 0..25 yields sorted output for free).
```

```java
// LC 642 Design Search Autocomplete System — trie with an aggregate at each node.
class AutocompleteSystem {
    private record Hot(int times, String sentence) {}

    private static class Node {
        Map<Character, Node> child = new HashMap<>();
        // AGGREGATE AT THE NODE: the hot sentences under this prefix, so a query doesn't
        // have to explore the subtree. Cap it at 3 and each insert stays O(L).
        List<Hot> top = new ArrayList<>();         // (times, sentence), best-first
    }
    private final Node root = new Node();
    private Node cur;                              // where the current typed prefix sits
    private final StringBuilder buffer = new StringBuilder();   // what the user has typed since the last '#'
    private final Map<String, Integer> times = new HashMap<>(); // sentence -> hit count (source of truth)

    // Insert/refresh `sentence` in every node along its path, keeping each node's top-3.
    private void addPath(String sentence, int cnt) {
        Node n = root;
        for (char c : sentence.toCharArray()) {
            n = n.child.computeIfAbsent(c, k -> new Node());
            List<Hot> v = n.top;
            // Remove any stale entry for this sentence, then re-insert with the new count.
            v.removeIf(p -> p.sentence().equals(sentence));
            v.add(new Hot(cnt, sentence));
            // Rank: MORE times first; tie → lexicographically SMALLER first.
            v.sort((a, b) -> {
                if (a.times() != b.times()) return Integer.compare(b.times(), a.times());
                return a.sentence().compareTo(b.sentence());
            });
            if (v.size() > 3) v.remove(v.size() - 1);
        }
    }

    public AutocompleteSystem(String[] sentences, int[] t) {
        for (int i = 0; i < sentences.length; i++) {
            times.put(sentences[i], t[i]);
            addPath(sentences[i], t[i]);
        }
        cur = root;
    }
    public List<String> input(char c) {
        if (c == '#') {                            // END OF A SENTENCE: commit it
            String s = buffer.toString();
            int cnt = times.merge(s, 1, Integer::sum);
            addPath(s, cnt);
            buffer.setLength(0);
            cur = root;
            return new ArrayList<>();
        }
        buffer.append(c);
        // Once the prefix leaves the trie, it can never come back — keep cur null.
        if (cur != null) cur = cur.child.get(c);
        if (cur == null) return new ArrayList<>();
        List<String> res = new ArrayList<>();
        for (Hot h : cur.top) res.add(h.sentence());
        return res;
    }
}
// The design idea to articulate: PRE-AGGREGATE at write time so reads are O(1). The
// alternative (DFS the subtree on every keystroke) is correct but O(subtree) per character —
// unacceptable for an autocomplete. That read/write tradeoff IS the interview.
// Guards: '#' resets both buffer and cur; a dead prefix stays dead (don't retry from root);
// the tie-break is count DESC then lexicographic ASC — read the statement, it's explicit.
```

```java
// Trie for word-family search — LC 3481 Apply Substitutions / 208 relatives use plain maps,
// but 211 Add and Search (wildcard) is the trie variant worth knowing:
//   search with '.' → try ALL 26 children recursively at that position (DFS in the trie).
//   That's the one case where a hash set genuinely cannot substitute for a trie.
```

---

## 2. Ordered-map interval container — LC 715 Range Module

```java
// LC 715 Range Module — add / query / remove half-open intervals [left, right).
class RangeModule {
    // INVARIANT: `iv` maps start → end for a set of DISJOINT, NON-ADJACENT intervals,
    //            sorted by start. Non-adjacent matters: [1,3) and [3,5) must be stored
    //            merged as [1,5), otherwise queries spanning the seam fail.
    private final TreeMap<Integer, Integer> iv = new TreeMap<>();

    public void addRange(int left, int right) {
        // Find the interval that could touch us: floorEntry(left) is the greatest start <= left
        // (C++ upper_bound(left) then step back). It may extend past `left` and must be absorbed.
        Map.Entry<Integer, Integer> prev = iv.floorEntry(left);
        if (prev != null && prev.getValue() >= left) {
            left = Math.min(left, prev.getKey());                      // absorb it
            right = Math.max(right, prev.getValue());
            iv.remove(prev.getKey());
        }
        // Absorb every subsequent interval that starts at or before `right` (<= merges
        // adjacency too).
        Map.Entry<Integer, Integer> e;
        while ((e = iv.ceilingEntry(left)) != null && e.getKey() <= right) {
            right = Math.max(right, e.getValue());
            iv.remove(e.getKey());
        }
        iv.put(left, right);
    }
    public boolean queryRange(int left, int right) {
        Map.Entry<Integer, Integer> e = iv.floorEntry(left);   // the only candidate: the interval
                                                               // whose start is the greatest ≤ left
        return e != null && right <= e.getValue();             // full containment
    }
    public void removeRange(int left, int right) {
        Map.Entry<Integer, Integer> prev = iv.floorEntry(left);
        if (prev != null && prev.getValue() > left) {
            // The removal may SPLIT this interval into two pieces.
            if (prev.getValue() > right) iv.put(right, prev.getValue());   // right remainder
            if (prev.getKey() < left) iv.put(prev.getKey(), left);         // left remainder
            else iv.remove(prev.getKey());                                 // became empty
        }
        Map.Entry<Integer, Integer> e;
        while ((e = iv.higherEntry(left)) != null && e.getKey() < right) {
            if (e.getValue() > right) { iv.put(right, e.getValue()); iv.remove(e.getKey()); break; }
            iv.remove(e.getKey());
        }
    }
}
// The three moves that generalize to EVERY interval-container problem (729/731 calendars,
// 352 Data Stream as Disjoint Intervals, 986 intersections):
//   1. `floorEntry(x)` finds "the interval that might contain x".
//   2. Merging absorbs while `start <= right` (use `<=` to also merge ADJACENT intervals).
//   3. Removal SPLITS: insert the right remainder before truncating the left one.
// Half-open [left, right) is what makes adjacency arithmetic clean — state the convention
// before you write any comparison, and keep `<` vs `<=` consistent with it.
// Guards: empty map; removal entirely inside one interval (produces two); zero-width results.
```

---

## 3. Binary trie — max XOR queries

```java
// LC 421 Maximum XOR of Two Numbers (trie version; the hash-set version is toolkit 02 §6).
class XorTrie {
    private static class Node { Node[] child = new Node[2]; }
    private final Node root = new Node();
    private static final int BITS = 30;             // enough for values < 2^31

    public void insert(int x) {
        Node cur = root;
        for (int b = BITS; b >= 0; b--) {           // MOST significant bit first — required,
            int bit = x >> b & 1;                   // because greedy decisions go high→low
            if (cur.child[bit] == null) cur.child[bit] = new Node();
            cur = cur.child[bit];
        }
    }
    public int maxXor(int x) {
        Node cur = root;
        int res = 0;
        for (int b = BITS; b >= 0; b--) {
            int bit = x >> b & 1;
            // GREEDY: prefer the OPPOSITE bit — it sets this bit of the XOR, which is worth
            // more than every lower bit combined.
            if (cur.child[bit ^ 1] != null) { res |= 1 << b; cur = cur.child[bit ^ 1]; }
            else                              cur = cur.child[bit];
        }
        return res;
    }
}
// int findMaximumXOR(int[] nums) {
//     XorTrie t = new XorTrie(); int best = 0;
//     for (int x : nums) { t.insert(x); best = Math.max(best, t.maxXor(x)); }   // insert-then-query
//     return best;                                                              // is fine (x^x = 0)
// }
// Why the trie over the hash-set version: it extends to constrained queries — "max XOR with
// a value ≤ limit" (1707) by also storing a min/count per node, and to online streams.
// Fixing BITS from the constraint bound is the detail people miss (too few bits = wrong answer,
// too many = wasted memory but still correct).
```

---

## 4. Fenwick tree (BIT) — mutable prefix sums

```java
// LC 307 Range Sum Query — Mutable. A prefix array can't do updates; a BIT does both in
// O(log n) with ~10 lines.
class NumArray {
    // INVARIANT: bit[i] holds the sum of the (i & -i) elements ending at index i (1-indexed).
    private final long[] bit;
    private final int[] a;
    private final int n;
    private void add(int i, long delta) {            // i is 1-indexed
        for (; i <= n; i += i & -i) bit[i] += delta;     // i & -i = lowest set bit = node span
    }
    private long sum(int i) {                        // prefix sum of the first i elements
        long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }

    public NumArray(int[] nums) {
        n = nums.length;
        bit = new long[n + 1];
        a = nums.clone();
        for (int i = 0; i < n; i++) add(i + 1, nums[i]);   // O(n log n); an O(n) build exists
    }
    public void update(int index, int val) {
        add(index + 1, val - a[index]);              // push the DELTA, not the value
        a[index] = val;                              // keep the source of truth in sync
    }
    public int sumRange(int left, int right) { return (int) (sum(right + 1) - sum(left)); }
}
// Three details that are the whole implementation: 1-INDEXING internally (i & -i is 0 at i=0,
// which would loop forever), pushing the DELTA on update, and keeping the raw array so you
// can compute that delta.
// When to reach for a BIT vs a segment tree: BIT does prefix-aggregates of an INVERTIBLE
// operation (sum, xor) in less code; a segment tree handles min/max/gcd and range updates.
// Also the tool for "count of elements less than x so far" (315, 3737) after coordinate
// compression (toolkit 06 §8) — that's its most common disguised use.
```

---

## 5. Binary lifting — kth ancestor

```java
// LC 1483 Kth Ancestor of a Tree Node — O(n log n) build, O(log k) query.
class TreeAncestor {
    // INVARIANT: up[j][v] = the (2^j)-th ancestor of v, or −1 if it doesn't exist.
    // Then any k decomposes into its binary digits: jump 2^j for each set bit.
    private final int[][] up;
    private int LOG;

    public TreeAncestor(int n, int[] parent) {
        LOG = 1;
        while ((1 << LOG) < n) LOG++;
        up = new int[LOG + 1][n];
        for (int[] row : up) Arrays.fill(row, -1);
        up[0] = parent.clone();                      // 2^0 = the direct parent
        for (int j = 1; j <= LOG; j++)
            for (int v = 0; v < n; v++) {
                int mid = up[j-1][v];                // half the jump...
                up[j][v] = mid < 0 ? -1 : up[j-1][mid];   // ...then the other half
            }
    }
    public int getKthAncestor(int node, int k) {
        for (int j = 0; k > 0 && node >= 0; j++, k >>= 1)
            if ((k & 1) != 0) node = up[j][node];     // consume one binary digit of k
        return node;
    }
}
// The doubling identity `up[j][v] = up[j-1][ up[j-1][v] ]` is the entire algorithm — say it
// as "two half-jumps make a full jump". Guard −1 (root overrun) at EVERY step, in the build
// and in the query.
// Same table answers LCA: lift the deeper node to equal depth, then lift both together while
// their ancestors differ. See ../graph-master-framework/05-tree-toolkit.md §8.
```

---

## 6. Serialization — turning a structure into a key or a string

```java
// LC 297 Serialize and Deserialize Binary Tree — preorder with null markers.
public class Codec {
    public String serialize(TreeNode root) {
        StringBuilder out = new StringBuilder();
        // Preorder + an explicit marker for EVERY null. That combination is what makes the
        // encoding unambiguous — preorder alone cannot reconstruct shape.
        dfs(root, out);
        return out.toString();
    }
    private void dfs(TreeNode n, StringBuilder out) {
        if (n == null) { out.append("#,"); return; }
        out.append(n.val).append(',');
        dfs(n.left, out);
        dfs(n.right, out);
    }

    private int pos;
    public TreeNode deserialize(String data) {
        pos = 0;
        return build(data);
    }
    // Read one comma-delimited token per call, in the SAME preorder the writer used.
    private TreeNode build(String data) {
        int comma = data.indexOf(',', pos);
        String tok = data.substring(pos, comma);
        pos = comma + 1;
        if (tok.equals("#")) return null;
        TreeNode n = new TreeNode(Integer.parseInt(tok));
        n.left  = build(data);                       // order matters: left before right
        n.right = build(data);
        return n;
    }
}
// Why not level-order? It also works (and is what 449/BST versions sometimes use), but
// preorder recursion is shorter and the reader mirrors the writer exactly — which is the
// property to state: "deserialize consumes tokens in the same order serialize produced them."
// Guards: negative values (Integer.parseInt handles the '-'), multi-digit values (hence the delimiter),
// an empty tree ("#,"). For a BST specifically you can drop the null markers and use bounds.
// Cross-refs: 572/652 use the same serialization AS A HASH KEY (toolkit 06 §7); 3481 Apply
// Substitutions is a "resolve nested definitions" memoized expansion (toolkit 12 §5).
```

---

## 7. Deep copy with a hash map — the "old → new" pattern

```java
// LC 138 Copy List with Random Pointer.
Node copyRandomList(Node head) {
    // The one-pass map version: old node -> its clone. The map lets a random pointer be
    // resolved even when its target hasn't been visited yet (get-or-create).
    // (Java: Node must not override equals/hashCode, so the map keys by identity.)
    Map<Node, Node> clone = new HashMap<>();
    for (Node cur = head; cur != null; cur = cur.next) {
        Node c = get(clone, cur);
        c.next   = get(clone, cur.next);
        c.random = get(clone, cur.random);
    }
    return get(clone, head);
}
Node get(Map<Node, Node> clone, Node n) {
    if (n == null) return null;
    return clone.computeIfAbsent(n, x -> new Node(x.val));   // create on first reference
}
// The O(1)-SPACE alternative (the follow-up they ask for): weave the clones into the original
// list — A → A' → B → B' → … — so A'.random = A.random.next needs no map; then unweave.
// Have the three phases ready: interleave, assign randoms, split.
// 133 Clone Graph is the identical get-or-create map plus a DFS/BFS over neighbors; see
// ../graph-master-framework/01-traversal-toolkit.md.
```

---

## 8. Iterator designs — the "advance lazily" rule

Any `hasNext`/`next` design follows one rule: **`next()` returns a value already prepared, and
then prepares the following one.** Never compute inside `hasNext`.

| Problem | Preparation |
|---|---|
| 173 BST Iterator | a stack pushed down the leftmost spine; `next` pops and descends the right child's spine |
| 284 Peeking Iterator | cache one element plus a `peeked` flag |
| 341 Flatten Nested List | stack of iterators; advance past exhausted/empty lists in a `while` |
| 251 Flatten 2D Vector | row/col cursors; skip empty rows in a `while`, not an `if` |
| 900 RLE Iterator | index into the run array plus a consumed-count for the current run |

The recurring bug in all five: **empty containers require `while`, not `if`** — several
consecutive empties must all be skipped.

---

## Edge-case quick list for this toolkit

- Trie: `{}`-initialize children; the `terminal` flag distinguishes word from prefix; a dead
  prefix stays dead.
- Autocomplete: cap the per-node top list; remove the stale entry before re-inserting;
  tie-break count DESC then lexicographic ASC; `'#'` resets everything.
- Intervals: half-open `[l, r)`; `floorEntry` (greatest start ≤ x); merge on `<=` (adjacency);
  removal can SPLIT — insert the right remainder first.
- Binary trie: fix BITS from the constraints; walk most-significant bit first.
- BIT: 1-indexed internally; push deltas; keep the raw array.
- Binary lifting: guard −1 in build and query.
- Serialization: null markers + delimiters; reader mirrors writer's order.
- Deep copy: get-or-create so forward references work.
- Iterators: prepare in `next()`; skip empties with `while`.
