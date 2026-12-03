# Toolkit 10 — Design with Trees, Tries, Intervals & Index Structures

> Covers: trie (+ per-node aggregates and autocomplete), binary trie for XOR, ordered-map
> interval containers (Range Module), Fenwick tree / BIT for mutable prefix sums, binary
> lifting for kth ancestor, serialization, and iterator/deep-copy designs.

These are the "second structure" designs: the hash map alone can't answer the query, so you
bring a tree-shaped index.

---

## 1. Trie — prefix queries

```cpp
// LC 208 Implement Trie (Prefix Tree).
class Trie {
    struct Node {
        Node* child[26] = {};                    // {} zero-initializes all 26 pointers
        bool terminal = false;                    // is a WORD, not just a prefix
    };
    Node* root;
    // Walk the trie; return nullptr the moment a link is missing.
    Node* walk(const string& s) const {
        Node* cur = root;
        for (char c : s) {
            cur = cur->child[c - 'a'];
            if (!cur) return nullptr;
        }
        return cur;
    }
public:
    Trie() : root(new Node()) {}
    void insert(string word) {
        Node* cur = root;
        for (char c : word) {
            Node*& nxt = cur->child[c - 'a'];     // reference so we can create in place
            if (!nxt) nxt = new Node();
            cur = nxt;
        }
        cur->terminal = true;                     // the ONLY difference between a word and a prefix
    }
    bool search(string word)     { Node* n = walk(word); return n && n->terminal; }
    bool startsWith(string pre)  { return walk(pre) != nullptr; }
};
// The `terminal` flag is the whole design: without it "app" would match inside "apple".
// Complexity: O(L) per operation, O(total chars × 26) space. Say the space tradeoff and the
// alternative: `unordered_map<char, Node*>` children for a large/unknown alphabet (Unicode,
// or when most nodes are sparse) at the cost of a hash per step.
// Where a trie beats a hash set: PREFIX queries (a hash set can only answer exact matches),
// and lexicographic traversal (children in order 0..25 yields sorted output for free).
```

```cpp
// LC 642 Design Search Autocomplete System — trie with an aggregate at each node.
class AutocompleteSystem {
    struct Node {
        unordered_map<char, Node*> child;
        // AGGREGATE AT THE NODE: the hot sentences under this prefix, so a query doesn't
        // have to explore the subtree. Cap it at 3 and each insert stays O(L).
        vector<pair<int,string>> top;              // (times, sentence), best-first
    };
    Node* root;
    Node* cur;                                     // where the current typed prefix sits
    string buffer;                                 // what the user has typed since the last '#'
    unordered_map<string,int> times;               // sentence -> hit count (source of truth)

    // Insert/refresh `sentence` in every node along its path, keeping each node's top-3.
    void addPath(const string& sentence, int cnt) {
        Node* n = root;
        for (char c : sentence) {
            if (!n->child.count(c)) n->child[c] = new Node();
            n = n->child[c];
            auto& v = n->top;
            // Remove any stale entry for this sentence, then re-insert with the new count.
            v.erase(remove_if(v.begin(), v.end(),
                              [&](auto& p) { return p.second == sentence; }), v.end());
            v.push_back({cnt, sentence});
            // Rank: MORE times first; tie → lexicographically SMALLER first.
            sort(v.begin(), v.end(), [](auto& a, auto& b) {
                if (a.first != b.first) return a.first > b.first;
                return a.second < b.second;
            });
            if (v.size() > 3) v.pop_back();
        }
    }
public:
    AutocompleteSystem(vector<string>& sentences, vector<int>& t) : root(new Node()), cur(nullptr) {
        for (int i = 0; i < (int)sentences.size(); i++) {
            times[sentences[i]] = t[i];
            addPath(sentences[i], t[i]);
        }
        cur = root;
    }
    vector<string> input(char c) {
        if (c == '#') {                            // END OF A SENTENCE: commit it
            times[buffer]++;
            addPath(buffer, times[buffer]);
            buffer.clear();
            cur = root;
            return {};
        }
        buffer += c;
        // Once the prefix leaves the trie, it can never come back — keep cur nullptr.
        if (cur) cur = cur->child.count(c) ? cur->child[c] : nullptr;
        if (!cur) return {};
        vector<string> res;
        for (auto& [n, s] : cur->top) res.push_back(s);
        return res;
    }
};
// The design idea to articulate: PRE-AGGREGATE at write time so reads are O(1). The
// alternative (DFS the subtree on every keystroke) is correct but O(subtree) per character —
// unacceptable for an autocomplete. That read/write tradeoff IS the interview.
// Guards: '#' resets both buffer and cur; a dead prefix stays dead (don't retry from root);
// the tie-break is count DESC then lexicographic ASC — read the statement, it's explicit.
```

```cpp
// Trie for word-family search — LC 3481 Apply Substitutions / 208 relatives use plain maps,
// but 211 Add and Search (wildcard) is the trie variant worth knowing:
//   search with '.' → try ALL 26 children recursively at that position (DFS in the trie).
//   That's the one case where a hash set genuinely cannot substitute for a trie.
```

---

## 2. Ordered-map interval container — LC 715 Range Module

```cpp
// LC 715 Range Module — add / query / remove half-open intervals [left, right).
class RangeModule {
    // INVARIANT: `iv` maps start → end for a set of DISJOINT, NON-ADJACENT intervals,
    //            sorted by start. Non-adjacent matters: [1,3) and [3,5) must be stored
    //            merged as [1,5), otherwise queries spanning the seam fail.
    map<int,int> iv;
public:
    void addRange(int left, int right) {
        // Find the first interval that could touch us. upper_bound(left) is the first with
        // start > left; step back one — that one may extend past `left` and must be absorbed.
        auto it = iv.upper_bound(left);
        if (it != iv.begin()) {
            auto prev = std::prev(it);
            if (prev->second >= left) { left = min(left, prev->first);      // absorb it
                                        right = max(right, prev->second);
                                        it = prev; }
        }
        // Absorb every subsequent interval that starts at or before `right` (>= merges
        // adjacency too).
        while (it != iv.end() && it->first <= right) {
            right = max(right, it->second);
            it = iv.erase(it);                     // erase returns the NEXT iterator
        }
        iv[left] = right;
    }
    bool queryRange(int left, int right) {
        auto it = iv.upper_bound(left);
        if (it == iv.begin()) return false;
        --it;                                      // the only candidate: the interval whose
                                                   // start is the greatest ≤ left
        return it->first <= left && right <= it->second;   // full containment
    }
    void removeRange(int left, int right) {
        auto it = iv.upper_bound(left);
        if (it != iv.begin()) {
            auto prev = std::prev(it);
            if (prev->second > left) {
                // The removal may SPLIT this interval into two pieces.
                if (prev->second > right) iv[right] = prev->second;   // right remainder
                prev->second = left;                                  // left remainder
                if (prev->second <= prev->first) iv.erase(prev);      // became empty
            }
        }
        it = iv.upper_bound(left);
        while (it != iv.end() && it->first < right) {
            if (it->second > right) { iv[right] = it->second; iv.erase(it); break; }
            it = iv.erase(it);
        }
    }
};
// The three moves that generalize to EVERY interval-container problem (729/731 calendars,
// 352 Data Stream as Disjoint Intervals, 986 intersections):
//   1. `upper_bound(x)` then `--it` finds "the interval that might contain x".
//   2. Merging absorbs while `start <= right` (use `<=` to also merge ADJACENT intervals).
//   3. Removal SPLITS: insert the right remainder before truncating the left one.
// Half-open [left, right) is what makes adjacency arithmetic clean — state the convention
// before you write any comparison, and keep `<` vs `<=` consistent with it.
// Guards: empty map; removal entirely inside one interval (produces two); zero-width results.
```

---

## 3. Binary trie — max XOR queries

```cpp
// LC 421 Maximum XOR of Two Numbers (trie version; the hash-set version is toolkit 02 §6).
class XorTrie {
    struct Node { Node* child[2] = {}; };
    Node* root = new Node();
    static const int BITS = 30;                     // enough for values < 2^31
public:
    void insert(int x) {
        Node* cur = root;
        for (int b = BITS; b >= 0; b--) {           // MOST significant bit first — required,
            int bit = x >> b & 1;                   // because greedy decisions go high→low
            if (!cur->child[bit]) cur->child[bit] = new Node();
            cur = cur->child[bit];
        }
    }
    int maxXor(int x) {
        Node* cur = root;
        int res = 0;
        for (int b = BITS; b >= 0; b--) {
            int bit = x >> b & 1;
            // GREEDY: prefer the OPPOSITE bit — it sets this bit of the XOR, which is worth
            // more than every lower bit combined.
            if (cur->child[bit ^ 1]) { res |= 1 << b; cur = cur->child[bit ^ 1]; }
            else                       cur = cur->child[bit];
        }
        return res;
    }
};
// int findMaximumXOR(vector<int>& nums) {
//     XorTrie t; int best = 0;
//     for (int x : nums) { t.insert(x); best = max(best, t.maxXor(x)); }   // insert-then-query
//     return best;                                                        // is fine (x^x = 0)
// }
// Why the trie over the hash-set version: it extends to constrained queries — "max XOR with
// a value ≤ limit" (1707) by also storing a min/count per node, and to online streams.
// Fixing BITS from the constraint bound is the detail people miss (too few bits = wrong answer,
// too many = wasted memory but still correct).
```

---

## 4. Fenwick tree (BIT) — mutable prefix sums

```cpp
// LC 307 Range Sum Query — Mutable. A prefix array can't do updates; a BIT does both in
// O(log n) with ~10 lines.
class NumArray {
    // INVARIANT: bit[i] holds the sum of the (i & -i) elements ending at index i (1-indexed).
    vector<long long> bit;
    vector<int> a;
    int n;
    void add(int i, long long delta) {              // i is 1-indexed
        for (; i <= n; i += i & -i) bit[i] += delta;    // i & -i = lowest set bit = node span
    }
    long long sum(int i) const {                    // prefix sum of the first i elements
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
public:
    NumArray(vector<int>& nums) : bit(nums.size() + 1, 0), a(nums), n(nums.size()) {
        for (int i = 0; i < n; i++) add(i + 1, nums[i]);   // O(n log n); an O(n) build exists
    }
    void update(int index, int val) {
        add(index + 1, val - a[index]);              // push the DELTA, not the value
        a[index] = val;                              // keep the source of truth in sync
    }
    int sumRange(int left, int right) { return (int)(sum(right + 1) - sum(left)); }
};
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

```cpp
// LC 1483 Kth Ancestor of a Tree Node — O(n log n) build, O(log k) query.
class TreeAncestor {
    // INVARIANT: up[j][v] = the (2^j)-th ancestor of v, or −1 if it doesn't exist.
    // Then any k decomposes into its binary digits: jump 2^j for each set bit.
    vector<vector<int>> up;
    int LOG;
public:
    TreeAncestor(int n, vector<int>& parent) {
        LOG = 1;
        while ((1 << LOG) < n) LOG++;
        up.assign(LOG + 1, vector<int>(n, -1));
        up[0] = parent;                              // 2^0 = the direct parent
        for (int j = 1; j <= LOG; j++)
            for (int v = 0; v < n; v++) {
                int mid = up[j-1][v];                // half the jump...
                up[j][v] = mid < 0 ? -1 : up[j-1][mid];   // ...then the other half
            }
    }
    int getKthAncestor(int node, int k) {
        for (int j = 0; k > 0 && node >= 0; j++, k >>= 1)
            if (k & 1) node = up[j][node];            // consume one binary digit of k
        return node;
    }
};
// The doubling identity `up[j][v] = up[j-1][ up[j-1][v] ]` is the entire algorithm — say it
// as "two half-jumps make a full jump". Guard −1 (root overrun) at EVERY step, in the build
// and in the query.
// Same table answers LCA: lift the deeper node to equal depth, then lift both together while
// their ancestors differ. See ../graph-master-framework/05-tree-toolkit.md §8.
```

---

## 6. Serialization — turning a structure into a key or a string

```cpp
// LC 297 Serialize and Deserialize Binary Tree — preorder with null markers.
class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        // Preorder + an explicit marker for EVERY null. That combination is what makes the
        // encoding unambiguous — preorder alone cannot reconstruct shape.
        function<void(TreeNode*)> dfs = [&](TreeNode* n) {
            if (!n) { out += "#,"; return; }
            out += to_string(n->val); out += ',';
            dfs(n->left);
            dfs(n->right);
        };
        dfs(root);
        return out;
    }
    TreeNode* deserialize(string data) {
        int pos = 0;
        // Read one comma-delimited token per call, in the SAME preorder the writer used.
        function<TreeNode*()> build = [&]() -> TreeNode* {
            int comma = data.find(',', pos);
            string tok = data.substr(pos, comma - pos);
            pos = comma + 1;
            if (tok == "#") return nullptr;
            TreeNode* n = new TreeNode(stoi(tok));
            n->left  = build();                      // order matters: left before right
            n->right = build();
            return n;
        };
        return build();
    }
};
// Why not level-order? It also works (and is what 449/BST versions sometimes use), but
// preorder recursion is shorter and the reader mirrors the writer exactly — which is the
// property to state: "deserialize consumes tokens in the same order serialize produced them."
// Guards: negative values (stoi handles the '-'), multi-digit values (hence the delimiter),
// an empty tree ("#,"). For a BST specifically you can drop the null markers and use bounds.
// Cross-refs: 572/652 use the same serialization AS A HASH KEY (toolkit 06 §7); 3481 Apply
// Substitutions is a "resolve nested definitions" memoized expansion (toolkit 12 §5).
```

---

## 7. Deep copy with a hash map — the "old → new" pattern

```cpp
// LC 138 Copy List with Random Pointer.
Node* copyRandomList(Node* head) {
    // The one-pass map version: old node -> its clone. The map lets a random pointer be
    // resolved even when its target hasn't been visited yet (get-or-create).
    unordered_map<Node*, Node*> clone;
    function<Node*(Node*)> get = [&](Node* n) -> Node* {
        if (!n) return nullptr;
        auto it = clone.find(n);
        if (it != clone.end()) return it->second;
        return clone[n] = new Node(n->val);          // create on first reference
    };
    for (Node* cur = head; cur; cur = cur->next) {
        Node* c = get(cur);
        c->next   = get(cur->next);
        c->random = get(cur->random);
    }
    return get(head);
}
// The O(1)-SPACE alternative (the follow-up they ask for): weave the clones into the original
// list — A → A' → B → B' → … — so A'->random = A->random->next needs no map; then unweave.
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
- Intervals: half-open `[l, r)`; `upper_bound` then `--it`; merge on `<=` (adjacency);
  removal can SPLIT — insert the right remainder first.
- Binary trie: fix BITS from the constraints; walk most-significant bit first.
- BIT: 1-indexed internally; push deltas; keep the raw array.
- Binary lifting: guard −1 in build and query.
- Serialization: null markers + delimiters; reader mirrors writer's order.
- Deep copy: get-or-create so forward references work.
- Iterators: prepare in `next()`; skip empties with `while`.
