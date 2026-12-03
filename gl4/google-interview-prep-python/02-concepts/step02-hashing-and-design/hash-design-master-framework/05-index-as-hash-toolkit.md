# Toolkit 05 — Index-as-Hash: O(1) Extra Space Without a Map

> Covers: cyclic placement (swap into position), sign marking, XOR/sum identities,
> matrix first-row/column flags, Floyd cycle detection on values and pointers,
> Boyer-Moore voting, and the "state space bounds the loop" idea.

**Trigger:** the problem says **"O(1) extra space"** or **"without using extra space"** and the
values live in a bounded range — almost always `[1..n]` or `[0..n]` for an array of length `n`.

**The idea:** if values are in `[1..n]`, the array of length `n` is *already* a hash table with
`n` slots and a perfect hash function `h(v) = v − 1`. You don't need a map; you need to
**rearrange or mark** the array in place.

Interviewers use this family to test whether you can find the bijection. Always give the hash-set
solution first ("O(n) time, O(n) space"), then say *"since values are in [1..n], I can use the
array itself as the table and get O(1) space"* — that sequencing is what scores.

---

## 1. Cyclic placement — put value `v` at index `v−1`

```python
# LC 41 First Missing Positive — the hardest and most instructive of the family.
def first_missing_positive(nums: list[int]) -> int:
    n = len(nums)
    # Answer is necessarily in [1, n+1]: with n slots, the values 1..n can't all be present
    # unless the answer is n+1.
    for i in range(n):
        # WHILE, not IF: after a swap, the NEW nums[i] may also belong elsewhere.
        while 0 < nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            # Guard `nums[nums[i]-1] != nums[i]` does double duty: it stops when the target
            # slot already holds the right value AND it prevents an infinite swap loop on
            # duplicates. Comparing VALUES (not indices) is what makes duplicates safe.
            # Python gotcha: with a tuple swap, the RHS index nums[i] - 1 is evaluated first,
            # but the LHS targets are assigned left to right, so write the target index in a variable.
            j = nums[i] - 1
            nums[i], nums[j] = nums[j], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1                          # first slot holding the wrong value
    return n + 1                                  # 1..n all present
# Amortized O(n): every successful swap places at least one value permanently, so the total
# number of swaps across the whole outer loop is ≤ n. Say that when asked "isn't the while
# loop making this O(n²)?" — it's the expected follow-up.
```

**The same placement loop, four different questions:**

| Problem | After placing, the answer is… |
|---|---|
| 41 First Missing Positive | first index `i` with `nums[i] != i+1`, else `n+1` |
| 442 Find All Duplicates | every index `i` with `nums[i] != i+1` → collect `nums[i]` |
| 448 Find All Numbers Disappeared | every index `i` with `nums[i] != i+1` → collect `i+1` |
| 645 Set Mismatch | that same index gives both: duplicate = `nums[i]`, missing = `i+1` |
| 2965 Find Missing and Repeated Values (grid) | flatten `r*n+c` → same logic on `[1..n²]` |
| 268 Missing Number | values in `[0..n]` → place `v` at index `v` (or use XOR, §3) |
| 287 Find the Duplicate Number | can't modify → Floyd on the value graph (§5) |

```python
# LC 645 Set Mismatch — one pass of placement answers both halves.
def find_error_nums(nums: list[int]) -> list[int]:
    n = len(nums)
    for i in range(n):
        while nums[i] != nums[nums[i] - 1]:       # values are guaranteed in [1..n] here
            j = nums[i] - 1                       # compute the index first (see LC 41 note)
            nums[i], nums[j] = nums[j], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return [nums[i], i + 1]               # [duplicate, missing]
    return []
# The compact loop condition works because every value is in range; 41 needs the extra
# range checks because it doesn't have that guarantee. Know which guarantee you have.
```

```python
# LC 2965 Find Missing and Repeated Values — grid version, values in [1..n²].
def find_missing_and_repeated_values(grid: list[list[int]]) -> list[int]:
    n = len(grid)
    N = n * n
    # Sign-marking on the grid itself: mark cell (v-1) as seen by negating it.
    dup = -1
    for i in range(N):
        v = abs(grid[i // n][i % n])
        r, c = (v - 1) // n, (v - 1) % n          # Python has no reference to a cell: index it
        if grid[r][c] < 0:
            dup = v
        else:
            grid[r][c] = -grid[r][c]
    missing = -1
    for i in range(N):
        if grid[i // n][i % n] > 0:
            missing = i + 1
    return [dup, missing]
# `i // n, i % n` is the flatten/unflatten pair — reuse it for any "treat the grid as an array".
# Also solvable in O(1) space with the two identities: Σv − Σgrid = missing − dup and
# Σv² − Σgrid² = missing² − dup². Mention it; the marking version is easier to get right.
```

---

## 2. Sign marking — mark presence without moving anything

Cheaper and simpler than swapping when you only need "was `v` present?".

```python
# LC 448 Find All Numbers Disappeared in an Array.
def find_disappeared_numbers(nums: list[int]) -> list[int]:
    for x in nums:
        idx = abs(x) - 1                          # abs(): x may already be negated
        if nums[idx] > 0:
            nums[idx] = -nums[idx]
    res = []
    for i in range(len(nums)):
        if nums[i] > 0:
            res.append(i + 1)                     # slot never marked ⇒ i+1 absent
    return res
# Rules: always read through abs(); guard the flip with `> 0` so double-marking doesn't
# un-negate. Works only when 0 isn't a legal value (0 has no sign) and values are ≥ 1.
# 442 Find All Duplicates: identical loop, but collect when the slot is ALREADY negative.
```

```python
# LC 73 Set Matrix Zeroes — the marking idea in 2D, using row 0 and column 0 as the flags.
def set_zeroes(mat: list[list[int]]) -> None:
    m, n = len(mat), len(mat[0])
    # Row 0 / col 0 have to be handled separately because they double as the flag arrays —
    # their own zero-ness must be remembered outside the matrix.
    first_row = any(mat[0][j] == 0 for j in range(n))
    first_col = any(mat[i][0] == 0 for i in range(m))

    for i in range(1, m):                         # record flags in the borders
        for j in range(1, n):
            if mat[i][j] == 0:
                mat[i][0] = 0
                mat[0][j] = 0

    for i in range(1, m):                         # apply, INTERIOR FIRST
        for j in range(1, n):
            if mat[i][0] == 0 or mat[0][j] == 0:
                mat[i][j] = 0

    if first_row:                                 # borders LAST
        for j in range(n):
            mat[0][j] = 0
    if first_col:
        for i in range(m):
            mat[i][0] = 0
# The ORDER is the entire problem: zeroing the borders early destroys the flags you still
# need. State the phases out loud — record, apply interior, apply borders.
# The O(m+n)-space version (two boolean arrays) is the one to present first.
```

---

## 3. XOR and sum identities — O(1) space, one pass

```python
# LC 268 Missing Number — three correct approaches; pick by what the interviewer probes.
def missing_number(nums: list[int]) -> int:
    n = len(nums)
    x = 0
    for i in range(n):
        x ^= i ^ nums[i]                          # XOR all indices and all values
    return x ^ n                                  # include the index n (loop only hit 0..n-1)
# Gauss version: n*(n+1)//2 − sum(nums). Correct, and in Python it cannot overflow (in C++/Java
# it can for large n, which is why XOR is preferred there). Still worth mentioning XOR.

# LC 389 Find the Difference — t is s plus one extra char.
def find_the_difference(s: str, t: str) -> str:
    x = 0
    for c in s:
        x ^= ord(c)
    for c in t:
        x ^= ord(c)
    return chr(x)                                 # every paired char cancels
# Same identity family: 136 Single Number (XOR all), 137/260 (bit counting / split by a
# differing bit), 2965 (sum and sum-of-squares).
```

**When XOR works:** every element appears an even number of times except the target(s), or a
pairing between two collections. **When it doesn't:** you need counts, order, or three-plus
occurrences — then go back to a map.

---

## 4. Boyer-Moore voting — the O(1)-space majority family

```python
# LC 169 Majority Element (appears > n/2 times).
def majority_element(nums: list[int]) -> int:
    cand, count = nums[0], 0
    for x in nums:
        if count == 0:
            cand = x                              # no standing candidate → adopt x
        count += 1 if x == cand else -1           # pair off different elements
    return cand
# The invariant to say: cancelling one occurrence of the majority against one non-majority
# element leaves the majority still in the majority of the remainder. With > n/2, it survives.
# Guaranteed to exist here; otherwise VERIFY with a second pass.

# LC 229 Majority Element II (appears > n/3 times — at most two such elements).
def majority_element_ii(nums: list[int]) -> list[int]:
    c1, c2, n1, n2 = 0, 1, 0, 0                   # c1 != c2 initially — required!
    for x in nums:
        if x == c1:
            n1 += 1
        elif x == c2:
            n2 += 1
        elif n1 == 0:
            c1, n1 = x, 1
        elif n2 == 0:
            c2, n2 = x, 1
        else:
            n1 -= 1
            n2 -= 1                               # cancel a TRIPLE (x, c1, c2)
    # MANDATORY verification pass: voting only narrows to candidates, it doesn't confirm.
    n1 = n2 = 0
    for x in nums:
        if x == c1:
            n1 += 1
        elif x == c2:
            n2 += 1
    res = []
    if n1 > len(nums) // 3:
        res.append(c1)
    if n2 > len(nums) // 3:
        res.append(c2)
    return res
# Two traps: (1) the order of the if-branches — check "matches a candidate" BEFORE "slot is
# empty", or a value can occupy both slots; (2) distinct initial candidates; (3) the
# verification pass is not optional. Generalizes to > n/k with k−1 counters.
```

For the counting-map versions (fine when space is free) and for 1207/2225-style frequency
questions, see toolkit 07.

---

## 5. Cycle detection — Floyd on values, pointers, and states

Three problems on your list are the same algorithm with a different "next" function.

```python
# (a) LC 141/142 Linked List Cycle — next(node) = node.next.
def detect_cycle(head: "ListNode | None") -> "ListNode | None":
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:                          # meeting point is INSIDE the cycle
            # Phase 2: reset one pointer to head; both move at speed 1; they meet at entry.
            p = head
            while p is not slow:
                p = p.next
                slow = slow.next
            return p                              # cycle entrance
    return None
# The Phase-2 proof in one line: if the tail before the cycle has length a and the meeting
# point is b steps into a cycle of length c, then a ≡ −b (mod c), so walking a steps from
# head and a steps from the meeting point both land on the entrance. Memorize the statement.
# 160 Intersection of Two Linked Lists is the cousin: advance the longer list by the length
# difference (or the two-pointer switch trick), then walk together.

# (b) LC 202 Happy Number — next(n) = sum of squares of digits.
def is_happy(n: int) -> bool:
    def next_(x: int) -> int:
        s = 0
        while x:
            d = x % 10
            s += d * d
            x //= 10
        return s
    slow, fast = n, next_(n)
    while fast != 1 and slow != fast:
        slow = next_(slow)
        fast = next_(next_(fast))
    return fast == 1
    # The set version (add until repeat) is equally acceptable and easier to explain;
    # Floyd is the O(1)-space upgrade. Why it terminates at all: values above 999 shrink,
    # so the walk is trapped in a finite state space and must cycle or reach 1.

# (c) LC 457 Circular Array Loop — next(i) = (i + nums[i]) mod n, plus a direction rule.
def circular_array_loop(nums: list[int]) -> bool:
    n = len(nums)
    def nxt(i: int) -> int:
        return (i + nums[i]) % n                  # Python % is already non-negative for n > 0
    for i in range(n):
        if nums[i] == 0:
            continue                              # already-invalidated
        slow = fast = i
        # Direction must be CONSISTENT: sign changes break the cycle requirement.
        while (nums[slow] * nums[nxt(slow)] > 0 and
               nums[fast] * nums[nxt(fast)] > 0 and
               nums[nxt(fast)] * nums[nxt(nxt(fast))] > 0):
            slow = nxt(slow)
            fast = nxt(nxt(fast))
            if slow == fast:
                if slow != nxt(slow):
                    return True                   # length-1 loop is invalid
                break
        # Mark this whole path dead so we never re-walk it: total work stays O(n).
        j, sign = i, nums[i]
        while nums[j] * sign > 0:
            k = nxt(j)
            nums[j] = 0
            j = k
    return False
# Three separate rules here, each an easy loss: normalize the modulo (Python's % does it for
# you; in C++/Java use ((x % n) + n) % n), reject self-loops, and require a consistent sign.
# The "mark visited by zeroing" keeps it linear.
```

**Also in this family:** 166 Fraction to Recurring Decimal (map *remainder → position*; a
repeated remainder means the decimal repeats — the state space is bounded by the divisor) and
1015 Smallest Integer Divisible by K (walk `r = (10r + 1) % K`; at most K distinct remainders,
and if K is even or ends in 5 the answer is −1 because it can never be all-1s).

```python
# LC 166 Fraction to Recurring Decimal — the remainder map IS the cycle detector.
def fraction_to_decimal(numerator: int, denominator: int) -> str:
    if numerator == 0:
        return "0"
    res = []
    # Python ints don't overflow, so INT_MIN / -1 is not a trap here (C++ needs long long).
    n, d = numerator, denominator
    if (n < 0) != (d < 0):
        res.append('-')
    n, d = abs(n), abs(d)
    res.append(str(n // d))
    rem = n % d
    if rem == 0:
        return ''.join(res)
    res.append('.')
    seen: dict[int, int] = {}                     # remainder -> position in res
    while rem:
        if rem in seen:                           # this remainder repeated ⇒ cycle
            res.insert(seen[rem], '(')
            res.append(')')
            return ''.join(res)
        seen[rem] = len(res)                      # record BEFORE producing the digit
        rem *= 10
        res.append(str(rem // d))
        rem %= d
    return ''.join(res)
# The insight worth saying: long division's entire state is the remainder, so a repeated
# remainder means a repeated digit sequence forever. INT_MIN is the trap in C++/Java (needs long);
# Python ints are arbitrary precision. (res is a list of string pieces; seen[] stores list
# indices, and list.insert at that index is the same cut point as the C++ string insert.)
```

---

## 6. When index-as-hash does NOT apply

- Values outside `[0..n]` or unbounded → you need a real map.
- The array is **read-only** (287 says so) → Floyd on the value graph, or binary search on
  the value range counting elements ≤ mid.
- You must preserve the input order/content (and can't restore it) → say the space tradeoff
  out loud rather than mutating silently. Mutating the caller's array is a real code-review
  objection; in an interview, note it: *"this mutates the input; I can restore it in a second
  pass if that matters."*
- Duplicates plus the need for *counts* (not just presence) → the array only stores one bit
  per slot via sign; counts need a map.

---

## Edge-case quick list for this toolkit

- Placement loops: `while`, not `if`; compare **values** at the target slot to stop on
  duplicates; the range guard prevents out-of-bounds when values may exceed `n`.
- Sign marking: read through `abs()`; guard the negation with `> 0`; fails if 0 is a value.
- 73: record flags → apply interior → apply borders, in that order.
- Sum identities overflow fixed-width ints in C++/Java — Python ints don't overflow, but XOR is still the clean answer.
- Boyer-Moore n/3: branch order, distinct initial candidates, mandatory verification pass.
- Floyd: `fast and fast.next` before dereferencing; Phase 2 restarts from `head`.
- `((x % n) + n) % n` for negative steps (457).
- 166: arbitrary-precision Python int handles INT_MIN, record the remainder position *before* emitting the digit.
