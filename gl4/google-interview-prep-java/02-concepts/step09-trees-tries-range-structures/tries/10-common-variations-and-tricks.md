# Trie - Common Variations & Tricks

## Trick 1: XOR Trie for Bit Problems

```java
// Insert numbers bit-by-bit from MSB to LSB
// For maximum XOR: at each bit, try to go opposite direction
// Bit width: use 30 for values up to 10^9
for (int i = 30; i >= 0; i--) {
    int bit = (num >> i) & 1;
    int want = 1 - bit;
    if (node.ch[want] != null) { xorResult |= (1 << i); node = node.ch[want]; }
    else node = node.ch[bit];
}
```

## Trick 2: Subtree Counting in XOR Trie

Add a `count` field to each node. Enables "count pairs with XOR < K" queries:
```java
class Node { int[] ch = {-1, -1}; int count = 0; }
// For each bit of limit: if limit_bit=1, all paths through same-bit contribute count
```

## Trick 3: Compressed Trie (Radix Tree)

Store edges as strings instead of single characters. Reduces nodes for datasets with long unique suffixes:
```java
class RadixNode {
    Map<Character, Map.Entry<String, RadixNode>> children = new HashMap<>();
    // key=first char, value={full edge string, child node}
}
```

## Trick 4: Delete Operation

```java
boolean remove(Node node, String word, int depth) {
    if (depth == word.length()) {
        if (!node.isEnd) return false;
        node.isEnd = false;
        return isEmpty(node); // can delete if no children
    }
    int idx = word.charAt(depth) - 'a';
    if (node.ch[idx] == null) return false;
    boolean shouldDelete = remove(node.ch[idx], word, depth + 1);
    if (shouldDelete) { node.ch[idx] = null; } // GC frees the child; no explicit delete in Java
    return !node.isEnd && isEmpty(node);
}
```

## Trick 5: Memory Pool Allocation

Avoid per-node `new` overhead with a pre-allocated pool:
```java
class Node { int[] ch = new int[26]; boolean end; }
Node[] pool = new Node[MAX_NODES];
int poolIdx = 0;
int newNode() {
    pool[poolIdx] = new Node();
    Arrays.fill(pool[poolIdx].ch, -1);
    return poolIdx++;
}
// Faster alternative: parallel primitive arrays: int[][] ch = new int[MAX_NODES][26]; boolean[] end = new boolean[MAX_NODES];
```

## Trick 6: Reverse Trie for Suffix Queries

Insert words in reverse to answer "which words end with this suffix?" queries. Used in:
- Stream of Characters (LC 1032)
- Short Encoding of Words (LC 820)

## Trick 7: Pruning After Finding Word (Word Search II)

```java
// After finding a word, remove it from trie to avoid duplicates
if (next.word != null) { result.add(next.word); next.word = null; }
// Optionally prune empty branches for speed
```

## Trick 8: Count-Based Operations

Store `passCount` (words passing through) and `endCount` (words ending here) at each node for:
- Sum of prefix scores
- Count words with prefix
- Autocomplete ranking

```java
class Node { Node[] ch = new Node[26]; int passCount = 0; int endCount = 0; }
```

## Quick Reference

| Problem Type | Trie Variant |
|---|---|
| Prefix search | Standard trie |
| Wildcard search | Trie + DFS |
| Maximum XOR | Binary (XOR) trie |
| Suffix matching | Reverse trie |
| Lexicographic kth | Virtual trie (counting) |
| Word decomposition | Trie + DP/DFS |
| Autocomplete | Trie + priority/sorting |
