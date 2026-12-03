# Toolkit 02 — Complement & Pair Counting

> Covers: the ask-before-insert rule, running pair counts, algebraic rearrangement
> (`b = f(a)`), k-diff pairs, doubled arrays, triple counting, XOR maximization,
> two-array intersections, and "pairs of indices with equal transformed value".

**Trigger phrases:** "two numbers that add up to", "count pairs such that", "|a−b| == k",
"a == 2·b", "interchangeable", "bad pairs", "good pairs", "maximum XOR", "common elements".

**The one rule that makes all of it work:** for every element, **query the map for your
partner BEFORE inserting yourself**. That single ordering enforces `i < j` for free, forbids
self-pairing, and handles duplicates correctly.

---

## 1. Two Sum and the ask-before-insert rule

```java
// LC 1 Two Sum — return indices of the pair summing to target.
int[] twoSum(int[] nums, int target) {
    Map<Integer,Integer> seen = new HashMap<>();      // value -> its index
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        Integer j = seen.get(need);
        if (j != null) return new int[]{j, i};        // ASK first...
        seen.put(nums[i], i);                         // ...THEN insert
    }
    return new int[]{};
}
// Why the order matters: with target = 6 and nums = [3,2,4], inserting first would let
// index 0 pair with ITSELF (3+3=6). Asking first makes that impossible — no special case.
// Duplicates: [3,3], target 6 works because index 0 is in the map when i = 1.
```

**Variants on your list that are this exact code:**

| Problem | Change |
|---|---|
| 653 Two Sum IV — BST | traverse (any order) and run the same set logic; O(n) time, O(n) space. The O(h)-space alternative: inorder into a sorted stream + two pointers |
| 1 with a **sorted** input (167) | two pointers instead — O(1) space. Say this if the input is sorted |
| 2540 Minimum Common Value | both sorted → two pointers; unsorted → set of one, scan the other |
| 349 Intersection | `Set<Integer> a` from nums1, scan nums2, collect if present (dedupe via a result set) |
| 350 Intersection II (multiplicity) | **count** map of the smaller array; decrement on match, erase at 0 |
| 2956 Common Elements Between Arrays | two sets, count membership both directions |
| 2215 Difference of Two Arrays | two sets, set-difference each way |

```java
// LC 350 — multiplicity matters, so it's a COUNT map, not a set.
int[] intersect(int[] a, int[] b) {
    if (a.length > b.length) return intersect(b, a);   // hash the SMALLER one: O(min) space
    Map<Integer,Integer> cnt = new HashMap<>();
    for (int x : a) cnt.merge(x, 1, Integer::sum);
    List<Integer> res = new ArrayList<>();
    for (int x : b) {
        Integer c = cnt.get(x);
        if (c != null && c > 0) { res.add(x); cnt.put(x, c - 1); }
    }
    return res.stream().mapToInt(Integer::intValue).toArray();
}
// Follow-up they always ask: "what if the arrays are sorted / on disk?" → two pointers,
// O(1) extra space, streamable. Have that answer ready.
```

---

## 2. COUNTING pairs — `ans += cnt[key]++`

When the question is *how many* pairs (not *which*), the entire solution is one line inside
the loop. The idiom relies on post-increment: add the number of earlier partners, then record
yourself.

```java
// LC 1512 Number of Good Pairs — count i<j with nums[i]==nums[j].
int numIdenticalPairs(int[] nums) {
    Map<Integer,Integer> cnt = new HashMap<>();
    int ans = 0;
    for (int x : nums) {
        ans += cnt.getOrDefault(x, 0);     // partners = how many equal values came before
        cnt.merge(x, 1, Integer::sum);
    }
    return ans;
}
// Equivalent closed form: sum over values of C(f,2) = f*(f-1)/2. Both are fine; the
// streaming version generalizes to "pairs with property P" where P isn't equality.
```

**The generalization — transform, then count equality.** Most "count pairs" problems on your
list are an algebra step followed by this exact loop:

| Problem | The algebra | Key to count |
|---|---|---|
| 2364 Count Number of Bad Pairs | bad = total − good; good means `j − i == nums[j] − nums[i]` | `i − nums[i]`; ans = C(n,2) − Σ C(f,2) |
| 2001 Interchangeable Rectangles | `w1/h1 == w2/h2` | reduced ratio `(w/g, h/g)` packed to `long` |
| 1128 / equal-domino style | unordered pair equality | `(min(a,b), max(a,b))` packed |
| 2748 Beautiful Pairs (gcd of first/last digit) | 9×9 digit classes | count matrix over (firstDigit, lastDigit) |
| 3583 Count Special Triplets | `nums[i] == 2·nums[j]` on both sides of j | left count map + right count map (see §5) |
| 1885-style "pairs summing to a power of 2" | for each x, try every `2^k − x` | sum `cnt[2^k − x]` over the ~31 candidate keys |

```java
// LC 2364 Bad Pairs — the reframe is the whole problem.
long countBadPairs(int[] nums) {
    // good pair: j - i == nums[j] - nums[i]  ⟺  i - nums[i] == j - nums[j]
    // So group by the invariant i - nums[i]; every within-group pair is GOOD.
    Map<Long,Long> cnt = new HashMap<>();
    long n = nums.length, good = 0;
    for (long i = 0; i < n; i++) {
        long key = i - nums[(int) i];
        good += cnt.getOrDefault(key, 0L);         // partners = earlier indices with the same key
        cnt.merge(key, 1L, Long::sum);
    }
    return n * (n - 1) / 2 - good;                 // total pairs minus good
}
// Trap: `long` everywhere — n = 1e5 gives ~5e9 total pairs, which overflows int.
// The reframe "move all i-terms to one side" is the single most reusable trick here.
```

---

## 3. k-diff pairs and multiplicative partners

```java
// LC 532 K-diff Pairs — count DISTINCT pairs (a,b) with |a−b| == k.
int findPairs(int[] nums, int k) {
    Map<Integer,Integer> cnt = new HashMap<>();
    for (int x : nums) cnt.merge(x, 1, Integer::sum);
    int ans = 0;
    for (Map.Entry<Integer,Integer> e : cnt.entrySet()) {
        int v = e.getKey(), c = e.getValue();
        if (k == 0) { if (c >= 2) ans++; }        // k=0: the value pairs with ITSELF,
                                                  //      needs 2+ copies, counts once
        else if (cnt.containsKey(v + k)) ans++;   // k>0: only look UP to avoid double count
    }
    return ans;
}
// Two traps in one problem: (1) k == 0 is a separate branch; (2) scanning only v+k
// (not v−k) is what makes each unordered pair counted exactly once.
```

```java
// LC 2007 Find Original Array From Doubled Array — pair each x with 2x.
int[] findOriginalArray(int[] changed) {
    int n = changed.length;
    if (n % 2 == 1) return new int[]{};            // odd length is impossible
    Arrays.sort(changed);                          // ascending: smallest unmatched is
                                                   // always an ORIGINAL, never a double
    Map<Integer,Integer> cnt = new HashMap<>();
    for (int x : changed) cnt.merge(x, 1, Integer::sum);
    int[] res = new int[n / 2];
    int r = 0;
    for (int x : changed) {
        if (cnt.get(x) == 0) continue;             // already consumed as someone's double
        cnt.merge(x, -1, Integer::sum);
        if (cnt.getOrDefault(2 * x, 0) == 0) return new int[]{};   // no partner → invalid
        cnt.merge(2 * x, -1, Integer::sum);
        res[r++] = x;
    }
    return res;
}
// Why sorting is mandatory: greedy matching only works from the smallest element. And 0 is
// the classic killer — 0's double is 0, so zeros must pair among themselves (even count).
// Sorting + "consume x then 2x" handles zeros automatically; an unsorted greedy does not.
```

**Same skeleton, other problems:** 3020 Maximum Elements in a Subset (`x, 2x, 4x, …` chains —
walk from each x while `cnt[2x]` exists, allow the `[x,x]` special case), 1346 Double Exists,
2150 Lonely Numbers (keep `v` iff `cnt[v]==1 && !cnt[v±1]`), 594 Longest Harmonious Subsequence
(`cnt[v] + cnt[v+1]` maximized), 1296 / 846 (ordered greedy — toolkit 07 §3).

---

## 4. Best-so-far instead of count — when the answer is a value, not a tally

Swap the map's value from "count" to "the best I could pair with", and the same skeleton
solves optimization problems.

```java
// LC 3026 Maximum Good Subarray Sum — subarray whose endpoints differ by EXACTLY k.
// Role 4 (complement) fused with role 5 (prefix sums).
long maximumSubarraySum(int[] nums, int k) {
    int n = nums.length;
    // best.get(v) = the MINIMUM prefix-sum value strictly BEFORE some occurrence of v.
    // Subtracting a minimum prefix maximizes the resulting subarray sum.
    Map<Integer,Long> best = new HashMap<>();
    long prefix = 0, ans = Long.MIN_VALUE;
    for (int j = 0; j < n; j++) {
        long before = prefix;                      // prefix sum BEFORE nums[j]
        prefix += nums[j];                         // now prefix = sum of [0..j]
        for (int cand : new int[]{nums[j] - k, nums[j] + k}) {
            Long b = best.get(cand);
            if (b != null) ans = Math.max(ans, prefix - b);
        }
        Long cur = best.get(nums[j]);
        if (cur == null || before < cur) best.put(nums[j], before);
    }
    return ans == Long.MIN_VALUE ? 0 : ans;
}
// The two ideas to carry away:
//  1. "value at endpoint" problems key the map by VALUE and store a PREFIX-SUM extremum.
//  2. Store the prefix BEFORE the element, so the found subarray includes both endpoints.
// Guard: long (sums to 1e14); return 0 when no good subarray exists.
```

Same shape: 3488 Closest Equal Element Queries (map value → **sorted list of indices**,
then binary-search the nearest, with circular wraparound), 3741 Minimum Distance Between Three
Equal Elements (per-value index list, slide a 3-window over it), 2615 Sum of Distances
(per-value index list + prefix sums of those indices), 3761 Mirror Pairs (per-value indices,
compare against the mirrored index).

```java
// LC 3488-style pattern: value -> all its indices, then binary search.
Map<Integer, List<Integer>> pos = new HashMap<>();
for (int i = 0; i < n; i++) pos.computeIfAbsent(nums[i], x -> new ArrayList<>()).add(i);   // indices are ASCENDING by construction
// query index q of value v: nearest other occurrence
List<Integer> v = pos.get(nums[q]);
int it = Collections.binarySearch(v, q);                 // v.get(it) == q (indices are unique, so an exact hit is guaranteed)
int best = Integer.MAX_VALUE;
if (it > 0)                best = Math.min(best, q - v.get(it - 1));
if (it + 1 < v.size())     best = Math.min(best, v.get(it + 1) - q);
// Because we build the list in index order, it's sorted for free — never sort it again.
```

---

## 5. Triple counting — fix the MIDDLE, split into left and right

Counting triples `i < j < k` with a relation is never three nested loops. **Fix j**, keep a
count map of everything left of j and everything right of j, and multiply.

```java
// LC 3583 Count Special Triplets — i<j<k with nums[i] == 2*nums[j] and nums[k] == 2*nums[j].
int specialTriplets(int[] nums) {
    final long MOD = 1_000_000_007L;
    Map<Integer,Long> left = new HashMap<>(), right = new HashMap<>();
    for (int x : nums) right.merge(x, 1L, Long::sum);    // start: everything is to the right
    long ans = 0;
    for (int j = 0; j < nums.length; j++) {
        right.merge(nums[j], -1L, Long::sum);            // nums[j] is no longer "right"
        long target = 2L * nums[j];
        if (target <= Integer.MAX_VALUE) {
            Long l = left.get((int) target), r = right.get((int) target);
            if (l != null && r != null)
                ans = (ans + l % MOD * (r % MOD)) % MOD;
        }
        left.merge(nums[j], 1L, Long::sum);              // now it becomes "left"
    }
    return (int) ans;
}
// The invariant to state out loud: "left holds [0..j-1], right holds [j+1..n-1]".
// Decrement BEFORE the query, increment AFTER — otherwise j counts itself.
// Guard: mod, long product, and 2*nums[j] overflow if values reach 1e9.
```

```java
// LC 923 3Sum With Multiplicity — count triples summing to target, with multiplicity.
int threeSumMulti(int[] arr, int target) {
    final long MOD = 1_000_000_007L;
    // Values are ≤ 100, so a 101-slot counting array replaces the map entirely.
    long[] cnt = new long[101];
    for (int x : arr) cnt[x]++;
    long ans = 0;
    for (int i = 0; i <= 100; i++)
        for (int j = i; j <= 100; j++) {
            int k = target - i - j;
            if (k < j || k > 100) continue;              // enforce i <= j <= k
            if (i == j && j == k)      ans += cnt[i] * (cnt[i]-1) * (cnt[i]-2) / 6;
            else if (i == j)           ans += cnt[i] * (cnt[i]-1) / 2 * cnt[k];
            else if (j == k)           ans += cnt[i] * cnt[j] * (cnt[j]-1) / 2;
            else                       ans += cnt[i] * cnt[j] * cnt[k];
            ans %= MOD;
        }
    return (int) ans;
}
// THE lesson: when the VALUE RANGE is small, iterate over values, not indices — and then
// the only difficulty is the combinatorics of the equal cases. Enumerate i<=j<=k to make
// each multiset counted once; handle the 4 equality patterns explicitly.
```

Related: 2094 Finding 3-Digit Even Numbers (counts of digits, try all 100–999 and check
feasibility against the count array — value-space enumeration again), and 963 Minimum Area
Rectangle II, which is pair-counting on a derived key: fix a diagonal, key it by
`(center, length)`, and every two diagonals sharing a key form a rectangle (toolkit 06 §5).

---

## 6. Maximum XOR — bitwise greedy with a prefix hash set

```java
// LC 421 Maximum XOR of Two Numbers in an Array — O(32n), no trie needed.
int findMaximumXOR(int[] nums) {
    int ans = 0, mask = 0;
    for (int bit = 31; bit >= 0; bit--) {
        mask |= 1 << bit;                       // consider only the top bits so far
        Set<Integer> prefixes = new HashSet<>();
        for (int x : nums) prefixes.add(x & mask);
        int candidate = ans | 1 << bit;         // GREEDY: try to set this bit
        // a ^ b == candidate  ⟺  a ^ candidate == b, so look for a partner.
        for (int p : prefixes)
            if (prefixes.contains(p ^ candidate)) { ans = candidate; break; }
    }
    return ans;
}
// Why greedy is correct: a higher bit outweighs every lower bit combined, so if the bit is
// achievable we must take it. The complement trick (a^b=c ⟺ a^c=b) is what makes the check
// a hash lookup instead of a pair scan.
// The alternative is a BINARY TRIE (toolkit 10 §3): insert each number bit-by-bit, then walk
// each number preferring the opposite bit. Same O(32n); mention both, code whichever you
// trust. Trie generalizes to "max XOR with a constraint" (1707).
```

---

## 7. Two-array / two-object comparison problems

```java
// LC 2657 Prefix Common Array — how many values appear in BOTH prefixes.
int[] findThePrefixCommonArray(int[] A, int[] B) {
    // Values are a permutation of 1..n, n ≤ 50 → two bitmasks in a long.
    long ma = 0, mb = 0;
    int[] ans = new int[A.length];
    for (int i = 0; i < A.length; i++) {
        ma |= 1L << A[i];
        mb |= 1L << B[i];
        ans[i] = Long.bitCount(ma & mb);   // intersection size in O(1)
    }
    return ans;
}
// Counting-array alternative: cnt[v]++ for both arrays; when cnt[v] hits 2, ans++ (running).
// Say the mask version when n ≤ 64; say the counting version otherwise.
```

| Problem | Shape |
|---|---|
| 3043 Longest Common Prefix of Two Arrays | insert **all prefixes** of every number of arr1 into a set (as integers, by repeated /10), then for each number of arr2 shrink until found |
| 1160 Words Formed by Characters | per-word count vs available count, all 26 must fit |
| 383 Ransom Note | same, single pair |
| 1189 Maximum Number of Balloons | `min` over required letters of `have/need` (note the 2 l's and 2 o's) |
| 2840 Strings Equal With Operations II | swaps at distance 2 → compare **sorted even-index** and **sorted odd-index** multisets |
| 1657 Determine if Two Strings Are Close | same letter SET, and same **multiset of frequencies** |
| 299 Bulls and Cows | bulls in one pass; cows from `min(cntS[d], cntG[d])` summed minus bulls |
| 1832 Pangram | 26-bit mask |

```java
// LC 1657 Determine if Two Strings Are Close — two independent invariants.
boolean closeStrings(String w1, String w2) {
    if (w1.length() != w2.length()) return false;
    int[] a = new int[26], b = new int[26];
    for (char c : w1.toCharArray()) a[c - 'a']++;
    for (char c : w2.toCharArray()) b[c - 'a']++;
    for (int i = 0; i < 26; i++)
        if ((a[i] > 0) != (b[i] > 0)) return false;   // op2 permutes letters but can't
                                                      // CREATE or DESTROY a letter type
    Arrays.sort(a);
    Arrays.sort(b);
    return Arrays.equals(a, b);                       // op1 swaps two letters' counts, so
                                                      // only the MULTISET of counts matters
}
// Deriving the two invariants from the two allowed operations is the interview; the code is
// trivial once you say "op1 preserves the multiset of counts, op2 preserves the letter set".
```

---

## Edge-case quick list for this toolkit

- **Ask before insert** — prevents self-pairing and enforces `i < j`.
- **k == 0** is always its own branch in k-diff problems (needs count ≥ 2).
- **Zeros** break `x ↔ 2x` matching (0's partner is 0) — sort first, consume in order.
- **Only look one direction** (`v + k`, not both) when counting unordered pairs once.
- **`long`** for pair counts (n=1e5 ⇒ 5e9), products, and packed keys.
- Triples: decrement `right` **before** the query, increment `left` **after**.
- Small value range (≤ 100/1000)? Iterate over VALUES with a counting array, not indices.
- Index lists built in scan order are already sorted — binary search them directly.
