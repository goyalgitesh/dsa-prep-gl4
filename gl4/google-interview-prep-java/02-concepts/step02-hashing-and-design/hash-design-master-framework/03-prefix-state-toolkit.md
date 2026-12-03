# Toolkit 03 — Prefix State + Hash Map (the highest-yield pattern on your list)

> Covers: prefix-sum count map, prefix-mod, prefix-parity/bitmask, ±1 remapping,
> first-index vs count (longest vs how-many), "at most" via subtraction, 2D prefix sums,
> difference arrays, and the balanced-subarray family (3713/3714/3719/3721).

**Trigger phrases:** "count subarrays with sum k", "divisible by k", "equal number of 0s and
1s", "same number of X and Y", "even count of every letter", "longest subarray with …",
"subarray sum in a range", "remove the minimum prefix+suffix".

---

## 0. The master identity

```
prefix[j] − prefix[i] == target      (subarray (i, j], i.e. indices i+1 … j)
        ⟺  prefix[i] == prefix[j] − target
```

So: **walk j forward, and ask the map how many earlier prefixes equal `prefix[j] − target`.**

The entire family is that one line with a different *state* in place of the sum:

| Question form | State stored in the map | Map value |
|---|---|---|
| sum == k | running sum | count |
| sum % k == 0 | running sum **mod k** (normalized) | count (or first index) |
| equal #0s and #1s | running sum with 0→−1, 1→+1 | **first index** |
| equal #a and #b (2 kinds) | running (countA − countB) | first index / count |
| equal counts of 3+ kinds | tuple of differences, normalized | first index |
| every letter even count | 26-bit **parity mask** | count / first index |
| sum ≡ r (mod p) for "make divisible" | prefix mod | last index (for shortest) |
| max/min of a window with a value constraint | prefix sum + best-so-far map | see toolkit 02 §4 |

**Two decisions before you type:**

1. **Count or first index?** "How many subarrays" → store **counts**. "Longest subarray" →
   store the **first (smallest) index** where the state occurred, and never overwrite it.
   "Shortest subarray" → store the **latest** index, overwrite every time.
2. **Seed the empty prefix.** `cnt[0] = 1` or `firstIdx[0] = −1`. Forgetting this is the #1
   bug in this entire toolkit — it drops every subarray that starts at index 0.

---

## 1. Count subarrays with sum == k

```java
// LC 560 Subarray Sum Equals K — negatives allowed, so NO sliding window.
int subarraySum(int[] nums, int k) {
    Map<Long,Integer> cnt = new HashMap<>();
    cnt.put(0L, 1);                             // SEED: the empty prefix, sum 0, seen once
    long sum = 0;
    int ans = 0;
    for (int x : nums) {
        sum += x;
        ans += cnt.getOrDefault(sum - k, 0);    // how many starts give sum exactly k?
        cnt.merge(sum, 1, Integer::sum);        // record AFTER querying (self-exclusion)
    }
    return ans;
}
// WHY NOT SLIDING WINDOW: a window needs the sum to grow monotonically as you extend.
// With negatives it doesn't, so shrinking on "too big" is invalid. All-positive input?
// Then a window works too and uses O(1) space — say that distinction out loud.
// Guard: long sum (values ±1e7 × 2e4 lengths); k can be 0 or negative — the code
// already handles both, no special case.
```

**Direct relatives:**

| Problem | Change to the template |
|---|---|
| 930 Binary Subarrays With Sum | same code, values are 0/1 (also solvable as atMost(S) − atMost(S−1) with two windows — toolkit 04 §6) |
| 1248 Count Number of Nice Subarrays | map odd→1, even→0, then it's "sum == k" |
| 1781 Sum of Beauty of All Substrings | not prefix-sum: n² substrings, maintain a 26-count incrementally, beauty = max−min over nonzero |
| 2913 Distinct Element Sum of Squares | n ≤ 100 → brute force with a set; the O(n²) is intended |
| 3737 Count Subarrays With Majority Element | map value→±1 (that value vs everything else), count prefixes where the difference is positive → BIT over prefix values |

---

## 2. Divisibility — prefix mod (and the negative-mod trap)

```java
// LC 974 Subarray Sums Divisible by K.
int subarraysDivByK(int[] nums, int k) {
    int[] cnt = new int[k];                     // k is small → array beats a map
    cnt[0] = 1;                                 // seed the empty prefix
    int sum = 0, ans = 0;
    for (int x : nums) {
        sum = ((sum + x) % k + k) % k;          // NORMALIZE: Java gives -3 % 5 == -3 (or use Math.floorMod)
        ans += cnt[sum]++;                      // equal residues ⇒ difference divisible by k
        // (post-increment: count earlier ones, then record myself)
    }
    return ans;
}
// The invariant: prefix[j] ≡ prefix[i] (mod k)  ⟺  sum of (i, j] ≡ 0 (mod k).
// So the answer is Σ C(f_r, 2) over residues — the streaming form above computes it in place.
// THE TRAP: forgetting `((x % k) + k) % k`. In Java (as in C++), the sign of % follows the dividend, so
// negative sums land in negative buckets and either throw ArrayIndexOutOfBoundsException or silently split counts.
```

```java
// LC 523 Continuous Subarray Sum — does a subarray of LENGTH ≥ 2 with sum % k == 0 exist?
boolean checkSubarraySum(int[] nums, int k) {
    Map<Integer,Integer> firstIdx = new HashMap<>();   // residue -> EARLIEST index it appeared
    firstIdx.put(0, -1);                               // empty prefix "ends" before index 0
    int sum = 0;
    for (int i = 0; i < nums.length; i++) {
        sum = ((sum + nums[i]) % k + k) % k;
        Integer prev = firstIdx.get(sum);
        if (prev == null) firstIdx.put(sum, i);        // FIRST occurrence only — never
                                                       // overwrite (we want max length)
        else if (i - prev >= 2) return true;           // length constraint
    }
    return false;
}
// Two lessons: (1) length ≥ 2 is enforced by comparing indices, not by changing the state;
// (2) "does a LONG one exist" ⇒ keep the FIRST index; "count them" ⇒ keep counts.
```

```java
// LC 1590 Make Sum Divisible by P — remove the SHORTEST subarray so the rest is divisible.
int minSubarray(int[] nums, int p) {
    long total = 0;
    for (int x : nums) total += x;
    int need = (int) (total % p);                // the residue we must DELETE
    if (need == 0) return 0;

    Map<Integer,Integer> lastIdx = new HashMap<>();   // residue -> LATEST index (shortest window)
    lastIdx.put(0, -1);
    int sum = 0, ans = nums.length;
    for (int i = 0; i < nums.length; i++) {
        sum = (sum + nums[i]) % p;
        // want a subarray (j, i] with sum ≡ need  ⇒  prefix[j] ≡ sum − need (mod p)
        int want = ((sum - need) % p + p) % p;
        Integer j = lastIdx.get(want);
        if (j != null) ans = Math.min(ans, i - j);
        lastIdx.put(sum, i);                     // OVERWRITE — latest index gives shortest
    }
    return ans == nums.length ? -1 : ans;        // can't remove the whole array
}
// The reframe is the interview: "remove a subarray so the rest is divisible" becomes
// "find the shortest subarray whose sum ≡ total mod p". Note the flipped map policy versus
// 523: shortest ⇒ latest index, longest ⇒ earliest index. Say which one you need out loud.
// Guard: answer must be < n (cannot delete everything); need == 0 → 0.
// 1658 Minimum Operations to Reduce X to Zero is the mirror image: removing a PREFIX and a
// SUFFIX summing to x ⟺ keeping the LONGEST middle subarray with sum total−x. Same map,
// "longest" policy. Guard: total−x < 0 → −1; total−x == 0 → n.
```

---

## 3. ±1 remapping — "equal numbers of two things"

The move: turn a two-category balance question into a sum question by mapping one category to
`+1` and the other to `−1`. Then "equal counts" ⇔ "sum 0" ⇔ "same prefix value twice".

```java
// LC 525 Contiguous Array — longest subarray with equal 0s and 1s.
int findMaxLength(int[] nums) {
    Map<Integer,Integer> firstIdx = new HashMap<>();
    firstIdx.put(0, -1);                         // seed: balance 0 before the array starts
    int bal = 0, ans = 0;
    for (int i = 0; i < nums.length; i++) {
        bal += nums[i] == 1 ? 1 : -1;            // THE REMAP
        Integer prev = firstIdx.get(bal);
        if (prev == null) firstIdx.put(bal, i);  // keep EARLIEST for max length
        else ans = Math.max(ans, i - prev);
    }
    return ans;
}
```

**This one idea covers a whole cluster of the newer problems on your list:**

| Problem | The remap |
|---|---|
| 525 Contiguous Array | 1→+1, 0→−1; longest zero-balance |
| 3713 / 3714 Longest Balanced Substring | two symbol classes → ±1; longest zero-balance (II adds a size/second-condition twist → keep a *pair* of states as the key) |
| 3719 / 3721 Longest Balanced Subarray | balance of the defining property → ±1; II scales up, so the key becomes a normalized tuple |
| 1124 Longest Well-Performing Interval | hours>8 → +1 else −1; want sum **> 0**, not == 0 (see below) |
| 1590 / 974 | mod version of the same identity |
| 2225-style "wins vs losses" | count maps, not prefix — don't over-apply the pattern |

```java
// LC 1124 Longest Well-Performing Interval — sum STRICTLY POSITIVE (an inequality!).
int longestWPI(int[] hours) {
    Map<Integer,Integer> firstIdx = new HashMap<>();   // score -> earliest index
    int score = 0, ans = 0;
    for (int i = 0; i < hours.length; i++) {
        score += hours[i] > 8 ? 1 : -1;
        if (score > 0) ans = i + 1;               // whole prefix works — can't beat that
        else {
            // Need an earlier prefix with score exactly (score − 1). Why only −1 and not
            // −2, −3…? Because prefix scores change by ±1 each step, so to have EVER been
            // at score−2 the walk must have passed through score−1 EARLIER. The first
            // occurrence of score−1 therefore dominates. That argument is the problem.
            Integer prev = firstIdx.get(score - 1);
            if (prev != null) ans = Math.max(ans, i - prev);
        }
        firstIdx.putIfAbsent(score, i);
    }
    return ans;
}
// Generalization for inequalities on a ±1 walk: only the immediate neighbour state matters.
// If the steps are NOT ±1, an inequality needs a BIT/ordered structure (prefix-count of
// values < x), not a plain hash map — recognize that fork.
```

**Three-way balance (equal counts of 3+ categories):** the state is a *tuple of differences*,
normalized so translation doesn't matter.

```java
// "Longest subarray with equal counts of a, b, c" — state = (cntA − cntB, cntB − cntC).
Map<List<Integer>, Integer> firstIdx = new HashMap<>();   // List<Integer> has value-based hashCode/equals; or pack into a long
firstIdx.put(List.of(0, 0), -1);
int a = 0, b = 0, c = 0, ans = 0;
for (int i = 0; i < n; i++) {
    /* update a, b, c from s.charAt(i) */
    List<Integer> key = List.of(a - b, b - c);
    Integer prev = firstIdx.get(key);
    if (prev == null) firstIdx.put(key, i);
    else ans = Math.max(ans, i - prev);
}
// Rule: with k categories the key has k−1 differences. Using raw counts as the key is WRONG
// (it demands equal absolute counts, not equal-to-each-other) — a classic silent failure.
```

---

## 4. Parity bitmask — "every letter appears an even number of times"

Counts only matter mod 2 ⇒ the whole prefix state fits in one integer.

```java
// LC 1915 Number of Wonderful Substrings — at most ONE letter has an odd count ('a'..'j').
long wonderfulSubstrings(String word) {
    long[] cnt = new long[1 << 10];              // 10 letters → 1024 states
    cnt[0] = 1;                                  // seed the empty prefix
    int mask = 0;
    long ans = 0;
    for (char ch : word.toCharArray()) {
        mask ^= 1 << (ch - 'a');                 // toggle parity
        ans += cnt[mask];                        // ZERO odd letters: identical mask
        for (int b = 0; b < 10; b++)
            ans += cnt[mask ^ (1 << b)];         // EXACTLY ONE odd letter: masks differ in 1 bit
        cnt[mask]++;
    }
    return ans;
}
// Complexity O(10n) — the inner loop is over the ALPHABET, not the string. This is the
// canonical "count subarrays where the multiset condition is a parity condition" solution.
// Guard: long (answers exceed 1e10); seed cnt[0]; XOR toggles (don't use +=).
```

| Problem | Parity/mask state |
|---|---|
| 1915 Wonderful Substrings | 10-bit parity, allow 0 or 1 odd bits |
| 1371-style "even vowels" | 5-bit parity, need exactly equal masks, longest → first index |
| 1461 All Binary Codes of Size K | not parity — rolling k-bit *value* + a `bitset<1<<20>`; early-exit if `n − k + 1 < 2^k` |
| 409 Longest Palindrome | counts mod 2 only: `ans = Σ (f/2)*2`, `+1` if any odd exists |
| 3518 Smallest Palindromic Rearrangement II | counts mod 2 decide feasibility, then build half lexicographically with combinatorics |
| 266/267 Palindrome Permutation | at most one odd count (a mask popcount test) |

```java
// LC 409 Longest Palindrome — pure counting, no prefix needed. Included because the
// "pairs + one optional center" argument recurs in 767, 621, 3518.
int longestPalindrome(String s) {
    int[] f = new int[128];
    for (char c : s.toCharArray()) f[c]++;
    int len = 0; boolean odd = false;
    for (int c = 0; c < 128; c++) { len += f[c] / 2 * 2; if ((f[c] & 1) == 1) odd = true; }
    return len + (odd ? 1 : 0);                 // one unpaired char may sit in the middle
}
```

---

## 5. Static range queries — prefix sums without a map

```java
// LC 303 Range Sum Query — Immutable.
class NumArray {
    private final long[] pre;                   // pre[i] = sum of first i elements
    public NumArray(int[] nums) {
        pre = new long[nums.length + 1];
        for (int i = 0; i < nums.length; i++) pre[i + 1] = pre[i] + nums[i];
    }
    public int sumRange(int l, int r) { return (int) (pre[r + 1] - pre[l]); }   // inclusive [l,r]
}
// The +1 offset is the whole design: pre[0] = 0 removes every boundary special case.

// LC 304 Range Sum Query 2D — Immutable.
class NumMatrix {
    private final long[][] pre;                 // (m+1) x (n+1)
    public NumMatrix(int[][] mat) {
        int m = mat.length, n = m > 0 ? mat[0].length : 0;
        pre = new long[m + 1][n + 1];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                pre[i + 1][j + 1] = mat[i][j] + pre[i][j + 1] + pre[i + 1][j] - pre[i][j];
    }
    public int sumRegion(int r1, int c1, int r2, int c2) {
        return (int) (pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]);
    }
}
// INCLUSION–EXCLUSION: subtract the two overhanging rectangles, add back the double-subtracted
// corner. Draw the four rectangles on the whiteboard while you say it — that's the expected
// explanation, and the `+ pre[r1][c1]` term is the part people forget.
```

**Mutable version → BIT.** 307 Range Sum Query — Mutable is the same interface with updates,
so a prefix array (O(n) update) is out. See toolkit 10 §4 for the Fenwick tree.

**2D prefix relatives:** 2768 Number of Black Blocks (don't build the grid — count 2×2 blocks
containing each coordinate in a hash map keyed by the block's top-left; blocks with 0 painted
cells = total − map size), 3548 Equal Sum Grid Partition II (prefix row/col sums + a hash set
of achievable partial sums), 1477/1074-style (prefix + the §1 map).

---

## 6. Difference array — range updates, then one sweep

The dual of prefix sums: to add `v` over `[l, r]`, do `d[l] += v; d[r+1] -= v;` and prefix-sum
`d` at the end. When coordinates are large/sparse, use an **ordered map** as the difference
array (this is the sweep-line pattern).

```java
// LC 1674 Minimum Moves to Make Array Complementary — the flagship difference-array problem.
int minMoves(int[] nums, int limit) {
    int n = nums.length;
    // For each pair (a,b) = (nums[i], nums[n-1-i]) and each possible target T in [2, 2*limit],
    // the cost is: 0 if a+b==T; 1 if T is reachable by changing ONE element; else 2.
    // One change spans T ∈ [min(a,b)+1, max(a,b)+limit]  → a RANGE of targets costing ≤ 1.
    int[] diff = new int[2 * limit + 2];
    for (int i = 0; i < n / 2; i++) {
        int a = nums[i], b = nums[n - 1 - i];
        int lo = Math.min(a, b) + 1, hi = Math.max(a, b) + limit;
        diff[2] += 2;                       // baseline: assume 2 changes for every T
        diff[lo] -= 1;                      // inside [lo,hi], one change suffices → −1
        diff[hi + 1] += 1;
        diff[a + b] -= 1;                   // at exactly T == a+b, zero changes → another −1
        diff[a + b + 1] += 1;
    }
    int best = Integer.MAX_VALUE, run = 0;
    for (int T = 2; T <= 2 * limit; T++) { run += diff[T]; best = Math.min(best, run); }
    return best;
}
// The pattern: "cost as a function of a candidate answer T" is piecewise-constant ⇒ express
// each pair's contribution as O(1) range updates, then sweep all T. Recognizing that the
// per-pair cost is a step function of T is the entire insight.
```

Same machinery: 554 Brick Wall (count edge positions in a hash map; answer = rows − max
count — a "vertical cut" is where the most brick edges align), 731/729 calendars, 253 rooms,
370 range addition, 1094 car pooling.

---

## 7. Choosing between prefix map, sliding window, and monotonic structure

This fork decides correctness, so make it explicitly:

```
Constraint on the subarray is …
├─ a SUM with all-positive values, and you want longest/shortest/count
│    → SLIDING WINDOW (O(1) space). Monotone: extending grows the sum.
├─ a SUM with negatives possible
│    → PREFIX MAP (window is invalid — shrinking may be wrong).
├─ a COUNT of distinct / a frequency cap
│    → SLIDING WINDOW + count map (monotone in the window length).
├─ EQUALITY of a derived state (mod, parity, balance)
│    → PREFIX MAP keyed by that state.
├─ an INEQUALITY on a non-±1 walk (e.g. "sum > x" with arbitrary values)
│    → prefix + BIT/ordered set, or monotonic-deque (862 shortest subarray ≥ k).
└─ MAX/MIN inside the window
     → monotonic deque (239 Sliding Window Maximum). The stack cousins — 496 next-greater
       and 901 stock span — are in toolkit 08 §8 and toolkit 12 §7.
```

**Say the monotonicity test out loud**: *"Is the quantity monotone as the window grows?"* If
yes, window. If no, prefix map. That one question separates 560 (map) from 209 (window) and is
a very common interview probe.

---

## Edge-case quick list for this toolkit

- **SEED the empty prefix**: `cnt[0] = 1` (counting) or `firstIdx[0] = −1` (longest). Missing
  seed = every answer starting at index 0 is lost.
- **Query before insert** so a subarray can't use itself as its own prefix.
- **Normalize mods**: `((x % k) + k) % k`, always.
- **First index for LONGEST, last index for SHORTEST.** Never overwrite in the longest case.
- **`long`** for sums and for counts (answers can exceed 2^31).
- k categories → k−1 differences as the key; raw counts as the key is wrong.
- Parity states are XOR-toggled, never incremented.
- Length constraints (≥ 2, exactly k) are enforced by comparing **indices**, not by changing
  the state.
- 2D prefix: the `+ pre[r1][c1]` inclusion–exclusion term.
