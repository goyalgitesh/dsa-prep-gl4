# Day 5 (Sun Aug 16) — Monotonic Stack — 9 problems (weekend)

Concepts: `concepts/monotonic-stack/` (full framework already written — use it for the edge-case bible)
SIM: **LC 84** (45 min, full interview protocol)
**Weekly checkpoint day:** after the 9 problems, spend 30 min re-deriving everything on the AGAIN pile from D1–D4.

**Today's thesis:** there is *one* monotonic-stack algorithm. Every problem below is that algorithm with 1–2 knobs turned. Learn the template so well you can write it in 90 seconds, then spend your recognition time only on *which knobs*.

---

## THE canonical template — next greater element (indices)

```cpp
// For every i, find the index of the next element STRICTLY greater than a[i].
// res[i] == -1 means "no such element".
vector<int> nextGreater(const vector<int>& a) {
    int n = a.size();
    vector<int> res(n, -1);
    vector<int> st;                                  // stack of INDICES
                                                     // invariant: a[st[0]] >= a[st[1]] >= ... (non-increasing)
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && a[st.back()] < a[i]) { // a[i] resolves everything smaller than it
            res[st.back()] = i;                      // ← the "answer moment"
            st.pop_back();
        }
        st.push_back(i);                             // i is now waiting for ITS next greater
    }
    return res;                                      // whatever is left on the stack has no answer
}
```

Two invariants worth saying out loud in an interview:
- **Stack holds unresolved indices, in monotonic order.** An index leaves the stack exactly once, at the moment its answer is found → total work is O(n) amortised even though there is a nested loop.
- **The element that pops you is your answer.** Everything else in the problem family is a variation on *what you record at the pop moment*.

### The four knobs

| Knob | Options | Which problems |
|---|---|---|
| **1. Scan direction** | left→right (next-something) / right→left (previous-something) | 962 & 1944 scan right→left |
| **2. Comparison in the `while`** | `<` (strict → equals stay, equals are *not* boundaries) / `<=` (non-strict → equals get popped, equals *are* boundaries) | decides duplicate semantics: 907, 84 |
| **3. What the stack stores** | index / value / `pair(value, aggregate)` | 901 stores `(price, span)` |
| **4. What you do at the pop moment** | record index (739/503) / compute area (84) / accumulate contribution (907) / count pops (1944/901) / decide survival (735/402) | the actual problem |

Flip `<` → `>` in the `while` and you get next-**smaller** instead of next-greater. That is the whole family.

**Reading the comparison knob (memorise this):** after the `while` loop stops, `st.back()` is the *first element that did not satisfy the pop condition*. So popping on `<` leaves you a `>=` neighbour; popping on `<=` leaves you a `>` neighbour. Choose the operator by writing down the neighbour you want, then negating it.

---

## LC 739 — Daily Temperatures

**Recognize (target <2 min):** "how many days until a warmer day" = next strictly-greater element, and the answer is a *distance*, not a value. Zero-knob application of the template: record `i - st.back()` instead of `i`.

**Plan (say aloud before coding):**
- Single left→right pass, stack of indices, non-increasing temperatures.
- Pop while `T[st.back()] < T[i]`; at the pop moment `ans[st.back()] = i - st.back()`.
- Anything still on the stack at the end keeps `0` (no warmer day ever).
- Strict `<` is correct: an *equal* temperature is not "warmer", so equals must stay on the stack.
- Time O(n), space O(n) for the stack (answer array excluded).

**Edge cases to state:**
- `n == 1` → `[0]`.
- Strictly decreasing input → all zeros, stack grows to n (worst-case space).
- Strictly increasing input → every element pops immediately, stack never exceeds 1.
- All values equal → all zeros (this is what the strict `<` buys you).
- Values bounded 30..100, so no overflow anywhere.

**C++ reference:**
```cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> ans(n, 0);          // default 0 = no warmer day
        vector<int> st;                 // indices, temperatures non-increasing bottom→top
        for (int i = 0; i < n; ++i) {
            // temperatures[i] is the first strictly warmer day for every index it pops
            while (!st.empty() && temperatures[st.back()] < temperatures[i]) {
                ans[st.back()] = i - st.back();   // record the DISTANCE, not the index
                st.pop_back();
            }
            st.push_back(i);
        }
        return ans;                     // leftovers keep 0
    }
};
```

**Dry run:** `[73,74,75,71,69,72,76,73]`
- i=0 push → `[0]`
- i=1 (74>73) → `ans[0]=1`; push → `[1]`
- i=2 (75>74) → `ans[1]=1`; push → `[2]`
- i=3 (71) push, i=4 (69) push → `[2,3,4]`
- i=5 (72): pops 4 → `ans[4]=1`; pops 3 → `ans[3]=2`; 72<75 stop → `[2,5]`
- i=6 (76): pops 5 → `ans[5]=1`; pops 2 → `ans[2]=4` → `[6]`
- i=7 (73) push → `[6,7]`; leftovers 6,7 keep 0
- → `[1,1,4,2,1,1,0,0]` ✔

**Unlocks:** 496 Next Greater Element I (same pass over `nums2`, then a value→answer hash map for `nums1`) and the whole 496-type next-greater family.

---

## LC 503 — Next Greater Element II

**Recognize (target <2 min):** the word **circular**. Circularity in a monotonic-stack problem always means the same trick: sweep `2n` positions with `i % n`, and only *push* during the first lap.

**Plan (say aloud before coding):**
- Loop `i` from `0` to `2n-1`; the current value is `a[i % n]`.
- Pop/record exactly as the template does.
- `if (i < n) st.push_back(i)` — pushing on the second lap would let an index wait for an answer that wraps twice.
- Second lap is enough: an index that survives a full extra lap has genuinely no greater element anywhere.
- Answer is the *value*, not the index, so record `a[i % n]`.
- Time O(n) (2n iterations), space O(n).

**Edge cases to state:**
- `n == 1` → `[-1]` (nothing greater than itself).
- All equal → all `-1` (strict `<` again).
- Global maximum, and every duplicate of it, → `-1`.
- Rotation-invariance: `[1,2,1]` and `[2,1,1]` must give consistent wrapped answers — a good sanity check to mention.

**C++ reference:**
```cpp
class Solution {
public:
    vector<int> nextGreaterElements(vector<int>& nums) {
        int n = nums.size();
        vector<int> ans(n, -1);
        vector<int> st;                          // indices, values non-increasing
        for (int i = 0; i < 2 * n; ++i) {        // two laps around the circle
            int cur = nums[i % n];
            while (!st.empty() && nums[st.back()] < cur) {
                ans[st.back()] = cur;            // record the VALUE for this problem
                st.pop_back();
            }
            if (i < n) st.push_back(i);          // only the first lap may create waiters
        }
        return ans;
    }
};
```

**Dry run:** `[1,2,1]`
- i=0 (1): push → `[0]`
- i=1 (2): pops 0 → `ans[0]=2`; push → `[1]`
- i=2 (1): 2<1 false; push → `[1,2]`
- i=3 (lap 2, val 1): no pop; no push
- i=4 (lap 2, val 2): pops 2 → `ans[2]=2`; `nums[1]=2 < 2` false → `[1]`
- i=5 (lap 2, val 1): no pop
- → `[2,-1,2]` ✔

**Unlocks:** 556 Next Greater Element III (digit-array next-permutation flavour, D22) — same "next greater" vocabulary, different mechanics.

---

### 45-min SIM

> **Run this one as a real interview.** Clarify (can heights be 0? is the array non-empty? bar width always 1?) → write the two examples → state approach *and* complexity before touching code → code → dry run on the example → edge sweep. Talk continuously. Budget: 5 clarify / 5 approach / 20 code / 10 dry run + edges / 5 buffer.

## LC 84 — Largest Rectangle in Histogram

**Recognize (target <2 min):** each bar `i` is the *limiting height* of exactly one maximal rectangle, whose width runs from the previous strictly-smaller bar to the next strictly-smaller bar. "Previous/next smaller" = the template with `>` in the `while`. Answer = `max over i of h[i] * (R[i] - L[i] - 1)`.

**Plan (say aloud before coding):**
- Maintain a stack of indices with **increasing** heights (pop while `h[st.back()] >= cur`).
- At the pop moment you know both bounds simultaneously: the right bound is the current `i` (the first bar ≤ the popped height), and the left bound is the new `st.back()` after popping (the previous strictly smaller bar), or `-1` if the stack is empty.
- Width is `i - left - 1` — the *open* interval between the two bounds.
- **Sentinel trick:** iterate `i` to `n` inclusive and treat `cur = 0` at `i == n`. This flushes every remaining bar with the correct right bound `n`, so you need no second cleanup loop. (An `h[-1] = 0` sentinel on the left is what the `st.empty() → left = -1` branch stands in for.)
- One pass, O(n) time, O(n) space.

**Equal heights (the question you will be asked):** popping on `>=` means the *earlier* of two equal bars gets a truncated width. That is fine — the *last* bar of an equal run computes the full width, and the answer is a max, so a truncated candidate can never beat it. Say this proactively; it is the classic follow-up.

**Edge cases to state:**
- `n == 1` → `h[0]`.
- All equal → `h[0] * n`.
- Strictly increasing (`[1,2,3,4,5]`) — nothing pops until the sentinel; strictly decreasing (`[5,4,3,2,1]`) — everything pops early. Both must work; they are the two shapes where a missing sentinel bites.
- Zero-height bars split the histogram; they must be popped, not skipped.
- Overflow: `h ≤ 1e4`, `n ≤ 1e5` → max area `1e9`, fits in `int` but only just. Say it; use `long long` if the interviewer widens the constraints.
- Do **not** mutate the input to place the sentinel (the version below uses a virtual bar instead).

**C++ reference:**
```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        int best = 0;
        vector<int> st;                     // indices; heights strictly increasing bottom→top
        for (int i = 0; i <= n; ++i) {      // i == n is a VIRTUAL bar of height 0
            int cur = (i == n) ? 0 : heights[i];
            // cur is the first bar <= heights[st.back()], so st.back()'s rectangle ends here
            while (!st.empty() && heights[st.back()] >= cur) {
                int height = heights[st.back()];
                st.pop_back();
                int left = st.empty() ? -1 : st.back();   // previous strictly-smaller index
                int width = i - left - 1;                 // open interval (left, i)
                best = max(best, height * width);
            }
            if (i < n) st.push_back(i);     // never push the virtual sentinel index
        }
        return best;
    }
};
```

**Dry run:** `[2,1,5,6,2,3]` → expect 10
- i=0 push → `[0]`
- i=1 (cur=1): pop 0 (h=2), left=-1, area `2*(1-(-1)-1)=2`, best=2; push → `[1]`
- i=2 (5) push, i=3 (6) push → `[1,2,3]`
- i=4 (cur=2): pop 3 (h=6), left=2, area `6*(4-2-1)=6`, best=6; pop 2 (h=5), left=1, area `5*(4-1-1)=10`, **best=10**; `h[1]=1>=2` false; push → `[1,4]`
- i=5 (3) push → `[1,4,5]`
- i=6 (sentinel 0): pop 5 (h=3, left=4) → 3; pop 4 (h=2, left=1) → `2*(6-1-1)=8`; pop 1 (h=1, left=-1) → `1*6=6`
- → **10** ✔

**Unlocks:** 85 Maximal Rectangle (run this per row on a running "heights" histogram of consecutive 1s) and 1727 Largest Submatrix With Rearrangements (sort each row's heights → same bound logic).

---

## LC 907 — Sum of Subarray Minimums

**Recognize (target <2 min):** "sum over all subarrays of f(subarray)" where f is min/max → **stop enumerating subarrays, start counting contributions.** Ask "for how many subarrays is `a[i]` the minimum?" instead of "what is the min of this subarray?". Same left/right-smaller bounds as 84, different thing recorded at the pop moment.

**The contribution formula — the whole problem:**
- `L[i]` = index of the previous element that blocks `a[i]` on the left, `R[i]` = index of the next element that blocks it on the right.
- `a[i]` is the min of exactly `(i - L[i]) * (R[i] - i)` subarrays: `i - L[i]` choices of left endpoint in `(L[i], i]`, `R[i] - i` choices of right endpoint in `[i, R[i])`.
- Answer = `Σ a[i] * (i - L[i]) * (R[i] - i)  (mod 1e9+7)`.

**Strict vs non-strict — be strict on exactly ONE side.** With duplicates, a subarray whose minimum appears twice has two candidate "owners". Break the tie by making one side treat equals as a blocker and the other side not:
- `L[i]` = previous **strictly smaller** (pop while `a[st.back()] >= a[i]` → equals get popped → equals do *not* block).
- `R[i]` = next **smaller or equal** (pop while `a[st.back()] > a[i]` → equals survive → equals *do* block).
- Net effect: every subarray is attributed to the **leftmost** occurrence of its minimum → counted exactly once.

Concrete proof-by-counterexample to recite: `a = [2,2]`. True answer `2 + 2 + 2 = 6`.
- Strict on both sides (`L` = prev `<`, `R` = next `<`): `L=[-1,-1]`, `R=[2,2]` → `2*1*2 + 2*2*1 = 8`. **Overcounted by 2** — the subarray `[2,2]` was claimed by both elements.
- Strict on one side (the code below): `L=[-1,-1]`, `R=[1,2]` → `2*1*1 + 2*2*1 = 6`. ✔

**Plan (say aloud before coding):**
- Pass 1 left→right builds `L`; pass 2 right→left builds `R`; pass 3 accumulates. (One-pass fusions exist — do not attempt them in an interview.)
- Reduce mod `1e9+7`, and keep the `(i-L)*(R-i)` product in `long long` before multiplying by `a[i]`.
- Time O(n), space O(n).

**Edge cases to state:**
- `n == 1` → `a[0]`.
- All equal (`[2,2,2,...]`) — the duplicate rule is the only thing keeping this correct.
- Strictly increasing → `L[i] = i-1`, every `R[i] = n`; strictly decreasing → mirror. Check one of them by hand.
- Overflow: `n ≤ 3e4` → the count can reach ~`2.25e8`, times `a[i] ≤ 3e4` is ~`6.75e12` → **must** be `long long`, and mod-reduce the count before the multiply.
- The mod applies to the *sum*, so never compare or short-circuit on reduced values.

**C++ reference:**
```cpp
class Solution {
public:
    int sumSubarrayMins(vector<int>& arr) {
        const long long MOD = 1'000'000'007LL;
        int n = arr.size();
        vector<int> L(n), R(n), st;

        // L[i] = index of previous STRICTLY SMALLER element (-1 if none).
        // Popping on '>=' means equal elements do NOT block on the left.
        for (int i = 0; i < n; ++i) {
            while (!st.empty() && arr[st.back()] >= arr[i]) st.pop_back();
            L[i] = st.empty() ? -1 : st.back();
            st.push_back(i);
        }

        st.clear();
        // R[i] = index of next SMALLER-OR-EQUAL element (n if none).
        // Popping on '>' means equal elements DO block on the right → no double counting.
        for (int i = n - 1; i >= 0; --i) {
            while (!st.empty() && arr[st.back()] > arr[i]) st.pop_back();
            R[i] = st.empty() ? n : st.back();
            st.push_back(i);
        }

        long long ans = 0;
        for (int i = 0; i < n; ++i) {
            long long count = 1LL * (i - L[i]) * (R[i] - i) % MOD;  // subarrays where arr[i] is the min
            ans = (ans + arr[i] * count) % MOD;                     // arr[i] promoted to long long
        }
        return (int)ans;
    }
};
```

**Dry run:** `[3,1,2,4]` → expect 17 (brute force: `3+1+2+4` + `1+1+2` + `1+1` + `1` = 17)
- `L` (prev strictly smaller): `[-1, -1, 1, 2]`
- `R` (next smaller-or-equal): `[1, 4, 4, 4]`
- contributions: `3*(0+1)*(1-0)=3`, `1*(1+1)*(4-1)=6`, `2*(2-1)*(4-2)=4`, `4*(3-2)*(4-3)=4`
- → `3+6+4+4 = 17` ✔

**Unlocks:** 2104 Sum of Subarray Ranges (= sum of maxes − sum of mins, run this twice with flipped comparisons) and the 1856-type "min × sum" contribution problems.

---

## LC 901 — Online Stock Span

**Recognize (target <2 min):** "previous greater element" but **streaming** — you cannot re-scan history, and you must answer in O(1) amortised. Knob 3: the stack stores an *aggregate* alongside the value, so popping a neighbour absorbs its whole span instead of losing it.

**Plan (say aloud before coding):**
- Stack of `(price, span)`, prices strictly decreasing bottom→top.
- On `next(price)`: start `span = 1`; while the top price is `<= price`, add its span and pop; push `(price, span)`.
- Why the absorb is correct: the popped entry's span already summarises a contiguous run of days all `<= price`, so those days are transitively part of the new span. This is the classic "compress the popped history into the survivor" idea.
- `<=` not `<`: today's span *includes* earlier days with an equal price (the problem says "less than or equal").
- Amortised O(1) per call (each day is pushed once, popped once), O(n) space.

**Edge cases to state:**
- First call → always 1.
- Monotonically increasing prices → span grows 1,2,3,… and the stack stays size 1.
- Monotonically decreasing prices → every span is 1 and the stack grows to n (worst case memory).
- All equal prices → spans 1,2,3,… because of the `<=`.
- No overflow (spans ≤ number of calls ≤ 1e4).

**C++ reference:**
```cpp
class StockSpanner {
    vector<pair<int,int>> st;   // (price, span) — prices strictly decreasing bottom→top
public:
    StockSpanner() {}

    int next(int price) {
        int span = 1;                              // today always counts
        // Absorb every earlier run whose price is <= today's: their spans fold into ours.
        while (!st.empty() && st.back().first <= price) {
            span += st.back().second;
            st.pop_back();
        }
        st.push_back({price, span});
        return span;
    }
};
```

**Dry run:** calls `100, 80, 60, 70, 60, 75, 85` → expect `1,1,1,2,1,4,6`
- 100: stack empty → 1; st=`[(100,1)]`
- 80: 100<=80 false → 1; st=`[(100,1),(80,1)]`
- 60: → 1; st=`[(100,1),(80,1),(60,1)]`
- 70: absorbs (60,1) → span 2; st=`[(100,1),(80,1),(70,2)]`
- 60: → 1; st=`[...,(70,2),(60,1)]`
- 75: absorbs (60,1) then (70,2) → span `1+1+2=4`; st=`[(100,1),(80,1),(75,4)]`
- 85: absorbs (75,4) then (80,1) → span `1+4+1=6`; st=`[(100,1),(85,6)]` ✔

**Unlocks:** — (no direct unlocks in the list; the *absorb-the-popped-aggregate* idea reappears in 1776/2261-type stack-with-state problems).

---

## LC 962 — Maximum Width Ramp

**Recognize (target <2 min):** you want to *maximise* `j - i` subject to `a[i] <= a[j]`. Only indices that are smaller than everything before them can ever be a useful left endpoint — so build a **strictly decreasing stack of candidate left endpoints** in a forward pass, then scan **right→left** so the first `j` that satisfies a candidate is automatically its farthest one.

**Plan (say aloud before coding):**
- Pass 1 (left→right): push `i` iff the stack is empty or `a[st.back()] > a[i]`. The stack is now candidate lefts with strictly decreasing values, indices increasing.
- Pass 2 (right→left over `j`): while `a[st.back()] <= a[j]`, record `best = max(best, j - st.back())` and **pop**.
- Popping is safe because we scan `j` downward: the current `j` is the largest remaining right endpoint for that candidate, so it can never do better later.
- Why a non-candidate left is useless: if `i' > i` and `a[i'] >= a[i]`, then any `j` pairing with `i'` also pairs with `i` and gives a wider ramp.
- Two passes, O(n) time, O(n) space.

**Edge cases to state:**
- No valid ramp (strictly decreasing input) → `0`.
- `n == 1` → `0`.
- All equal → `n - 1` (this is where `<=` rather than `<` in pass 2 matters).
- Ramp allowed to be equal-valued at both ends (`a[i] == a[j]` counts).
- Do not `break` out of pass 2's inner loop early — you must keep popping while the condition holds.

**C++ reference:**
```cpp
class Solution {
public:
    int maxWidthRamp(vector<int>& nums) {
        int n = nums.size();
        vector<int> st;                      // candidate LEFT endpoints, values strictly decreasing
        for (int i = 0; i < n; ++i) {
            if (st.empty() || nums[st.back()] > nums[i]) st.push_back(i);
        }

        int best = 0;
        for (int j = n - 1; j >= 0; --j) {   // scan right→left so the first match is the farthest
            while (!st.empty() && nums[st.back()] <= nums[j]) {
                best = max(best, j - st.back());
                st.pop_back();               // this candidate can never do better than j
            }
        }
        return best;
    }
};
```

**Dry run:** `[6,0,8,2,1,5]` → expect 4
- Pass 1: push 0 (6); `6>0` → push 1 (0); 8,2,1,5 all `>= 0` → skipped. st = `[0,1]`
- Pass 2: j=5 (5): `nums[1]=0<=5` → best=`5-1=4`, pop; `nums[0]=6<=5` false
- j=4 (1), j=3 (2): `6<=…` false
- j=2 (8): `nums[0]=6<=8` → best=`max(4, 2-0)=4`, pop → stack empty
- → **4** ✔ (ramp `nums[1]=0 … nums[5]=5`)

**Unlocks:** 1124 Longest Well-Performing Interval — take prefix sums, then it is *literally* this algorithm (decreasing candidate stack over prefix values + reverse scan) with a `>` instead of `<=`.

---

## LC 1944 — Number of Visible People in a Queue

**Recognize (target <2 min):** person `i` sees people rightward until the first person taller than everyone in between — i.e. they see the entire *popped run* plus the one survivor that stopped them. Knob 4 = **count the pops**, then add 1 if the stack is non-empty.

**Plan (say aloud before coding):**
- Scan right→left with a stack of heights, decreasing bottom→top.
- For each `i`: `cnt = number of pops while st.back() < h[i]`; then `if (!st.empty()) ++cnt` — that survivor is the first taller person, who *is* visible (they are the last one you can see).
- Push `h[i]`.
- The "+1 if non-empty" is the entire trick. Forgetting it is the standard bug; forgetting to *not* add it at the right edge is the other.
- Heights are guaranteed distinct here, so `<` vs `<=` does not matter — say so, and say you would use `<` if duplicates were allowed (an equal-height person blocks the view behind them but is themselves visible).
- Time O(n), space O(n).

**Edge cases to state:**
- Last person always sees 0 (stack empty at the first iteration).
- Strictly increasing left→right (`[1,2,3,4]`) → each sees exactly 1 (the taller neighbour blocks everything behind them).
- Strictly **decreasing** left→right (`[4,3,2,1]`) → also each sees exactly 1. This is the case people guess wrong: person 0 does *not* see the whole queue, because person 1 is taller than everyone after them.
- To make person 0 see `n-1`, you need a tall head followed by a strictly increasing tail: `[5,1,2,3,4]` → `[4,1,1,1,0]`.
- In general, person `i` sees exactly the chain of **running maxima** to their right, truncated at the first person taller than them.
- `n == 1` → `[0]`.

**C++ reference:**
```cpp
class Solution {
public:
    vector<int> canSeePersonsCount(vector<int>& heights) {
        int n = heights.size();
        vector<int> ans(n, 0);
        vector<int> st;                     // heights, decreasing bottom→top (right-to-left scan)
        for (int i = n - 1; i >= 0; --i) {
            int cnt = 0;
            // Everyone shorter than me is visible AND permanently hidden from those left of me.
            while (!st.empty() && st.back() < heights[i]) {
                st.pop_back();
                ++cnt;
            }
            // The first person NOT shorter than me is the last one I can see.
            if (!st.empty()) ++cnt;
            ans[i] = cnt;
            st.push_back(heights[i]);
        }
        return ans;
    }
};
```

**Dry run:** `[10,6,8,5,11,9]` → expect `[3,1,2,1,1,0]`
- i=5 (9): stack empty → 0; st=`[9]`
- i=4 (11): pops 9 (cnt=1); empty → no +1 → `ans[4]=1`; st=`[11]`
- i=3 (5): no pop; non-empty → cnt=1 → `ans[3]=1`; st=`[11,5]`
- i=2 (8): pops 5 (cnt=1); `11<8` false; +1 → `ans[2]=2`; st=`[11,8]`
- i=1 (6): no pop; +1 → `ans[1]=1`; st=`[11,8,6]`
- i=0 (10): pops 6, 8 (cnt=2); `11<10` false; +1 → `ans[0]=3`; st=`[11,10]`
- → `[3,1,2,1,1,0]` ✔

**Unlocks:** — (pure pop-counting drill; the pattern feeds 1axis "visible/blocked" variants and reappears inside 84's flush loop).

---

## LC 402 — Remove K Digits

**Recognize (target <2 min):** "remove k characters to make the result lexicographically smallest / largest" → **greedy monotonic stack over characters**. A digit should be deleted the moment it is followed by something smaller, because a smaller digit in a more significant position always wins.

**Plan (say aloud before coding):**
- Build the result as a string used as a stack. For each digit `c`: while the stack is non-empty **and** `k > 0` **and** `st.back() > c`, pop and decrement `k`.
- Push `c` unconditionally.
- **Remaining-k trim:** if `k > 0` after the scan, the string is already non-decreasing, so the largest digits are at the *end* → drop `k` characters from the back. Skipping this is the #1 bug (`"12345", k=2` must give `"123"`, and the main loop pops nothing).
- **Leading-zero strip:** advance past leading `'0'`s at the end (`"10200", k=1 → "0200" → "200"`).
- **Empty result:** return `"0"`, not `""` (`"10", k=2`).
- Push order note: use `>` not `>=` — popping equals wastes a deletion without improving the string.
- Time O(n), space O(n).

**Edge cases to state:**
- `k == 0` → return `num` unchanged.
- `k == num.size()` → `"0"`.
- Non-decreasing input (`"112"`) → main loop never pops; the tail trim does all the work.
- Leading zeros mid-string (`"100200"`) and a result that is all zeros (`"000"` → `"0"`).
- `num` may itself start with a nonzero digit only (per constraints), but the *result* can start with zeros — that is the case people miss.
- No arithmetic → no overflow; never `stoi` the string (it can be 1e5 digits long).

**C++ reference:**
```cpp
class Solution {
public:
    string removeKdigits(string num, int k) {
        string st;                              // the answer, used as a stack
        for (char c : num) {
            // A bigger digit sitting in front of a smaller one is always worth deleting.
            while (!st.empty() && k > 0 && st.back() > c) {
                st.pop_back();
                --k;
            }
            st.push_back(c);
        }

        // Leftover budget: the string is non-decreasing, so the worst digits are at the tail.
        while (k > 0 && !st.empty()) {
            st.pop_back();
            --k;
        }

        // Strip leading zeros ("0200" → "200").
        int i = 0;
        while (i < (int)st.size() && st[i] == '0') ++i;
        string res = st.substr(i);

        return res.empty() ? "0" : res;         // never return an empty string
    }
};
```

**Dry run 1:** `num="1432219", k=3` → expect `"1219"`
- `'1'` → `"1"`
- `'4'`: `1>4` false → `"14"`
- `'3'`: `4>3`, k=3→2, pop → `"1"`; `1>3` false → `"13"`
- `'2'`: `3>2`, k=2→1, pop → `"1"` → `"12"`
- `'2'`: `2>2` false → `"122"`
- `'1'`: `2>1`, k=1→0, pop → `"12"`; k=0 stops → `"121"`
- `'9'` → `"1219"`; k=0, no trim, no leading zero → `"1219"` ✔

**Dry run 2 (the two guards):** `num="10200", k=1` → `'1'`→`"1"`; `'0'`: `1>0`, k→0, pop → `""`, push → `"0"`; then `"02"`,`"020"`,`"0200"`; k=0 → strip leading zero → **`"200"`** ✔. And `num="12345", k=2` → main loop never pops → `"12345"` → tail trim removes `'5','4'` → **`"123"`** ✔.

**Unlocks:** 316/1081 Remove Duplicate Letters (same greedy stack + an "appears again later" count + an in-stack seen set) and the 321-type Create Maximum Number (this greedy as a subroutine, flipped to `<`).

---

## LC 735 — Asteroid Collision

**Recognize (target <2 min):** a collision only happens when a **right-mover is on the stack and a left-mover arrives** (`st.back() > 0 && cur < 0`). Everything else just pushes. This is the "simulate with a stack, resolve pairwise, keep looping" shape.

**Plan (say aloud before coding):**
- Stack holds surviving asteroids in order.
- For each `a`: while `a < 0` and the stack top is `> 0` (a genuine collision):
  - top smaller in magnitude → pop it and **continue** the loop (`a` survives and may collide again — this is why it must be a `while`, not an `if`);
  - equal magnitude → pop the top and `a` dies too;
  - top larger → `a` dies, top stays.
- Push `a` only if it survived.
- Same-direction pairs never collide; a left-mover meeting a left-mover never collides; a left-mover with an empty stack (or a stack topped by another left-mover) escapes.
- Use `-a` for the magnitude comparison, and note `abs(INT_MIN)` would be a problem in general (here `|a| ≤ 1000`, so it is safe — say it anyway).
- Time O(n) amortised, space O(n).

**Edge cases to state:**
- All right-moving or all left-moving → input returned unchanged.
- `[8,-8]` → `[]` (empty result is valid).
- Equal-magnitude mutual destruction must remove **both**.
- Chain reaction: `[10,2,-5]` → the `-5` kills 2 then dies to 10 → `[10]`.
- A left-mover at index 0 always survives.
- `asteroids[i] != 0` per constraints, so the sign test is a clean two-way split.

**C++ reference:**
```cpp
class Solution {
public:
    vector<int> asteroidCollision(vector<int>& asteroids) {
        vector<int> st;                                     // survivors, in order
        for (int a : asteroids) {
            bool alive = true;
            // Collision happens ONLY when a right-mover is on top and a left-mover arrives.
            while (alive && a < 0 && !st.empty() && st.back() > 0) {
                if (st.back() < -a) {       // incoming is bigger: top explodes, keep checking
                    st.pop_back();
                    continue;
                }
                if (st.back() == -a) st.pop_back();   // equal magnitude: BOTH explode
                alive = false;                        // either way, the incoming one is done
            }
            if (alive) st.push_back(a);
        }
        return st;
    }
};
```

**Dry run:** `[5,10,-5]` → expect `[5,10]`
- 5 → st=`[5]`; 10 → st=`[5,10]`
- −5: top=10>0 and `10 < 5`? no; `10 == 5`? no → `alive=false`, not pushed
- → `[5,10]` ✔

Two more to verify the branches: `[8,-8]`: top 8, `8==8` → pop, alive=false → `[]` ✔. `[10,2,-5]`: st=`[10,2]`; −5 pops 2 (`2<5`), continues, then `10<5` false and `10==5` false → dies → `[10]` ✔.

**Unlocks:** 853 Car Fleet (sort by position descending, then a stack of arrival times with the same "does the one behind catch up → merge" collision test).

---

## Read-only notes (do not code today)

**LC 975 — Odd Even Jump.** Not a stack problem in disguise so much as a *next-greater/next-smaller by value* problem plus a backwards DP:
- Define `nextHigher[i]` = smallest index `j > i` whose value is the **smallest value ≥ a[i]** (ties → smallest index), and `nextLower[i]` = smallest index `j > i` whose value is the **largest value ≤ a[i]**.
- Build both by scanning right→left into a `std::map<int,int>` (value → index) and using `lower_bound` / `prev(upper_bound)` — this is why it is an *ordered-map* problem rather than a monotonic-stack one: the comparison is on **value order**, not array order. (The alternative is sorting indices by value and running the monotonic stack on the sorted order — same result, more moving parts.)
- Then DP right→left: `odd[i] = even[nextHigher[i]]`, `even[i] = odd[nextLower[i]]`, with `odd[n-1] = even[n-1] = true`. Answer = count of `odd[i]`.
- O(n log n). Fully coded on D25 — today just be able to *say* the two-array + backwards-DP shape.

**LC 862 — Shortest Subarray with Sum at Least K** (the D1 → D5 carry-over). Negative numbers kill the sliding window, so: build prefix sums `P`, keep a **monotonic deque of indices with increasing `P`**, and for each `j`:
1. while `P[j] - P[dq.front()] >= K` → record `j - dq.front()` and `pop_front` (that left endpoint can never do better);
2. while `P[dq.back()] >= P[j]` → `pop_back` (a later index with a smaller-or-equal prefix dominates it).
Same two invariants as today's stack, just with pops at both ends. O(n).

---

## 60-second recap

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ DAY 5 — MONOTONIC STACK                                                      │
│                                                                              │
│ ONE TEMPLATE: stack of unresolved INDICES in monotonic order;                 │
│   while (!st.empty() && cmp(a[st.back()], a[i])) { <answer moment>; pop; }    │
│   push(i);   → each index pushed/popped once ⇒ O(n) amortised.                │
│                                                                              │
│ FOUR KNOBS: direction · comparison(< vs <=) · payload · pop-moment action.    │
│ AFTER the while, st.back() is the first element failing the pop test —        │
│   pick the operator by negating the neighbour you want.                       │
│                                                                              │
│ 739 record i-st.back() (DISTANCE); leftovers keep the default 0               │
│ 503 circular ⇒ 2n sweep, push only while i<n                                 │
│ 84  pop on >=, width = i-left-1, virtual height-0 bar at i==n flushes         │
│ 907 contribution (i-L)*(R-i); STRICT ON ONE SIDE ONLY (L: prev <, R: next <=) │
│     [2,2]: both-strict gives 8, one-strict gives 6 ✔  long long + mod 1e9+7   │
│ 901 stack of (price,span), absorb popped spans, <= for equal prices           │
│ 962 forward decreasing candidate lefts, then REVERSE scan, pop on match       │
│ 1944 count pops, then +1 if stack non-empty (the survivor is visible)         │
│ 402 greedy pop while st.back()>c && k>0; THEN trim k from tail; THEN strip     │
│     leading zeros; empty ⇒ "0"                                               │
│ 735 collide only when st.back()>0 && a<0; while-loop for chain reactions;      │
│     equal magnitude kills BOTH                                               │
│                                                                              │
│ Read-only: 975 (ordered map next-higher/lower + backwards DP) · 862 (deque)   │
│ CHECKPOINT: 30 min on the D1–D4 AGAIN pile.                                  │
└──────────────────────────────────────────────────────────────────────────────┘
```
