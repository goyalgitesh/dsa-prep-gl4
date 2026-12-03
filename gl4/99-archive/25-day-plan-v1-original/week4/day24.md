# Day 24 (Fri Sep 4) — Parsing, Stack Simulation, String Ops — 5 problems

Concepts: `concepts/stack/03-expression-evaluation.md`, `concepts/strings/`

**Today's single idea:** parsing problems are lost on **bookkeeping**, not on
algorithms. There is no clever insight in `atoi` or text justification — there is a
fixed set of states and a fixed set of traps, and the interviewer is checking whether
you enumerate them *before* typing. So today's protocol is different: for each problem,
**write down the state variables and what each one means first**, then write the loop.
If you cannot name every variable's meaning in one phrase, you will produce an
off-by-one.

**The four parsing skeletons:**

| Shape | Problem | State |
|---|---|---|
| flat expression, precedence by "last term" | 227 | `result`, `lastTerm`, `op` |
| nested structure, one frame per nesting level | 394, 636 | stack of frames |
| character-by-character with overflow guard | 8 | `i`, `sign`, `r` |
| greedy packing into fixed-width lines | 68 | `[i, j)` window + space distribution |

---

## LC 227 — Basic Calculator II

**Recognize (target <2 min):**
`+ - * /` with precedence, non-negative integers, no parentheses → **the last-term
technique**. You do *not* need two stacks or a shunting-yard: keep the value of the
most recent multiplicative term separate from the accumulated sum, apply `*` and `/`
to it **immediately**, and flush it into `result` only when a `+` or `-` arrives.

**State variables (name them before coding):**
- `result` — the sum of all *completed* terms.
- `lastTerm` — the signed value of the term currently being built (e.g. after
  `2*3*4`, this is 24 and `result` is still 0).
- `op` — the operator that *precedes* the number about to be read. Initialized `'+'`.

**Plan (say aloud before coding):**
- Loop: skip spaces → read a full integer → apply `op`:
  - `'+'` → `result += lastTerm; lastTerm = num;`
  - `'-'` → `result += lastTerm; lastTerm = -num;`
  - `'*'` → `lastTerm *= num;`  (no flush — precedence keeps the term open)
  - `'/'` → `lastTerm /= num;`
- Skip spaces → read the next operator into `op`.
- Return `result + lastTerm` (the final term is never flushed by the loop — the most
  common bug is forgetting this).
- Complexity: **O(n)** time, **O(1)** space. Point out that the O(1) space is the whole
  advantage over a stack-based solution, which is O(n).

**Edge cases to state:**
- Spaces anywhere, including leading/trailing and *between* a number and its operator
  (`" 3 / 2 "`).
- Multi-digit numbers.
- Integer division **truncates toward zero** in C++, which matches the problem's
  requirement — but note that `-3/2 == -1` in C++ while Python gives `-2`. Since only
  `lastTerm` can be negative (via `-`), and it is divided as a whole, C++'s truncation
  is what LC expects. Say this; it is the subtlest correctness point in the problem.
- Division by zero → the problem excludes it; say you'd throw or return a sentinel.
- Overflow: intermediate `lastTerm` can exceed `int` on inputs like `"2147483647*2"`
  even when the final answer fits — accumulate in **`long long`** and cast once at the
  end.
- Single number with no operator (`"42"`) → the loop reads it into `lastTerm` and the
  final `result + lastTerm` returns it.

**C++ reference:**

```cpp
class Solution {
public:
    int calculate(string s) {
        const int n = s.size();
        long long result = 0;     // sum of COMPLETED terms
        long long lastTerm = 0;   // the multiplicative term currently open
        char op = '+';            // operator preceding the number we're about to read
        int i = 0;

        while (i < n) {
            if (isspace((unsigned char)s[i])) { ++i; continue; }

            long long num = 0;                                 // read a full integer
            while (i < n && isdigit((unsigned char)s[i]))
                num = num * 10 + (s[i++] - '0');

            switch (op) {
                case '+': result += lastTerm; lastTerm =  num; break;  // flush, open new
                case '-': result += lastTerm; lastTerm = -num; break;
                case '*': lastTerm *= num; break;                      // stay open
                case '/': lastTerm /= num; break;                      // trunc toward 0
            }

            while (i < n && isspace((unsigned char)s[i])) ++i;
            if (i < n) op = s[i++];                            // next operator
        }
        return (int)(result + lastTerm);   // the LAST term is never flushed by the loop
    }
};
```

**Dry run:** `s = " 3+5 / 2 "` (expected 5).

| step | i | num read | op applied | result | lastTerm | next op |
|---|---|---|---|---|---|---|
| skip space | 1 | — | — | 0 | 0 | `+` (init) |
| read 3 | 2 | 3 | `+` → flush 0, open 3 | 0 | 3 | reads `+` → i=3 |
| read 5 | 4 | 5 | `+` → flush 3, open 5 | 3 | 5 | skip space, reads `/` → i=6 |
| read 2 | 8 | 2 | `/` → 5/2 = 2 | 3 | 2 | i reaches end |
| return | | | | **3 + 2 = 5** | | |

✔ Note the term stayed open across the `/`, which is exactly how precedence is
enforced without a stack.

Truncation dry run: `"14-3/2"` → 14 opens as `lastTerm`; `-` flushes 14 and opens
`-3`; `/` gives `-3/2 = -1` (toward zero) → `14 + (-1) = 13` ✔.

**Unlocks:**
- **224 Basic Calculator** (parentheses, unary minus, no `*`/`/`) — different technique:
  a **sign stack**. Keep `result`, `sign` (+1/−1), and push `(result, sign)` on `'('`,
  then reset both; on `')'`, pop and combine `result = popped_result + popped_sign *
  result`. Edge cases it adds: leading unary minus (`"-2+1"`), `"-(3+4)"`, and spaces
  before a `'('`. Say why the two problems need different machinery: 227 has precedence
  but no nesting; 224 has nesting but no precedence.
- **772 Basic Calculator III** (both nesting *and* precedence) — the synthesis: run
  227's last-term loop **recursively**, calling itself on `'('` and returning at `')'`
  (pass the index by reference). That is the general answer, and worth naming even if
  you don't code it: *nesting ⇒ recursion or a stack of frames; precedence ⇒ the
  last-term trick inside each frame.*
- **150 Evaluate Reverse Polish Notation** — the easy cousin: push numbers, and on an
  operator pop two (**order matters**: the *second* pop is the left operand), compute,
  push back. Edge cases: single-element input, negative number tokens (`"-11"` — check
  `token.size() > 1 || isdigit(token[0])`, not just the leading `'-'`), and division
  truncating toward zero.

---

### 45-min SIM

## LC 394 — Decode String

> **Full interview format.** Clarify → examples → approach + complexity **before**
> typing → code → dry run → edge sweep. This is a *communication* problem: the code is
> 15 lines, so all your marks come from enumerating the nesting cases up front.

**Clarifying questions to actually ask:** Can `k` be multi-digit? (Yes — `"100[a]"`.)
Can `k` be 0? (LC says `k ≥ 1`, but ask; `0[a]` would mean deletion.) Is the input
always well-formed (balanced brackets, digits only before `'['`)? Are there letters
*outside* brackets, and *between* a `]` and the next `[`? (Yes to both — `"3[a]2[bc]"`
and `"2[abc]3[cd]ef"`.) Max nesting depth / output length? (Bounds the space answer.)

**Recognize (target <2 min):**
Nested repetition with brackets → **one stack frame per nesting level**, each frame
holding `(repeat count, the string built before this bracket)`. Cue: whenever a
structure can contain itself, you need a stack (or recursion) whose frame captures
"what I was in the middle of doing".

**Plan (say aloud before coding):**
- State: `cur` (the string being built at the current level), `num` (the multi-digit
  count being accumulated), `st` (stack of `(k, prefix)`).
- Digit → `num = num * 10 + (c - '0')` (**multi-digit accumulation, not `c - '0'`
  alone**).
- `'['` → push `(num, cur)`; reset **both** `num = 0` and `cur.clear()`. Forgetting
  either reset is the bug.
- `']'` → pop `(k, prefix)`; `cur = prefix + repeat(cur, k)`.
- Letter → append to `cur`.
- Return `cur`.
- Complexity: **O(total output length)** time, **O(output + depth)** space. Say it that
  way — not O(n) — because `"10[10[10[a]]]"` produces 1000 characters from 14, and the
  output size is the honest bound.

**Edge cases to state:**
- No brackets at all (`"abc"`) → returned unchanged.
- Multi-digit counts (`"100[leetcode]"`).
- Nesting (`"3[a2[c]]"` → `"accaccacc"`).
- Letters before, between, and after bracket groups (`"2[abc]3[cd]ef"`).
- Empty body `"3[]"` → empty repetition; harmless.
- Deep nesting → recursion would risk stack overflow; the explicit stack does not.
  Mention this as the reason to prefer the iterative version.
- Reserve capacity when repeating to avoid quadratic reallocation (`repeated.reserve(k
  * cur.size())`) — a nice performance remark.

**C++ reference:**

```cpp
class Solution {
public:
    string decodeString(string s) {
        vector<pair<int, string>> st;   // one frame per nesting level: (k, prefix)
        string cur;                     // string built at the CURRENT level
        int num = 0;                    // multi-digit count being accumulated

        for (char c : s) {
            if (isdigit((unsigned char)c)) {
                num = num * 10 + (c - '0');            // multi-digit!
            } else if (c == '[') {
                st.emplace_back(num, cur);             // remember what we were building
                num = 0;                               // reset BOTH …
                cur.clear();                           // … or the frame leaks
            } else if (c == ']') {
                auto [k, prefix] = st.back();
                st.pop_back();
                string repeated;
                repeated.reserve(cur.size() * k);      // avoid quadratic growth
                for (int r = 0; r < k; ++r) repeated += cur;
                cur = prefix + repeated;               // splice back into the parent
            } else {
                cur.push_back(c);                      // ordinary letter
            }
        }
        return cur;
    }
};
```

**Dry run:** `s = "3[a2[c]]"` (expected `"accaccacc"`).

| char | num | cur | stack (bottom→top) |
|---|---|---|---|
| `3` | 3 | `""` | — |
| `[` | 0 | `""` | (3, `""`) |
| `a` | 0 | `"a"` | (3, `""`) |
| `2` | 2 | `"a"` | (3, `""`) |
| `[` | 0 | `""` | (3, `""`), (2, `"a"`) |
| `c` | 0 | `"c"` | (3, `""`), (2, `"a"`) |
| `]` | 0 | pop (2,`"a"`) → `"a" + "cc"` = `"acc"` | (3, `""`) |
| `]` | 0 | pop (3,`""`) → `"" + "accaccacc"` | — |

Return **`"accaccacc"`** ✔

Second dry run: `"2[abc]3[cd]ef"` → after the first `]`, `cur = "abcabc"`; the digit
`3` then starts a new count while `cur` is *non-empty*, so the `'['` pushes
`(3, "abcabc")` — this is the case that proves you must push `cur` and not assume it is
empty. Final: `"abcabccdcdcdef"` ✔

**Post-mortem (2 min):** did you enumerate multi-digit / nesting / letters-between
before coding? did you state the complexity in terms of *output* length? did you reset
both `num` and `cur` on `'['`? Log in `PROGRESS.md`.

**Unlocks:**
- **726 Number of Atoms** — the same stack of frames, but each frame holds a **map of
  element→count** instead of a string, and on `')'` you multiply the popped map by the
  trailing number and merge it into the parent. Parsing adds: uppercase-then-lowercase
  element names, and an implicit count of 1. Output must be sorted by element name → use
  `std::map`.
- **1087 Brace Expansion** — nesting plus **alternatives** (`"{a,b}c{d,e}"`), so the
  frame holds a *set of options* and the combination is a cartesian product; output
  sorted. It converts the stack-of-strings into a stack-of-vectors, and the natural
  implementation is recursive descent.

---

## LC 636 — Exclusive Time of Functions

**Recognize (target <2 min):**
Nested `start`/`end` logs, "exclusive" time (a caller does not get credit while a
callee runs) → **stack of function ids + a single `prevTimestamp` accountant**. Cue:
the word *exclusive* means the running total belongs to `stack.top()` only, and every
log line closes an accounting interval `[prev, now)`.

**State variables (name them before coding):**
- `st` — stack of currently-executing function ids; `st.back()` is who is *actually*
  burning CPU right now.
- `prev` — the timestamp at which the current attribution interval began.
- `res[id]` — accumulated exclusive time.

**Plan (say aloud before coding) — the accounting rule is the whole problem:**
- Parse `"id:type:timestamp"`.
- On **`start` at `t`**: if the stack is non-empty, the function on top ran during
  `[prev, t)` → `res[st.back()] += t - prev`. Then push the new id and set `prev = t`.
- On **`end` at `t`**: the function on top ran during `[prev, t]` **inclusive**, because
  a unit of time is `[t, t+1)` and the `end` timestamp is the *last* unit it occupies →
  `res[st.back()] += t - prev + 1`. Pop, then set `prev = t + 1`.
- The `+1` and the `prev = t + 1` are the two halves of the same convention. State it as
  "timestamps name unit intervals, and `end at t` includes unit `t`". Getting these two
  consistent is the entire correctness argument.
- Complexity: **O(L)** time for L logs (plus parsing), **O(depth + n)** space.

**Edge cases to state:**
- A single function, single start/end → total = `end - start + 1`.
- Recursion: the *same id* appears multiple times on the stack; the accumulation into
  `res[id]` is additive, so it works without special handling — say this explicitly,
  since it looks like it should break.
- Adjacent siblings (`end at t` then `start at t+1`) → the `prev = t + 1` convention
  makes the arithmetic land exactly.
- Immediate nesting (`start 0`, `start 0`… i.e. two starts at *consecutive* timestamps)
  → the first attribution interval can be **zero-length** (`t - prev == 0`), which is
  correct, not a bug.
- Logs are guaranteed well-formed and chronologically ordered — confirm it; otherwise
  you'd sort first.
- Parsing: use `find(':')` and `rfind(':')`; ids can be multi-digit, so no
  single-character shortcuts.

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> exclusiveTime(int n, vector<string>& logs) {
        vector<int> res(n, 0);
        vector<int> st;        // ids currently executing; back() is who burns CPU now
        int prev = 0;          // start of the current attribution interval

        for (const string& log : logs) {
            const size_t p1 = log.find(':');
            const size_t p2 = log.rfind(':');
            const int  id   = stoi(log.substr(0, p1));
            const bool isStart = (log[p1 + 1] == 's');
            const int  ts   = stoi(log.substr(p2 + 1));

            if (isStart) {
                // the function on top ran over [prev, ts) — exclusive of ts
                if (!st.empty()) res[st.back()] += ts - prev;
                st.push_back(id);
                prev = ts;
            } else {
                // "end at ts" means it occupied unit ts too → [prev, ts] inclusive
                res[st.back()] += ts - prev + 1;
                st.pop_back();
                prev = ts + 1;          // the next unit of time is the successor's
            }
        }
        return res;
    }
};
```

**Dry run:** `n = 2`, `logs = ["0:start:0","1:start:2","1:end:5","0:end:6"]`
(expected `[3,4]`).

| log | before | action | res | prev | stack |
|---|---|---|---|---|---|
| 0:start:0 | stack empty | push 0 | [0,0] | 0 | [0] |
| 1:start:2 | top = 0 | `res[0] += 2-0 = 2`; push 1 | [2,0] | 2 | [0,1] |
| 1:end:5 | top = 1 | `res[1] += 5-2+1 = 4`; pop | [2,4] | 6 | [0] |
| 0:end:6 | top = 0 | `res[0] += 6-6+1 = 1`; pop | [3,4] | 7 | [] |

→ **`[3,4]`** ✔ Sanity check by hand: function 0 owns units 0,1 and 6 → 3 units;
function 1 owns units 2,3,4,5 → 4 units. Total 7 = the full span. **Always verify the
totals add up to the wall-clock span** — that is the one-line self-check for this
problem.

Recursion dry run: `n=1`, `["0:start:0","0:start:2","0:end:5","0:end:6"]` → `res[0] +=
2` (outer, units 0–1), then `+= 4` (inner, units 2–5), then `+= 1` (outer, unit 6) → 7.
✔ Same id twice on the stack, no special case needed.

**Unlocks:** none listed — but note the sibling **1114/1115-style** interval accounting
and that this is the same `[prev, now)` bookkeeping used in sweep-line problems
(Day 15). If asked to extend it to *inclusive* time, the answer is: only attribute to
`st.back()` on `end`, i.e. drop the exclusivity by crediting every id on the stack.

---

## LC 8 — String to Integer (atoi)

**Recognize (target <2 min):**
Not an algorithm — a **specification-following** problem. The interviewer is testing
whether you enumerate the state machine and whether you know the **overflow guard
idiom**. Say up front: "this is four phases — whitespace, sign, digits, clamp — and the
only interesting part is detecting overflow *before* it happens."

**The overflow guard idiom (memorize verbatim — shared with LC 7 and LC 29):**

```cpp
if (r > INT_MAX / 10 || (r == INT_MAX / 10 && d > 7)) → overflow
```
Why it works: `INT_MAX = 2147483647`, so `INT_MAX / 10 = 214748364` and the last digit
is **7**. If `r` already exceeds that, `r * 10` overflows regardless of `d`; if it
equals it, only `d > 7` overflows. **Never** compute `r * 10 + d` and then compare —
signed overflow is undefined behaviour in C++, so the check must happen *before* the
multiplication. That sentence is the answer they want.

Why one guard covers both signs: `INT_MIN = -2147483648` has last digit 8, so a
negative number can legitimately reach `...8`. The standard resolution is to accumulate
the **magnitude** and clamp: if the guard trips, return `INT_MAX` for `+` and `INT_MIN`
for `-`. The `d > 7` threshold is then conservative by exactly one value — `"-2147483648"`
would trip the guard and return `INT_MIN`, which is the correct answer anyway. Say this
out loud; interviewers probe it. (If you must be exact, use the sign-aware limit
`limit = sign > 0 ? INT_MAX : -(long long)INT_MIN` with a `long long` accumulator.)

**Plan (say aloud before coding):**
1. Skip leading **spaces only** (`' '`, not general whitespace — the spec says space).
2. Optional single `'+'` or `'-'`.
3. Read digits, applying the guard before each accumulation; stop at the first
   non-digit.
4. Return `sign * r`.
- Complexity: **O(n)** time, **O(1)** space.

**Edge cases to state:**
- `""` and all-spaces → 0.
- Sign with no digits (`"-"`, `"+"`, `"+-12"`) → 0. Only **one** sign character is
  allowed.
- Leading zeros (`"0032"` → 32).
- Trailing garbage (`"4193 with words"` → 4193); leading garbage (`"words and 987"` →
  0).
- `"  -42"` → -42.
- Overflow both directions → `INT_MAX` / `INT_MIN`.
- Exactly `"2147483647"` and `"-2147483648"` → must not clamp incorrectly.
- `'.'`, `'e'` are **not** special — parsing stops there (`"3.14"` → 3).

**C++ reference:**

```cpp
class Solution {
public:
    int myAtoi(string s) {
        const int n = s.size();
        int i = 0;

        // 1) leading spaces
        while (i < n && s[i] == ' ') ++i;

        // 2) optional single sign
        int sign = 1;
        if (i < n && (s[i] == '+' || s[i] == '-'))
            sign = (s[i++] == '-') ? -1 : 1;

        // 3) digits, with the guard applied BEFORE the multiplication
        int r = 0;
        while (i < n && isdigit((unsigned char)s[i])) {
            const int d = s[i] - '0';
            // INT_MAX = 2147483647 → /10 = 214748364, last digit 7.
            // Checking before r*10 avoids undefined signed overflow.
            if (r > INT_MAX / 10 || (r == INT_MAX / 10 && d > 7))
                return sign == 1 ? INT_MAX : INT_MIN;      // clamp per the spec
            r = r * 10 + d;
            ++i;
        }
        return sign * r;
    }
};
```

**Dry run:** `s = "  -042junk"` (expected -42).

i=0,1 are spaces → i=2. `s[2] == '-'` → `sign = -1`, i=3. Digits: `'0'` → guard: `0 >
214748364`? no → `r = 0`. `'4'` → `r = 4`. `'2'` → `r = 42`. `s[6] == 'j'` → stop.
Return `-1 * 42` = **-42** ✔

Overflow dry run: `"91283472332"`. Digits accumulate `9, 91, 912, …, 912834723`. At
that point the next digit is `3`, and the guard fires because
`912834723 > 214748364` → return **INT_MAX** ✔ — and it fires *before* the
multiplication, so no overflow ever occurs.

**Unlocks:**
- **7 Reverse Integer** — the same guard, applied while building the reversed number:
  `if (r > INT_MAX/10 || (r == INT_MAX/10 && d > 7)) return 0;` and the symmetric
  `INT_MIN/10 / d < -8` check if you keep the sign inside `r`. Cleanest approach: work
  with the sign kept in `r` and check both bounds; note that `abs(INT_MIN)` is itself
  UB, so never negate first.
- **29 Divide Two Integers** (no `*`, `/`, `%`) — the same overflow discipline plus
  bit-shift doubling: repeatedly double the divisor while it fits, subtract, accumulate
  the quotient. The **one special case** is `INT_MIN / -1` → overflows → return
  `INT_MAX`. Work in `long long` (or with negated magnitudes) because `-INT_MIN` does
  not exist in `int`.
- **165 Compare Version Numbers** — tokenize both strings on `'.'` and compare
  **numerically**, treating a missing component as 0 so `"1.0"` equals `"1"`. Two traps:
  leading zeros (`"1.01"` == `"1.001"`) and unequal component counts. Cleanest
  implementation is two indices walking both strings, parsing one revision each pass —
  no `split` helper, no allocation. Overflow: a component can be up to 2³¹−1, so parse
  into `long long`.
- **468 Validate IP Address** — pure specification enumeration, and the interview value
  is the *checklist*: IPv4 = exactly 4 dot-separated parts, each 1–3 digits, no leading
  zeros (except `"0"` itself), value ≤ 255; IPv6 = exactly 8 colon-separated parts, each
  1–4 **hex** digits, and (per this problem) no `::` compression. Reject empty parts and
  trailing separators. Say the checklist out loud before coding; there is no algorithm to
  discuss.

---

## LC 68 — Text Justification

**Recognize (target <2 min):**
"Pack words greedily into `maxWidth`, fully justify, last line left-justified" → **two
nested concerns**: (1) a greedy window deciding *which* words go on the line, (2)
arithmetic distributing the leftover spaces. Keep them separate in the code and it is
easy; mix them and it is a mess.

**State variables (name them before coding):**
- `i` — index of the first word on the current line; `j` — one past the last.
- `lineLen` — width of words `[i, j)` **with single spaces**, used only to test whether
  the next word fits.
- `charCount` — letters only, i.e. `lineLen - (count - 1)`; used for the space math.

**Plan (say aloud before coding):**
- **Packing:** start with `words[i]`; while `lineLen + 1 + words[j].size() <= maxWidth`,
  take `words[j]`. The `+ 1` is the mandatory single space — this is the off-by-one
  that decides everything.
- **Distribution**, given `count = j - i` words and `gaps = count - 1`:
  - `totalSpaces = maxWidth - charCount`
  - `base = totalSpaces / gaps`, `extra = totalSpaces % gaps`
  - The first `extra` gaps get `base + 1` spaces ("extra spaces assigned to the
    **left**" — a literal requirement of the problem, not an arbitrary choice).
- **Two special cases, both left-justified and right-padded:** the **last line**, and
  any line with a **single word** (`gaps == 0`, so the division would divide by zero).
- Complexity: **O(total characters)** time, **O(1)** extra space beyond the output.

**Edge cases to state:**
- Single word longer than… can't happen (the problem guarantees `word.length <=
  maxWidth`), but confirm it.
- A line with exactly one word → left-justified + padded, both when it is the last line
  and when it is not.
- The last line → single spaces, then padded to `maxWidth`.
- `gaps == 0` → **must** be handled before the modulo (division by zero).
- Every line must be **exactly** `maxWidth` characters — assert this in your dry run;
  it is the single best self-check for this problem.
- One word total → one line, left-justified and padded.
- Uneven distribution (`totalSpaces % gaps != 0`) → the leftmost gaps are wider. Test
  it.

**C++ reference:**

```cpp
class Solution {
public:
    vector<string> fullJustify(vector<string>& words, int maxWidth) {
        vector<string> res;
        const int n = words.size();
        int i = 0;

        while (i < n) {
            // ---- 1) greedy packing: [i, j) is this line ----
            int j = i + 1;
            int lineLen = words[i].size();                  // width WITH single spaces
            while (j < n && lineLen + 1 + (int)words[j].size() <= maxWidth) {
                lineLen += 1 + words[j].size();             // the +1 is the space
                ++j;
            }

            const int count     = j - i;                    // words on this line
            const int gaps      = count - 1;
            const int charCount = lineLen - gaps;            // letters only

            string line;
            line.reserve(maxWidth);

            if (j == n || count == 1) {
                // ---- last line OR a single word: left-justify, then pad ----
                for (int k = i; k < j; ++k) {
                    if (k > i) line += ' ';
                    line += words[k];
                }
                line.append(maxWidth - (int)line.size(), ' ');
            } else {
                // ---- 2) full justification: spread the slack, extra to the LEFT ----
                const int totalSpaces = maxWidth - charCount;
                const int base  = totalSpaces / gaps;
                const int extra = totalSpaces % gaps;        // gaps > 0 guaranteed here
                for (int k = i; k < j; ++k) {
                    line += words[k];
                    if (k < j - 1)
                        line.append(base + ((k - i) < extra ? 1 : 0), ' ');
                }
            }

            res.push_back(std::move(line));
            i = j;
        }
        return res;
    }
};
```

**Dry run:** `words = ["This","is","an","example","of","text","justification."]`,
`maxWidth = 16`.

Line 1: pack `"This"` (4) → `+1+2 = 7` (`"is"`) → `+1+2 = 10` (`"an"`) → next
`"example"` would need `10+1+7 = 18 > 16` → stop. `count = 3`, `gaps = 2`,
`charCount = 10 - 2 = 8`, `totalSpaces = 16 - 8 = 8`, `base = 4`, `extra = 0` →
`"This····is····an"` = **`"This    is    an"`** (16 chars ✔).

Line 2: `"example"` (7) → `+1+2 = 10` (`"of"`) → `+1+4 = 15` (`"text"`) → next word
needs `15+1+14` → stop. `count = 3`, `gaps = 2`, `charCount = 15 - 2 = 13`,
`totalSpaces = 3`, `base = 1`, `extra = 1` → gap 0 gets 2 spaces, gap 1 gets 1 →
**`"example  of text"`** (7+2+2+1+4 = 16 ✔). *This is the line that proves
extra-to-the-left.*

Line 3: `"justification."` (14), `j == n` → last line → left-justify + pad →
**`"justification.  "`** (16 ✔).

All three lines are exactly 16 characters — run that check every time.

**Unlocks (one-liners — read, don't solve):**
- **443 String Compression** — in-place write pointer; a run of length 1 writes no
  digit, and multi-digit counts are written via `to_string`. Two pointers: `read` and
  `write`.
- **151 Reverse Words in a String** — reverse the whole string, then reverse each word,
  then squeeze the spaces with a write pointer. O(1) space if the input is mutable.
- **6 Zigzag Conversion** — don't simulate the grid: append each character to
  `rows[cur]` while bouncing `cur` between 0 and `numRows-1` with a `step` that flips at
  the ends. Edge case: `numRows == 1` → return the input unchanged (otherwise you divide
  by a zero-length cycle).
- **12 Integer to Roman** — a fixed descending table of the 13 value/symbol pairs
  (including 900/400/90/40/9/4) plus greedy subtraction. The table *is* the algorithm.
- **38 Count and Say** — run-length encode the previous term `n-1` times; the only trap
  is building the next string in one pass without `to_string` per run if you care.
- **43 Multiply Strings** — schoolbook multiplication into an `int` array of size
  `m + n`, where `num1[i] * num2[j]` lands at positions `i + j` and `i + j + 1`; carry
  afterwards, then strip leading zeros. Edge case: either input is `"0"` → return `"0"`.

---

## 30-line brief — LC 166 Fraction to Recurring Decimal

**Why it is here:** a classic Google trap. The algorithm (long division) is trivial;
the *three* traps are the interview.

**The idea:** do long division by hand. Emit the integer part, then loop on the
remainder: `remainder *= 10`, emit `remainder / denominator`, `remainder %=
denominator`. **A repeat of a remainder you have seen before means the digits from that
point repeat forever** — so keep a `remainder → position in the output string` map, and
when a remainder recurs, insert `'('` at the recorded position and append `')'`.

**The three traps (say all three before coding):**
1. **Sign.** Compute it from the XOR of the two signs *before* taking magnitudes, and
   handle `numerator == 0` first (otherwise you emit `"-0"`).
2. **`INT_MIN` overflow.** `abs(INT_MIN)` is undefined in `int`. Promote both operands
   to `long long` **before** taking absolute values — `llabs((long long)numerator)`.
3. **The remainder map stores a *position*, not a digit.** The insert point is where
   the repeating block began in the already-built string, including the `'.'` offset.

```cpp
string fractionToDecimal(int numerator, int denominator) {
    if (numerator == 0) return "0";                       // trap 1: avoid "-0"
    string res;
    if ((numerator < 0) ^ (denominator < 0)) res += '-';   // sign from XOR

    // trap 2: promote to long long BEFORE abs — llabs(INT_MIN) in int is UB
    long long num = llabs((long long)numerator);
    long long den = llabs((long long)denominator);

    res += to_string(num / den);
    long long rem = num % den;
    if (rem == 0) return res;                              // terminates exactly

    res += '.';
    unordered_map<long long, int> seenAt;                  // trap 3: remainder → POSITION
    while (rem != 0) {
        auto it = seenAt.find(rem);
        if (it != seenAt.end()) {                          // cycle detected
            res.insert(it->second, "(");
            res += ')';
            break;
        }
        seenAt[rem] = res.size();                          // where this digit will go
        rem *= 10;
        res += to_string(rem / den);
        rem %= den;
    }
    return res;
}
```

**Dry run:** `2 / 3` → integer part `"0"`, rem 2 → `res = "0."`; `seenAt[2] = 2`,
rem 20 → digit 6, rem 2 → seen at position 2 → insert `'('` at 2, append `')'` →
**`"0.(6)"`** ✔. And `4 / 333` → `"0.(012)"`; `1 / 2` → `"0.5"` (no cycle);
`-50 / 8` → `"-6.25"`.

---

## 60-second recap

> ```
> ┌──────────────────────────────────────────────────────────────────────────┐
> │ DAY 24 RECAP — Parsing & stack simulation (bookkeeping, not insight)     │
> ├──────────────────────────────────────────────────────────────────────────┤
> │ 227 Calculator II — LAST-TERM technique, O(1) space:                     │
> │     +/- : result += lastTerm; lastTerm = ±num                            │
> │     * / : lastTerm *= num  /  lastTerm /= num  (term stays open ⇒ prec.) │
> │     RETURN result + lastTerm (the final term is never flushed).          │
> │     long long intermediates. C++ division truncates toward zero.         │
> │     224 = sign stack (nesting, no precedence). 772 = both ⇒ recursion.   │
> │                                                                          │
> │ 394 Decode String — stack of (k, prefix). '[' pushes and resets BOTH num │
> │     and cur. ']' pops → cur = prefix + repeat(cur,k). Multi-digit k.     │
> │     Complexity is O(OUTPUT length), not O(n).                            │
> │                                                                          │
> │ 636 Exclusive Time — stack of ids + prev:                                │
> │     start t: res[top] += t - prev;   push; prev = t                      │
> │     end   t: res[top] += t - prev + 1; pop; prev = t + 1                 │
> │     The +1 and prev=t+1 are one convention (timestamps = unit intervals).│
> │     Recursion needs no special case. SELF-CHECK: Σres == wall-clock span.│
> │                                                                          │
> │ 8 atoi — spaces → one sign → digits → clamp. THE GUARD (also 7, 29):     │
> │     if (r > INT_MAX/10 || (r == INT_MAX/10 && d > 7)) → clamp            │
> │     Check BEFORE multiplying (signed overflow is UB). Sign-with-no-digits │
> │     ⇒ 0. Never negate INT_MIN.                                           │
> │                                                                          │
> │ 68 Justify — pack while lineLen + 1 + len(next) <= W. Then               │
> │     totalSpaces = W - charCount; base = /gaps; extra = %gaps; the first  │
> │     `extra` gaps get base+1. Last line OR single word ⇒ left + pad.      │
> │     gaps == 0 must bypass the modulo. Every line EXACTLY W chars.        │
> │                                                                          │
> │ 166 — long division + remainder→POSITION map; sign by XOR before abs;    │
> │       promote to long long (llabs) for INT_MIN; numerator 0 first.       │
> └──────────────────────────────────────────────────────────────────────────┘
> ```
