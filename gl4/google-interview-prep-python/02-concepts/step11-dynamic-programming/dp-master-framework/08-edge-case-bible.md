# The DP Edge-Case Bible — Never Lose to a Detail Again

> DP bugs are quieter than graph bugs: the code runs, the answer is just wrong.
> These checklists convert the classic silent failures into pre-flight checks.

---

## The Universal Eight (every DP problem)

| # | Check | Classic failure |
|---|---|---|
| 1 | ITERATION DIRECTION matches reuse semantics | 0/1 knapsack forwards = items reused |
| 2 | LOOP NESTING matches what you count | coins inner/outer = permutations vs combinations |
| 3 | Base cases cover n=0, n=1, empty string | dp[0] wrong poisons the whole table |
| 4 | Sentinel (INF/-1) can't collide with real values | memo=-1 when -1 is a legal answer |
| 5 | Python `int` is unbounded, but mod on EVERY add/multiply (Java/C++: `long` + mod) | wrong answer or TLE on big tests |
| 6 | Negative numbers allowed? | Kadane init 0, max-product, clamps |
| 7 | Answer location: dp[n]? max over table? | computing right, returning wrong cell |
| 8 | Table dims n+1 vs n; index i = "first i items" vs "item i" | off-by-one everywhere |

---

## 1. Iteration direction — the #1 DP killer

```python
# 0/1 knapsack: each item ONCE -> capacity loop BACKWARDS.
for i in range(n):
    for c in range(W, w[i] - 1, -1):         # RIGHT
        dp[c] = max(dp[c], dp[c - w[i]] + v[i])

# WRONG (forwards): dp[c - w[i]] may already include item i => item used twice.
# That "wrong" loop is EXACTLY the unbounded knapsack. The bug and the feature are
# one keystroke apart — always say out loud which one you intend.
```

Also check:
- Suffix DPs (2140, 1406) fill RIGHT to LEFT — dp[i] reads dp[i+…].
- Interval DPs fill by INCREASING LENGTH (or l descending, r ascending) — never row-major.
- Counting embeddings (115): target index j runs BACKWARDS for the same 0/1 reason.
- In-place grid DP row updates: `dp[c] += dp[c-1]` relies on dp[c] still holding the
  row-above value. Adding any third dependency breaks the trick — re-derive, don't pattern-copy.

## 2. Initialization & sentinels

```python
# min-DP: INF = float('inf') (or a big int like 10**18); Python ints never wrap, but in
#   Java/C++ use INT_MAX / 2 (or LLONG_MAX / 4) so INF + cost doesn't wrap negative.
# max-DP with negatives: init -inf, NOT 0 — 0 fakes an empty option that
#   may be illegal (124-style "must pick something", 1458 "must pick one pair").
# Kadane: best = cur = a[0], loop from 1 (all-negative arrays!).
# Counting: dp[0] = 1 ("one way to make nothing") — forgetting it zeroes everything.
# memo: -1 only if answers are non-negative. Probability memos: use NaN check or seen[].
# Char/bool tables: a list of bools/ints is fine; use bytearray for very large tables.
```

## 3. Mod arithmetic

```python
MOD = 10**9 + 7
dp[i] = (dp[i] + dp[j]) % MOD                # after EVERY addition
prod = a * b % MOD                           # Python ints are arbitrary precision: no cast needed
diff = (a - b) % MOD                         # Python % is already non-negative (C++ needed + MOD)
# NEVER compare dp values for "max" AFTER modding — mod destroys order.
# If the problem wants a MAX and a COUNT, keep max unmodded and count modded.
# Dividing under mod needs modular inverse (Fermat: pow(x, MOD-2, MOD)) — counting
# problems that "divide by 2" (CSES Two Sets II) either use inverse or avoid the halving.
```

## 4. Rolling arrays — the aliasing traps

```python
# Trap A: reading a cell the current pass already overwrote.
#   Two-row solution: lists cur, nxt; swap at row end. Only collapse to ONE row after
#   verifying every read is from the correct generation (see §1 in-place note).
# Trap B: forgetting to RESET the next-row buffer (profile DP: ndp = [0] * size).
# Trap C: `dp = ndp[:]` inside a loop copies O(states) — rebind (`dp = ndp`) or swap instead.
# Trap D: stock DPs updating states in the wrong order within one day —
#   compute new values into temporaries, then commit (309 cooldown especially).
```

## 5. State design failures

- **Missing dimension**: two histories reach "the same" state but differ in the future
  (LIS needs LAST element; stocks need HOLDING; 546 needs the carried run count).
  Symptom: fails on a small case you can trace by hand.
- **Wrong compression**: dropped a dimension that DID matter (K-stops path problems).
- **State explosion**: n·target too big → reframe (871 indexes by stops, value = distance),
  cap the capacity (2742 walls at n), or meet-in-the-middle (n ≤ 40).
- **Unreachable states**: skip them (`if (dp[s] == NEG) continue;`) — otherwise garbage
  propagates (two-walker grids, 1463) or you waste 10x time.

## 6. Strings & indices

- dp size (n+1)×(m+1); dp[i][j] means "first i chars vs first j chars"; the char is
  `s[i-1]` — write this comment at the top, every time.
- Empty-string rows/columns are real answers (edit distance base rows).
- slicing `s[j:i]` in a hot loop = O(n) copies → compare with indices, or hash, or cap by maxWordLen.
- '0' digits in decode-ways (91): '0' alone = dead end; "10"/"20" only pair.
- Leading zeros in digit DP: the `started` flag; in 1416: segments can't start with '0'.

## 7. Answer extraction & reconstruction

- max-over-table vs dp[n]: Kadane/LIS/718 answers live ANYWHERE in the table.
- Reconstruction: store parent/choice at write time (CSES Edit Distance path, LCS string,
  943 superstring); walking back through VALUES re-derives choices only if transitions
  are unambiguous — storing parents is always safer.
- "Return the arrangement" problems: after filling dp, REPLAY greedily: at each state take
  the choice whose dp value matches (368, 1092).

## 8. Complexity red flags before you code

| n, target | Intended shape |
|---|---|
| n ≤ 20 | bitmask 2^n |
| n ≤ 40 | meet-in-the-middle |
| n ≤ 100 | O(n³) interval fine |
| n ≤ 1000 | O(n²) fine |
| n ≤ 1e5 | O(n log n) — patience LIS, BIT, deque |
| n ≤ 1e6+ | O(n) linear dp |
| n ≤ 1e18 | matrix power / digit DP / formula |
| target ≤ 1e4, n·target ≤ 1e8 | knapsack table (maybe bitset) |

If your state count × transition cost exceeds ~1e8, STOP and check toolkit 07 §3
before writing code you'll throw away.

## 9. Recursion-specific (top-down)

- Memo BEFORE recursing on children? No — memoize the RESULT; but CHECK the memo first
  thing in the function.
- Depth: linear-chain recursions (n = 1e5) can stack-overflow → convert to bottom-up.
- Pass big objects (strings, vectors) by reference or index — copies turn O(n²) into O(n³).
- Lambda recursion: `function<...>` costs ~2x vs a free function on hot paths; fine
  usually, switch if TLE by a hair.
- Clear global memos between LeetCode test cases (the judge reuses the process).

---

## The 60-second pre-submit ritual (DP edition)

1. Say the state invariant in one sentence. Does the code's loop order respect it?
2. Trace n = 0 / 1 / one-element inputs through the base cases by hand.
3. grep: `% MOD` after every `+` and `*` in counting code; (Java/C++: `long` on accumulators).
4. Check the capacity loop direction against take-once vs take-many.
5. Confirm the returned cell is the answer's true location (max-over vs last).
