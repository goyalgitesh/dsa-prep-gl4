# The DP Mind Framework — Solve Any DP Problem

> **Goal**: recognize DP in 30 seconds, design the state in 2 minutes, and know the
> iteration order + edge cases BEFORE writing code. DP is not 300 problems —
> it is ~12 state shapes wearing different costumes.

---

## Part 1: Is it even DP? (the 3-signal test)

DP applies when ALL three hold:

```
1. CHOICES     — at each step you pick among options (take/skip, which cut, which move).
2. OVERLAP     — brute-force recursion would re-solve identical subproblems.
3. NO REGRET   — optimal answer to the whole is built from optimal answers to parts
                 (optimal substructure). The future depends only on the STATE,
                 not on HOW you reached it.
```

Quick discriminators against the neighbors:

| Suspect | Ask | If yes → |
|---|---|---|
| Greedy | "Does a locally best choice ever hurt later?" | never hurts → greedy (45 Jump II, 435 Intervals, 2645) |
| Backtracking | "Must I OUTPUT all solutions / n ≤ ~20 with no overlap?" | → backtracking (22, 131 listing) |
| Graph/BFS | "Is it 'minimum STEPS' with unit moves?" | → BFS (see graph framework) |
| Sliding window | "Contiguous + monotone constraint?" | → window (1493, 487) |
| Math | "Is there a closed formula?" | → derive (1359, 458, 2320) |

**The counting red flag**: "how MANY ways, mod 1e9+7" — almost always DP (or pure combinatorics).
**The min/max red flag**: "minimum cost / maximum score to reach a goal with choices" — DP
unless an exchange argument proves greedy.

---

## Part 2: The 5-Question State Design Method

Answer these IN ORDER, out loud. This is the entire craft of DP.

```
Q1. DECISION   — What is the atomic choice at each step?
                 (take/skip item i; where to cut; what letter to place; move to which cell)

Q2. STATE      — After some decisions, what MUST I remember to make the rest optimally?
                 "The minimum information that makes the future independent of the past."
                 Start with position i; ADD dimensions only when the future needs them:
                 remaining capacity, last element picked, holding-stock?, count used,
                 parity, mask of used items, interval [l, r]...

Q3. TRANSITION — dp[state] = combine over choices of dp[smaller states].
                 Say it as a sentence FIRST: "best for first i items =
                 best of (skip i → dp[i-1]) and (take i → dp[i-1][cap-w] + v)."

Q4. BASE       — Which states are trivially known? (empty prefix = 0, single element,
                 out-of-bounds = INF/0/1 depending on min/count).

Q5. ANSWER + ORDER — Where does the final answer live (dp[n]? max over all dp[i]?),
                 and what fill order guarantees dependencies are ready
                 (left→right, by interval LENGTH, by mask popcount, topological)?
```

**State minimality check**: if two different histories reach the same state, the future
MUST cost the same. If not, your state is missing a dimension. If yes for a dimension you
kept, you can drop it (compression).

---

## Part 3: The Master Decision Tree — route by INPUT SHAPE

```
Q1. ONE SEQUENCE, decisions per element?
    ├─ adjacent exclusion ("can't take neighbors")…… Robber family        → 01 §2
    ├─ best contiguous run ("subarray")………………………… Kadane family         → 01 §3
    ├─ reach the end in jumps……………………………………………… Jump family (greedy/deque) → 01 §4
    ├─ streaks/runs with a small mode switch……………… 2–3 state run DP      → 01 §5
    ├─ "pick or skip with a jump-forward" ………………… suffix decision DP    → 01 §6
    └─ order matters by VALUE not index (LIS-like)… LIS family            → 04 §1

Q2. TWO SEQUENCES / two strings?
    ├─ similarity/alignment (edit, delete, dot)………… LCS/edit grid          → 04 §2
    ├─ count embeddings…………………………………………………………… alignment counting     → 04 §3
    ├─ pattern with wildcards…………………………………………… regex/wildcard DP      → 04 §4
    └─ interleaving/zig-zag…………………………………………………… 2D prefix alignment    → 04 §3

Q3. ONE STRING, structure within it?
    ├─ palindromes (longest/count/make/partition)…… palindrome family      → 04 §5
    ├─ split into dictionary words……………………………… word break partition   → 04 §6
    └─ distinct subsequences…………………………………………… last-occurrence trick  → 04 §7

Q4. GRID / matrix, move right-down (or fixed direction)?
    ├─ count paths / min-max path sum………………………… grid DP                → 02
    ├─ need survival/threshold………………………………………… REVERSE grid DP (dungeon) → 02 §3
    ├─ sum property (divisible by k)……………………………… grid DP + mod dimension → 02 §4
    ├─ two agents collecting…………………………………………… two-profile walkers    → 02 §5
    └─ largest square/rectangle of 1s……………………… square DP / histogram   → 02 §6

Q5. ITEMS + TARGET/CAPACITY (order irrelevant)?
    ├─ each item once……………………………………………………………… 0/1 knapsack (backwards!) → 03 §1
    ├─ unlimited copies…………………………………………………………… unbounded (forwards)   → 03 §2
    ├─ counting: combinations vs permutations????…… LOOP ORDER RULE        → 03 §3
    ├─ split into two equal/close halves…………………… subset-sum / diff trick → 03 §4
    └─ n ≤ 40, values huge…………………………………………………… meet-in-the-middle     → 03 §6

Q6. INTERVAL problems ("last operation", merging, bursting)?
    └─ dp[l][r] by increasing length; pick the LAST event in [l,r] → 05 §1

Q7. PARTITION a sequence into segments with per-segment cost?
    └─ dp[i] = min over j of dp[j] + cost(j..i)      → 05 §3
       (k segments → add dimension; cost windowed → deque/prefix optimize)

Q8. Small n (≤ 20–24), arbitrary pairing/ordering/covering?
    └─ bitmask DP over subsets                        → 07 §1

Q9. Two players, optimal play?
    ├─ pick from ends / piles………………………………………… game interval DP (diff trick) → 07 §2
    └─ arbitrary moves, cycles possible…………………… retrograde BFS (graph framework 06 §10)

Q10. Count numbers ≤ N with digit property?
    └─ DIGIT DP (tight/started/state)                 → 06 §4

Q11. Probability / expected value over k steps?
    └─ distribution rollforward DP                    → 06 §5

Q12. Column-by-column filling with row interactions (tilings, seating)?
    └─ PROFILE (bitmask-per-column) DP                → 06 §6

Q13. Linear recurrence but n up to 1e9+?
    └─ MATRIX EXPONENTIATION                          → 06 §2

Q14. It's a TREE or DAG?
    └─ tree DP / rerooting / DAG DP — graph framework files 05 & 03.
       (124, 337, 968, 834, 1483, 2050, 1857 all live there.)
```

---

## Part 4: Keyword → Pattern instant lookup

| Phrase in statement | Pattern | Toolkit |
|---|---|---|
| "climb 1 or 2 steps", "ways to build/reach n" | linear recurrence | 01 §1 / 06 §2 |
| "adjacent houses/elements can't both…" | robber | 01 §2 |
| "maximum subarray / contiguous" | Kadane | 01 §3 |
| "circular array" + robber/Kadane | run twice / total−min trick | 01 §2–3 |
| "minimum coins / fewest items to reach amount" | unbounded knapsack | 03 §2 |
| "number of combinations" vs "number of ordered ways" | coin loop order | 03 §3 |
| "split into two subsets", "±signs", "stone smashing" | subset-sum reframe | 03 §4 |
| "each job/course once, capacity" | 0/1 knapsack | 03 §1 |
| "longest increasing…" | LIS (n log n) | 04 §1 |
| "delete chars to make equal", "common subsequence" | LCS grid | 04 §2 |
| "min insertions to palindrome" | n − LPS | 04 §5 |
| "burst/merge/remove gives product of neighbors" | interval, LAST op | 05 §1 |
| "minimum cost to cut/merge with accumulating cost" | interval + prefix sums | 05 §1–2 |
| "split array into k parts minimizing max/sum cost" | partition DP | 05 §3 |
| "schedule non-overlapping jobs for profit" | sort + binary search DP | 05 §4 |
| "count numbers up to N such that digits…" | digit DP | 06 §4 |
| "probability after k moves" | rollforward | 06 §5 |
| "tile 2×n / n×m board", "no two adjacent in grid rows" | profile DP | 06 §6 |
| "n up to 1e9, answer mod p, linear rule" | matrix power | 06 §2 |
| "visit all / assign all, n ≤ 20" | bitmask | 07 §1 |
| "two players alternate, maximize score difference" | game DP (diff form) | 07 §2 |
| "k transactions", "cooldown", "fee" | stock state machine | 01 §7 |
| "at most k of X in a row" | run-limited counting | 06 §1/§3 |
| "sum over all subarrays of min/appeal" | contribution counting | 07 §5 |

---

## Part 5: Top-down vs bottom-up — pick deliberately

| | Top-down (memo) | Bottom-up (table) |
|---|---|---|
| Write speed | fast, mirrors recurrence | needs order thought |
| Skips unreachable states | YES (big win: 87, 546, 1900) | no |
| Space optimization (rolling) | hard | easy (O(row)) |
| Stack overflow risk | n ≥ ~1e5 deep | none |
| Deque/prefix optimizations | awkward | natural |
| Default choice | intervals, multi-dim, games, digit DP | 1D/2D tables, counting, knapsack |

**Memo sentinel rule**: use `-1` for "uncomputed" ONLY if −1 is not a legal value; else use a
separate `seen[]` or `optional`. (Edge-case bible §2.)

---

## Part 6: Complexity cheat card

| Shape | States × transition | Typical |
|---|---|---|
| linear | O(n) × O(1..k) | robber, Kadane, jumps |
| two sequences | O(n·m) × O(1) | LCS, edit |
| knapsack | O(n·W) × O(1) | pseudo-polynomial! say it |
| LIS | O(n log n) | patience / BIT |
| interval | O(n²) states × O(n) | balloons: O(n³) |
| partition into k | O(n·k) × O(n) → deque O(1) | job difficulty |
| digit DP | O(digits · states · 10) | tiny |
| bitmask | O(2ⁿ·n) × O(n) | TSP n ≤ 20 |
| profile | O(cols · 2^rows) × transition | tilings |
| matrix power | O(s³ log n) | s = state count |
| tree DP | O(n) | see graph framework |

---

## Part 7: Worked 60-second classifications (from YOUR list)

**494 Target Sum** — "assign ± to reach T" → sum(P)−sum(N)=T and P+N=S ⇒ P=(S+T)/2 →
COUNT subset-sum. Guard: (S+T) odd or T>S → 0. (Q5 reframe.)

**1463 Cherry Pickup II** — two robots move down simultaneously → state (row, c1, c2),
9 transitions. Same-cell picks once. (Q4 two-profile.)

**312 Burst Balloons** — bursting first destroys neighbors ⇒ think LAST balloon in (l,r):
it sees fixed walls l and r → dp[l][r]. (Q6: "last operation" reversal.)

**983 Min Cost Tickets** — dp over 365 days; day not traveled → dp[d−1]; else min of three
pass purchases looking back 1/7/30. (Q1 suffix decision.)

**2742 Painting Walls** — paid painter covers 1+time[i] walls' worth of time → knapsack:
min cost to "cover" ≥ n walls. (Q5 with a twist: capacity = walls covered, cap at n.)

**1931 Painting Grid** — column by column, 3^rows patterns, transition = compatible
patterns → profile DP + (pattern-count symmetry or matrix power). (Q12.)

**CSES Counting Towers** — column DP with 2 states (top block widens or not) →
recurrence dp[n] from dp[n−1] ×(2,1;1,2)-style. (Q12 degenerate profile.)

**1425 Constrained Subsequence Sum** — dp[i] = a[i] + max(0, max dp[i−k..i−1]) →
sliding-window max → monotonic deque. (Q1 + optimization catalog.)

---

## The protocol (same as graphs)

1. Classify with Parts 1–3 OUT LOUD; write it as a header comment:
   `// state: dp[i][c] = min cost first i items capacity c; trans: skip/take; ans dp[n][W]`
2. Copy the toolkit template; adapt names, not structure.
3. Before running: `08-edge-case-bible.md` checklist for that shape
   (iteration DIRECTION is the #1 DP killer).
4. After solving: verify against `09-problem-pattern-map.md`.
