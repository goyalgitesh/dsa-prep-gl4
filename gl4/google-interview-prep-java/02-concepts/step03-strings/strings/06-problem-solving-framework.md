# String Problem-Solving Framework

## Step 1: Classify the Problem

When you see a string problem in an interview, first classify it into one of these categories:

### Category 1: Transformation / Manipulation
**Signals**: "convert", "reverse", "rotate", "rearrange", "format"

Examples:
- String to Integer, Integer to Roman
- Reverse Words, Zigzag Conversion
- Text Justification

**Default approach**: Simulation with careful pointer management

---

### Category 2: Pattern Matching / Search
**Signals**: "find", "match", "contains", "occurrences", "subsequence"

Examples:
- Regular Expression Matching
- Shortest Palindrome
- Longest Duplicate Substring
- Number of Matching Subsequences

**Default approach**: Choose from KMP/Rabin-Karp/Z-algo based on constraints

---

### Category 3: Grouping / Classification
**Signals**: "group", "categorize", "isomorphic", "similar", "shifted"

Examples:
- Group Anagrams
- Group Shifted Strings
- Find and Replace Pattern
- Isomorphic Strings

**Default approach**: Define a canonical key, use hash map to group

---

### Category 4: Substring Properties
**Signals**: "longest/shortest substring with...", "window", "at most/least"

Examples:
- Longest Substring Without Repeating Characters
- Minimum Window Substring
- Longest Substring with At Least K Repeating

**Default approach**: Sliding window (check if window condition is monotonic)

---

### Category 5: Parsing / Evaluation
**Signals**: "calculate", "evaluate", "decode", "parse", brackets/operators in input

Examples:
- Basic Calculator I/II/III
- Decode String
- Longest Absolute File Path

**Default approach**: Stack or recursion for nested structures

---

### Category 6: Construction / Generation
**Signals**: "smallest/largest", "construct", "generate", "build"

Examples:
- Largest Number
- Smallest String Starting From Leaf
- Special Binary String

**Default approach**: Greedy with custom comparator, or recursion

---

### Category 7: Palindrome
**Signals**: "palindrome" (obviously)

Examples:
- Longest Palindromic Substring
- Palindrome Partitioning
- Shortest Palindrome

**Default approach**: Expand around center, DP, or Manacher's

---

## Step 2: Choose the Right Data Structure

| Problem Feature | Data Structure | Why |
|----------------|---------------|-----|
| Need O(1) character lookup | Array[26] or [128] | Faster than hash map for fixed alphabet |
| Grouping by some property | Hash Map | O(1) group lookup |
| Nested structure (brackets) | Stack | LIFO matches nesting |
| Prefix-based operations | Trie | Efficient prefix queries |
| Need sorted order | TreeMap / Set | Ordered operations |
| Frequency counting | Priority Queue + Hash Map | Top-k by frequency |
| Substring equality | Rolling Hash | O(1) comparison after preprocessing |

---

## Step 3: Choose the Right Algorithm

### Decision Tree for Pattern Matching

```
Need to find pattern in text?
|
|-- Single pattern, need guarantee?
|   |-- YES -> KMP (O(n+m) worst case)
|   |-- Don't care about worst case -> Rabin-Karp (simpler for some variants)
|
|-- Multiple patterns?
|   |-- All same length -> Rabin-Karp (hash each, single pass)
|   |-- Different lengths -> Aho-Corasick (automaton)
|
|-- Need all suffix/prefix info?
|   |-- Z-Algorithm (prefix matches at all positions)
|   |-- KMP failure function (longest prefix that is also suffix)
|
|-- Substring queries (many queries)?
|   |-- Suffix Array + LCP (O(n log n) build, O(m log n) query)
|   |-- String Hashing (O(n) build, O(1) per comparison)
```

### Decision Tree for Substring Problems

```
Find longest/shortest substring with property X?
|
|-- Is the property monotonic? (if valid at [l,r], valid at [l,r-1] or [l+1,r])
|   |-- YES -> Sliding Window
|   |       |-- Two pointers expand/shrink
|   |       |-- Track window state with hash map or array
|   |
|   |-- NO -> Cannot directly use sliding window
|       |-- Can you enumerate a parameter to make it monotonic?
|       |   |-- YES -> Multiple sliding windows (e.g., LC 395: fix unique count)
|       |   |-- NO -> DP or divide and conquer
|
|-- Need to compare substrings?
|   |-- Rolling hash (Rabin-Karp) for O(1) comparison
|   |-- Binary search on length + hash for optimization
```

### Decision Tree for Grouping Problems

```
Group strings by some equivalence?
|
|-- Same characters (anagram)?
|   |-- Sort each string -> O(k log k) key
|   |-- Count array as key -> O(k) key
|
|-- Same structure (isomorphic/shifted)?
|   |-- Compute difference array or mapping signature
|   |-- Normalize to canonical form
|
|-- Same subsequence pattern?
|   |-- Need more problem-specific analysis
```

---

## Step 4: Common Patterns and Their Templates

### Pattern A: Sliding Window on String

```java
// Template: Longest substring with at most K distinct characters
int longestWithKDistinct(String s, int k) {
    int[] freq = new int[128];
    int distinct = 0, left = 0, result = 0;

    for (int right = 0; right < s.length(); right++) {
        if (freq[s.charAt(right)]++ == 0) distinct++;

        while (distinct > k) {
            if (--freq[s.charAt(left++)] == 0) distinct--;
        }

        result = Math.max(result, right - left + 1);
    }
    return result;
}
```

### Pattern B: Character Frequency Analysis

```java
// Template: Check if two strings are anagrams
boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] freq = new int[26];
    for (int i = 0; i < s.length(); i++) {
        freq[s.charAt(i) - 'a']++;
        freq[t.charAt(i) - 'a']--;
    }
    for (int i = 0; i < 26; i++) {
        if (freq[i] != 0) return false;
    }
    return true;
}
```

### Pattern C: Stack-Based Parsing

```java
// Template: Evaluate nested expression
int evaluate(String s) {
    Deque<Integer> nums = new ArrayDeque<>();
    Deque<Character> ops = new ArrayDeque<>();
    // ... process characters
    // On '(': push context
    // On ')': pop and compute
    // On digit: build number
    // On operator: compare precedence, compute if needed
    return 0; // placeholder: the template body is elided
}
```

### Pattern D: Two-Pass String Building

```java
// Template: Remove duplicates / build result
String process(String s) {
    StringBuilder result = new StringBuilder();
    // Forward pass: build result with some condition
    for (char c : s.toCharArray()) {
        while (result.length() > 0 && /* condition to pop */ shouldPop(result, c)) {
            result.deleteCharAt(result.length() - 1);
        }
        result.append(c);
    }
    return result.toString();
}
```

---

## Step 5: Complexity Analysis Checklist

Before coding, verify your approach meets the expected complexity:

| Problem Size | Expected Time | Typical Approach |
|-------------|--------------|-----------------|
| n <= 10 | O(n!) or O(2^n) | Brute force, backtracking |
| n <= 20 | O(2^n) | Bitmask DP |
| n <= 100 | O(n^3) | 3D DP, O(n^2) with pruning |
| n <= 1000 | O(n^2) | 2D DP, nested loops |
| n <= 10^5 | O(n log n) | Sort, binary search, segment tree |
| n <= 10^6 | O(n) | Linear scan, sliding window, KMP |
| n <= 10^8 | O(n) or O(n/64) | Bitwise tricks, extremely tight O(n) |

---

## Step 6: Edge Cases to Always Check

1. **Empty string**: `s = ""`
2. **Single character**: `s = "a"`
3. **All same characters**: `s = "aaaa"`
4. **All different characters**: `s = "abcdef"`
5. **Maximum length**: Performance under constraints
6. **Unicode / special characters**: If the problem allows them
7. **Integer overflow**: When building numbers from strings
8. **Leading zeros**: For number-related string problems
9. **Case sensitivity**: Check if 'A' != 'a'
10. **Spaces**: Leading, trailing, multiple consecutive

---

## Step 7: Interview Communication Framework

### Before Coding (2-3 minutes)
1. Restate the problem in your own words
2. Clarify: character set? case sensitive? empty input?
3. State your approach and its complexity
4. Mention edge cases you'll handle

### During Coding (15-20 minutes)
1. Write clean, well-named code
2. Narrate your thought process
3. Handle edge cases at the top of the function

### After Coding (5 minutes)
1. Trace through an example
2. Verify edge cases
3. State final complexity
4. Mention potential optimizations

---

## Quick Reference: Problem to Technique Mapping

| If you see... | Think... |
|--------------|----------|
| "anagram" | Frequency array, sorted string as key |
| "palindrome" | Two pointers, expand around center, DP |
| "subsequence" | Two pointers, DP, binary search on indices |
| "parentheses/brackets" | Stack, counter |
| "lexicographically smallest" | Greedy, stack (monotone stack) |
| "all permutations/combinations" | Backtracking |
| "longest/shortest with condition" | Sliding window or DP |
| "pattern matching" | KMP, Rabin-Karp, regex DP |
| "edit distance / transform" | 2D DP |
| "decode/encode" | Stack/recursion for nesting, length-prefix |
| "common prefix/suffix" | Trie, binary search, Z-algorithm |
| "duplicate substring" | Rolling hash + binary search |
