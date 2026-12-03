# Writing Recursion Correctly + Minimal State Design

Direct answer to "I use more variables than required, which bloats memo state." That's almost always a process problem, not a coding problem — fix it by deriving state *before* writing any code.

---

## Part 1 — The correct order of operations (never skip a step)

1. **Define state in words, abstractly**: "At any point, what information fully determines everything that happens from here, regardless of *how* I arrived at this point?" (This is the Markov/optimal-substructure check — if two different paths reaching the "same" state must always produce the same answer from there, your state is valid.)
2. **List every candidate variable** that seems to change as recursion goes deeper — write all of them down, don't filter yet.
3. **Run every candidate through the minimal-state table (Part 2)** — each one gets kept, derived away, or moved outside the state.
4. **Write the recurrence in plain math/English** before code: `f(minimal_state) = combine(f(state after choice 1), f(state after choice 2), ...)`.
5. **Identify base case(s)** — the state values where the recurrence becomes trivial or undefined.
6. **Name the combine operator explicitly** — max, min, sum, count, `&&`, `||`. If you can't name it in one word, you don't understand the recurrence yet.
7. **Only now write code** — your final kept variables from step 3 become exactly your function parameters (plus reference-accumulators from Part 2, which live outside the memo key).
8. **Sanity-check the state size**: multiply the ranges of your final parameters. If that product is absurd (contains `2^n`, or a full array/string as a "value"), go back to step 3 — you kept something you shouldn't have.

---

## Part 2 — The minimal-state selection table

For every candidate variable, ask these in order:

| Question | If YES | If NO |
|---|---|---|
| Does changing this variable (holding everything else fixed) change the *future* choices available or the optimal answer from here? | Keep it in state | It's decorative — go to next question |
| Is this variable exactly the quantity you're trying to compute (max value, count, sum)? | It belongs in the **return type**, not as a parameter — never pass "current total" downward | — |
| Can this variable be computed exactly from the other kept variables (e.g. `remaining = total - used`, `j = n - i`)? | Drop it — derive inline when needed | Keep it |
| Is it only needed to construct the final output (a path/string/list), never to decide what happens next? | Pass by reference as an accumulator, **outside** the memo key entirely | — |
| Is it a "have I used item X" flag repeated for many items? | Compress all of them into a single bitmask int | — |

The single most common mistake at your level: **passing the thing you're optimizing (value, count, sum) as an input parameter instead of returning it.** That one mistake alone can turn a clean `O(n·capacity)` state space into something close to the raw exponential call count, because that parameter is different on almost every call — memoization on it does nothing.

---

## Part 3 — Worked example: 0/1 Knapsack (over-stated vs minimal)

**❌ Over-stated (the exact mistake described above):**
```python
# currentValue changes almost every call → memo key is nearly unique per path → memoization is useless
# itemsUsed isn't even read anywhere → pure dead state
def knapsack(wt: list[int], val: list[int], idx: int, capacity: int,
             currentValue: int, itemsUsed: int) -> int:
    if idx == len(wt) or capacity == 0:
        return currentValue
    skip = knapsack(wt, val, idx + 1, capacity, currentValue, itemsUsed)
    take = (knapsack(wt, val, idx + 1, capacity - wt[idx], currentValue + val[idx], itemsUsed + 1)
            if capacity >= wt[idx]
            else -math.inf)
    return max(skip, take)
```

**✅ Minimal — value is the RETURN, not a parameter:**
```python
# State is just (idx, capacity). Value is computed and returned, never carried downward.
def knapsack(wt: list[int], val: list[int], idx: int, capacity: int) -> int:
    if idx == len(wt) or capacity == 0:
        return 0
    skip = knapsack(wt, val, idx + 1, capacity)
    take = (val[idx] + knapsack(wt, val, idx + 1, capacity - wt[idx])
            if capacity >= wt[idx]
            else -math.inf)
    return max(skip, take)
```
State space: over-stated version is effectively unbounded (unique per path); minimal version is `O(n × capacity)` — this difference is the entire reason memoization works on the second one and not the first.

**Second common case, in one line:** grid problems where someone tracks `(row, col, stepsTaken)` — drop `stepsTaken`, it's always `row + col`, fully derivable from the two variables you already have.

---

## Part 4 — Five problems to practice, one per family, each with a specific state trap

Solve these cold (no compiler) the way you'll do it in the room. Paste your solution back to me and I'll review it exactly like an interviewer — line by line, same way I flagged the bugs above.

| # | Problem | Family drilled | State trap to watch for |
|---|---|---|---|
| 1 | **Subsets II** (with duplicates) | Backtracking | Don't pass a duplicate-count array as state — sort + `if (i>start && nums[i]==nums[i-1]) continue;` inside the existing `(start, path)` shape is enough |
| 2 | **Word Break** | Boolean, OR | State is a single int `startIndex` — don't memoize on the actual remaining substring (works logically, but string keys are far more expensive than an int, and it's a sign you haven't found the true minimal state) |
| 3 | **Unique Binary Search Trees** (count how many structurally unique BSTs for values 1..n) | Aggregation across a variable number of calls (Catalan recurrence) | State is just the *size* `n`, not the actual range of values — realize the count only depends on how many nodes, not which values they are |
| 4 | **Minimum Path Sum** (grid, move right/down only) | Branching (fixed 2 calls) | State is `(row, col)` only — don't pass "sum accumulated so far"; the sum must be the return value, exactly like the Knapsack trap above |
| 5 | **Binary Tree Maximum Path Sum** | Max/Min, Variant B (global side effect) | Return the node's own best downward contribution (`max(0, ...)` — negative contributions should be dropped, not propagated); update the global "best" (which allows bending through the node) separately — same contract-vs-side-effect split as diameter |

Do them in this order — 1 and 2 confirm you can spot decorative vs. real state, 3 forces you to compress "range" into "size," 4 reinforces "optimized quantity = return value," 5 combines everything with the hardest contract-vs-side-effect case.
