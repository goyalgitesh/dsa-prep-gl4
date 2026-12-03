# Trie - Problem Solving Framework

## When to Use a Trie

1. **Prefix matching** — "find all words starting with X"
2. **Word dictionary with wildcard** — '.' matches any character (DFS on trie)
3. **Maximum XOR** — binary trie, greedily pick opposite bits
4. **Word decomposition** — check if word = concat of dictionary words
5. **Lexicographic ordering** — trie gives natural lex order
6. **Shared prefix optimization** — save space/time when many strings share prefixes

## Array vs Map Nodes

| Array `Node[] ch = new Node[26]` | Map `Map<Character, Node>` (`HashMap`) |
|---|---|
| Faster access (O(1)) | Flexible charset |
| More memory (26 pointers always) | Less memory (only used chars) |
| Use for: lowercase English letters | Use for: Unicode, mixed charsets |

## Common Mistakes

1. **Memory leaks**: Not deleting trie nodes. In interviews, mention you'd use a memory pool or smart pointers in production.
2. **Forgetting isEnd check**: Searching for "app" might find prefix of "apple" — need `isEnd` flag.
3. **Not pruning in Word Search II**: Without trie pruning, DFS explores dead-end paths. Remove words from trie after finding them.
4. **XOR trie bit width**: Use enough bits (30 for values up to 10^9, 31 for signed).

## Interview Tips

1. State WHY trie over hashset: "Trie lets me prune entire branches of the search space in O(1) per character."
2. For Word Search II: "Instead of searching each word independently O(W×M×N), I search all words simultaneously by traversing the trie as I DFS the grid."
3. Mention space optimization if asked: "Could use compressed (radix) trie to reduce memory for long shared prefixes."
