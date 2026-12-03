# Day 25 (Sat Sep 5) — MOCK DAY + Advanced Gaps — 8 problems + drill

**This is the last day. Treat it as four real interviews, not a study session.**

| Slot | Time | What | Rules |
|---|---|---|---|
| Mock A | 09:00–09:45 | LC 843 Guess the Word | strict timer, **no notes**, talk out loud |
| break | 09:45–10:00 | — | write down what you fumbled, don't look anything up |
| Mock A2 | 10:00–10:45 | LC 407 Trapping Rain Water II | same |
| Mock B | 11:00–11:45 | LC 315 Count of Smaller Numbers After Self | same |
| Mock B2 | 12:00–12:45 | LC 214 Shortest Palindrome | same |
| Afternoon | 14:00–16:00 | 4 gap fillers (528, 421, 975, 1044) | notes allowed, 30 min each |
| Drill | 16:00–16:45 | 20-problem rapid recognition, 2 min each, **verbal only** | answer key at the very bottom |
| Close | 16:45–17:30 | AGAIN-pile clearance from `PROGRESS.md` | re-derive from memory |

**The rule for the four mocks:** if you have not stated the approach and its complexity
by minute 12, stop designing and start coding whatever you have — an implemented O(n²)
beats an unimplemented O(n log n) in every real loop. Log the minute at which you
started typing.

---

### 45-min SIM

## LC 843 — Guess the Word

**Recognize (target <2 min):**
An **interactive** problem with a hard budget (10 guesses over 100+ candidates), and the
only feedback is a match count → **elimination search with a minimax guess choice**.
Cue: you cannot enumerate — you must *shrink the candidate set as fast as possible per
guess*, and each guess partitions the remaining candidates into buckets by score.

**The key realization to say out loud:** every guess returns a score `s ∈ [0,6]`, and
after hearing `s` the only possible secrets are the candidates that would *also* score
`s` against your guess. So a guess is exactly a partition of the candidate set into 7
buckets, and the guess you want is the one whose **largest bucket is smallest** — that
is the worst case you are forced into. This is minimax against an adversarial judge, and
it is the practical heuristic that makes the problem pass:

> **Pick the candidate that minimizes the size of its largest same-score bucket.**

**Why guess from *inside* the candidate set:** it costs nothing (any guess is legal) and
it buys a chance of scoring 6 immediately. A random guess also works on average, but
against a judge that may pick adversarially, minimax is the answer they want to hear.

**Plan (say aloud before coding):**
- `candidates = words`.
- Up to 10 rounds: `guess = pickGuess(candidates)`; `score = master.guess(guess)`; if
  `score == 6` return; else keep only candidates whose `match(w, guess) == score`.
- `pickGuess`: for each candidate `g`, bucket all candidates by `match(g, w)`, take the
  max bucket size over scores `0..5` (score 6 means solved, so it is not a "worst
  case"), and keep the `g` with the smallest such max.
- Complexity: `pickGuess` is **O(m² · 6)** for `m` candidates, over ≤ 10 rounds → about
  10 · 100² · 6 ≈ 600K character comparisons, trivially fast. Space O(m).
- Note the expected number of rounds: each guess typically cuts the set by ~5–10×, so 5
  rounds is typical and 10 is a generous budget.

**Edge cases to state:**
- All words are 6 characters and the secret **is** in the list (state that you rely on
  this).
- Duplicate words in the list — harmless; they end up in the same bucket.
- A score of 0 is highly informative (it eliminates every word sharing any position) —
  the bucket filter handles it with no special case.
- Candidate set becomes empty → would mean the judge is inconsistent; guard the loop
  (`!candidates.empty()`) so you never index `[0]` of an empty vector.
- Do not call `master.guess` more than 10 times: the loop bound is a hard constraint,
  not an optimization.
- **Never** call `master.guess` twice with the same word — wasted budget; guessing from
  the shrinking candidate set makes that impossible automatically (the guess always
  scores < 6 and is then filtered out or kept only if consistent).

**C++ reference:**

```cpp
/**
 * // This is the Master's API interface.
 * class Master {
 *   public:
 *     int guess(string word);
 * };
 */
class Solution {
public:
    void findSecretWord(vector<string>& words, Master& master) {
        vector<string> candidates = words;

        for (int round = 0; round < 10 && !candidates.empty(); ++round) {
            const string guess = pickGuess(candidates);
            const int score = master.guess(guess);
            if (score == 6) return;                      // solved

            // Only words that would produce the SAME score can still be the secret.
            vector<string> next;
            next.reserve(candidates.size());
            for (const string& w : candidates)
                if (match(w, guess) == score) next.push_back(w);
            candidates.swap(next);
        }
    }

private:
    static int match(const string& a, const string& b) {
        int c = 0;
        for (int i = 0; i < 6; ++i) if (a[i] == b[i]) ++c;
        return c;
    }

    // MINIMAX: a guess partitions the candidates into buckets by score. The bucket we
    // land in is the new candidate set, so choose the guess whose LARGEST bucket is
    // smallest — i.e. minimize the worst case an adversarial judge can hand us.
    static string pickGuess(const vector<string>& cand) {
        string best = cand[0];
        int bestWorst = INT_MAX;

        for (const string& g : cand) {
            int bucket[7] = {0};
            for (const string& w : cand) ++bucket[match(g, w)];

            int worst = 0;
            for (int s = 0; s < 6; ++s) worst = max(worst, bucket[s]);  // s==6 ⇒ solved
            if (worst < bestWorst) { bestWorst = worst; best = g; }
        }
        return best;
    }
};
```

**Dry run:** `words = ["acckzz","ccbazz","eiowzz","abcbzz"]`, secret `"acckzz"`.

Round 0 — bucket every candidate against every other:
- `g = "acckzz"`: matches → self 6, `"ccbazz"` 3 (positions 4,5 plus… compute: a/c✗,
  c/c✓, c/b✗, k/a✗, z/z✓, z/z✓ = 3), `"eiowzz"` 2, `"abcbzz"` 3 → buckets: {2:1, 3:2,
  6:1} → worst over 0..5 = **2**.
- `g = "ccbazz"`: vs self 6, vs `"acckzz"` 3, vs `"eiowzz"` 2, vs `"abcbzz"` 3 → worst
  = 2.
- Ties are broken by first-seen → guess `"acckzz"` → `master.guess` returns **6** →
  return immediately. ✔

Second trace (secret `"abcbzz"`): guess `"acckzz"` scores 3 → keep only candidates
scoring 3 against it: `"ccbazz"` (3) and `"abcbzz"` (3) → 2 candidates. Round 1 buckets
those two: `"ccbazz"` vs `"abcbzz"` = c/a✗, c/b✗, b/c✗, a/b✗, z/z✓, z/z✓ = 2 → both
have worst = 1 → guess `"ccbazz"`, score 2 → filter keeps `"abcbzz"` → round 2 guesses
it → 6. **3 guesses, budget 10.** ✔

**Post-mortem:** did you name it as minimax/elimination within 2 minutes? did you state
the bucket-partition framing *before* coding? did you handle the empty-candidate guard?

**Unlocks:** the interactive-elimination family (Mastermind, "guess the number with
higher/lower" → binary search, LC 374/375). The transferable habit: **when feedback
partitions the search space, choose the query that minimizes the worst-case partition.**

---

### 45-min SIM

## LC 407 — Trapping Rain Water II

**Recognize (target <2 min):**
2-D version of Day 4's LC 42 → the 1-D two-pointer **does not generalize** (water can
escape diagonally around a wall, so no row/column is independent). The right structure
is a **min-heap flood from the boundary**, i.e. Dijkstra where the "distance" is the
water level.

**The insight — say this before any code, it is the whole problem:**

> Water at any interior cell escapes through the *lowest* point on some path to the
> border. Process the border cells in a **min-heap by height**: the smallest boundary
> height `h` currently in the heap is the lowest wall of the whole unprocessed region, so
> any neighbour with height `nh < h` must fill up to exactly `h` (it cannot leak
> anywhere lower — everything lower has already been processed). Push the neighbour back
> with an effective height of `max(h, nh)`: once flooded, the water surface becomes the
> new wall.

That "`max(h, nh)`" is the line that carries the algorithm, and the reason the min-heap
(not a max-heap, not a queue) is correct.

**Plan (say aloud before coding):**
- If `m < 3 || n < 3`, return 0 (no interior).
- Push all border cells into a min-heap of `(height, row, col)`, mark them visited.
- Pop the smallest `(h, i, j)`. For each unvisited neighbour: mark visited,
  `water += max(0, h - nh)`, push `(max(h, nh), ni, nj)`.
- Complexity: **O(m·n·log(m·n))** time, **O(m·n)** space.
- Why visited-on-push (not on pop): pushing a cell twice with different heights would
  double-count its water. Mark it the moment it enters the heap. **State this** — it is
  the classic bug.

**Edge cases to state:**
- Any dimension `< 3` → 0.
- A completely flat map → 0.
- A single interior basin → the obvious case; verify by hand.
- A basin open to the border through a low channel → must trap **nothing** beyond the
  channel height. This is the case that kills the naive `min(rowMax, colMax)` approach —
  mention that you rejected it and why.
- Heights of 0, and equal heights everywhere on the border.
- Overflow: total water can exceed `int`? At LC bounds (200×200, heights ≤ 2·10⁴) the max
  is ~8·10⁸ — fits `int` but close; say you'd use `long long` if bounds grew.

**C++ reference:**

```cpp
class Solution {
public:
    int trapRainWater(vector<vector<int>>& heightMap) {
        const int m = heightMap.size();
        if (m < 3) return 0;
        const int n = heightMap[0].size();
        if (n < 3) return 0;                       // no interior cell exists

        using Cell = tuple<int, int, int>;         // (effective height, row, col)
        priority_queue<Cell, vector<Cell>, greater<Cell>> pq;   // MIN-heap
        vector<vector<char>> vis(m, vector<char>(n, 0));

        // seed with the whole border: water escapes there, so it holds nothing
        for (int i = 0; i < m; ++i)
            for (int j = 0; j < n; ++j)
                if (i == 0 || i == m - 1 || j == 0 || j == n - 1) {
                    pq.emplace(heightMap[i][j], i, j);
                    vis[i][j] = 1;                 // mark on PUSH, not on pop
                }

        static const int di[4] = {1, -1, 0, 0};
        static const int dj[4] = {0, 0, 1, -1};
        int water = 0;

        while (!pq.empty()) {
            auto [h, i, j] = pq.top(); pq.pop();   // lowest wall of the frontier
            for (int d = 0; d < 4; ++d) {
                const int ni = i + di[d], nj = j + dj[d];
                if (ni < 0 || ni >= m || nj < 0 || nj >= n || vis[ni][nj]) continue;
                vis[ni][nj] = 1;

                const int nh = heightMap[ni][nj];
                water += max(0, h - nh);           // fills up to the frontier minimum
                pq.emplace(max(h, nh), ni, nj);    // the water surface IS the new wall
            }
        }
        return water;
    }
};
```

**Dry run.** Do the *minimal* case first — this is the disciplined interview move, and
say so out loud: "let me verify the invariant on the smallest map that has an interior."

`[[5,5,5],[5,1,5],[5,5,5]]`. The border seeds the heap with eight cells of height 5. The
first pop is some `(5, i, j)`; its only unvisited neighbour is `(1,1)` with `nh = 1` →
`water += max(0, 5 - 1) = 4`, and it is pushed back as `(max(5,1), 1, 1) = (5,1,1)` — the
water surface is now a wall of height 5. Every later pop finds no unvisited neighbour.
Answer **4**, which matches the hand computation (a 1-deep hole under a 5-high rim holds
4 units). ✔

Now the LC example, `[[1,4,3,1,3,2],[3,2,1,3,2,4],[2,3,3,2,3,1]]` → expected **4**. The
interior is row 1, columns 1–4: heights `2, 1, 3, 2`. The border pops in increasing order
(the two 1s first), so the low interior cells are reached while the frontier level is
still low and trap nothing; the water accrues only when the frontier minimum rises above a
neighbour — `(1,1)=2` traps 1 under the `3` at `(1,0)`, `(1,2)=1` fills to 2 then higher as
its neighbourhood floods, and `(1,4)=2` traps 1. Total 4. ✔ **Do not** hand-trace all 18
pops in a live interview — verify the invariant on the 3×3, then argue the general case.

**Post-mortem:** did you explain *why* the 1-D two-pointer fails? did you say
`max(h, nh)` and *why*? did you mark visited on push?

**Unlocks:** the "Dijkstra where the cost is a bottleneck, not a sum" family — LC 778
Swim in Rising Water, LC 1631 Path With Minimum Effort (Day 11), LC 2812. All four share
the shape: a min-heap ordered by *the worst step so far*.

---

### 45-min SIM

## LC 315 — Count of Smaller Numbers After Self

**Recognize (target <2 min):**
"For each `i`, how many `j > i` have `nums[j] < nums[i]`" → **counting inversions**.
Three standard machines: **merge sort with a counter** (write this one), a **BIT/Fenwick
over compressed values** (sketch it), or a balanced BST / order-statistic tree. Cue:
"count pairs with an order relation across positions" is always one of those three.

**Plan (say aloud before coding) — merge sort, and be precise about *where* the count
happens:**
- Sort **indices**, not values, so you can attribute counts back to original positions.
- In the merge of the two sorted halves, when you take an element from the **right**
  half, increment a running counter `movedFromRight`. When you take an element from the
  **left** half, add the current `movedFromRight` to `count[thatIndex]` — those are
  exactly the right-half elements that are smaller than it *and* appear after it.
- Use **strict `<`** when deciding to take from the right, so equal elements are taken
  from the left first (stability) and equals are **not** counted as smaller. This one
  comparison is the whole correctness of the problem.
- Don't forget: the drain loop for the remaining left elements must **also** add
  `movedFromRight`.
- Complexity: **O(n log n)** time, **O(n)** space.

**Edge cases to state:**
- `n == 0` → `[]`; `n == 1` → `[0]`.
- All equal → all zeros (this is the test for the strict `<`).
- Strictly descending → `[n-1, n-2, …, 0]`. Strictly ascending → all zeros. Memorize
  both as instant self-checks.
- Negative numbers and `INT_MIN` → fine for merge sort; for the BIT version you must
  **coordinate-compress** first, which is exactly why the BIT needs an extra step.
- Duplicates in the BIT version: query `count of values < nums[i]` using
  `prefixSum(rank(nums[i]) - 1)`, not `rank`, or you count equals.

**C++ reference (merge sort, full):**

```cpp
class Solution {
public:
    vector<int> countSmaller(vector<int>& nums) {
        const int n = nums.size();
        vector<int> count(n, 0), idx(n), tmp(n);
        for (int i = 0; i < n; ++i) idx[i] = i;      // sort INDICES, keep attribution
        if (n) sortCount(nums, idx, tmp, count, 0, n - 1);
        return count;
    }

private:
    void sortCount(const vector<int>& a, vector<int>& idx, vector<int>& tmp,
                   vector<int>& count, int lo, int hi) {
        if (lo >= hi) return;
        const int mid = lo + (hi - lo) / 2;
        sortCount(a, idx, tmp, count, lo, mid);
        sortCount(a, idx, tmp, count, mid + 1, hi);

        int i = lo, j = mid + 1, k = lo;
        int movedFromRight = 0;   // right-half elements already emitted = smaller AND later

        while (i <= mid && j <= hi) {
            if (a[idx[j]] < a[idx[i]]) {          // STRICT < : equals stay on the left
                ++movedFromRight;
                tmp[k++] = idx[j++];
            } else {
                count[idx[i]] += movedFromRight;  // credit the left element here
                tmp[k++] = idx[i++];
            }
        }
        while (i <= mid) {                        // drain left: still credit them!
            count[idx[i]] += movedFromRight;
            tmp[k++] = idx[i++];
        }
        while (j <= hi) tmp[k++] = idx[j++];

        for (int t = lo; t <= hi; ++t) idx[t] = tmp[t];
    }
};
```

**Dry run:** `nums = [5,2,6,1]` (expected `[2,1,1,0]`).

Split `[5,2]` and `[6,1]` (as indices `[0,1]`, `[2,3]`).
- Merge `[0]` (5) with `[1]` (2): `a[1]=2 < a[0]=5` → take right, `movedFromRight = 1`;
  drain left → `count[0] += 1` → `count = [1,0,0,0]`. Sorted indices `[1,0]` (values
  2,5).
- Merge `[2]` (6) with `[3]` (1): `1 < 6` → take right, `moved = 1`; drain →
  `count[2] += 1` → `count = [1,0,1,0]`. Sorted `[3,2]` (values 1,6).
- Merge `[1,0]` (2,5) with `[3,2]` (1,6): `a[3]=1 < a[1]=2` → take right, `moved = 1`.
  Next: `a[2]=6 < a[1]=2`? no → take left, `count[1] += 1` → `count = [1,1,1,0]`. Next:
  `a[2]=6 < a[0]=5`? no → take left, `count[0] += 1` → `count = [2,1,1,0]`. Left
  exhausted; drain right.

→ **`[2,1,1,0]`** ✔

Equal-values check: `[2,2,2]` → every comparison `a[right] < a[left]` is false, so
`movedFromRight` stays 0 → `[0,0,0]` ✔ (this is the assertion for strict `<`).

**BIT alternative (sketch it out loud, code it only if time remains):**

```cpp
// 1) coordinate-compress: sorted unique values → rank 1..K
// 2) walk RIGHT→LEFT; for each nums[i]:
//        count[i] = query(rank(nums[i]) - 1)   // # already-seen values strictly smaller
//        update(rank(nums[i]), +1)             // register this value as "seen after"
// O(n log n) time, O(n) space. Same complexity as merge sort, but easier to extend to
// "count in a value range" (e.g. LC 327) and to online queries.
struct BIT {
    vector<int> t;
    explicit BIT(int n) : t(n + 1, 0) {}
    void update(int i, int v) { for (; i < (int)t.size(); i += i & -i) t[i] += v; }
    int  query(int i) const { int s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
};
```
The `- 1` in `query(rank - 1)` is the duplicate guard — the exact counterpart of the
strict `<` in the merge version. Say that parallel; it shows you understand both.

**Post-mortem:** did you say "count inversions" within 2 minutes? did you name all three
machines? did you justify the strict `<`? did you credit the left-drain loop?

**Unlocks:** LC 493 Reverse Pairs (same merge, condition `a[i] > 2·a[j]`), LC 327 Count
of Range Sum (merge sort over prefix sums with a two-pointer window), LC 1649, LC 剑指
51. All are "the merge-sort counter with a different comparison".

---

### 45-min SIM

## LC 214 — Shortest Palindrome

**Recognize (target <2 min):**
"Add characters **in front** of `s` to make a palindrome, shortest result" → you must
find the **longest palindromic prefix** of `s`; everything after it gets mirrored in
front. Then: "longest prefix of `s` that is also a suffix of `reverse(s)`" is *exactly*
what the **KMP failure function** computes → build it on `s + '#' + reverse(s)`.

**The derivation — say all three steps, this is the interview:**
1. If the longest palindromic **prefix** of `s` has length `L`, the answer is
   `reverse(s.substr(L)) + s`, and it is optimal: any shorter addition would require a
   longer palindromic prefix, which does not exist.
2. A prefix `s[0..L-1]` is a palindrome **iff** it equals its own reverse, which is the
   suffix of `reverse(s)` of the same length. So `L` = the longest prefix of `s` that is
   also a suffix of `reverse(s)`.
3. That is precisely the prefix-function value at the last position of
   `t = s + '#' + reverse(s)`. The `'#'` separator is **mandatory** — without it the
   match can run past the boundary and report `L > s.size()` (e.g. `s = "aa"` gives 4).

**Plan (say aloud before coding):**
- Build `t = s + '#' + rev`.
- Compute the prefix function `f` over `t`: `f[i]` = length of the longest proper prefix
  of `t[0..i]` that is also a suffix of it.
- `L = f.back()`; return `rev.substr(0, s.size() - L) + s`.
- Complexity: **O(n)** time and **O(n)** space. Mention the alternatives: rolling-hash
  (O(n), needs collision handling) and the naive O(n²) two-pointer check — and say the
  KMP version is the one that is both provably correct and linear.

**Edge cases to state:**
- Empty string → `""` (the code must not index `t` out of range; the loop from `i = 1`
  handles `n = 1`).
- Already a palindrome (`"aba"`) → returns it unchanged (`L == s.size()`, so
  `rev.substr(0,0)` is empty).
- Single character → itself.
- All identical (`"aaaa"`) → unchanged. **This is the case that proves the separator is
  needed** — without `'#'`, `f.back()` would exceed `s.size()` and `substr` would throw.
- No palindromic prefix beyond one character (`"abcd"`) → `"dcbabcd"`.
- The separator must not appear in `s` — `'#'` is safe for lowercase input; for arbitrary
  input use `'\0'` or a character outside the alphabet, and **say** that you checked.

**C++ reference:**

```cpp
class Solution {
public:
    string shortestPalindrome(string s) {
        const string rev(s.rbegin(), s.rend());

        // '#' prevents the prefix function from matching ACROSS the boundary,
        // which would report L > s.size() (try "aa" without it).
        const string t = s + '#' + rev;
        const int n = t.size();

        // KMP prefix function: f[i] = longest proper prefix of t[0..i] that is
        // also a suffix of t[0..i].
        vector<int> f(n, 0);
        for (int i = 1; i < n; ++i) {
            int len = f[i - 1];
            while (len > 0 && t[i] != t[len]) len = f[len - 1];   // fall back
            if (t[i] == t[len]) ++len;
            f[i] = len;
        }

        const int L = f[n - 1];                 // longest palindromic PREFIX of s
        return rev.substr(0, s.size() - L) + s; // mirror only the un-palindromic tail
    }
};
```

**Dry run:** `s = "aacecaaa"` (expected `"aaacecaaa"`).

`rev = "aaacecaa"`, `t = "aacecaaa#aaacecaa"` (17 chars).
The prefix function's last value asks: what is the longest prefix of `t` (i.e. of `s`)
that is also a suffix of `t` (i.e. of `rev`)? The prefix `"aacecaa"` (7 chars) is also
the suffix of `rev` — and `"aacecaa"` is indeed a palindrome. So `L = 7`.
Answer: `rev.substr(0, 8 - 7) + s` = `"a"` + `"aacecaaa"` = **`"aaacecaaa"`** ✔ (9 chars,
and it reads the same both ways).

Separator dry run: `s = "aa"`. `rev = "aa"`, `t = "aa#aa"`. `f`: `f[0]=0`; `i=1`
(`'a'==t[0]`) → `f[1]=1`; `i=2` (`'#'`): fall back `len=1`, `t[2]='#' != t[1]='a'` →
`len = f[0] = 0`; `'#' != t[0]` → `f[2]=0`; `i=3` → `f[3]=1`; `i=4` → `f[4]=2`.
`L = 2 == s.size()` → `rev.substr(0,0) + "aa"` = **`"aa"`** ✔. Without the `'#'`,
`t = "aaaa"` would give `f.back() = 3` → `substr(0, -1)` → **crash**. That is the
sentence to say.

Third check: `s = "abcd"` → `t = "abcd#dcba"`, `f.back() = 1` (only `"a"` matches) →
`rev.substr(0, 3) + "abcd"` = `"dcb" + "abcd"` = **`"dcbabcd"`** ✔

**Post-mortem:** did you derive "longest palindromic prefix" and then *reduce* it to KMP,
rather than reciting it? did you explain the separator with the `"aa"` counterexample?

**Unlocks:** LC 28 (strStr = KMP search), LC 459 Repeated Substring Pattern
(`n % (n - f.back()) == 0`), LC 1392 Longest Happy Prefix (literally `f.back()`), LC 5
(Day 18, expand-around-center — the contrast: O(n²) but no KMP needed).

---

# Afternoon — gap fillers (30 min each, notes allowed)

## LC 528 — Random Pick with Weight

**Recognize (target <2 min):**
"Pick index `i` with probability proportional to `w[i]`" → **prefix sums + binary
search**. Cue: weighted sampling from a static distribution is always "lay the weights
end-to-end on a number line, throw a uniform dart, find which segment it landed in".

**Plan (say aloud before coding):**
- Constructor: `prefix[i] = w[0] + … + w[i]`. Total is `prefix.back()`.
- `pickIndex`: draw a uniform integer `target ∈ [1, total]`, return
  `lower_bound(prefix, target)` — the first index whose cumulative weight reaches the
  dart.
- Why `[1, total]` and `lower_bound`: index `i` owns the integer range
  `(prefix[i-1], prefix[i]]`, which has exactly `w[i]` integers. Using `[0, total-1]`
  requires `upper_bound` instead — pick one convention and state it, because mixing them
  silently shifts the distribution by one index.
- Complexity: **O(n)** construction, **O(log n)** per pick, **O(n)** space.

**Edge cases to state:**
- Single weight → always index 0.
- Zero weights: `w[i] == 0` must **never** be selected — the `(prefix[i-1], prefix[i]]`
  range is empty, so `lower_bound` skips it. (LC guarantees `w[i] ≥ 1`, but the design
  should handle 0 gracefully — say it.)
- Overflow: `Σw` can exceed `int` if weights are large → use `long long` prefix sums for
  safety.
- Use `mt19937` seeded once in the constructor, **not** `rand()` per call, and never
  reseed per call (a per-call `random_device` seed is both slow and can correlate).

**C++ reference:**

```cpp
class Solution {
public:
    explicit Solution(vector<int>& w) : prefix_(w.size()), gen_(random_device{}()) {
        partial_sum(w.begin(), w.end(), prefix_.begin());   // prefix_[i] = Σ w[0..i]
    }

    int pickIndex() {
        const long long total = prefix_.back();
        // index i owns the integers (prefix[i-1], prefix[i]] — exactly w[i] of them
        const long long target = uniform_int_distribution<long long>(1, total)(gen_);
        return (int)(lower_bound(prefix_.begin(), prefix_.end(), target) - prefix_.begin());
    }

private:
    vector<long long> prefix_;
    mt19937 gen_;
};
```

**Dry run:** `w = [1,3]` → `prefix = [1,4]`, total 4.
`target = 1` → `lower_bound` finds `prefix[0] = 1` → index **0**.
`target ∈ {2,3,4}` → first prefix ≥ target is `prefix[1] = 4` → index **1**.
So P(0) = 1/4, P(1) = 3/4 ✔ — exactly the weights.

**Unlocks:** LC 497 Random Point in Non-overlapping Rectangles (weight = area, then a
uniform point inside the chosen rectangle), LC 710 Random Pick with Blacklist (remap the
blacklisted indices into the tail), reservoir sampling (LC 382/398) for the *streaming*
version — mention that as the answer when the weights don't fit in memory.

---

## LC 421 — Maximum XOR of Two Numbers in an Array

**Recognize (target <2 min):**
"Maximize `a ^ b` over all pairs" with n up to 2·10⁵ → the O(n²) scan is out, and XOR
maximization is decided **bit by bit from the top**. Two equivalent machines: a
**bitwise trie** (insert each number, then for each number walk the trie preferring the
opposite bit), or the **prefix-set trick** below. Both are O(32n).

**Plan (say aloud before coding) — the prefix-set trick:**
- Build the answer greedily from bit 31 down. Maintain `mask` = the bits considered so
  far, and `maxResult` = the best achievable value using only those bits.
- At each bit, *hypothesize* `candidate = maxResult | (1 << bit)` — "can I also set this
  bit?".
- Collect `{x & mask}` for all `x` into a hash set. The hypothesis is achievable iff
  there exist two prefixes `p, q` in the set with `p ^ q == candidate`, which you test as
  `set.count(p ^ candidate)` for each `p` — because XOR is its own inverse.
- If achievable, commit `maxResult = candidate`.
- Complexity: **O(32 n)** time, **O(n)** space.

**Why it is correct:** setting a higher bit always beats any combination of lower bits,
so greedy from the top is optimal; and testing with masked prefixes means a bit is only
committed when some *actual pair* realizes it.

**Edge cases to state:**
- `n == 1` → 0 (no pair). The set has one element and no `p ^ candidate` partner, so it
  falls out.
- All identical values → 0.
- A zero in the array → fine; XOR with 0 is the value itself.
- Non-negative inputs only (LC guarantees it) — with negatives you would iterate the
  sign bit too and reason about two's complement; say so.
- Do not iterate bit 31 for a guaranteed-non-negative input if you prefer bit 30 — either
  is correct, just be consistent.

**C++ reference:**

```cpp
class Solution {
public:
    int findMaximumXOR(vector<int>& nums) {
        int maxResult = 0, mask = 0;

        for (int bit = 31; bit >= 0; --bit) {
            mask |= (1 << bit);                       // consider one more high bit

            unordered_set<int> prefixes;
            prefixes.reserve(nums.size() * 2);
            for (int x : nums) prefixes.insert(x & mask);

            const int candidate = maxResult | (1 << bit);   // hypothesis: can I set it?
            for (int p : prefixes) {
                // p ^ q == candidate  ⇔  q == p ^ candidate   (XOR is self-inverse)
                if (prefixes.count(p ^ candidate)) { maxResult = candidate; break; }
            }
        }
        return maxResult;
    }
};
```

**Dry run:** `nums = [3,10,5,25,2,8]` (expected 28 = `5 ^ 25`).

Only the bits that matter (values < 32, so start effectively at bit 4):
- bit 4 (`mask = 16`): prefixes `{0,0,0,16,0,0}` = `{0,16}`; candidate 16;
  `0 ^ 16 = 16` ∈ set → **maxResult = 16**.
- bit 3 (`mask = 24`): prefixes `{0,8,0,24,0,8}` = `{0,8,24}`; candidate `16|8 = 24`;
  is there `p` with `p ^ 24` in the set? `p = 0 → 24` ✔ → **maxResult = 24**.
- bit 2 (`mask = 28`): prefixes `{0,8,4,24,0,8}` = `{0,4,8,24}`; candidate `24|4 = 28`;
  `p = 4 → 4 ^ 28 = 24` ✔ → **maxResult = 28**.
- bit 1 (`mask = 30`): candidate 30; prefixes `{2,10,4,24,2,8}`; need `p ^ 30`: `2→28`✗,
  `10→20`✗, `4→26`✗, `24→6`✗, `8→22`✗ → not achievable, keep 28.
- bit 0: candidate 29; similarly fails → **28** ✔ (`5 ^ 25 = 00101 ^ 11001 = 11100 =
  28`).

**Trie alternative (one paragraph):** insert every number's 32 bits into a binary trie;
then for each `x`, descend from the root taking the child for the **opposite** of `x`'s
current bit when it exists (that sets the bit in the XOR), else the same-bit child.
Track the best. Same O(32n), more code, but it is the version that extends to "max XOR
with a query value" (LC 1707) and to XOR range queries — name that as the reason to
prefer it in a follow-up.

**Unlocks:** LC 1707 Maximum XOR With an Element From Array (offline sort + trie), LC
1938, LC 2977; and the whole "greedy on bits from the top" family (LC 1707, 2022-style
bit constructions).

---

## LC 975 — Odd Even Jump

**Recognize (target <2 min):**
Jumps alternate between "smallest value ≥ current" (odd jumps) and "largest value ≤
current" (even jumps), count the **good starting indices** → two ingredients:
**next-greater-or-equal / next-smaller-or-equal via an ordered map** built right-to-left,
plus **DP from the right** because whether index `i` is good depends only on its jump
target's state.

**Plan (say aloud before coding):**
- `odd[i]` = starting at `i` with an **odd-numbered** jump, can you reach the end?
  `even[i]` = same starting with an even jump. Base: `odd[n-1] = even[n-1] = true`.
- Sweep `i` from `n-2` down to `0`, maintaining `map<value, index>` over the **suffix**
  `i+1 .. n-1`. Because we insert as we move left, the stored index for a value is always
  the **smallest index > i** holding it — which is exactly the "leftmost" tie-break the
  problem requires.
  - Odd jump target: `lower_bound(arr[i])` → smallest key ≥ `arr[i]`. Then
    `odd[i] = even[target]` (the *next* jump is even).
  - Even jump target: `upper_bound(arr[i])` then step back → largest key ≤ `arr[i]`.
    Then `even[i] = odd[target]`.
- Answer = the number of `i` with `odd[i]` true (a journey always starts with jump #1,
  which is odd). Start the count at 1 for the last index.
- Complexity: **O(n log n)** time, **O(n)** space.

**Edge cases to state:**
- `n == 1` → 1 (the last index is trivially good).
- All equal values → every index can jump to the next one both ways (`≥` and `≤` both
  match) → all indices good → answer `n`.
- Strictly increasing (`[1,2,3,4]`) → answer **2**. Trace it: `odd[2] = even[3] = 1`
  (jump 3→4 is odd, then you are already at the end), but every earlier index needs an
  even jump from a position where nothing ≤ it exists to the right → `odd[1] = odd[0] =
  0`. So only indices 2 and 3 are good. Do this trace by hand — it is the fastest way to
  confirm you wired `odd[i] = even[target]` and not `odd[target]`.
- No valid target (`lower_bound == end()` or `upper_bound == begin()`) → that jump is
  impossible → leave the flag false.
- Duplicates → the "smallest index" rule; the map overwrite handles it automatically.
  **State this**, because doing it with two monotonic stacks instead requires explicit
  tie handling.

**C++ reference:**

```cpp
class Solution {
public:
    int oddEvenJumps(vector<int>& arr) {
        const int n = arr.size();
        vector<char> odd(n, 0), even(n, 0);
        odd[n - 1] = even[n - 1] = 1;                  // the end is reachable from itself

        map<int, int> seen;                            // value → SMALLEST index > i
        seen[arr[n - 1]] = n - 1;

        int good = 1;                                  // index n-1 counts
        for (int i = n - 2; i >= 0; --i) {
            // odd jump: smallest value ≥ arr[i]; the NEXT jump is even
            auto hi = seen.lower_bound(arr[i]);
            if (hi != seen.end()) odd[i] = even[hi->second];

            // even jump: largest value ≤ arr[i]; the NEXT jump is odd
            auto lo = seen.upper_bound(arr[i]);
            if (lo != seen.begin()) even[i] = odd[prev(lo)->second];

            if (odd[i]) ++good;                        // journeys start with jump #1 (odd)
            seen[arr[i]] = i;                          // overwrite ⇒ keep the closest index
        }
        return good;
    }
};
```

**Dry run:** `arr = [10,13,12,14,15]` (expected 2).

Init: `odd[4] = even[4] = 1`, `seen = {15:4}`, `good = 1`.
- `i=3` (14): `lower_bound(14)` → 15@4 → `odd[3] = even[4] = 1` → `good = 2`.
  `upper_bound(14)` → the first key > 14 is 15@4, which **is** `begin()`, so there is no
  key ≤ 14 in the suffix → `even[3] = 0`. `seen = {14:3, 15:4}`.
- `i=2` (12): `lower_bound(12)` → 14@3 → `odd[2] = even[3] = 0`. `upper_bound(12)` →
  14@3 = begin() → `even[2] = 0`. `seen = {12:2, 14:3, 15:4}`.
- `i=1` (13): `lower_bound(13)` → 14@3 → `odd[1] = even[3] = 0`. `upper_bound(13)` →
  14@3; `prev` → 12@2 → `even[1] = odd[2] = 0`. `seen += {13:1}`.
- `i=0` (10): `lower_bound(10)` → 12@2 → `odd[0] = even[2] = 0`. `even[0]`:
  `upper_bound(10)` → 12@2 = begin() → 0.

→ **2** (indices 3 and 4) ✔

**Unlocks:** the "next greater/smaller with a tie-break, then DP backwards" family — and
the contrast with Day 5's monotonic stack: use a **stack** when you need next-greater by
*position*, use an **ordered map** when you need next-greater by *value with a nearest-index
tie-break*. That sentence is the reusable lesson.

---

## LC 1044 — Longest Duplicate Substring

**Recognize (target <2 min):**
"Longest substring occurring at least twice", `n` up to 3·10⁴ → **binary search on the
length + rolling hash (Rabin–Karp)**. Cue: the predicate "does a duplicate of length `L`
exist?" is **monotone** (if a duplicate of length `L` exists, one of length `L-1` exists
too — take any prefix of it), which is exactly what makes binary search on the answer
legal. Say the monotonicity out loud; it is the justification.

**Plan (say aloud before coding):**
- Binary search `L ∈ [1, n-1]`. For each `L`, run `search(L)` → the start index of some
  duplicated substring of length `L`, or `-1`.
- `search(L)`: rolling hash over every window of length `L`, kept in a hash map
  `hash → list of start indices`. On a hash hit, **verify with an actual substring
  compare** before accepting — that is the collision handling, and it is what makes the
  solution *correct* rather than merely probable.
- Complexity: **O(n log n)** expected time, **O(n)** space. Note the alternative
  machines: suffix automaton / suffix array + LCP gives O(n log n) or O(n) worst case
  deterministically — name them, then implement the hash.
- Rolling update: remove the outgoing character's contribution
  (`h -= s[i-L] * BASE^(L-1)`), then `h = h * BASE + s[i]`, all mod a large prime.

**Edge cases to state:**
- `n == 1` → `""` (the binary search range is empty).
- No duplicate at all (`"abcd"`) → `""`.
- The whole string minus one char duplicated (`"aaaa"` → `"aaa"`) — the upper end of the
  range must be `n - 1`, not `n`.
- Overlapping occurrences count (`"aaaa"`) — say it, because it changes nothing here but
  is often disallowed in variants.
- **Collisions**: with a single 64-bit-ish modulus the false-positive probability is tiny
  but nonzero, and LC has anti-hash tests. Two mitigations, mention both: verify
  candidates with a real compare (done below — makes it deterministic), and/or use a
  **random base** chosen at runtime so the tests cannot be crafted against you.
- Overflow: do the arithmetic in `unsigned long long` and keep the modulus below 2³² so
  products cannot overflow.

**C++ reference:**

```cpp
class Solution {
public:
    string longestDupSubstring(string s) {
        int lo = 1, hi = (int)s.size() - 1;
        int bestStart = -1, bestLen = 0;

        // monotone predicate: a duplicate of length L exists ⇒ one of length L-1 does
        while (lo <= hi) {
            const int mid = lo + (hi - lo) / 2;
            const int start = search(s, mid);
            if (start >= 0) { bestStart = start; bestLen = mid; lo = mid + 1; }
            else            { hi = mid - 1; }
        }
        return bestLen == 0 ? string() : s.substr(bestStart, bestLen);
    }

private:
    // Rabin–Karp: return the start of SOME duplicated substring of length L, or -1.
    static int search(const string& s, int L) {
        const unsigned long long BASE = 256, MOD = 1000000007ULL;

        unsigned long long h = 0, power = 1;
        for (int i = 0; i < L; ++i) h = (h * BASE + (unsigned char)s[i]) % MOD;
        for (int i = 0; i < L - 1; ++i) power = power * BASE % MOD;   // BASE^(L-1)

        unordered_map<unsigned long long, vector<int>> table;
        table[h].push_back(0);

        for (int i = L; i < (int)s.size(); ++i) {
            // roll: drop s[i-L], append s[i]
            const unsigned long long out = (unsigned long long)(unsigned char)s[i - L]
                                           * power % MOD;
            h = (h + MOD - out) % MOD;
            h = (h * BASE + (unsigned char)s[i]) % MOD;

            const int start = i - L + 1;
            auto it = table.find(h);
            if (it != table.end()) {
                // COLLISION HANDLING: a hash match is only a candidate — verify it.
                for (int prevStart : it->second)
                    if (s.compare(prevStart, L, s, start, L) == 0) return start;
            }
            table[h].push_back(start);
        }
        return -1;
    }
};
```

**Dry run:** `s = "banana"` (n = 6, expected `"ana"`).

Binary search on `L ∈ [1,5]`:
- `mid = 3`: windows `ban, ana, nan, ana` → the second `ana` (start 3) hashes equal to
  the first (start 1) and the verify compare succeeds → `search = 3` → record
  `bestLen = 3, bestStart = 3`; `lo = 4`.
- `mid = 4`: windows `bana, anan, nana` → all distinct → `-1` → `hi = 3`.
- `lo = 4 > hi = 3` → stop.

Return `s.substr(3, 3)` = **`"ana"`** ✔ (start 3 is the second occurrence; either
occurrence is an acceptable answer since only the substring is compared).

No-duplicate dry run: `"abcd"` → every `L` returns -1 → `bestLen = 0` → **`""`** ✔

**Unlocks:** LC 1062 Longest Repeating Substring (identical, no output string needed),
LC 718 (Day 18 — the DP version for *two* strings, and worth contrasting: DP is O(mn)
exact, hashing is O(n log n) probabilistic-plus-verify), LC 187 Repeated DNA Sequences
(fixed L = 10, so no binary search — just the rolling hash or a bit-encoding into a
20-bit integer).

---

# 20-Problem Rapid Recognition Drill

**Rules:** 2 minutes per problem, **verbal only, no coding, no notes**. For each, say
out loud, in this order:

1. **Pattern family** (which template does it reduce to?)
2. **Time and space complexity** of your chosen approach
3. **The single most likely edge case to break it**

Set a 40-minute timer for all 20. Score yourself: **FAST** (all three in under 60s),
**OK** (all three in under 2 min), **AGAIN** (missed the pattern or the complexity).
Anything marked AGAIN goes into the 16:45 clearance block.

Do **not** scroll to the bottom until all 20 are answered.

1. **LC 1838** — Frequency of the Most Frequent Element
2. **LC 930** — Binary Subarrays With Sum
3. **LC 974** — Subarray Sums Divisible by K
4. **LC 16** — 3Sum Closest
5. **LC 316** — Remove Duplicate Letters
6. **LC 81** — Search in Rotated Sorted Array II
7. **LC 2187** — Minimum Time to Complete Trips
8. **LC 24** — Swap Nodes in Pairs
9. **LC 103** — Binary Tree Zigzag Level Order Traversal
10. **LC 129** — Sum Root to Leaf Numbers
11. **LC 286** — Walls and Gates
12. **LC 547** — Number of Provinces
13. **LC 433** — Minimum Genetic Mutation
14. **LC 347** — Top K Frequent Elements
15. **LC 57** — Insert Interval
16. **LC 918** — Maximum Sum Circular Subarray
17. **LC 494** — Target Sum
18. **LC 718** — Maximum Length of Repeated Subarray
19. **LC 486** — Predict the Winner
20. **LC 406** — Queue Reconstruction by Height

---

## 60-second recap

> ```
> ┌──────────────────────────────────────────────────────────────────────────┐
> │ DAY 25 RECAP — Mock day                                                 │
> ├──────────────────────────────────────────────────────────────────────────┤
> │ 843 Guess the Word — elimination + MINIMAX: a guess partitions the       │
> │     candidates into 7 score buckets; pick the guess whose LARGEST bucket │
> │     is smallest. Filter to match(w, guess) == score. Budget = 10 calls.  │
> │                                                                          │
> │ 407 Rain Water II — boundary MIN-heap flood. The frontier minimum h sets │
> │     the water level: water += max(0, h - nh); push max(h, nh) (the water │
> │     surface becomes the new wall). Mark visited ON PUSH. 1-D two-pointer │
> │     fails because water escapes diagonally.                             │
> │                                                                          │
> │ 315 Count Smaller After Self — INVERSION COUNT. Merge sort over INDICES; │
> │     taking from the right increments movedFromRight, taking from the     │
> │     left credits count[idx]. STRICT < so equals aren't counted. The      │
> │     left-drain loop must also credit. BIT version: compress, walk right→ │
> │     left, query(rank-1) then update(rank).                              │
> │                                                                          │
> │ 214 Shortest Palindrome — need the longest palindromic PREFIX L; answer  │
> │     = reverse(s.substr(L)) + s. L = prefix-function of s + '#' + rev(s). │
> │     The '#' is MANDATORY ("aa" breaks without it).                       │
> │                                                                          │
> │ 528 — prefix sums + lower_bound on a dart in [1, total]. 421 — greedy    │
> │ bit-by-bit from the top; candidate achievable iff (p ^ candidate) ∈ the  │
> │ masked-prefix set. 975 — ordered map over the suffix (overwrite ⇒        │
> │ nearest index) + DP from the right, odd[i] = even[target]. 1044 —        │
> │ binary search on L (monotone!) + rolling hash, and VERIFY hash hits with │
> │ a real compare so collisions can't lie to you.                           │
> │                                                                          │
> │ Cross-cutting: min-heap-on-bottleneck = 407/778/1631/2812. Merge-sort    │
> │ counter = 315/493/327. KMP failure fn = 214/28/459/1392.                 │
> └──────────────────────────────────────────────────────────────────────────┘
> ```

---

--- ANSWER KEY ---

**Do not read before finishing the drill.** Format: *pattern → complexity → top edge
case.*

1. **LC 1838 Frequency of the Most Frequent Element** → sort + **sliding window on the
   cost to raise everything to `nums[right]`** (`cost = nums[right]*windowLen - windowSum`,
   shrink while `cost > k`) → O(n log n) time (sort dominates), O(1) space → **overflow**:
   `nums[right] * windowLen` needs `long long`.
2. **LC 930 Binary Subarrays With Sum** → **exactly(K) = atMost(K) − atMost(K−1)** sliding
   window, or prefix-sum→count hash map → O(n) / O(n) (O(1) for the two-window version) →
   `goal == 0` (the `atMost(-1)` term must return 0, and runs of zeros are what the
   problem is really testing).
3. **LC 974 Subarray Sums Divisible by K** → prefix sum **mod K** → count map of residues
   → O(n) / O(K) → **negative remainders**: normalize with `((r % k) + k) % k`, and seed
   the map with `count[0] = 1`.
4. **LC 16 3Sum Closest** → sort + fix one index + **two converging pointers**, track the
   best absolute difference → O(n²) / O(1) → all-same or n == 3 (must still return a sum);
   and `abs` overflow if you subtract large ints — use `long long`.
5. **LC 316 Remove Duplicate Letters** → **greedy monotonic stack** with a last-occurrence
   table and an `inStack` flag: pop a larger top only if it appears again later → O(n) /
   O(26) → the "appears again later" check (popping the last occurrence loses the letter
   forever); duplicates already in the stack must be skipped, not re-pushed.
6. **LC 81 Search in Rotated Sorted Array II** → binary search with the
   which-half-is-sorted test, **plus `lo++, hi--` when `a[lo] == a[mid] == a[hi]`** →
   O(log n) average, **O(n) worst case** (say both) → all-equal array with the target
   absent — the case that forces the linear degradation.
7. **LC 2187 Minimum Time to Complete Trips** → **binary search on the answer** (time),
   feasibility `Σ (t / time[i]) >= totalTrips` → O(n log(maxTime · trips)) / O(1) → the
   `hi` bound must be `min(time) * totalTrips` and the sum needs **`long long`**.
8. **LC 24 Swap Nodes in Pairs** → **dummy head + three-pointer relink** (or the k=2 case
   of LC 25) → O(n) / O(1) → odd-length list (the final unpaired node stays put) and
   empty/single-node input.
9. **LC 103 Binary Tree Zigzag Level Order** → **BFS by level**, reverse alternate levels
   (or push into a `deque` from alternating ends) → O(n) / O(n) → empty root; and
   *don't* reverse the queue itself — reverse the per-level vector.
10. **LC 129 Sum Root to Leaf Numbers** → **DFS carrying the accumulated number**
    (`cur = cur * 10 + val`), add only at leaves → O(n) time, O(h) space → a node with
    exactly one child is **not** a leaf (the classic bug); single-node tree.
11. **LC 286 Walls and Gates** → **multi-source BFS from every gate simultaneously** →
    O(mn) / O(mn) → no gates at all (leave everything as INF), and gates adjacent to each
    other; do **not** BFS once per empty room.
12. **LC 547 Number of Provinces** → **union-find** (or DFS over the adjacency matrix),
    count distinct roots → O(n² α(n)) / O(n) → the matrix is symmetric with
    `isConnected[i][i] == 1`, so only scan `j > i`; a fully disconnected graph gives n.
13. **LC 433 Minimum Genetic Mutation** → **BFS on a state space** (word ladder with a
    4-letter alphabet `ACGT`) → O(N · L · 4) / O(N) → the end gene must be present in the
    bank, and `start == end` → 0.
14. **LC 347 Top K Frequent Elements** → frequency map + **min-heap of size k**, or
    **bucket sort by frequency** for O(n) → O(n log k) / O(n) heap, O(n)/O(n) bucket → k
    equals the number of distinct elements; ties in frequency (any valid order accepted).
15. **LC 57 Insert Interval** → **single pass, three phases** (before / merge-overlapping /
    after) — the list is already sorted so **no sort is needed** → O(n) / O(1) extra → the
    new interval goes before all, after all, or swallows everything; touching intervals
    (`[1,2]` and `[2,3]`) count as overlapping here.
16. **LC 918 Maximum Sum Circular Subarray** → `max(Kadane_max, total − Kadane_min)` →
    O(n) / O(1) → **all-negative array**: `total − minSub` is 0 (the empty subarray),
    which is illegal, so return `Kadane_max` when `maxSub < 0`.
17. **LC 494 Target Sum** → **transform to subset-sum**: `P − N = target`, `P + N = sum`
    ⇒ `P = (sum + target) / 2`, then 0/1 knapsack counting → O(n · sum) / O(sum) → reject
    when `sum + target` is **odd** or `|target| > sum`; and zeros in the array double the
    count for each (so the DP must count subsets, not iterate values).
18. **LC 718 Maximum Length of Repeated Subarray** → **2-D DP on substrings**:
    `dp[i][j] = a[i]==b[j] ? dp[i+1][j+1] + 1 : 0` — the **reset to 0** is what makes it
    "subarray" instead of LCS → O(mn) time, O(min(m,n)) space with a rolling row → the
    answer is the running max over all cells, not `dp[0][0]`.
19. **LC 486 Predict the Winner** → **interval game DP**
    `dp[i][j] = max(a[i] − dp[i+1][j], a[j] − dp[i][j-1])` (score *difference* from the
    current player's view) → O(n²) / O(n²), reducible to O(n) → `n == 1` → true; a tie
    (`dp[0][n-1] == 0`) counts as a win for player 1.
20. **LC 406 Queue Reconstruction by Height** → **greedy: sort height DESC, k ASC, then
    insert each person at index k** → O(n²) with `vector::insert` (O(n log n) with a
    BIT/segment tree finding the k-th empty slot) → duplicate heights (the `k`-ascending
    tie-break is mandatory); insertion index `k` is always ≤ current size, so no bounds
    check is needed — be able to say why.
