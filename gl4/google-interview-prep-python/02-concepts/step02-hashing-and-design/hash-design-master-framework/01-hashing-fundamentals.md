# Toolkit 01 — Hashing Fundamentals: Containers, Keys, and Speed

> Covers: which container to reach for, composite keys (pairs/tuples/grids/strings),
> custom hashes and the anti-collision hack, `array<int,26>` vs map, bitmask-instead-of-set,
> frequency-map idioms, and the Python gotchas that silently cost you the problem.

**Read this once properly.** Every other toolkit assumes these idioms.

---

## 1. Container selection — the decision is mechanical

```
Do you need keys in SORTED order, or bisect_left / "nearest key" / range iteration?
  ├─ YES → SortedDict / SortedList    (O(log n), sortedcontainers)
  └─ NO  → dict / set                 (O(1) average)

Are the keys small integers in a known range [0, R) with R ≲ 1e7?
  └─ YES → plain list                 (fastest — no hashing at all)

Are the keys lowercase letters / uppercase / ASCII?
  └─ YES → [0] * 26 / [0] * 128

Do you need DUPLICATE keys kept, with ordered access?
  └─ SortedList (multiset)  (careful: remove(value) removes only ONE copy)

Do you need "the set of symbols present" for ≤ 32/64 symbols?
  └─ int BITMASK — set ops become |, &, ^, int.bit_count()
```

**Interview line to say:** *"`dict` is O(1) average but O(n) worst under collisions;
for lowercase letters I'll use a fixed 26-array instead — same asymptotics, much smaller
constant, and no hash-collision risk."* That single sentence often earns the "knows Python" tick.

---

## 2. The frequency-map idioms — write these without thinking

```python
from collections import Counter, defaultdict

# ── COUNT ────────────────────────────────────────────────────────────────────
cnt = defaultdict(int)  # or Counter(nums)
for x in nums:
    cnt[x] += 1                           # defaultdict supplies 0 — safe

# ── READ WITHOUT INSERTING (important inside loops over a map!) ──────────────
c = cnt.get(x, 0)                         # cnt[x] on a defaultdict would INSERT a 0 entry
if x in cnt:                              # preferred: membership test, no insertion
    pass  # cnt[x]

# ── DECREMENT AND ERASE-WHEN-ZERO (the sliding-window "distinct" invariant) ──
cnt[x] -= 1
if cnt[x] == 0:
    del cnt[x]                            # now len(cnt) == number of DISTINCT values
                                          # Forget the del and len() is meaningless.

# ── LETTERS: use a list ──────────────────────────────────────────────────────
f = [0] * 26                              # zero-initialized list
for ch in s:
    f[ord(ch) - ord('a')] += 1

# ── FREQUENCY OF FREQUENCIES (1207 Unique Occurrences, 2784, 1657) ──────────
seenFreq = set()
for k, v in cnt.items():
    if v in seenFreq:                     # (inside the function)
        return False
    seenFreq.add(v)
```

`insert().second` is the cleanest "was it new?" test — use it for dedupe checks
(217 Contains Duplicate is literally this one line in a loop).

---

## 3. Composite keys — four ways, in order of preference

### 3a. Pack into a single integer (best: fast, no custom hash)

```python
# Grid cell (r,c) with c < COLS:
key = r * COLS + c                                  # classic flatten
# Unknown/negative coords (874 Walking Robot, 963 Rectangles, 149 Points):
key = ((x + 30000) << 20) | (y + 30000)             # offset makes both non-negative
# Two ints, both fit in 32 bits:
key = (a << 32) ^ (b & 0xFFFFFFFF)                  # mask b! (negatives are infinite-width in Python)
```

The `& 0xFFFFFFFF` mask matters: `(a << 32) | b` with negative `b` is an infinite-width negative number that sign-extends and
smears the high bits, silently colliding different pairs.

### 3b. Two-level map (readable, no packing)

```python
from collections import defaultdict
from sortedcontainers import SortedDict, SortedList  # pip install sortedcontainers; or use bisect.insort on a list

grid = defaultdict(dict)                            # grid[r][c]
byCol = SortedDict()                                # 987 Vertical Order: col → row → values (SortedDict of SortedDict of SortedList)
```

### 3c. Custom hash for `tuple` / `list`

```python
# Tuples are hashable out of the box - no custom hash needed:
mp = {}
mp[(1, 2)] = 5                                       # (1,2) and (2,1) are different keys

# Custom hash for your own class (do NOT use first ^ second: symmetric ⇒ (1,2) and (2,1) collide)
class PairKey:
    def __init__(self, first: int, second: int):
        self.first, self.second = first, second

    def __eq__(self, other):
        return self.first == other.first and self.second == other.second

    def __hash__(self):
        return hash((self.first, self.second))      # tuple hash mixes the fields

# For list keys (49, 2001): lists are unhashable, convert to a tuple
mp[tuple([1, 2, 3])] = 1
```

### 3d. String key (slow but bulletproof — fine for interviews)

```python
key = str(r) + "," + str(c)      # the comma is MANDATORY:
# without it, (1,23) and (12,3) both become "123".
```

Say out loud: *"I'll pack the pair into a single int (or just use a tuple key) to avoid a custom hash; the delimiter
version works too but allocates."*

---

## 4. `dict` speed & the collision attack

```python
# 1) Python's dict has no reserve() / max_load_factor(); it resizes itself.
#    Build once from a comprehension / Counter when you can.
cnt = Counter(nums)

# 2) ANTI-HACK HASH. CPython hashes small ints with the IDENTITY function, so a test built
#    from keys that collide in the table degrades to O(n) per op. Judges do exploit this.
#    Defence: XOR every key with a random per-run value.
import random
RANDOM = random.getrandbits(62)

def splitmix64(x: int) -> int:
    x = (x + 0x9e3779b97f4a7c15) & 0xFFFFFFFFFFFFFFFF
    x = ((x ^ (x >> 30)) * 0xbf58476d1ce4e5b9) & 0xFFFFFFFFFFFFFFFF
    x = ((x ^ (x >> 27)) * 0x94d049bb133111eb) & 0xFFFFFFFFFFFFFFFF
    return x ^ (x >> 31)

safe = {}
safe[splitmix64(x ^ RANDOM)] = 1   # or simply safe[x ^ RANDOM] = 1
```

If a hash-heavy solution TLEs and the logic is right, the fix order is:
**(1)** switch to a `list`/array if keys are bounded, **(2)** build the dict once (no `reserve` in Python), **(3)** `SafeHash` (XOR with a random value).

---

## 5. Bitmask instead of a set — the ≤26 symbols superpower

When the universe is ≤ 32 symbols, an `int` **is** a hash set with O(1) everything and
free set algebra. This shows up constantly on your list.

```python
mask = 0
mask |= 1 << (ord(ch) - ord('a'))                     # insert
has = mask >> (ord(ch) - ord('a')) & 1                # membership
distinct = mask.bit_count()                           # size (Python 3.10+; or bin(mask).count('1'))
allPresent = (mask == (1 << 26) - 1)                  # 1832 Pangram, 1461-style completeness
mask ^= 1 << (ord(ch) - ord('a'))                     # PARITY toggle (odd/even counts)
subset = (a & b) == a                                 # 1684 Consistent Strings: word ⊆ allowed
disjoint = (a & b) == 0                               # "no common letter" pair problems
```

| Problem | Mask use |
|---|---|
| 1832 Pangram | one pass, compare to `(1<<26)−1` |
| 2351 First Letter to Appear Twice | membership test before insert |
| 1684 Consistent Strings | subset test `(w & allowed) == w` |
| 1915 Wonderful Substrings | prefix **parity** mask + count map (toolkit 03 §4) |
| 1763 Longest Nice Substring | need `lower == upper` masks → divide & conquer |
| 2657 Prefix Common Array | two masks, `(a & b).bit_count()` per prefix |
| 36/37 Sudoku | 9 row + 9 col + 9 box masks, `&` to test legality |
| 1461 All Binary Codes of Size K | rolling k-bit window value → seen set/bitset |

**Interview line:** *"The alphabet is 26 letters, so instead of a set per window I'll keep a
26-bit integer — membership and 'all present' become single instructions."*

---

## 6. Ordered containers — the three things only `SortedDict` can do

```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

m = SortedDict()
i = m.bisect_left(x)       # index of first key >= x   ← "next greater/equal"
i2 = m.bisect_right(x)     # index of first key >  x
if i2 > 0:
    i2 -= 1                # ← THE IDIOM for "greatest key <= x" (interval problems); m.peekitem(i2)
for k, v in m.items():     # ascending iteration (greedy from smallest)
    pass
```

Reach for `map`/`set` only when you need one of:
1. **nearest key** (`bisect_left`) — interval merging (715), closest value queries;
2. **ascending sweep** — greedy "take the smallest available" (846 Hand of Straights,
   1296 k-consecutive, 1330-style);
3. **ordered range erase** — absorbing a span of intervals in one `erase(first, last)`.

Otherwise `dict` + one sort is faster and simpler.

```python
from sortedcontainers import SortedList  # pip install sortedcontainers; or use bisect.insort on a list

# multiset caveat (2034 Stock Price, 3488, ordered-window problems):
ms = SortedList()
ms.remove(5)            # removes ONE 5 (ValueError if absent) — unlike C++ erase(value), which erased EVERY 5
while 5 in ms:          # to erase EVERY 5, loop (or keep a count dict)
    ms.remove(5)
mx, mn = ms[-1], ms[0]  # cheap max/min
```

---

## 7. Sorting/canonicalizing as a hash key (preview of toolkit 06)

Two objects are "the same" ⇔ their canonical keys are byte-identical. The three canonicalizers:

```python
import math

# (a) SORT the contents — anagram identity, O(L log L)
key = "".join(sorted(s))

# (b) COUNT the contents — anagram identity, O(L), needs a hashable counter
f = [0] * 26
for ch in s:
    f[ord(ch) - ord('a')] += 1
key = tuple(f)             # tuples are hashable - no custom hash needed

# (c) REDUCE by gcd — ratio identity (2001 rectangles, 149 slopes)
g = math.gcd(abs(dx), abs(dy))
if g:
    dx //= g
    dy //= g
if dx < 0 or (dx == 0 and dy < 0):
    dx, dy = -dx, -dy      # normalize the SIGN too
```

Sign normalization in (c) is the trap: slope `1/2` and `−1/−2` must produce the same key.

---

## 8. The seven Python gotchas that lose problems

1. **`mp[k]` inserts.** Reading a missing key inside a loop over the same map invalidates
   missing keys and inflates `len()`. Use `in` / `.get()`.
2. **`array<int,26> f;` is garbage** without `{}`. Always `array<int,26> f{};`.
3. **`dict` for letters** is slower than `[0] * 26` — fine for
   correctness, but say you'd swap it.
4. **Erase during iteration**: `it = mp.erase(it);` — never `mp.erase(it); ++it;`.
5. **`SortedList.remove(value)`** removes only one copy, so keep a count `dict` if you need "erase all" (see §6).
6. **Packed keys and sums**: `r * COLS + c`, and plain `int` (no overflow) for any sum
   accumulator (`ans += cnt[x]` where cnt can be ~1e5 → ~1e10).
7. **Static/global maps persist between LeetCode test cases** — clear them in the constructor
   or make them members.

---

## 9. Two "not-really-hashing" lookups you still must know

Both appear on your list and both are just a **table**, not a map:

```python
# 12 Integer to Roman — greedy over a descending value table.
def intToRoman(num: int) -> str:
    val = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]
    sym = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"]
    res = []
    for i in range(13):
        while num >= val[i]:  # while, not if
            num -= val[i]
            res.append(sym[i])
    return "".join(res)

# 13 Roman to Integer — value map + "smaller before larger means subtract".
def romanToInt(s: str) -> int:
    v = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    res = 0
    for i in range(len(s)):
        # Look ONE ahead: IV = 5-1. No special-casing of the six pairs needed.
        res += -v[s[i]] if (i + 1 < len(s) and v[s[i]] < v[s[i + 1]]) else v[s[i]]
    return res
```

The lesson generalizes: **a fixed table beats branching logic**, and "compare with the
neighbor" beats enumerating special cases. Same idea powers 953 Verifying an Alien Dictionary
(`char → rank` array, then pairwise compare) and 17 Letter Combinations (`digit → letters`
table, then backtrack).

---

## Edge-case quick list for this toolkit

- `{}`-initialize every fixed-size counter array.
- Delimiter in string keys; `(unsigned)` cast in packed keys; `1LL *` before multiplying.
- Erase-on-zero if `size()` must mean "distinct count".
- Normalize sign/gcd before using a ratio or slope as a key.
- Bitmask assumes ≤ 26/32/64 symbols — check the constraint before committing.
- `dict` worst case is O(n): if TLE with correct logic, suspect the hash.
