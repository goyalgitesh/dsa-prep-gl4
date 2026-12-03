# The 45-Minute Protocol

Fixed timebox. Same script every problem, every mock, every day. The point is that
under stress you fall back to a rehearsed sequence instead of improvising.

| Phase | Clock | Budget | Output before you move on |
|---|---|---|---|
| 1. Clarify | 0:00–2:30 | 2–3 min | Signature, constraints, return format written down |
| 2. Examples + edge enumeration | 2:30–5:30 | 3 min | 1 normal example + 3 named edges |
| 3. Approach + complexity | 5:30–10:30 | 5 min | Interviewer said "sounds good" **before** you type |
| 4. Code | 10:30–30:30 | 20 min | Running-in-your-head Python, no TODOs |
| 5. Dry run | 30:30–35:30 | 5 min | Variable trace table on the example |
| 6. Edge sweep + follow-ups | 35:30–41:00 | 5 min | Each edge from phase 2 answered out loud |
| Buffer | 41:00–45:00 | 4 min | Their questions, scaling talk, your questions |

**Hard rule:** if the clock passes 12:00 and you have not started typing, you have
over-clarified — state the brute force, state the optimization, start coding.

---

## Phase 1 — Clarify (2–3 min)

Do not ask all of these. Ask the 4–6 that actually bind on this problem, then stop.
Write each answer down as a comment at the top of the file — it becomes your test list.

**Input size / complexity target**
- "What's the range on `n`? Are we at 10^5 or 10^9?" → tells you if O(n log n) is fine or you need O(n).
- "Does the input fit in memory, or is this a stream?"
- "Is the input given once, or will there be many queries?" → many queries = precompute/prefix/segment tree.

**Value ranges**
- "What's the range of the values — can they be negative? Zero?"
- "Are they bounded, e.g. lowercase ASCII only, or full Unicode?" → decides a 26-element list vs `dict`.
- "Can the sum overflow 32-bit?" → in Python ints are arbitrary precision, but say this even if they shrug (in C++/Java it would need `long`); it shows you thought about it.

**Duplicates**
- "Can the array contain duplicates?" → decides sort+skip logic, set vs `Counter`, binary-search bound choice.
- "If there are ties, which one do I return — first index, any, all?"

**Empty / degenerate**
- "Can the input be empty, or is `n >= 1` guaranteed?"
- "Can `k` be 0, or larger than `n`?"
- "For strings: can it be the empty string? Single character?"

**Mutability / space**
- "Am I allowed to modify the input in place?" → unlocks cyclic sort, index-as-hash, in-place partition.
- "Is there a space constraint, or can I allocate O(n)?"
- "If it's a linked list, can I rewire nodes or must I copy?"

**Return format**
- "Do I return the value, the index, or the actual subarray/path?"
- "If nothing is found, what do I return — `-1`, empty list, `False`?"
- "Does the output order matter? Do I need to dedupe the output?"

**Sorted-ness / structure**
- "Is the input sorted? Partially sorted? Rotated?" — this single question sometimes collapses the whole problem.

Close the phase with a one-sentence restatement:

> "So: given a list of up to 10^5 possibly-negative ints and an int `k`, return the
> **count** of contiguous subarrays summing to exactly `k`, and I can't modify the input.
> Is that right?"

That sentence is scored. It proves you listened.

---

## Phase 2 — Examples + edge enumeration (3 min)

1. Take **their** example, or invent one with `n = 5–6`. Small enough to trace, big enough to
   exercise the pattern. Write it on the screen.
2. Compute the expected answer **by hand** and write it. If you can't, you don't understand
   the problem yet — go back to phase 1.
3. Then say: *"Let me list the edge cases now so I can design for them instead of patching later."*
   Name 3–4 out loud and type them as comments:

```python
# n == 0 -> return 0
# all negatives, k negative
# k == 0 with a zero-sum prefix
# single element == k
```

Naming edges *here* rather than at minute 40 is a large part of the "Testing" score, and it
also constrains your design so you don't have to retrofit.

---

## Phase 3 — Approach + complexity, stated BEFORE coding (5 min)

Never start coding on an unconfirmed approach. This is the single highest-leverage rule in
the whole protocol. Use this four-beat script:

**Beat 1 — brute force, then abandon it (15 s).**
> "The brute force is: for every start index, extend to the right and sum — that's O(n²) time,
> O(1) space. With n up to 10^5 that's 10^10 operations, too slow. Let me improve it."

**Beat 2 — the insight, in one sentence (20 s).**
> "The key observation is that a subarray sum is a difference of two prefix sums, so
> `sum(i..j) == k` is the same as `prefix[j] - prefix[i-1] == k`. That turns 'find a subarray'
> into 'find a previously-seen prefix value', which a hash map answers in O(1)."

**Beat 3 — the mechanics, 3–5 sentences (60 s).**
> "So: I walk left to right maintaining a running sum. I keep a `dict[int, int]`
> from prefix value to how many times I've seen it, seeded with `{0: 1}` for the empty prefix.
> At each index I add `count[running - k]` to the answer, then increment `count[running]`.
> Single pass."

**Beat 4 — complexity and trade-off (20 s).**
> "That's O(n) time and O(n) space. I'm trading space for time. If the values were all
> positive I could use a sliding window instead for O(1) space, but negatives break
> monotonicity, so the hash map is the right call here."

Then explicitly hand over:

> "Does that approach sound reasonable before I start coding?"

That question is your safety net. An interviewer who knows you're heading into a dead end
will usually redirect you here — and it costs you 20 seconds instead of 15 minutes.

**If they push back:** don't defend. Ask "what case are you thinking of?", take the hint,
adjust. Adaptability is scored higher than being right the first time.

---

## Phase 4 — Code (20 min)

Talk while you type, but at a low bandwidth — narrate *intent* per block, not per token.
Good: "now the main pass — for each index I'll look up the complement." Bad: reading your
own code out loud character by character.

### Python style rules (these are graded as "Coding quality")

**Named helper lambdas over inline blobs.** Give the idea a name.
```python
def is_feasible(capacity: int) -> bool:
    days = 1
    load = 0
    for w in weights:
        if load + w > capacity:
            days += 1
            load = 0
        load += w
    return days <= max_days
```
That lambda is self-documenting and independently testable in the dry run. Prefer
`[&]` for local helpers; use an explicit return type when it isn't obvious.

**Meaningful names.** `left`/`right`, `windowSum`, `maxFreq`, `prefixCount`, `remaining`.
Single letters are only acceptable for loop indices (`i`, `j`) and coordinates (`r`, `c`).
Never `v1`, `v2`, `temp2`, `helper2`.

**No golfing.** Nested ternaries, comma operators, side effects inside conditions, and
`ans = max(ans, dp[i] = something)` all read as showing off and cost you points when the
interviewer has to decode them. Two clear lines beat one clever one.

**No golfing.** No one-letter aliases like `R = range`, no `from sys import *` tricks, no clever one-liners that hide the logic.
Competitive-programming boilerplate signals "contest coder" not "engineer". Write
Type hints (`list[int]`, `int`) and descriptive names; avoid shadowing builtins.

**Don't mutate inputs by accident.** Annotate parameters (`nums: list[int]`), `n = len(nums)`,
iterate directly (`for word in words`). It's free and it shows habit.

**Early returns / guard clauses.** Handle the degenerate case at the top and get it out of
the way instead of wrapping the whole body in an `if`.
```python
if not nums:
    return 0
if k <= 0 or k > len(nums):
    return []
```

**Other reflexes:**
- `n = len(nums)` once up front. Python ints are signed and unbounded, so there is no `size_t` underflow, but a negative index such as `nums[i - 1]` with `i = 0` silently wraps to the last element.
- `int mid = lo + (hi - lo) / 2;` — never `(lo + hi) / 2`.
- Python ints don't overflow, so no `long long` is needed for any sum, product, or `mid * mid` (mention it).
- Prefer list comprehensions like `[[0] * m for _ in range(n)]` over `[[0] * m] * n` (aliasing bug); no `reserve()` needed.
- `.at()` never — but do keep indices provably in range and say so.
- `NamedTuple`/`dataclass` over nested tuples like `(a, (b, c))`. If you need a heap of triples, define
  `Node = NamedTuple(cost, node, stops)` with `cost` first, so `heapq` orders by it.
- Declare variables at first use, not at the top of the function.

**Skeleton-first if the problem is big.** Write the signature and the 4 block comments
(`// 1. build graph  // 2. seed queue  // 3. BFS  // 4. reconstruct`), get a nod, then fill
them in. If you run out of time, a complete skeleton with 3 of 4 blocks filled scores far
better than a half-written monolith.

---

## Phase 5 — Dry run on the example (5 min)

You are hunting for your own bug before the interviewer finds it. This phase is scored under
both "Testing" and "Communication".

**How to trace out loud, mechanically:**

1. Say what you're doing: *"Let me trace my code against the example I wrote earlier — I'll
   track `left`, `windowSum`, and `best`."*
2. Draw a table. Columns = the 2–4 variables that actually mutate. One row per iteration.
   Do **not** try to hold state in your head; that is how silent debugging starts.

```
i | nums[i] | windowSum | left | best
0 |    2    |     2     |  0   |  0
1 |    3    |     5     |  0   |  0
2 |    1    |     6     |  0   |  3   <- first time sum >= target
3 |    2    |     8->5  |  1   |  3   <- shrink fires
```

3. Read the *code*, not your intention. The bug lives in the gap between them. Point at the
   line you are executing.
4. At the end, compare with the hand-computed answer from phase 2. State the match explicitly:
   *"Gets 3, matches what I computed by hand."*
5. Check loop boundaries deliberately: does `i` reach `n-1`? Is the last window counted after
   the loop exits, or do you need a post-loop flush?
6. If you find a bug: **say it out loud, name it, fix it in place.**
   > "I have a bug — I'm shrinking before I record `best`, so I lose the maximal window. I'll
   > move the update above the shrink."

   Finding and narrating your own bug is a *positive* signal. Silently editing while the
   interviewer guesses what's wrong is a negative one.

---

## Phase 6 — Edge sweep + follow-ups (5 min)

Walk the list you wrote in phase 2, out loud, one at a time, and say what the code does —
not what you hope it does.

> "Empty input: `nums.empty()` returns 0 at the top — handled.
> All negatives with negative `k`: the prefix map doesn't assume monotonicity, so fine.
> `k == 0`: the seeded `{0:1}` entry means a zero-sum prefix is counted once — correct.
> Overflow: Python ints are arbitrary precision, so the running sum can't overflow (in C++/Java it would be `long`), and `n * max|value|` fits."

Then run the general 60-second scan from `03-EDGE-CASE-MASTER.md`. Say what you're doing so
it reads as discipline rather than stalling: *"Let me also check size-1 and all-same."*

**Then take the initiative on follow-ups.** Volunteering these is what separates a strong
hire from a hire:
- *"If this were called repeatedly with different `k`, I'd precompute the prefix array once."*
- *"If the array didn't fit in memory, this streams — one pass, and the map is the only state."*
- *"If I needed the actual subarray and not just the count, I'd store the index instead of
  the count and return `(i+1, j)`."*
- *"The concurrency story: the map is the shared state, so I'd shard by prefix hash."*

And close by asking them something real about the team or the codebase. Two minutes, genuine.

---

## What an L4 interviewer is actually scoring

Four axes, filled into a written feedback form roughly like this:

**1. Problem solving / algorithms & data structures**
- Did you find *an* approach quickly, and did you get to the *right* complexity?
- Did you justify the choice, or pattern-match blindly? "I used a heap" is weak;
  "I need the running minimum over a shrinking frontier, so a heap" is strong.
- Did you take hints well and integrate them, or argue?
- Do you know the complexity of your own code without being asked?

**2. Coding quality**
- Does it compile-in-the-head? Off-by-ones, uninitialized vars, wrong loop bound.
- Is it readable by someone else — naming, decomposition, no golf?
- Idiomatic Python: right built-ins (`Counter`, `defaultdict`, `heapq`, `bisect`), no mutable-default or aliasing bugs, correct container choice.
- Did you finish? A working solution to the confirmed approach beats an elegant fragment.

**3. Communication**
- Could they follow your reasoning without asking "what are you doing?"
- Did you check in before big moves (before coding, before a rewrite)?
- Did you narrate bugs and dead ends, or go silent?
- Was your restatement of the problem accurate?

**4. Testing / rigor**
- Did you enumerate edges *before* coding?
- Did you dry-run without being told to?
- Did you find your own bug?
- Did you handle the degenerate cases in code, not just mention them?

Note what's *not* on the list: knowing the trick instantly, or writing the shortest code.

---

## Top time-sink mistakes (each one has cost people this loop)

**1. Coding before the approach is confirmed.** The worst one. You spend 15 minutes
implementing an O(n²) idea, the interviewer stops you at minute 25, and there is no time
left to write the real solution. Cost: the whole round. *Fix: phase 3 is non-skippable, and
it ends with an explicit "does this sound good?"*

**2. Silent debugging.** You hit a wrong answer at minute 33 and go quiet for four minutes,
staring and re-reading. From the other side of the table this is indistinguishable from
being lost. Cost: your Communication score, plus the minutes. *Fix: never debug silently —
narrate the hypothesis. "The output is off by one, so I suspect my window includes `right`
twice. Let me check that line."*

**3. Over-optimizing early.** Reaching for a segment tree, or O(1) space, or bit-packing
before you have anything working. Cost: you finish nothing. *Fix: get the confirmed approach
correct first, then say "I could reduce space to O(1) here if you want" — offering it scores
almost as well as doing it, at 1% of the risk.*

**4. Rewriting from scratch.** At minute 30 you decide the structure is wrong, select all,
delete. Almost never the right call in a 45-minute round. Cost: usually the round. *Fix:
patch in place. If you genuinely must pivot, say so and get agreement first: "I think my
state definition is wrong — the fix is a 10-line change to the recurrence, not a rewrite."*

**5. Over-clarifying.** Ten minutes of questions to look thorough. It reads as stalling.
*Fix: 4–6 binding questions, then move.*

**6. Ignoring a hint.** They say "what if the array has duplicates?" and you say "right,
duplicates" and keep going. That was not small talk — it was the bug. *Fix: treat every
interviewer question as a bug report. Stop, address it, then continue.*

**7. Explaining the code instead of the idea.** Narrating "now I increment `i`" while the
interviewer waits for *why*. *Fix: narrate at the block level, one sentence of intent per block.*

**8. Not knowing your own complexity.** Fumbling when asked "what's the runtime?" undoes
everything. *Fix: state it in phase 3 and restate it after coding.*

---

## Recovery script — you're stuck at minute 15

You have no approach, or the one you have is wrong. You have 30 minutes. Do this, in order,
out loud. Do not sit in silence.

**Step 0 (10 s) — say it plainly.**
> "Let me take a step back and reason about this out loud."

Naming the reset buys you goodwill and stops the silence penalty immediately.

**Step 1 (60 s) — get the brute force on the screen.**
State it, give its complexity, and offer to code it:
> "The exhaustive version is: enumerate every subset and check. That's O(2^n · n). It's
> correct but too slow. Let me write it as a baseline and then optimize — that way we have
> something working."

A brute force on the screen is worth far more than an empty screen. It also frequently
*reveals* the optimization, because you can see the repeated work.

**Step 2 (60 s) — attack the brute force with one of four questions.** Say which one you're trying:
- *"What am I recomputing?"* → memoize / prefix sums / DP.
- *"Do I need all of it, or just the extreme?"* → heap / running max / greedy.
- *"Is there monotonic structure I can exploit?"* → sorting, two pointers, binary search on the answer.
- *"Is there redundant state I can collapse?"* → smaller DP dimension, rolling array, bitmask.

**Step 3 (60 s) — run the trigger list.** Out loud, quickly, from
`02-PATTERN-DECISION-TREE.md`: contiguous? window or prefix-hash. Ordering constraints?
topo. Min-of-a-max? binary search on answer. Overlapping subproblems? DP. Next-greater?
monotonic stack. Say the mapping as you test it — the interviewer hears structured search,
not flailing.

**Step 4 (30 s) — shrink the problem.** Solve `n = 1`, then `n = 2`, then `n = 3` by hand on
the board and look for the recurrence between them. This cracks DP and game problems
constantly, and it looks like exactly what it is: real problem solving.

**Step 5 (20 s) — ask for the hint, correctly.** Not "I'm stuck" (passive), but a *specific*
question that shows where you are:
> "I've got the O(n²) DP over all pairs, and I can see the transition is monotone in `j`.
> I'm trying to decide between a monotonic deque and binary search on the convex hull to
> drop the inner loop — does one of those look like the intended direction?"

That is not a failure. Asking a well-scoped question after visible independent effort is a
normal, well-scored interaction. Refusing to ask and burning 15 minutes is the failure.

**Step 6 — commit and ship.** By minute 22–25 you must be typing *something*. Pick the best
approach you have — even the brute force — and get it correct, complete, and dry-run. Ranked
outcomes:
1. Optimal, clean, tested.
2. Suboptimal but correct, clean, tested, with the optimal approach described out loud.
3. Optimal approach described, code incomplete.
4. Nothing on the screen.

Outcome 2 passes L4 rounds regularly. Outcome 4 never does. **Never leave a blank screen.**
