# String matching: KMP and streaming prefixes

**Study priority:** Follow-up / extension. [P023](#patterns/P023) · [P024](#patterns/P024) · [P025](#patterns/P025) · [P108](#patterns/P108)

## Recognize

Exact substring matches, overlapping occurrences, or streaming text where restarting comparison is wasteful.

## Invariant and correctness

j is the length of the longest pattern prefix matching a suffix of the text processed so far. On mismatch fall back to pi[j-1]; the retained suffix is also a prefix. On full match report and fall back again to allow overlap.

## Reusable approach

Build prefix-function pi in O(m). Scan text without moving its index backward. Define empty pattern behavior: this example returns every boundary. Z-algorithm is another linear exact matcher; rolling hash needs collision verification.

## Worked dry run

Text ababa, pattern aba, pi=[0,0,1]. Match at index 0; fall back to j=1. Continue with b,a, match at index 2.

## Complexity

O(n+m+output) time, O(m) auxiliary space excluding matches. Streaming preserves j and the total processed offset.

## Edge-case checklist

Empty pattern; empty text; pattern longer than text; repeated prefix; overlapping matches; character encoding (code units vs Unicode code points). Examples use ASCII.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```python
def matches(s, p):
    if not p:
        return list(range(len(s)+1))
    pi = [0]*len(p)
    j = 0
    for i in range(1, len(p)):
        while j and p[i] != p[j]:
            j = pi[j-1]
        if p[i] == p[j]:
            j += 1
        pi[i] = j
    out = []
    j = 0
    for i, x in enumerate(s):
        while j and x != p[j]:
            j = pi[j-1]
        if x == p[j]:
            j += 1
        if j == len(p):
            out.append(i-len(p)+1)
            j = pi[j-1]
    return out

import random
g = random.Random(3)
assert matches("ababa", "aba") == [0, 2]
for _ in range(5000):
    s = "".join(g.choices("ab", k=g.randrange(20)))
    p = "".join(g.choices("ab", k=g.randrange(8)))
    assert matches(s,p) == [i for i in range(len(s)-len(p)+1) if s.startswith(p,i)]
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Process text in chunks and report absolute match offsets without concatenating the whole text.
- Explain your invariant, complexity and boundary tests aloud before moving on.
