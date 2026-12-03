# Toolkit 01 — Hashing Fundamentals: Containers, Keys, and Speed

> Covers: which container to reach for, composite keys (pairs/tuples/grids/strings),
> custom hashes and the anti-collision hack, `array<int,26>` vs map, bitmask-instead-of-set,
> frequency-map idioms, and the Java gotchas that silently cost you the problem.

**Read this once properly.** Every other toolkit assumes these idioms.

---

## 1. Container selection — the decision is mechanical

```
Do you need keys in SORTED order, or ceilingKey / "nearest key" / range iteration?
  ├─ YES → TreeMap / TreeSet          (O(log n), red-black tree)
  └─ NO  → HashMap / HashSet          (O(1) average)

Are the keys small integers in a known range [0, R) with R ≲ 1e7?
  └─ YES → plain int[] array          (fastest — no hashing at all)

Are the keys lowercase letters / uppercase / ASCII?
  └─ YES → int[26] / int[128]

Do you need DUPLICATE keys kept, with ordered access?
  └─ multiset → TreeMap<K,Integer> counts  (careful: remove(key) erases ALL copies)

Do you need "the set of symbols present" for ≤ 32/64 symbols?
  └─ int / long BITMASK — set ops become |, &, ^, Integer.bitCount
```

**Interview line to say:** *"`HashMap` is O(1) average but O(n) worst under collisions;
for lowercase letters I'll use a fixed 26-array instead — same asymptotics, much smaller
constant, and no hash-collision risk."* That single sentence often earns the "knows Java" tick.

---

## 2. The frequency-map idioms — write these without thinking

```java
import java.util.*;

// ── COUNT ────────────────────────────────────────────────────────────────────
Map<Integer,Integer> cnt = new HashMap<>();
for (int x : nums) cnt.merge(x, 1, Integer::sum);   // merge handles the missing key — safe

// ── READ WITHOUT INSERTING (Java's get/getOrDefault never insert) ────────────
int c = cnt.getOrDefault(x, 0);           // preferred: one lookup, no insertion
Integer v = cnt.get(x);                   // null if absent — unboxing a null would NPE!
if (v != null) { /* v */ }

// ── DECREMENT AND REMOVE-WHEN-ZERO (the sliding-window "distinct" invariant) ─
if (cnt.merge(x, -1, Integer::sum) == 0) cnt.remove(x);   // now cnt.size() == number of DISTINCT values
                                          // Forget the remove and size() is meaningless.

// ── LETTERS: use an array ────────────────────────────────────────────────────
int[] f = new int[26];                    // Java zero-initializes arrays automatically
for (char ch : s.toCharArray()) f[ch - 'a']++;

// ── FREQUENCY OF FREQUENCIES (1207 Unique Occurrences, 2784, 1657) ──────────
Set<Integer> seenFreq = new HashSet<>();
for (int freq : cnt.values())
    if (!seenFreq.add(freq)) return false;   // add returns false if already present
```

`insert().second` is the cleanest "was it new?" test — use it for dedupe checks
(217 Contains Duplicate is literally this one line in a loop).

---

## 3. Composite keys — four ways, in order of preference

### 3a. Pack into a single integer (best: fast, no custom hash)

```java
// Grid cell (r,c) with c < COLS:
long key = 1L * r * COLS + c;                       // classic flatten
// Unknown/negative coords (874 Walking Robot, 963 Rectangles, 149 Points):
long key = ((long) (x + 30000) << 20) | (y + 30000);
// Two ints, both fit in 32 bits:
long key = ((long) a << 32) ^ (b & 0xFFFFFFFFL);    // mask b to 32 bits! (negatives sign-extend)
```

The `& 0xFFFFFFFFL` mask matters: `((long) a << 32) | b` with negative `b` sign-extends and
smears the high bits, silently colliding different pairs.

### 3b. Two-level map (readable, no packing)

```java
Map<Integer, Map<Integer,Integer>> grid = new HashMap<>();                // grid.get(r).get(c)
TreeMap<Integer, TreeMap<Integer, TreeMap<Integer,Integer>>> byCol;       // 987 Vertical Order: col → row → value counts (multiset)
```

### 3c. Custom `hashCode`/`equals` (or a `record`) for pair / tuple / `int[]` keys

```java
// record Pair(int first, int second) {} gets a correct hashCode/equals for free; hand-written:
final class PairKey {
    final int first, second;
    PairKey(int first, int second) { this.first = first; this.second = second; }
    @Override public boolean equals(Object o) {
        return o instanceof PairKey p && p.first == first && p.second == second;
    }
    @Override public int hashCode() {
        // Mix; do NOT use first ^ second (symmetric ⇒ (1,2) and (2,1) collide).
        return Long.hashCode(((long) first << 32) ^ (second & 0xFFFFFFFFL));
    }
}
Map<PairKey, Integer> mp = new HashMap<>();

final class VecKey {                                 // for int[] keys (49, 2001); List<Integer> already works as a key
    final int[] v;
    VecKey(int[] v) { this.v = v; }
    @Override public boolean equals(Object o) { return o instanceof VecKey k && Arrays.equals(v, k.v); }
    @Override public int hashCode() {
        long h = 1469598103934665603L;               // FNV-ish
        for (int x : v) { h ^= (long) x + 0x9e3779b9L; h *= 1099511628211L; }
        return Long.hashCode(h);
    }
}
```

### 3d. String key (slow but bulletproof — fine for interviews)

```java
String key = r + "," + c;                            // the comma is MANDATORY:
// without it, (1,23) and (12,3) both become "123".
```

Say out loud: *"I'll pack the pair into a long to avoid a custom hash; the delimiter
version works too but allocates."*

---

## 4. `HashMap` speed & the collision attack

```java
// 1) PRE-SIZE when you know the size — avoids O(n) rehashes.
Map<Integer,Integer> cnt = new HashMap<>(nums.length * 2);
Map<Integer,Integer> sparse = new HashMap<>(nums.length * 2, 0.25f);   // lower load factor: fewer collisions, more memory

// 2) ANTI-HACK HASH. Java's HashMap spreads the hash bits and treeifies long buckets,
//    so the identity-hash attack is milder than in C++, but a custom key class still lets you
//    control mixing. Judges can exploit weak hashes.
final class SafeKey {
    final long x;
    SafeKey(long x) { this.x = x; }
    static long splitmix64(long x) {
        x += 0x9e3779b97f4a7c15L;
        x = (x ^ (x >>> 30)) * 0xbf58476d1ce4e5b9L;
        x = (x ^ (x >>> 27)) * 0x94d049bb133111ebL;
        return x ^ (x >>> 31);
    }
    @Override public boolean equals(Object o) { return o instanceof SafeKey k && k.x == x; }
    @Override public int hashCode() {
        final long SEED = 0x9e3779b97f4a7c15L;   // fixed seed is fine on LC
        return Long.hashCode(splitmix64(x + SEED));
    }
}
Map<SafeKey, Integer> safe = new HashMap<>();
```

If a hash-heavy solution TLEs and the logic is right, the fix order is:
**(1)** switch to an `int[]` array if keys are bounded, **(2)** pre-size the capacity, **(3)** `SafeKey`.

---

## 5. Bitmask instead of a set — the ≤26 symbols superpower

When the universe is ≤ 32 symbols, an `int` **is** a hash set with O(1) everything and
free set algebra. This shows up constantly on your list.

```java
int mask = 0;
mask |= 1 << (ch - 'a');                     // insert
boolean has = ((mask >> (ch - 'a')) & 1) == 1;   // membership
int distinct = Integer.bitCount(mask);       // size
boolean allPresent = (mask == (1 << 26) - 1);    // 1832 Pangram, 1461-style completeness
mask ^= 1 << (ch - 'a');                     // PARITY toggle (odd/even counts)
boolean subset = (a & b) == a;               // 1684 Consistent Strings: word ⊆ allowed
boolean disjoint = (a & b) == 0;             // "no common letter" pair problems
```

| Problem | Mask use |
|---|---|
| 1832 Pangram | one pass, compare to `(1<<26)−1` |
| 2351 First Letter to Appear Twice | membership test before insert |
| 1684 Consistent Strings | subset test `(w & allowed) == w` |
| 1915 Wonderful Substrings | prefix **parity** mask + count map (toolkit 03 §4) |
| 1763 Longest Nice Substring | need `lower == upper` masks → divide & conquer |
| 2657 Prefix Common Array | two masks, `Integer.bitCount(a & b)` per prefix |
| 36/37 Sudoku | 9 row + 9 col + 9 box masks, `&` to test legality |
| 1461 All Binary Codes of Size K | rolling k-bit window value → seen set/bitset |

**Interview line:** *"The alphabet is 26 letters, so instead of a set per window I'll keep a
26-bit integer — membership and 'all present' become single instructions."*

---

## 6. Ordered containers — the three things only `TreeMap` can do

```java
TreeMap<Integer,Integer> m = new TreeMap<>();
Integer k1 = m.ceilingKey(x);   // first key >= x   ← "next greater/equal"
Integer k2 = m.higherKey(x);    // first key >  x
Integer k3 = m.floorKey(x);     // ← "greatest key <= x" (interval problems); built in, no step-back idiom needed
for (Map.Entry<Integer,Integer> e : m.entrySet()) { }   // ascending iteration (greedy from smallest)
```

Reach for `map`/`set` only when you need one of:
1. **nearest key** (`ceilingKey`) — interval merging (715), closest value queries;
2. **ascending sweep** — greedy "take the smallest available" (846 Hand of Straights,
   1296 k-consecutive, 1330-style);
3. **ordered range erase** — absorbing a span of intervals in one `erase(first, last)`.

Otherwise `HashMap` + one sort is faster and simpler.

```java
// multiset caveat that WILL bite you (2034 Stock Price, 3488, ordered-window problems):
TreeMap<Integer,Integer> ms = new TreeMap<>();   // multiset: value -> count
ms.remove(5);                                    // ✗ removes EVERY 5 (the whole key)
if (ms.merge(5, -1, Integer::sum) == 0) ms.remove(5);   // ✓ removes ONE 5
int mx = ms.lastKey(), mn = ms.firstKey();       // O(log n) max/min
```

---

## 7. Sorting/canonicalizing as a hash key (preview of toolkit 06)

Two objects are "the same" ⇔ their canonical keys are byte-identical. The three canonicalizers:

```java
// (a) SORT the contents — anagram identity, O(L log L)
char[] arr = s.toCharArray(); Arrays.sort(arr); String key = new String(arr);

// (b) COUNT the contents — anagram identity, O(L), needs a hashable counter
char[] kc = new char[26]; Arrays.fill(kc, '0');   // "a1b0c2..." style, or use int[] + VecKey
for (char ch : s.toCharArray()) kc[ch - 'a']++;   // careful: caps at char range; use only when L ≤ ~100
String key2 = new String(kc);
// safer:
int[] f = new int[26]; for (char ch : s.toCharArray()) f[ch - 'a']++;   // key it with Arrays.toString(f) / VecKey

// (c) REDUCE by gcd — ratio identity (2001 rectangles, 149 slopes)
// gcd(a, b) is a small helper: return b == 0 ? a : gcd(b, a % b);
int g = gcd(Math.abs(dx), Math.abs(dy)); if (g != 0) { dx /= g; dy /= g; }
if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }   // normalize the SIGN too
```

Sign normalization in (c) is the trap: slope `1/2` and `−1/−2` must produce the same key.

---

## 8. The seven Java gotchas that lose problems

1. **`mp[k]` inserts.** Reading a missing key inside a loop over the same map invalidates
   stray zero entries and inflates `size()`. Use `getOrDefault`/`containsKey`.
2. **`array<int,26> f;` is garbage** without `{}`. Always `array<int,26> f{};`.
3. **`HashMap<Character,Integer>` for letters** is 5× slower than `int[26]` — fine for
   correctness, but say you'd swap it.
4. **Erase during iteration**: `it = mp.erase(it);` — never `mp.erase(it); ++it;`.
5. **`TreeMap` multiset `remove(key)`** removes all duplicates (see §6).
6. **Overflow in packed keys and sums**: `1L * r * COLS + c`, and `long` for any sum
   accumulator (`ans += cnt[x]` where cnt can be ~1e5 → ~1e10).
7. **Static/global maps persist between LeetCode test cases** — clear them in the constructor
   or make them members.

---

## 9. Two "not-really-hashing" lookups you still must know

Both appear on your list and both are just a **table**, not a map:

```java
// 12 Integer to Roman — greedy over a descending value table.
String intToRoman(int num) {
    final int[] val = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    final String[] sym = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    StringBuilder res = new StringBuilder();
    for (int i = 0; i < 13; i++)
        while (num >= val[i]) { num -= val[i]; res.append(sym[i]); }   // while, not if
    return res.toString();
}

// 13 Roman to Integer — value map + "smaller before larger means subtract".
int romanToInt(String s) {
    Map<Character,Integer> v = Map.of('I', 1, 'V', 5, 'X', 10, 'L', 50,
                                      'C', 100, 'D', 500, 'M', 1000);
    int res = 0;
    for (int i = 0; i < s.length(); i++)
        // Look ONE ahead: IV = 5-1. No special-casing of the six pairs needed.
        res += (i + 1 < s.length() && v.get(s.charAt(i)) < v.get(s.charAt(i + 1))) ? -v.get(s.charAt(i)) : v.get(s.charAt(i));
    return res;
}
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
- `HashMap` worst case is O(n): if TLE with correct logic, suspect the hash.
