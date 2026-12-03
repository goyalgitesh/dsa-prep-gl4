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

```python
# LC 1 Two Sum — return indices of the pair summing to target.
def twoSum(nums: list[int], target: int) -> list[int]:
    seen = {}                                  # value -> its index
    for i in range(len(nums)):
        need = target - nums[i]
        if need in seen:
            return [seen[need], i]             # ASK first...
        seen[nums[i]] = i                      # ...THEN insert
    return []
# Why the order matters: with target = 6 and nums = [3,2,4], inserting first would let
# index 0 pair with ITSELF (3+3=6). Asking first makes that impossible — no special case.
# Duplicates: [3,3], target 6 works because index 0 is in the map when i = 1.
```

**Variants on your list that are this exact code:**

| Problem | Change |
|---|---|
| 653 Two Sum IV — BST | traverse (any order) and run the same set logic; O(n) time, O(n) space. The O(h)-space alternative: inorder into a sorted stream + two pointers |
| 1 with a **sorted** input (167) | two pointers instead — O(1) space. Say this if the input is sorted |
| 2540 Minimum Common Value | both sorted → two pointers; unsorted → set of one, scan the other |
| 349 Intersection | `set(nums1)`, scan nums2, collect if present (dedupe via a result set) |
| 350 Intersection II (multiplicity) | **count** map of the smaller array; decrement on match, erase at 0 |
| 2956 Common Elements Between Arrays | two sets, count membership both directions |
| 2215 Difference of Two Arrays | two sets, set-difference each way |

```python
from collections import Counter

# LC 350 — multiplicity matters, so it's a COUNT map, not a set.
def intersect(a: list[int], b: list[int]) -> list[int]:
    if len(a) > len(b):
        return intersect(b, a)                 # hash the SMALLER one: O(min) space
    cnt = Counter(a)
    res = []
    for x in b:
        if cnt.get(x, 0) > 0:
            res.append(x)
            cnt[x] -= 1
    return res
# Follow-up they always ask: "what if the arrays are sorted / on disk?" → two pointers,
# O(1) extra space, streamable. Have that answer ready.
```

---

## 2. COUNTING pairs — `ans += cnt[key]++`

When the question is *how many* pairs (not *which*), the entire solution is one line inside
the loop. The idiom relies on post-increment: add the number of earlier partners, then record
yourself.

```python
from collections import defaultdict

# LC 1512 Number of Good Pairs — count i<j with nums[i]==nums[j].
def numIdenticalPairs(nums: list[int]) -> int:
    cnt = defaultdict(int)
    ans = 0
    for x in nums:
        ans += cnt[x]                          # partners = how many equal values came before
        cnt[x] += 1                            # (C++ did both in one step: cnt[x]++)
    return ans
# Equivalent closed form: sum over values of C(f,2) = f*(f-1)/2. Both are fine; the
# streaming version generalizes to "pairs with property P" where P isn't equality.
```

**The generalization — transform, then count equality.** Most "count pairs" problems on your
list are an algebra step followed by this exact loop:

| Problem | The algebra | Key to count |
|---|---|---|
| 2364 Count Number of Bad Pairs | bad = total − good; good means `j − i == nums[j] − nums[i]` | `i − nums[i]`; ans = C(n,2) − Σ C(f,2) |
| 2001 Interchangeable Rectangles | `w1/h1 == w2/h2` | reduced ratio `(w/g, h/g)` used as a tuple key |
| 1128 / equal-domino style | unordered pair equality | `(min(a,b), max(a,b))` packed |
| 2748 Beautiful Pairs (gcd of first/last digit) | 9×9 digit classes | count matrix over (firstDigit, lastDigit) |
| 3583 Count Special Triplets | `nums[i] == 2·nums[j]` on both sides of j | left count map + right count map (see §5) |
| 1885-style "pairs summing to a power of 2" | for each x, try every `2^k − x` | sum `cnt[2^k − x]` over the ~31 candidate keys |

```python
from collections import defaultdict

# LC 2364 Bad Pairs — the reframe is the whole problem.
def countBadPairs(nums: list[int]) -> int:
    # good pair: j - i == nums[j] - nums[i]  ⟺  i - nums[i] == j - nums[j]
    # So group by the invariant i - nums[i]; every within-group pair is GOOD.
    cnt = defaultdict(int)
    n, good = len(nums), 0
    for i in range(n):
        good += cnt[i - nums[i]]
        cnt[i - nums[i]] += 1
    return n * (n - 1) // 2 - good             # total pairs minus good
# Trap (C++): `long long` everywhere — n = 1e5 gives ~5e9 total pairs, which overflows int.
# Python ints never overflow, so this trap does not exist here.
# The reframe "move all i-terms to one side" is the single most reusable trick here.
```

---

## 3. k-diff pairs and multiplicative partners

```python
from collections import Counter

# LC 532 K-diff Pairs — count DISTINCT pairs (a,b) with |a−b| == k.
def findPairs(nums: list[int], k: int) -> int:
    cnt = Counter(nums)
    ans = 0
    for v, c in cnt.items():
        if k == 0:
            if c >= 2:                         # k=0: the value pairs with ITSELF,
                ans += 1                       #      needs 2+ copies, counts once
        elif (v + k) in cnt:                   # k>0: only look UP to avoid double count
            ans += 1
    return ans
# Two traps in one problem: (1) k == 0 is a separate branch; (2) scanning only v+k
# (not v−k) is what makes each unordered pair counted exactly once.
```

```python
from collections import Counter

# LC 2007 Find Original Array From Doubled Array — pair each x with 2x.
def findOriginalArray(changed: list[int]) -> list[int]:
    n = len(changed)
    if n % 2:
        return []                              # odd length is impossible
    changed.sort()                             # ascending: smallest unmatched is
                                               # always an ORIGINAL, never a double
    cnt = Counter(changed)
    res = []
    for x in changed:
        if cnt[x] == 0:
            continue                           # already consumed as someone's double
        cnt[x] -= 1
        if cnt.get(2 * x, 0) == 0:
            return []                          # no partner → invalid
        cnt[2 * x] -= 1
        res.append(x)
    return res
# Why sorting is mandatory: greedy matching only works from the smallest element. And 0 is
# the classic killer — 0's double is 0, so zeros must pair among themselves (even count).
# Sorting + "consume x then 2x" handles zeros automatically; an unsorted greedy does not.
```

**Same skeleton, other problems:** 3020 Maximum Elements in a Subset (`x, 2x, 4x, …` chains —
walk from each x while `cnt[2x]` exists, allow the `[x,x]` special case), 1346 Double Exists,
2150 Lonely Numbers (keep `v` iff `cnt[v]==1 && !cnt[v±1]`), 594 Longest Harmonious Subsequence
(`cnt[v] + cnt[v+1]` maximized), 1296 / 846 (ordered greedy — toolkit 07 §3).

---

## 4. Best-so-far instead of count — when the answer is a value, not a tally

Swap the map's value from "count" to "the best I could pair with", and the same skeleton
solves optimization problems.

```python
# LC 3026 Maximum Good Subarray Sum — subarray whose endpoints differ by EXACTLY k.
# Role 4 (complement) fused with role 5 (prefix sums).
def maximumSubarraySum(nums: list[int], k: int) -> int:
    n = len(nums)
    # best[v] = the MINIMUM prefix-sum value strictly BEFORE some occurrence of v.
    # Subtracting a minimum prefix maximizes the resulting subarray sum.
    best = {}
    prefix, ans = 0, float('-inf')
    for j in range(n):
        before = prefix                        # prefix sum BEFORE nums[j]
        prefix += nums[j]                      # now prefix = sum of [0..j]
        for cand in (nums[j] - k, nums[j] + k):
            if cand in best:
                ans = max(ans, prefix - best[cand])
        if nums[j] not in best or before < best[nums[j]]:
            best[nums[j]] = before
    return 0 if ans == float('-inf') else ans
# The two ideas to carry away:
#  1. "value at endpoint" problems key the map by VALUE and store a PREFIX-SUM extremum.
#  2. Store the prefix BEFORE the element, so the found subarray includes both endpoints.
# Guard: Python ints don't overflow (sums to 1e14 are fine); return 0 when no good subarray exists.
```

Same shape: 3488 Closest Equal Element Queries (map value → **sorted list of indices**,
then binary-search the nearest, with circular wraparound), 3741 Minimum Distance Between Three
Equal Elements (per-value index list, slide a 3-window over it), 2615 Sum of Distances
(per-value index list + prefix sums of those indices), 3761 Mirror Pairs (per-value indices,
compare against the mirrored index).

```python
from bisect import bisect_left
from collections import defaultdict

# LC 3488-style pattern: value -> all its indices, then binary search.
pos = defaultdict(list)
for i in range(n):
    pos[nums[i]].append(i)                     # indices are ASCENDING by construction
# query index q of value v: nearest other occurrence
v = pos[nums[q]]
i = bisect_left(v, q)                          # v[i] == q
best = float('inf')
if i > 0:
    best = min(best, q - v[i - 1])
if i + 1 < len(v):
    best = min(best, v[i + 1] - q)
# Because we build the list in index order, it's sorted for free — never sort it again.
```

---

## 5. Triple counting — fix the MIDDLE, split into left and right

Counting triples `i < j < k` with a relation is never three nested loops. **Fix j**, keep a
count map of everything left of j and everything right of j, and multiply.

```python
from collections import Counter

# LC 3583 Count Special Triplets — i<j<k with nums[i] == 2*nums[j] and nums[k] == 2*nums[j].
def specialTriplets(nums: list[int]) -> int:
    MOD = 10**9 + 7
    left = Counter()
    right = Counter(nums)                      # start: everything is to the right
    ans = 0
    for j in range(len(nums)):
        right[nums[j]] -= 1                    # nums[j] is no longer "right"
        target = 2 * nums[j]                   # Python ints: no 2*nums[j] overflow
        l, r = left.get(target, 0), right.get(target, 0)
        ans = (ans + l % MOD * (r % MOD)) % MOD
        left[nums[j]] += 1                     # now it becomes "left"
    return ans
# The invariant to state out loud: "left holds [0..j-1], right holds [j+1..n-1]".
# Decrement BEFORE the query, increment AFTER — otherwise j counts itself.
# Guard: mod; Python ints need no long long product or 2*nums[j] overflow check.
```

```python
# LC 923 3Sum With Multiplicity — count triples summing to target, with multiplicity.
def threeSumMulti(arr: list[int], target: int) -> int:
    MOD = 10**9 + 7
    # Values are ≤ 100, so a 101-slot counting array replaces the map entirely.
    cnt = [0] * 101
    for x in arr:
        cnt[x] += 1
    ans = 0
    for i in range(101):
        for j in range(i, 101):
            k = target - i - j
            if k < j or k > 100:
                continue                       # enforce i <= j <= k
            if i == j == k:
                ans += cnt[i] * (cnt[i] - 1) * (cnt[i] - 2) // 6
            elif i == j:
                ans += cnt[i] * (cnt[i] - 1) // 2 * cnt[k]
            elif j == k:
                ans += cnt[i] * cnt[j] * (cnt[j] - 1) // 2
            else:
                ans += cnt[i] * cnt[j] * cnt[k]
            ans %= MOD
    return ans
# THE lesson: when the VALUE RANGE is small, iterate over values, not indices — and then
# the only difficulty is the combinatorics of the equal cases. Enumerate i<=j<=k to make
# each multiset counted once; handle the 4 equality patterns explicitly.
```

Related: 2094 Finding 3-Digit Even Numbers (counts of digits, try all 100–999 and check
feasibility against the count array — value-space enumeration again), and 963 Minimum Area
Rectangle II, which is pair-counting on a derived key: fix a diagonal, key it by
`(center, length)`, and every two diagonals sharing a key form a rectangle (toolkit 06 §5).

---

## 6. Maximum XOR — bitwise greedy with a prefix hash set

```python
# LC 421 Maximum XOR of Two Numbers in an Array — O(32n), no trie needed.
def findMaximumXOR(nums: list[int]) -> int:
    ans, mask = 0, 0
    for bit in range(31, -1, -1):
        mask |= 1 << bit                        # consider only the top bits so far
        prefixes = {x & mask for x in nums}
        candidate = ans | 1 << bit              # GREEDY: try to set this bit
        # a ^ b == candidate  ⟺  a ^ candidate == b, so look for a partner.
        for p in prefixes:
            if (p ^ candidate) in prefixes:
                ans = candidate
                break
    return ans
# Why greedy is correct: a higher bit outweighs every lower bit combined, so if the bit is
# achievable we must take it. The complement trick (a^b=c ⟺ a^c=b) is what makes the check
# a hash lookup instead of a pair scan.
# The alternative is a BINARY TRIE (toolkit 10 §3): insert each number bit-by-bit, then walk
# each number preferring the opposite bit. Same O(32n); mention both, code whichever you
# trust. Trie generalizes to "max XOR with a constraint" (1707).
```

---

## 7. Two-array / two-object comparison problems

```python
# LC 2657 Prefix Common Array — how many values appear in BOTH prefixes.
def findThePrefixCommonArray(A: list[int], B: list[int]) -> list[int]:
    # Values are a permutation of 1..n, n ≤ 50 → two bitmasks (Python int, any width).
    ma = mb = 0
    ans = []
    for i in range(len(A)):
        ma |= 1 << A[i]
        mb |= 1 << B[i]
        ans.append((ma & mb).bit_count())       # intersection size (Python 3.10+)
    return ans
# Counting-array alternative: cnt[v]++ for both arrays; when cnt[v] hits 2, ans++ (running).
# Say the mask version when n ≤ 64; say the counting version otherwise.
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

```python
# LC 1657 Determine if Two Strings Are Close — two independent invariants.
def closeStrings(w1: str, w2: str) -> bool:
    if len(w1) != len(w2):
        return False
    a, b = [0] * 26, [0] * 26
    for c in w1:
        a[ord(c) - ord('a')] += 1
    for c in w2:
        b[ord(c) - ord('a')] += 1
    for i in range(26):
        if (a[i] > 0) != (b[i] > 0):
            return False                        # op2 permutes letters but can't
                                                # CREATE or DESTROY a letter type
    a.sort()
    b.sort()
    return a == b                               # op1 swaps two letters' counts, so
                                                # only the MULTISET of counts matters
# Deriving the two invariants from the two allowed operations is the interview; the code is
# trivial once you say "op1 preserves the multiset of counts, op2 preserves the letter set".
```

---

## Edge-case quick list for this toolkit

- **Ask before insert** — prevents self-pairing and enforces `i < j`.
- **k == 0** is always its own branch in k-diff problems (needs count ≥ 2).
- **Zeros** break `x ↔ 2x` matching (0's partner is 0) — sort first, consume in order.
- **Only look one direction** (`v + k`, not both) when counting unordered pairs once.
- **Overflow is not a concern in Python** (arbitrary-precision `int`) for pair counts (n=1e5 ⇒ 5e9), products, and packed keys — but still apply `% MOD` when asked.
- Triples: decrement `right` **before** the query, increment `left` **after**.
- Small value range (≤ 100/1000)? Iterate over VALUES with a counting array, not indices.
- Index lists built in scan order are already sorted — binary search them directly.
