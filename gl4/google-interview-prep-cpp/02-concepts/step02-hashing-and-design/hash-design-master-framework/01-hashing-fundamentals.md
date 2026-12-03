# Toolkit 01 — Hashing Fundamentals: Containers, Keys, and Speed

> Covers: which container to reach for, composite keys (pairs/tuples/grids/strings),
> custom hashes and the anti-collision hack, `array<int,26>` vs map, bitmask-instead-of-set,
> frequency-map idioms, and the C++ gotchas that silently cost you the problem.

**Read this once properly.** Every other toolkit assumes these idioms.

---

## 1. Container selection — the decision is mechanical

```
Do you need keys in SORTED order, or lower_bound / "nearest key" / range iteration?
  ├─ YES → std::map / std::set        (O(log n), red-black tree)
  └─ NO  → std::unordered_map / _set  (O(1) average)

Are the keys small integers in a known range [0, R) with R ≲ 1e7?
  └─ YES → plain array / vector<int>  (fastest — no hashing at all)

Are the keys lowercase letters / uppercase / ASCII?
  └─ YES → array<int,26> / array<int,128>

Do you need DUPLICATE keys kept, with ordered access?
  └─ multiset / multimap  (careful: erase(value) erases ALL copies)

Do you need "the set of symbols present" for ≤ 32/64 symbols?
  └─ int / long long BITMASK — set ops become |, &, ^, __builtin_popcount
```

**Interview line to say:** *"`unordered_map` is O(1) average but O(n) worst under collisions;
for lowercase letters I'll use a fixed 26-array instead — same asymptotics, much smaller
constant, and no hash-collision risk."* That single sentence often earns the "knows C++" tick.

---

## 2. The frequency-map idioms — write these without thinking

```cpp
#include <bits/stdc++.h>
using namespace std;

// ── COUNT ────────────────────────────────────────────────────────────────────
unordered_map<int,int> cnt;
for (int x : nums) cnt[x]++;              // operator[] default-constructs 0 — safe

// ── READ WITHOUT INSERTING (important inside loops over a map!) ──────────────
int c = cnt.count(x) ? cnt[x] : 0;        // cnt[x] alone would INSERT a 0 entry
auto it = cnt.find(x);                    // preferred: one lookup, no insertion
if (it != cnt.end()) { /* it->second */ }

// ── DECREMENT AND ERASE-WHEN-ZERO (the sliding-window "distinct" invariant) ──
if (--cnt[x] == 0) cnt.erase(x);          // now cnt.size() == number of DISTINCT values
                                          // Forget the erase and size() is meaningless.

// ── LETTERS: use an array ────────────────────────────────────────────────────
array<int,26> f{};                        // {} zero-initializes — REQUIRED
for (char ch : s) f[ch - 'a']++;

// ── FREQUENCY OF FREQUENCIES (1207 Unique Occurrences, 2784, 1657) ──────────
unordered_set<int> seenFreq;
for (auto& [k, v] : cnt)
    if (!seenFreq.insert(v).second) return false;   // insert returns {it, inserted?}
```

`insert().second` is the cleanest "was it new?" test — use it for dedupe checks
(217 Contains Duplicate is literally this one line in a loop).

---

## 3. Composite keys — four ways, in order of preference

### 3a. Pack into a single integer (best: fast, no custom hash)

```cpp
// Grid cell (r,c) with c < COLS:
long long key = 1LL * r * COLS + c;                 // classic flatten
// Unknown/negative coords (874 Walking Robot, 963 Rectangles, 149 Points):
long long key = ((long long)(x + 30000) << 20) | (unsigned)(y + 30000);
// Two ints, both fit in 32 bits:
long long key = ((long long)a << 32) ^ (unsigned)b;  // cast b to unsigned! (negatives)
```

The `(unsigned)` cast matters: `(long long)a << 32 | b` with negative `b` sign-extends and
smears the high bits, silently colliding different pairs.

### 3b. Two-level map (readable, no packing)

```cpp
unordered_map<int, unordered_map<int,int>> grid;    // grid[r][c]
map<int, map<int, multiset<int>>> byCol;            // 987 Vertical Order: col → row → values
```

### 3c. Custom hash for `pair` / `tuple` / `vector`

```cpp
struct PairHash {
    size_t operator()(const pair<int,int>& p) const noexcept {
        // Mix; do NOT use first ^ second (symmetric ⇒ (1,2) and (2,1) collide).
        return hash<long long>{}(((long long)p.first << 32) ^ (unsigned)p.second);
    }
};
unordered_map<pair<int,int>, int, PairHash> mp;

struct VecHash {                                     // for vector<int> keys (49, 2001)
    size_t operator()(const vector<int>& v) const noexcept {
        size_t h = 1469598103934665603ULL;           // FNV-ish
        for (int x : v) { h ^= (size_t)x + 0x9e3779b9; h *= 1099511628211ULL; }
        return h;
    }
};
```

### 3d. String key (slow but bulletproof — fine for interviews)

```cpp
string key = to_string(r) + "," + to_string(c);      // the comma is MANDATORY:
// without it, (1,23) and (12,3) both become "123".
```

Say out loud: *"I'll pack the pair into a long long to avoid a custom hash; the delimiter
version works too but allocates."*

---

## 4. `unordered_map` speed & the collision attack

```cpp
// 1) RESERVE when you know the size — avoids O(n) rehashes.
unordered_map<int,int> cnt;
cnt.reserve(nums.size() * 2);
cnt.max_load_factor(0.25);                 // fewer collisions, more memory

// 2) ANTI-HACK HASH. libstdc++ hashes ints with the IDENTITY function, so a test built
//    from multiples of the bucket count degrades to O(n) per op. Judges do exploit this.
struct SafeHash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const noexcept {
        static const uint64_t SEED = 0x9e3779b97f4a7c15ULL;   // fixed seed is fine on LC
        return splitmix64(x + SEED);
    }
};
unordered_map<long long, int, SafeHash> safe;
```

If a hash-heavy solution TLEs and the logic is right, the fix order is:
**(1)** switch to `vector`/array if keys are bounded, **(2)** `reserve`, **(3)** `SafeHash`.

---

## 5. Bitmask instead of a set — the ≤26 symbols superpower

When the universe is ≤ 32 symbols, an `int` **is** a hash set with O(1) everything and
free set algebra. This shows up constantly on your list.

```cpp
int mask = 0;
mask |= 1 << (ch - 'a');                     // insert
bool has = mask >> (ch - 'a') & 1;            // membership
int distinct = __builtin_popcount(mask);      // size
bool allPresent = (mask == (1 << 26) - 1);    // 1832 Pangram, 1461-style completeness
mask ^= 1 << (ch - 'a');                      // PARITY toggle (odd/even counts)
bool subset = (a & b) == a;                   // 1684 Consistent Strings: word ⊆ allowed
bool disjoint = (a & b) == 0;                 // "no common letter" pair problems
```

| Problem | Mask use |
|---|---|
| 1832 Pangram | one pass, compare to `(1<<26)−1` |
| 2351 First Letter to Appear Twice | membership test before insert |
| 1684 Consistent Strings | subset test `(w & allowed) == w` |
| 1915 Wonderful Substrings | prefix **parity** mask + count map (toolkit 03 §4) |
| 1763 Longest Nice Substring | need `lower == upper` masks → divide & conquer |
| 2657 Prefix Common Array | two masks, `popcount(a & b)` per prefix |
| 36/37 Sudoku | 9 row + 9 col + 9 box masks, `&` to test legality |
| 1461 All Binary Codes of Size K | rolling k-bit window value → seen set/bitset |

**Interview line:** *"The alphabet is 26 letters, so instead of a set per window I'll keep a
26-bit integer — membership and 'all present' become single instructions."*

---

## 6. Ordered containers — the three things only `std::map` can do

```cpp
map<int,int> m;
auto it = m.lower_bound(x);      // first key >= x   ← "next greater/equal"
auto it2 = m.upper_bound(x);     // first key >  x
if (it2 != m.begin()) { --it2; } // ← THE IDIOM for "greatest key <= x" (interval problems)
for (auto& [k,v] : m) { }        // ascending iteration (greedy from smallest)
```

Reach for `map`/`set` only when you need one of:
1. **nearest key** (`lower_bound`) — interval merging (715), closest value queries;
2. **ascending sweep** — greedy "take the smallest available" (846 Hand of Straights,
   1296 k-consecutive, 1330-style);
3. **ordered range erase** — absorbing a span of intervals in one `erase(first, last)`.

Otherwise `unordered_map` + one sort is faster and simpler.

```cpp
// multiset caveat that WILL bite you (2034 Stock Price, 3488, ordered-window problems):
multiset<int> ms;
ms.erase(5);            // ✗ erases EVERY 5
ms.erase(ms.find(5));   // ✓ erases ONE 5
int mx = *ms.rbegin(), mn = *ms.begin();   // O(1) max/min
```

---

## 7. Sorting/canonicalizing as a hash key (preview of toolkit 06)

Two objects are "the same" ⇔ their canonical keys are byte-identical. The three canonicalizers:

```cpp
// (a) SORT the contents — anagram identity, O(L log L)
string key = s; sort(key.begin(), key.end());

// (b) COUNT the contents — anagram identity, O(L), needs a hashable counter
string key(26, '0');                       // "a1b0c2..." style, or use array + VecHash
for (char ch : s) key[ch - 'a']++;         // careful: caps at char range; use only when L ≤ ~100
// safer:
array<int,26> f{}; for (char ch : s) f[ch-'a']++;   // key it with a VecHash/tuple

// (c) REDUCE by gcd — ratio identity (2001 rectangles, 149 slopes)
int g = __gcd(abs(dx), abs(dy)); if (g) { dx /= g; dy /= g; }
if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }   // normalize the SIGN too
```

Sign normalization in (c) is the trap: slope `1/2` and `−1/−2` must produce the same key.

---

## 8. The seven C++ gotchas that lose problems

1. **`mp[k]` inserts.** Reading a missing key inside a loop over the same map invalidates
   iterators and inflates `size()`. Use `find`/`count`.
2. **`array<int,26> f;` is garbage** without `{}`. Always `array<int,26> f{};`.
3. **`unordered_map<char,int>` for letters** is 5× slower than `array<int,26>` — fine for
   correctness, but say you'd swap it.
4. **Erase during iteration**: `it = mp.erase(it);` — never `mp.erase(it); ++it;`.
5. **`multiset::erase(value)`** removes all duplicates (see §6).
6. **Overflow in packed keys and sums**: `1LL * r * COLS + c`, and `long long` for any sum
   accumulator (`ans += cnt[x]` where cnt can be ~1e5 → ~1e10).
7. **Static/global maps persist between LeetCode test cases** — clear them in the constructor
   or make them members.

---

## 9. Two "not-really-hashing" lookups you still must know

Both appear on your list and both are just a **table**, not a map:

```cpp
// 12 Integer to Roman — greedy over a descending value table.
string intToRoman(int num) {
    const int    val[] = {1000,900,500,400,100,90,50,40,10,9,5,4,1};
    const char*  sym[] = {"M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"};
    string res;
    for (int i = 0; i < 13; i++)
        while (num >= val[i]) { num -= val[i]; res += sym[i]; }   // while, not if
    return res;
}

// 13 Roman to Integer — value map + "smaller before larger means subtract".
int romanToInt(string s) {
    unordered_map<char,int> v{{'I',1},{'V',5},{'X',10},{'L',50},
                              {'C',100},{'D',500},{'M',1000}};
    int res = 0;
    for (int i = 0; i < (int)s.size(); i++)
        // Look ONE ahead: IV = 5-1. No special-casing of the six pairs needed.
        res += (i + 1 < (int)s.size() && v[s[i]] < v[s[i+1]]) ? -v[s[i]] : v[s[i]];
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
- `unordered_map` worst case is O(n): if TLE with correct logic, suspect the hash.
