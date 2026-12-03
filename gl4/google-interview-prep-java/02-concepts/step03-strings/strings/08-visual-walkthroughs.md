# Visual Walkthroughs

## 1. KMP Failure Function (LPS Array)

### What it computes
For pattern `P[0..m-1]`, `lps[i]` = length of the longest proper prefix of `P[0..i]` that is also a suffix of `P[0..i]`.

### Example: Pattern = "ABABCABAB"

```
Index:     0  1  2  3  4  5  6  7  8
Pattern:   A  B  A  B  C  A  B  A  B
LPS:       0  0  1  2  0  1  2  3  4
```

#### Step-by-step construction:

```
i=0: lps[0] = 0 (by definition, proper prefix cannot equal the full string)

i=1: P[0..1] = "AB"
     Prefixes: "A"
     Suffixes: "B"
     No match -> lps[1] = 0

i=2: P[0..2] = "ABA"
     Check: P[0] == P[2]? 'A' == 'A' YES
     lps[2] = 1 (prefix "A" = suffix "A")

i=3: P[0..3] = "ABAB"
     Check: P[1] == P[3]? 'B' == 'B' YES (extending previous match)
     lps[3] = 2 (prefix "AB" = suffix "AB")

i=4: P[0..4] = "ABABC"
     Check: P[2] == P[4]? 'A' == 'C' NO
     Fall back: len = lps[1] = 0
     Check: P[0] == P[4]? 'A' == 'C' NO
     lps[4] = 0

i=5: P[0..5] = "ABABCA"
     Check: P[0] == P[5]? 'A' == 'A' YES
     lps[5] = 1

i=6: P[0..6] = "ABABCAB"
     Check: P[1] == P[6]? 'B' == 'B' YES
     lps[6] = 2

i=7: P[0..7] = "ABABCABA"
     Check: P[2] == P[7]? 'A' == 'A' YES
     lps[7] = 3

i=8: P[0..8] = "ABABCABAB"
     Check: P[3] == P[8]? 'B' == 'B' YES
     lps[8] = 4 (prefix "ABAB" = suffix "ABAB")
```

### How KMP uses the LPS for searching

```
Text:    A B A B C A B A B A B C A B A B
Pattern: A B A B C A B A B
                         ^
                         Match found at index 0!

After match, j = lps[8] = 4, continue from:

Text:    A B A B C A B A B A B C A B A B
                         A B A B C A B A B
                         ^
                         j starts at 4 (we know "ABAB" already matches)
```

### The Fallback Mechanism Visualized

```
When mismatch at position j:
  Don't go back to j=0!
  Instead, j = lps[j-1]
  
Why? Because lps[j-1] tells us the longest prefix that matches
a suffix of what we've seen. That prefix is still valid!

Example: Pattern = "AABAAAB", mismatch at j=6

  Matched so far: "AABAA" (positions 0-4 in pattern)
  lps[4] = 2 means "AA" is both prefix and suffix of "AABAA"
  So we know the last 2 chars match the first 2 chars of pattern
  Jump to j = 2 and continue comparing from there
```

---

## 2. Rabin-Karp Rolling Hash

### Core Idea
Treat the string as a number in base B, compute hash modulo M.

### Example: Find "ABC" in "XABCDY"

```
Pattern: "ABC"
Text:    "XABCDY"

Base B = 26 (for lowercase) or 256 (for ASCII)
Let's use B = 31, M = 101 for illustration

Character values: A=1, B=2, C=3, D=4, X=24, Y=25
```

#### Compute pattern hash:
```
hash("ABC") = A*B^2 + B*B^1 + C*B^0
            = 1*31^2 + 2*31^1 + 3*31^0
            = 961 + 62 + 3
            = 1026
            = 1026 mod 101 = 16
```

#### Rolling through text:

```
Window 1: "XAB"
hash("XAB") = 24*31^2 + 1*31 + 2
            = 23064 + 31 + 2 = 23097
            = 23097 mod 101 = 68
            68 != 16, no match

Window 2: "ABC" (slide right by 1)
ROLLING HASH UPDATE:
  Remove 'X' from left:  hash = hash - X * B^(m-1)
                               = 68 - 24*31^2 mod 101
  Shift left:            hash = hash * B
  Add 'C' to right:     hash = hash + C

  Step by step:
  old_hash = 68
  Remove leftmost: (68 - 24 * 961 % 101) ... 
  
  Actually, let's trace the formula directly:
  new_hash = (old_hash - text[i-1] * B^(m-1)) * B + text[i+m-1]  (all mod M)
  
  hash("ABC") = (hash("XAB") - val('X') * 31^2) * 31 + val('C')  mod 101
              = (23097 - 24*961) * 31 + 3  mod 101
              = (23097 - 23064) * 31 + 3  mod 101
              = 33 * 31 + 3  mod 101
              = 1023 + 3  mod 101
              = 1026 mod 101
              = 16
              
  16 == 16! Hash match -> verify actual string -> MATCH at index 1!
```

#### Visual representation of the sliding window:

```
Text:  X  A  B  C  D  Y
       [-------]           hash("XAB") = 68  != 16
          [-------]        hash("ABC") = 16  == 16  MATCH!
             [-------]     hash("BCD") = ?   != 16
                [-------]  hash("CDY") = ?   != 16
```

### Double Hashing to Avoid Collisions

```
Use TWO independent hash functions:
  H1 with (Base=31, Mod=10^9+7)
  H2 with (Base=37, Mod=10^9+9)

Match only if BOTH hashes agree.
Collision probability: ~1/(10^9 * 10^9) = 10^-18 per comparison
```

### When Rolling Hash Shines

```
Problem: Find longest duplicate substring in "BANANA"

Binary search on length L:
  L=5: Check all substrings of length 5
       "BANAN", "ANANA" -> hash each, look for duplicates in hash set
       No duplicate found
       
  L=3: Check all substrings of length 3
       "BAN" -> hash=h1
       "ANA" -> hash=h2  
       "NAN" -> hash=h3
       "ANA" -> hash=h2  DUPLICATE! (same hash as position 1)
       Verify: "ANA" == "ANA" -> confirmed!
       
  L=4: Check... no duplicates found
  
  Answer: "ANA" (length 3)
  
Total: O(n log n) with rolling hash vs O(n^2 log n) brute force
```

---

## 3. Palindrome Expansion

### Expand Around Center

The key insight: every palindrome has a center. For odd-length palindromes, the center is one character. For even-length, the center is between two characters.

### Example: Find longest palindrome in "CBBD"

```
String: C  B  B  D
Index:  0  1  2  3

Centers to try (2n-1 = 7 centers):

Center 0 (char 'C'):
  Expand: C
  Can't expand (left boundary)
  Palindrome: "C" (length 1)

Center 0.5 (between C,B):
  s[0]='C' != s[1]='B'
  No palindrome

Center 1 (char 'B'):
  Expand: B
  Try expand: s[0]='C' != s[2]='B'
  Palindrome: "B" (length 1)

Center 1.5 (between B,B):     *** THIS ONE ***
  s[1]='B' == s[2]='B' -> expand!
  Try expand: s[0]='C' != s[3]='D'
  Palindrome: "BB" (length 2) -> LONGEST!

Center 2 (char 'B'):
  Expand: B
  Try expand: s[1]='B' != s[3]='D'
  Palindrome: "B" (length 1)

Center 2.5 (between B,D):
  s[2]='B' != s[3]='D'
  No palindrome

Center 3 (char 'D'):
  Expand: D
  Can't expand (right boundary)
  Palindrome: "D" (length 1)

Answer: "BB" starting at index 1
```

### Example: Find longest palindrome in "RACECAR"

```
String: R  A  C  E  C  A  R
Index:  0  1  2  3  4  5  6

Center 3 (char 'E'):
  Start: E
  Expand: s[2]='C' == s[4]='C' -> "CEC"
  Expand: s[1]='A' == s[5]='A' -> "ACECA"  
  Expand: s[0]='R' == s[6]='R' -> "RACECAR"
  Can't expand further (boundaries)
  Palindrome: "RACECAR" (length 7) -> entire string!

Visualization of expansion:
        R  A  C  E  C  A  R
                 ^           center
              [-----]        "CEC"
           [---------]       "ACECA"
        [-------------]      "RACECAR"
```

### Complexity Visual

```
Naive approach: Check all O(n^2) substrings, each check O(n) -> O(n^3)

Expand around center: 2n-1 centers, each expansion O(n) worst -> O(n^2)
  But in practice much faster due to early termination

Manacher's: O(n) by reusing previous expansion results
  Key: if we're inside a known palindrome, we can skip some expansion
```

---

## 4. Bonus: Sliding Window Visualization

### Example: Longest Substring Without Repeating Characters on "ABCABCBB"

```
String: A  B  C  A  B  C  B  B
        
Step 1: [A] B  C  A  B  C  B  B     window="A", len=1
         L
         R

Step 2: [A  B] C  A  B  C  B  B     window="AB", len=2
         L
            R

Step 3: [A  B  C] A  B  C  B  B     window="ABC", len=3 ***
         L
               R

Step 4:  A [B  C  A] B  C  B  B     window="BCA", len=3
            L                         ('A' repeated, slide L past first 'A')
                  R

Step 5:  A [B  C  A  B] C  B  B     wait - 'B' repeated!
            L
                     R
         A  B [C  A  B] C  B  B     window="CAB", len=3
               L                     (slide L past first 'B')
                     R

Step 6:  A  B [C  A  B  C] B  B     wait - 'C' repeated!
               L
                        R
         A  B  C [A  B  C] B  B     window="ABC", len=3
                  L                  (slide L past first 'C')
                        R

Step 7:  A  B  C  A [B  C  B] B     wait - 'B' repeated!
                     L
                           R
         A  B  C  A  B [C  B] B     window="CB", len=2
                        L           (slide L past first 'B')
                           R

Step 8:  A  B  C  A  B [C  B  B]   wait - 'B' repeated!
                        L
                              R
         A  B  C  A  B  C [B  B]   wait - still 'B'!
                           L
                              R
         A  B  C  A  B  C  B [B]   window="B", len=1
                              L
                              R

Answer: 3 (from "ABC")
```

---

## 5. Bonus: KMP Matching Full Example

### Find "ABABC" in "ABABABABC"

```
Pattern: A B A B C     LPS: [0, 0, 1, 2, 0]
Text:    A B A B A B A B C

Step 1: Compare text[0..3] with pattern[0..3]
        Text:    A B A B A B A B C
        Pattern: A B A B C
                         ^ mismatch at j=4
        
        j = lps[3] = 2 (we know "AB" already matches)

Step 2: Resume with j=2, i=4
        Text:    A B A B A B A B C
        Pattern:     A B A B C      (shifted, j starts at 2)
                         ^ ^ matches continue
                         
        Actually let's be precise:
        i=4, j=2: text[4]='A' == pattern[2]='A' -> i=5, j=3
        i=5, j=3: text[5]='B' == pattern[3]='B' -> i=6, j=4
        i=6, j=4: text[6]='A' != pattern[4]='C' -> mismatch!
        
        j = lps[3] = 2

Step 3: Resume with j=2, i=6
        Text:    A B A B A B A B C
        Pattern:         A B A B C  (shifted again)
        
        i=6, j=2: text[6]='A' == pattern[2]='A' -> i=7, j=3
        i=7, j=3: text[7]='B' == pattern[3]='B' -> i=8, j=4
        i=8, j=4: text[8]='C' == pattern[4]='C' -> i=9, j=5
        
        j == m (5 == 5) -> MATCH at position i - m = 9 - 5 = 4!

Summary of comparisons:
  Without KMP: would restart from i=1 after each failure -> many wasted comparisons
  With KMP: never backtrack in text (i only moves forward) -> O(n+m) total
```

---

## 6. Z-Algorithm Visualization

### Compute Z-array for "AABXAAB"

```
String: A  A  B  X  A  A  B
Index:  0  1  2  3  4  5  6
Z:      7  1  0  0  3  1  0

Z[0] = 7 (by convention, length of string itself)

Z[1]: Compare s[1..] with s[0..]
      s[1]='A' == s[0]='A' -> match
      s[2]='B' != s[1]='A' -> stop
      Z[1] = 1
      Update: l=1, r=2 (Z-box [1,1])

Z[2]: i=2 >= r=2, so start fresh
      s[2]='B' != s[0]='A' -> stop
      Z[2] = 0

Z[3]: i=3 >= r=2, start fresh
      s[3]='X' != s[0]='A' -> stop
      Z[3] = 0

Z[4]: i=4 >= r=2, start fresh
      s[4]='A' == s[0]='A'
      s[5]='A' == s[1]='A'
      s[6]='B' == s[2]='B'
      s[7] out of bounds -> stop
      Z[4] = 3
      Update: l=4, r=7 (Z-box [4,6])

Z[5]: i=5 < r=7, so i-l = 5-4 = 1, Z[1] = 1
      Z[5] = min(1, r-i) = min(1, 2) = 1
      Since Z[5] < r-i, no extension needed
      Z[5] = 1

Z[6]: i=6 < r=7, so i-l = 6-4 = 2, Z[2] = 0
      Z[6] = min(0, r-i) = min(0, 1) = 0
      Z[6] = 0

Final Z-array: [7, 1, 0, 0, 3, 1, 0]

Meaning:
- Position 4: substring "AAB" matches prefix "AAB" (length 3)
- Position 1: substring "A" matches prefix "A" (length 1)
```

### Using Z-array for pattern matching

```
Find "AAB" in "AABXAAB"

Concatenate: "AAB$AABXAAB"
              ^^^           (pattern, length m=3)
                 ^          (separator)
                  ^^^^^^^   (text)

Z-array: [11, 1, 0, 0, 3, 1, 0, 0, 3, 1, 0]

Check Z[i] == m (== 3) for i > m+1:
  Z[4] = 3 -> match at text position 4-(m+1) = 4-4 = 0
  Z[8] = 3 -> match at text position 8-(m+1) = 8-4 = 4

Pattern found at text positions 0 and 4!
```
