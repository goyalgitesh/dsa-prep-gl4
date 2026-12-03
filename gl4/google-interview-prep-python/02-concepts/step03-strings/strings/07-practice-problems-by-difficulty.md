# Practice Problems by Difficulty

## Tier 1: Warm-Up (Should solve in 10-15 minutes)

These problems test basic string manipulation. If you struggle here, revisit fundamentals.

| # | Problem | LC # | Key Technique | Target Time |
|---|---------|------|---------------|-------------|
| 1 | Valid Palindrome | 125 | Two pointers, isalnum() | 5 min |
| 2 | Valid Anagram | 242 | Frequency array | 5 min |
| 3 | Longest Common Prefix | 14 | Vertical scan or binary search | 8 min |
| 4 | Implement strStr() | 28 | KMP or built-in (discuss trade-offs) | 10 min |
| 5 | Isomorphic Strings | 205 | Two hash maps (bijection) | 8 min |
| 6 | Count Binary Substrings | 696 | Group consecutive, count transitions | 10 min |
| 7 | Reverse String II | 541 | Chunk processing | 8 min |
| 8 | String Compression | 443 | Two pointers, in-place | 10 min |
| 9 | Ransom Note | 383 | Frequency counting | 5 min |
| 10 | First Unique Character | 387 | Frequency array, two pass | 5 min |

### Key Patterns in Tier 1
- Frequency counting with `int freq[26] = {}`
- Two pointers from both ends
- Character-by-character comparison

---

## Tier 2: Core Interview Problems (Should solve in 20-25 minutes)

These are the most common string problems at L4 interviews. Master all of these.

| # | Problem | LC # | Key Technique | Target Time |
|---|---------|------|---------------|-------------|
| 11 | Longest Substring Without Repeating Characters | 3 | Sliding window + hash set | 15 min |
| 12 | Group Anagrams | 49 | Sort or freq-array as hash key | 12 min |
| 13 | Longest Palindromic Substring | 5 | Expand around center | 15 min |
| 14 | Generate Parentheses | 22 | Backtracking with balance tracking | 12 min |
| 15 | Minimum Window Substring | 76 | Sliding window with freq map | 20 min |
| 16 | Palindromic Substrings | 647 | Expand around center (count) | 12 min |
| 17 | String to Integer (atoi) | 8 | Parsing with overflow check | 15 min |
| 18 | Decode Ways | 91 | DP (1D) | 15 min |
| 19 | Word Break | 139 | DP + hash set | 15 min |
| 20 | Longest Repeating Character Replacement | 424 | Sliding window + max frequency | 18 min |

### Key Patterns in Tier 2
- Sliding window with hash map for substring problems
- DP for counting/optimization on strings
- Expand around center for palindromes
- Backtracking for generation problems

---

## Tier 3: Advanced (Should solve in 25-35 minutes)

These problems combine multiple techniques or require non-obvious insights. Expected at L4+ but may get hints.

| # | Problem | LC # | Key Technique | Target Time |
|---|---------|------|---------------|-------------|
| 21 | Edit Distance | 72 | 2D DP | 20 min |
| 22 | Shortest Palindrome | 214 | KMP failure function | 25 min |
| 23 | Palindrome Pairs | 336 | Trie or hash map + palindrome check | 30 min |
| 24 | Longest Duplicate Substring | 1044 | Binary search + Rabin-Karp | 30 min |
| 25 | Regular Expression Matching | 10 | 2D DP or memoized recursion | 25 min |
| 26 | Wildcard Matching | 44 | DP or greedy two-pointer | 20 min |
| 27 | Text Justification | 68 | Greedy + careful space distribution | 25 min |
| 28 | Basic Calculator III | 772 | Recursive descent or stack | 30 min |
| 29 | Minimum Number of Operations to Make Word K-Periodic | 3137 | Frequency of k-length substrings | 20 min |
| 30 | Count Pairs of Similar Strings | 2506 | Bitmask for character sets | 15 min |

### Key Patterns in Tier 3
- KMP/Rabin-Karp for pattern matching variants
- Binary search combined with string hashing
- Complex DP formulations
- Multiple data structures working together

---

## Problem Clusters (Related Problems to Practice Together)

### Cluster A: Sliding Window on Strings
1. LC 3 - Longest Substring Without Repeating Characters
2. LC 76 - Minimum Window Substring
3. LC 424 - Longest Repeating Character Replacement
4. LC 395 - Longest Substring with At Least K Repeating Characters
5. LC 340 - Longest Substring with At Most K Distinct Characters

**Pattern**: Track window state, expand right, shrink left when constraint violated.

### Cluster B: Palindrome Problems
1. LC 5 - Longest Palindromic Substring
2. LC 647 - Palindromic Substrings
3. LC 214 - Shortest Palindrome
4. LC 336 - Palindrome Pairs
5. LC 131 - Palindrome Partitioning
6. LC 516 - Longest Palindromic Subsequence

**Pattern**: Expand around center for substrings, DP for subsequences, KMP for prefix/suffix relationships.

### Cluster C: String DP
1. LC 72 - Edit Distance
2. LC 10 - Regular Expression Matching
3. LC 44 - Wildcard Matching
4. LC 115 - Distinct Subsequences
5. LC 97 - Interleaving String
6. LC 1143 - Longest Common Subsequence

**Pattern**: 2D DP where `dp[i][j]` represents answer for `s[0..i-1]` and `t[0..j-1]`.

### Cluster D: Stack-Based String Problems
1. LC 20 - Valid Parentheses
2. LC 394 - Decode String
3. LC 227 - Basic Calculator II
4. LC 224 - Basic Calculator
5. LC 1249 - Minimum Remove to Make Valid Parentheses
6. LC 856 - Score of Parentheses

**Pattern**: Stack tracks context for nested structures; push on open, pop on close.

### Cluster E: Trie-Based String Problems
1. LC 208 - Implement Trie
2. LC 211 - Design Add and Search Words
3. LC 212 - Word Search II
4. LC 336 - Palindrome Pairs
5. LC 472 - Concatenated Words
6. LC 745 - Prefix and Suffix Search

**Pattern**: Trie for prefix/suffix operations and multi-pattern lookup.

---

## Study Schedule (4 Weeks)

### Week 1: Foundation
- Day 1-2: Tier 1 problems (all 10)
- Day 3-4: Cluster A (sliding window)
- Day 5-6: Cluster B (palindromes)
- Day 7: Review, revisit any problem taking > target time

### Week 2: Core Skills
- Day 1-2: Tier 2 problems 11-15
- Day 3-4: Tier 2 problems 16-20
- Day 5-6: Cluster C (string DP)
- Day 7: Mock interview practice (pick 2 random Tier 2 problems, 45 min)

### Week 3: Advanced
- Day 1-2: Cluster D (stack-based)
- Day 3-4: Tier 3 problems 21-25
- Day 5-6: Tier 3 problems 26-30
- Day 7: Cluster E (trie-based)

### Week 4: Integration
- Day 1-2: Revisit hardest problems from each tier
- Day 3-4: Full mock interviews (2 problems in 45 minutes)
- Day 5-6: Speed practice on Tier 1-2 (focus on sub-15-minute solves)
- Day 7: Review templates and tricks (files 08, 09)

---

## Self-Assessment Rubric

| Level | Criteria |
|-------|----------|
| Not Ready | Cannot solve Tier 1 in target time |
| Getting There | Solve Tier 1 easily, struggle with Tier 2 |
| Interview Ready | Solve Tier 2 in target time, can attempt Tier 3 with hints |
| Strong | Solve Tier 3 in target time, clean code, good communication |
