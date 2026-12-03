# Trie - Common Variations & Tricks

## Trick 1: XOR Trie for Bit Problems

```python
# Insert numbers bit-by-bit from MSB to LSB
# For maximum XOR: at each bit, try to go opposite direction
# Bit width: use 30 for values up to 10^9
for i in range(30, -1, -1):
    bit = (num >> i) & 1
    want = 1 - bit
    if node.ch[want]:
        xorResult |= (1 << i); node = node.ch[want]
    else:
        node = node.ch[bit]
```

## Trick 2: Subtree Counting in XOR Trie

Add a `count` field to each node. Enables "count pairs with XOR < K" queries:
```python
class Node:
    def __init__(self):
        self.ch = [-1, -1]
        self.count = 0
# For each bit of limit: if limit_bit=1, all paths through same-bit contribute count
```

## Trick 3: Compressed Trie (Radix Tree)

Store edges as strings instead of single characters. Reduces nodes for datasets with long unique suffixes:
```python
class RadixNode:
    def __init__(self):
        self.children = {}
        # key=first char, value=(full edge string, child node)
```

## Trick 4: Delete Operation

```python
def remove(node, word: str, depth: int) -> bool:
    if depth == len(word):
        if not node.isEnd: return False
        node.isEnd = False
        return isEmpty(node)  # can delete if no children
    idx = ord(word[depth]) - ord('a')
    if not node.ch[idx]: return False
    shouldDelete = remove(node.ch[idx], word, depth + 1)
    if shouldDelete:
        node.ch[idx] = None   # no manual free needed; garbage collector reclaims the node
    return not node.isEnd and isEmpty(node)
```

## Trick 5: Memory Pool Allocation

Avoid per-node `new` overhead with a pre-allocated pool:
```python
# Python: flat parallel lists instead of a node pool (avoids per-object overhead)
ch = []     # ch[node] = [-1] * 26
end = []    # end[node] = bool
def newNode() -> int:
    ch.append([-1] * 26)
    end.append(False)
    return len(ch) - 1
```

## Trick 6: Reverse Trie for Suffix Queries

Insert words in reverse to answer "which words end with this suffix?" queries. Used in:
- Stream of Characters (LC 1032)
- Short Encoding of Words (LC 820)

## Trick 7: Pruning After Finding Word (Word Search II)

```python
# After finding a word, remove it from trie to avoid duplicates
if next.word is not None:
    result.append(next.word); next.word = None
# Optionally prune empty branches for speed
```

## Trick 8: Count-Based Operations

Store `passCount` (words passing through) and `endCount` (words ending here) at each node for:
- Sum of prefix scores
- Count words with prefix
- Autocomplete ranking

```python
class Node:
    def __init__(self):
        self.ch = [None] * 26
        self.passCount = 0
        self.endCount = 0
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
