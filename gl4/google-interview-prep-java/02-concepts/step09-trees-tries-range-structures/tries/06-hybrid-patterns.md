# Trie - Hybrid Patterns

## Pattern 1: Trie + DFS/Backtracking (Word Search II)
Insert all target words into trie. DFS on grid using trie to prune impossible paths early.

## Pattern 2: Trie + BFS (Autocomplete)
BFS from a trie node to collect all words with a given prefix, ranked by frequency or lexicographic order.

## Pattern 3: XOR Trie + Greedy (Maximum XOR)
For each number, greedily choose the opposite bit at each level to maximize XOR. Subtree counts enable range queries.

## Pattern 4: Trie + DP (Concatenated Words)
Check if a word can be decomposed into dictionary words using trie traversal with memoization/DP.

## Pattern 5: Reverse Trie (Suffix Matching)
Insert reversed words to handle suffix queries. Used in Stream of Characters (LC 1032) and Short Encoding (LC 820).

## Pattern 6: Trie as Implicit Tree (Lexicographic Order)
Numbers 1..n form a virtual trie. Count subtree sizes to find kth lexicographic number without building the trie (LC 440).
