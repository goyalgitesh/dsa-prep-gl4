# String Algorithms - Comprehensive Study Guide

## Overview

This study guide covers string algorithms at the Google L4 interview level. Strings are one of the most frequently tested topics because they combine fundamental CS concepts (hashing, dynamic programming, recursion, two pointers) with practical problem-solving skills.

## Topics Covered

### 1. String Manipulation
- Character-level operations and transformations
- Reversals, rotations, and rearrangements
- Number-string conversions
- Custom sorting on strings

### 2. Pattern Matching
- Brute force O(nm) approach
- KMP algorithm (O(n+m)) with failure function
- Rabin-Karp rolling hash (O(n) average)
- Z-algorithm for pattern matching
- Regular expression matching via DP

### 3. Parsing and Encoding
- Stack-based expression evaluation
- Recursive descent parsing
- Encoding/decoding schemes
- Text formatting and justification

### 4. Advanced String Techniques
- Suffix arrays and longest duplicate substrings
- String hashing for substring comparison
- Trie-based approaches
- Lexicographic ordering problems

## File Structure

| File | Topic |
|------|-------|
| `01-fundamentals.md` | Core algorithms, templates, and theory |
| `02-basic-manipulation.md` | String manipulation problems (8 problems) |
| `03-pattern-matching.md` | Pattern matching problems (6 problems) |
| `04-parsing-problems.md` | Parsing and encoding problems (6 problems) |
| `05-advanced-problems.md` | Advanced string problems (5 problems) |
| `06-problem-solving-framework.md` | Classification and approach selection |
| `07-practice-problems-by-difficulty.md` | 30 problems organized by difficulty |
| `08-visual-walkthroughs.md` | Visual explanations of key algorithms |
| `09-common-tricks.md` | Templates and tricks for interviews |

## Study Strategy

1. **Week 1**: Master fundamentals (file 01), work through basic manipulation (file 02)
2. **Week 2**: Pattern matching (file 03) and parsing (file 04)
3. **Week 3**: Advanced problems (file 05), review framework (file 06)
4. **Week 4**: Practice problems (file 07), review tricks (file 09)

## Key Insight

Most string problems at the L4 level test your ability to:
- Identify the right data structure (hash map, trie, stack)
- Choose the right algorithm (KMP vs Rabin-Karp vs brute force)
- Handle edge cases (empty strings, single characters, overflow)
- Optimize from brute force to efficient solutions

## Complexity Targets for L4

| Technique | Time | Space |
|-----------|------|-------|
| KMP | O(n+m) | O(m) |
| Rabin-Karp | O(n) avg, O(nm) worst | O(1) |
| Z-algorithm | O(n+m) | O(n+m) |
| Trie operations | O(L) per word | O(total chars) |
| Suffix array construction | O(n log n) | O(n) |
