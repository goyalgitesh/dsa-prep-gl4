# Recursion Mastery — Templates, Bugs, Trees, Dry Runs (Python)

Built around your two flagged weak spots: **dry-running without a compiler** and **recursion edge cases under time pressure**. Every template below follows the same shape: contract → buggy code → why it breaks → fixed code → recursion tree → manual dry run (stack-frame style, the way you'd trace it on a Google Doc).

---

## Part 0 — The 5-Question Contract (answer these BEFORE typing code)

| # | Question | Why skipping it causes bugs |
|---|---|---|
| 1 | What does this function **return** (exact meaning)? | If you can't say it in one sentence, you'll return the wrong thing under pressure |
| 2 | What are **ALL** base cases (not just the obvious one)? | Missing a second base case is the #1 cause of infinite recursion/segfault |
| 3 | What **choice(s)** am I making at this level? | Determines 1 call vs 2+ calls vs a loop of calls (backtracking) |
| 4 | What state moves **down** (params) vs lives **outside** (global/reference)? | Mixing these up corrupts either the recursion or the aggregation |
| 5 | How do child results **combine** into my answer? (+, max, min, &&, \|\|) | If you can't name the combine operation, you'll guess wrong live |

Say these 5 things out loud in the interview before writing a line. It costs 20 seconds and prevents most of the bugs below.

```python
class TreeNode:
    def __init__(self, x: int):
        self.val = x
        self.left = None
        self.right = None
```

---

## Template A — Direct compute-and-return recursion

**Contract:** `factorial(n)` returns n!.

**❌ Buggy:**
```python
def factorial(n: int) -> int:
    return n * factorial(n - 1)   # no base case → RecursionError (stack overflow)
```
**Why it breaks:** nothing stops the recursion. Answers Q2 (base cases) with "none" — always fatal.

**✅ Fixed:**
```python
def factorial(n: int) -> int:
    if n <= 1:
        return 1                  # base case covers BOTH n=0 and n=1
    return n * factorial(n - 1)
```

**Recursion tree — factorial(4):**
```
factorial(4)
 └─ 4 * factorial(3)
      └─ 3 * factorial(2)
           └─ 2 * factorial(1)
                └─ 1  (base case, stops here)
```

**Dry run (track exactly like a call stack on paper):**
1. `factorial(4)`: n=4, not ≤1 → must wait for `factorial(3)`. **Frame stack: [4]** (paused)
2. `factorial(3)`: n=3, not ≤1 → wait for `factorial(2)`. **Stack: [4,3]**
3. `factorial(2)`: n=2, not ≤1 → wait for `factorial(1)`. **Stack: [4,3,2]**
4. `factorial(1)`: n=1 ≤1 → return `1` immediately, no further calls. **Pop.**
5. Frame 2 resumes: `2 * 1 = 2` → return `2`. **Pop.**
6. Frame 3 resumes: `3 * 2 = 6` → return `6`. **Pop.**
7. Frame 4 resumes: `4 * 6 = 24` → return `24`. **Pop. Answer: 24.**

| Mistake | Symptom | Fix |
|---|---|---|
| Missing base case | Stack overflow / TLE | Base case is always the first line you write, before the recursive line |
| Base case checks `== 0` only | Fails / infinite loop when input is negative or starts at 1 | Use `<=`/`>=` when a whole range terminates the same way |
| Validating input after the recursive call is written | Negative input never terminates | Guard clause goes at the very top |

---

## Template B — Global MAX/MIN aggregated across all calls

Two sub-patterns. Mixing them up is the most common tree-DP bug in interviews.

- **B1:** the answer **is** what the function returns to its caller (e.g. max depth).
- **B2:** the answer is a **side quantity** computed at every node, separate from what's returned (e.g. diameter, max path sum that can "bend").

### B1 — Max Depth of Binary Tree

**Contract:** `maxDepth(node)` returns the height of the subtree rooted at `node`.

```python
def maxDepth(root: Optional[TreeNode]) -> int:
    if root is None:
        return 0                          # base case: empty subtree has height 0
    left = maxDepth(root.left)
    right = maxDepth(root.right)
    return 1 + max(left, right)           # combine: this node + taller child
```

**Tree:**
```
        1
       / \
      2   3
     /
    4
```
**Recursion tree:**
```
maxDepth(1)
├── maxDepth(2)
│   ├── maxDepth(4)
│   │   ├── maxDepth(null) → 0
│   │   └── maxDepth(null) → 0
│   │        returns 1+max(0,0) = 1
│   └── maxDepth(null) → 0
│        returns 1+max(1,0) = 2
├── maxDepth(3)
│   ├── maxDepth(null) → 0
│   └── maxDepth(null) → 0
│        returns 1+max(0,0) = 1
returns 1+max(2,1) = 3
```

**Dry run:**
1. `maxDepth(1)` needs left subtree result first. Stack: [1]
2. `maxDepth(2)` needs its left first. Stack: [1,2]
3. `maxDepth(4)` needs its left first. Stack: [1,2,4]
4. `maxDepth(null)` (4's left) → returns 0. Pop.
5. `maxDepth(null)` (4's right) → returns 0. Pop.
6. Frame 4 resumes: `1+max(0,0)=1`. Return 1. Pop.
7. Frame 2 resumes: left=1. Now `maxDepth(null)` (2's right) → 0. Pop.
8. Frame 2: `1+max(1,0)=2`. Return 2. Pop.
9. Frame 1 resumes: left=2. Now `maxDepth(3)`: both children null → returns `1+max(0,0)=1`. Pop.
10. Frame 1: `1+max(2,1)=3`. **Answer: 3.**

### B2 — Diameter of Binary Tree (the global-variable trap)

**Contract:** `height(node)` returns height (for the parent's use). `diameter` is a **side effect**, tracked globally, updated at every node.

**❌ Buggy:**
```python
diameter = 0
def height(root: Optional[TreeNode]) -> int:
    global diameter
    if not root:
        return 0
    left = height(root.left)
    right = height(root.right)
    diameter = max(diameter, left + right)
    return diameter               # BUG: returns the aggregate, not the height!
```
**Why it breaks:** the parent call does `1 + max(left, right)` expecting a *height*, but it receives the running `diameter` instead — corrupts every height above this node. This is Q1 (contract) violated: you promised "returns height" and returned something else.

**✅ Fixed:**
```python
diameter = 0                      # must be reset before each fresh call!

def height(root: Optional[TreeNode]) -> int:
    global diameter
    if root is None:
        return 0
    left = height(root.left)
    right = height(root.right)
    diameter = max(diameter, left + right)   # update the SIDE quantity at every node
    return 1 + max(left, right)              # return the CONTRACT quantity (height)
```

**Dry run** (same tree as above): heights bubble up exactly as in B1 (1, 2, 1, 3), but at **each** node we additionally check `left+right`:
- At node 4: left=0,right=0 → `diameter=max(0,0+0)=0`
- At node 2: left=1(from 4),right=0 → `diameter=max(0,1+0)=1`
- At node 3: left=0,right=0 → `diameter=max(1,0)=1`
- At node 1: left=2(from subtree 2),right=1(from subtree 3) → `diameter=max(1,2+1)=3`
- **Answer: diameter = 3** (the longest path bends through node 1, not through the root's return value alone — that's exactly why a plain "return the max" wouldn't have caught it)

| Mistake | Symptom | Fix |
|---|---|---|
| Init running max as `0` when values can be negative | Wrong answer on all-negative input | Init as `float('-inf')` |
| Init running min as `0` | Wrong answer | Init as `float('inf')` |
| Updating the global only at leaves | Misses answers that live at internal nodes | Update at **every** call, before returning |
| Returning the global instead of the local contribution | Corrupts the parent's math | Two different things — what you `return` (contract) vs. what you `track` (side effect) — never conflate them |
| Global not reset between test cases / calls | Stale answer leaks into next run | Reset before starting, or better: avoid globals — return a `(height, diameter)` tuple instead |

---

## Part 2 — Template C: Multiple recursive calls + explicit combine (branching recursion)

**Contract:** `fib(n)` returns the nth Fibonacci number.

```python
def fib(n: int) -> int:
    if n <= 1:
        return n                       # base cases: fib(0)=0, fib(1)=1
    return fib(n - 1) + fib(n - 2)     # combine: SUM of two independent subproblems
```

**Recursion tree — fib(5) (full branching, showing overlap):**
```
fib(5)
├── fib(4)
│   ├── fib(3)
│   │   ├── fib(2)
│   │   │   ├── fib(1) → 1
│   │   │   └── fib(0) → 0
│   │   └── fib(1) → 1
│   └── fib(2)
│       ├── fib(1) → 1
│       └── fib(0) → 0
└── fib(3)
    ├── fib(2)
    │   ├── fib(1) → 1
    │   └── fib(0) → 0
    └── fib(1) → 1
```
Notice `fib(3)` is computed twice from scratch and `fib(2)` three times — **overlapping subproblems**. This is the visual proof that memoization is needed (see the DP doc next).

**Dry run (left branch always fully resolves before the right branch starts):**
1. `fib(5)` waits on `fib(4)`. Stack: [5]
2. `fib(4)` waits on `fib(3)`. Stack: [5,4]
3. `fib(3)` waits on `fib(2)`. Stack: [5,4,3]
4. `fib(2)` waits on `fib(1)`. Stack: [5,4,3,2]
5. `fib(1)` → returns 1. Pop.
6. Frame `fib(2)`: left=1, now call `fib(0)` → returns 0. `fib(2)=1+0=1`. Pop.
7. Frame `fib(3)`: left=1 (from fib(2)). Now call `fib(1)` → returns 1. `fib(3)=1+1=2`. Pop.
8. Frame `fib(4)`: left=2 (from fib(3)). Now call `fib(2)` **again, fresh, no memory of step 6**: → `fib(1)=1, fib(0)=0` → `fib(2)=1`. `fib(4)=2+1=3`. Pop.
9. Frame `fib(5)`: left=3 (from fib(4)). Now call `fib(3)` **again, fresh**: → `fib(2)=1` (via fib(1),fib(0)), then `fib(1)=1` → `fib(3)=1+1=2`. `fib(5)=3+2=5`. **Answer: 5.**

| Mistake | Symptom | Fix |
|---|---|---|
| Computing both recursive calls but forgetting to combine them | Code "runs," wrong answer, hard to spot | Explicitly ask Q5: is it `+`, `max`, `min`, `&&`, `\|\|`? Write it as a named step |
| Not spotting overlapping subproblems | TLE around n>35 for fib-shaped recursion | If two different call chains can reach the same `(state)`, it needs a memo |
| Inconsistent index movement across the two branches (classic in pick/skip knapsack recursion) | Infinite recursion or skipped elements | Every branch must advance its own state — write both recursive calls, then check each one individually against Q4 |

---

## Part 3 — Template D: Backtracking (choose → explore → un-choose)

This generalizes to almost every "find all X" interview problem (subsets, permutations, combinations, N-Queens, word search).

**Contract:** `backtrack(start, path)` appends every valid subset built by extending `path` with elements from index `start` onward.

**❌ Buggy:**
```python
def backtrack(nums: list[int], start: int, path: list[int],
              result: list[list[int]]) -> None:
    result.append(path[:])
    for i in range(start, len(nums)):
        path.append(nums[i])
        backtrack(nums, i, path, result)   # BUG: passes i, not i+1 → infinite reuse of same element
    # BUG: no path.pop() → path keeps growing forever, never un-chosen
```
**Why it breaks two ways at once:**
- `i` instead of `i+1` lets the same element be picked again → infinite recursion (Q3 — the choice isn't shrinking).
- Missing `path.pop()` never undoes the choice → the shared `path` list is corrupted for every subsequent branch (Q4 — state that should be temporary leaks).

**✅ Fixed:**
```python
def backtrack(nums: list[int], start: int, path: list[int],
              result: list[list[int]]) -> None:
    result.append(path[:])                  # record — path[:] COPIES path here (append alone would not)
    for i in range(start, len(nums)):
        path.append(nums[i])                 # CHOOSE
        backtrack(nums, i + 1, path, result) # EXPLORE (i+1: never reuse this index)
        path.pop()                           # UN-CHOOSE — restores path for the next sibling
```

**Recursion tree — nums = [1,2,3]:**
```
                        []
          /             |             \
        [1]            [2]            [3]
       /    \            |
    [1,2]  [1,3]       [2,3]
      |
   [1,2,3]
```

**Dry run:**
1. `start=0, path=[]` → record `[]`.
2. `i=0`: push 1 → `path=[1]` → record `[1]` → recurse `start=1`.
3.   `i=1`: push 2 → `path=[1,2]` → record `[1,2]` → recurse `start=2`.
4.     `i=2`: push 3 → `path=[1,2,3]` → record `[1,2,3]` → recurse `start=3`: loop condition `3<3` false, returns immediately.
5.     Pop 3 → `path=[1,2]`. Loop in this frame ends (i was 2, the last index). Return.
6.   Pop 2 → `path=[1]`. Continue loop: `i=2`: push 3 → `path=[1,3]` → record `[1,3]` → recurse `start=3`: nothing. Pop 3 → `path=[1]`.
7.   Loop ends. Return.
8. Pop 1 → `path=[]`. Continue outer loop: `i=1`: push 2 → `path=[2]` → record `[2]` → recurse `start=2`: `i=2`: push 3 → `[2,3]` → record → pop 3 → `[2]`. Return. Pop 2 → `[]`.
9. `i=2`: push 3 → `path=[3]` → record `[3]` → recurse: nothing. Pop 3 → `[]`.
10. Done. **result = [[], [1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]** — all 8 subsets, each path correctly restored between branches.

| Mistake | Symptom | Fix |
|---|---|---|
| `result.append(path)` in **Python** without copying | Every entry in result ends up identical (all point to the same mutated list) | Python does not copy on `append`; use `path[:]` or `list(path)` (in Java use `new ArrayList<>(path)`) |
| Forgetting `path.pop()` | Path grows unbounded; later branches see leftover elements | Every `append` must have a matching `pop` — treat it as strict stack discipline, check on every return path including early returns |
| Passing `i` instead of `i+1` when elements can't repeat | Same element reused → wrong/infinite output | `i+1` = no reuse (subsets/combinations); `i` = reuse allowed (combination sum with repetition) |
| Not sorting first when the problem says "no duplicate subsets" | Duplicate results in output | Sort `nums`, then inside the loop: `if i > start and nums[i] == nums[i-1]: continue` |
| Off-by-one on the loop bound | Misses last valid pick, or reads past the array | Loop must be `i < len(nums)`, and `start` must equal "last chosen index + 1" |

---

## Part 4 — Template E: Boolean feasibility / "does a way exist"

**Contract:** `canReach(idx, target)` returns true if some subset of `nums[idx..]` sums to `target`.

```python
def canPartition(nums: list[int], idx: int, target: int) -> bool:
    if target == 0:
        return True                                   # base case 1: found it exactly
    if idx == len(nums) or target < 0:
        return False                                  # base case 2: ran out of elements or overshot
    # choice: include nums[idx], OR skip it — either working is enough
    return (canPartition(nums, idx + 1, target - nums[idx])
            or canPartition(nums, idx + 1, target))
```

**Dry run — nums=[3,2], target=5:**
1. `canPartition(0,5)`: target≠0, idx≠size, target≥0. Try include: `canPartition(1, 5-3=2)`.
2.   `canPartition(1,2)`: target≠0. Try include: `canPartition(2, 2-2=0)`.
3.     `canPartition(2,0)`: **target==0 → return true.**
4.   Step 2's "include" branch already returned true → short-circuits, doesn't even try "skip." Returns true.
5. Step 1's "include" branch returned true → short-circuits. **Final answer: true.**

| Mistake | Fix |
|---|---|
| Checking `target<0` only after `idx==size`, or omitting it | Combine both in one base-case line, or check `target<0` first for a fast fail |
| Using `&&` when the semantics need "any one path works" | Ask: do I need ALL branches to succeed, or is ONE enough? That decides `&&` vs `\|\|` |
| Forgetting the `idx` bound entirely | Recursion runs past the array → crash/UB |

---

## Part 5 — 60-Second Pre-Submit Checklist

Run this before you say "I'm confident" in the interview:

| Check | Ask yourself |
|---|---|
| Base case coverage | Empty input? n=0? n=1? Single element? Did I cover every terminal condition, not just the obvious one? |
| Extreme-value init | Tracking a max → init `float('-inf')`, not `0`. Tracking a min → init `float('inf')`. |
| Return vs. side effect | Am I 100% sure what this function *returns* (contract) vs. what it *tracks* globally? Never let one leak into the other. |
| Index movement, every branch | For **each** recursive call site (not just the first one) — did the index/pointer move correctly? |
| Copy vs. reference | Any mutable container added to a result set — is it decoupled from later mutation (manual copy in Python: `path[:]` / `list(path)`)? |
| Backtrack symmetry | Every `push`/choose has a matching `pop`/undo — including on early-return paths. |
| Overlap check | Could two different call paths reach the same `(state)` twice? If yes → flag for memoization. |
| One tiny trace | Before generalizing, mentally run n=1 or a 2-element array through your own code, on paper. |

---

Recursion foundation done. Ready for the DP document next (brute force → memoization → tabulation → space optimization, same Python/dry-run/tree format), or we can do live practice first — you write a solution to a problem, I review it exactly like an interviewer would.
