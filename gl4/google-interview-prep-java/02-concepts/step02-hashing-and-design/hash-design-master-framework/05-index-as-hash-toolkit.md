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

```java
// LC 41 First Missing Positive — the hardest and most instructive of the family.
int firstMissingPositive(int[] nums) {
    int n = nums.length;
    // Answer is necessarily in [1, n+1]: with n slots, the values 1..n can't all be present
    // unless the answer is n+1.
    for (int i = 0; i < n; i++) {
        // WHILE, not IF: after a swap, the NEW nums[i] may also belong elsewhere.
        while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            // Guard `nums[nums[i]-1] != nums[i]` does double duty: it stops when the target
            // slot already holds the right value AND it prevents an infinite swap loop on
            // duplicates. Comparing VALUES (not indices) is what makes duplicates safe.
            int j = nums[i] - 1;
            int tmp = nums[i]; nums[i] = nums[j]; nums[j] = tmp;   // swap(nums[i], nums[nums[i]-1])
        }
    }
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;       // first slot holding the wrong value
    return n + 1;                                 // 1..n all present
}
// Amortized O(n): every successful swap places at least one value permanently, so the total
// number of swaps across the whole outer loop is ≤ n. Say that when asked "isn't the while
// loop making this O(n²)?" — it's the expected follow-up.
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

```java
// LC 645 Set Mismatch — one pass of placement answers both halves.
int[] findErrorNums(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++)
        while (nums[i] != nums[nums[i] - 1]) {    // values are guaranteed in [1..n] here
            int j = nums[i] - 1;
            int tmp = nums[i]; nums[i] = nums[j]; nums[j] = tmp;
        }
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return new int[]{nums[i], i + 1};   // {duplicate, missing}
    return new int[]{};
}
// The compact loop condition works because every value is in range; 41 needs the extra
// range checks because it doesn't have that guarantee. Know which guarantee you have.
```

```java
// LC 2965 Find Missing and Repeated Values — grid version, values in [1..n²].
int[] findMissingAndRepeatedValues(int[][] grid) {
    int n = grid.length, N = n * n;
    // Sign-marking on the grid itself: mark cell (v-1) as seen by negating it.
    int dup = -1;
    for (int i = 0; i < N; i++) {
        int v = Math.abs(grid[i / n][i % n]);
        int r = (v - 1) / n, c = (v - 1) % n;     // Java has no references to ints: index directly
        if (grid[r][c] < 0) dup = v; else grid[r][c] = -grid[r][c];
    }
    int missing = -1;
    for (int i = 0; i < N; i++)
        if (grid[i / n][i % n] > 0) missing = i + 1;
    return new int[]{dup, missing};
}
// `i/n, i%n` is the flatten/unflatten pair — reuse it for any "treat the grid as an array".
// Also solvable in O(1) space with the two identities: Σv − Σgrid = missing − dup and
// Σv² − Σgrid² = missing² − dup². Mention it; the marking version is easier to get right.
```

---

## 2. Sign marking — mark presence without moving anything

Cheaper and simpler than swapping when you only need "was `v` present?".

```java
// LC 448 Find All Numbers Disappeared in an Array.
List<Integer> findDisappearedNumbers(int[] nums) {
    for (int x : nums) {
        int idx = Math.abs(x) - 1;                // abs(): x may already be negated
        if (nums[idx] > 0) nums[idx] = -nums[idx];
    }
    List<Integer> res = new ArrayList<>();
    for (int i = 0; i < nums.length; i++)
        if (nums[i] > 0) res.add(i + 1);          // slot never marked ⇒ i+1 absent
    return res;
}
// Rules: always read through abs(); guard the flip with `> 0` so double-marking doesn't
// un-negate. Works only when 0 isn't a legal value (0 has no sign) and values are ≥ 1.
// 442 Find All Duplicates: identical loop, but collect when the slot is ALREADY negative.
```

```java
// LC 73 Set Matrix Zeroes — the marking idea in 2D, using row 0 and column 0 as the flags.
void setZeroes(int[][] mat) {
    int m = mat.length, n = mat[0].length;
    boolean firstRow = false, firstCol = false;
    // Row 0 / col 0 have to be handled separately because they double as the flag arrays —
    // their own zero-ness must be remembered outside the matrix.
    for (int j = 0; j < n; j++) if (mat[0][j] == 0) firstRow = true;
    for (int i = 0; i < m; i++) if (mat[i][0] == 0) firstCol = true;

    for (int i = 1; i < m; i++)                   // record flags in the borders
        for (int j = 1; j < n; j++)
            if (mat[i][j] == 0) { mat[i][0] = 0; mat[0][j] = 0; }

    for (int i = 1; i < m; i++)                   // apply, INTERIOR FIRST
        for (int j = 1; j < n; j++)
            if (mat[i][0] == 0 || mat[0][j] == 0) mat[i][j] = 0;

    if (firstRow) for (int j = 0; j < n; j++) mat[0][j] = 0;   // borders LAST
    if (firstCol) for (int i = 0; i < m; i++) mat[i][0] = 0;
}
// The ORDER is the entire problem: zeroing the borders early destroys the flags you still
// need. State the phases out loud — record, apply interior, apply borders.
// The O(m+n)-space version (two boolean arrays) is the one to present first.
```

---

## 3. XOR and sum identities — O(1) space, one pass

```java
// LC 268 Missing Number — three correct approaches; pick by what the interviewer probes.
int missingNumber(int[] nums) {
    int n = nums.length, x = 0;
    for (int i = 0; i < n; i++) x ^= i ^ nums[i];  // XOR all indices and all values
    return x ^ n;                                 // include the index n (loop only hit 0..n-1)
}
// Gauss version: n*(n+1)/2 − Σnums. Correct but can overflow int for large n — say
// "I'd use long" or prefer XOR, which cannot overflow. That remark is the point of
// the problem in a Google interview.

// LC 389 Find the Difference — t is s plus one extra char.
char findTheDifference(String s, String t) {
    char x = 0;
    for (char c : s.toCharArray()) x ^= c;
    for (char c : t.toCharArray()) x ^= c;
    return x;                                     // every paired char cancels
}
// Same identity family: 136 Single Number (XOR all), 137/260 (bit counting / split by a
// differing bit), 2965 (sum and sum-of-squares).
```

**When XOR works:** every element appears an even number of times except the target(s), or a
pairing between two collections. **When it doesn't:** you need counts, order, or three-plus
occurrences — then go back to a map.

---

## 4. Boyer-Moore voting — the O(1)-space majority family

```java
// LC 169 Majority Element (appears > n/2 times).
int majorityElement(int[] nums) {
    int cand = nums[0], count = 0;
    for (int x : nums) {
        if (count == 0) cand = x;                 // no standing candidate → adopt x
        count += (x == cand) ? 1 : -1;            // pair off different elements
    }
    return cand;
}
// The invariant to say: cancelling one occurrence of the majority against one non-majority
// element leaves the majority still in the majority of the remainder. With > n/2, it survives.
// Guaranteed to exist here; otherwise VERIFY with a second pass.

// LC 229 Majority Element II (appears > n/3 times — at most two such elements).
List<Integer> majorityElementII(int[] nums) {
    int c1 = 0, c2 = 1, n1 = 0, n2 = 0;           // c1 != c2 initially — required!
    for (int x : nums) {
        if      (x == c1) n1++;
        else if (x == c2) n2++;
        else if (n1 == 0) { c1 = x; n1 = 1; }
        else if (n2 == 0) { c2 = x; n2 = 1; }
        else { n1--; n2--; }                      // cancel a TRIPLE (x, c1, c2)
    }
    // MANDATORY verification pass: voting only narrows to candidates, it doesn't confirm.
    n1 = n2 = 0;
    for (int x : nums) { if (x == c1) n1++; else if (x == c2) n2++; }
    List<Integer> res = new ArrayList<>();
    if (n1 > nums.length / 3) res.add(c1);
    if (n2 > nums.length / 3) res.add(c2);
    return res;
}
// Two traps: (1) the order of the if-branches — check "matches a candidate" BEFORE "slot is
// empty", or a value can occupy both slots; (2) distinct initial candidates; (3) the
// verification pass is not optional. Generalizes to > n/k with k−1 counters.
```

For the counting-map versions (fine when space is free) and for 1207/2225-style frequency
questions, see toolkit 07.

---

## 5. Cycle detection — Floyd on values, pointers, and states

Three problems on your list are the same algorithm with a different "next" function.

```java
// (a) LC 141/142 Linked List Cycle — next(node) = node.next.
ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {                       // meeting point is INSIDE the cycle
            // Phase 2: reset one pointer to head; both move at speed 1; they meet at entry.
            ListNode p = head;
            while (p != slow) { p = p.next; slow = slow.next; }
            return p;                             // cycle entrance
        }
    }
    return null;
}
// The Phase-2 proof in one line: if the tail before the cycle has length a and the meeting
// point is b steps into a cycle of length c, then a ≡ −b (mod c), so walking a steps from
// head and a steps from the meeting point both land on the entrance. Memorize the statement.
// 160 Intersection of Two Linked Lists is the cousin: advance the longer list by the length
// difference (or the two-pointer switch trick), then walk together.

// (b) LC 202 Happy Number — next(n) = sum of squares of digits.
static int next(int x) { int s = 0; while (x != 0) { int d = x % 10; s += d * d; x /= 10; } return s; }
boolean isHappy(int n) {
    int slow = n, fast = next(n);
    while (fast != 1 && slow != fast) { slow = next(slow); fast = next(next(fast)); }
    return fast == 1;
    // The set version (add until repeat) is equally acceptable and easier to explain;
    // Floyd is the O(1)-space upgrade. Why it terminates at all: values above 999 shrink,
    // so the walk is trapped in a finite state space and must cycle or reach 1.
}

// (c) LC 457 Circular Array Loop — next(i) = (i + nums[i]) mod n, plus a direction rule.
static int nxt(int[] nums, int i) { int n = nums.length; return ((i + nums[i]) % n + n) % n; }   // normalize negatives
boolean circularArrayLoop(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        if (nums[i] == 0) continue;                                  // already-invalidated
        int slow = i, fast = i;
        // Direction must be CONSISTENT: sign changes break the cycle requirement.
        while ((long) nums[slow] * nums[nxt(nums, slow)] > 0 &&
               (long) nums[fast] * nums[nxt(nums, fast)] > 0 &&
               (long) nums[nxt(nums, fast)] * nums[nxt(nums, nxt(nums, fast))] > 0) {
            slow = nxt(nums, slow);
            fast = nxt(nums, nxt(nums, fast));
            if (slow == fast) {
                if (slow != nxt(nums, slow)) return true;            // length-1 loop is invalid
                break;
            }
        }
        // Mark this whole path dead so we never re-walk it: total work stays O(n).
        int j = i, sign = nums[i];
        while ((long) nums[j] * sign > 0) { int k = nxt(nums, j); nums[j] = 0; j = k; }
    }
    return false;
}
// Three separate rules here, each an easy loss: normalize the modulo, reject self-loops,
// and require a consistent sign. The "mark visited by zeroing" keeps it linear.
```

**Also in this family:** 166 Fraction to Recurring Decimal (map *remainder → position*; a
repeated remainder means the decimal repeats — the state space is bounded by the divisor) and
1015 Smallest Integer Divisible by K (walk `r = (10r + 1) % K`; at most K distinct remainders,
and if K is even or ends in 5 the answer is −1 because it can never be all-1s).

```java
// LC 166 Fraction to Recurring Decimal — the remainder map IS the cycle detector.
String fractionToDecimal(int numerator, int denominator) {
    if (numerator == 0) return "0";
    StringBuilder res = new StringBuilder();
    // long everywhere: Integer.MIN_VALUE / -1 overflows int, and |numerator| does too.
    long n = numerator, d = denominator;
    if ((n < 0) != (d < 0)) res.append('-');
    n = Math.abs(n); d = Math.abs(d);
    res.append(n / d);
    long rem = n % d;
    if (rem == 0) return res.toString();
    res.append('.');
    Map<Long, Integer> seen = new HashMap<>();     // remainder -> position in res
    while (rem != 0) {
        Integer pos = seen.get(rem);
        if (pos != null) {                         // this remainder repeated ⇒ cycle
            res.insert(pos, "(");
            res.append(')');
            return res.toString();
        }
        seen.put(rem, res.length());               // record BEFORE producing the digit
        rem *= 10;
        res.append((char) ('0' + rem / d));
        rem %= d;
    }
    return res.toString();
}
// The insight worth saying: long division's entire state is the remainder, so a repeated
// remainder means a repeated digit sequence forever. Integer.MIN_VALUE is the trap (Math.abs + long).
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
- Sum identities overflow `int` — use `long` or prefer XOR.
- Boyer-Moore n/3: branch order, distinct initial candidates, mandatory verification pass.
- Floyd: `fast && fast.next` before dereferencing; Phase 2 restarts from `head`.
- `((x % n) + n) % n` for negative steps (457).
- 166: `long` for Integer.MIN_VALUE, record the remainder position *before* emitting the digit.
