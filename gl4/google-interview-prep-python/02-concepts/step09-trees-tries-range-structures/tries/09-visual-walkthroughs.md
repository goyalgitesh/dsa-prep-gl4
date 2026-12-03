# Trie - Visual Walkthroughs

## Walkthrough 1: Insert and Search

**Insert**: "apple", "app", "bat"

```
Root
├── a
│   └── p
│       └── p (isEnd=true "app")
│           └── l
│               └── e (isEnd=true "apple")
└── b
    └── a
        └── t (isEnd=true "bat")

search("app") → traverse a→p→p, isEnd=true ✓
search("ap") → traverse a→p, isEnd=false ✗
startsWith("ap") → traverse a→p, node exists ✓
```

## Walkthrough 2: XOR Trie - Find Maximum XOR

**Numbers**: [3, 10, 5, 25, 2, 8]

Binary (5 bits): 3=00011, 10=01010, 5=00101, 25=11001, 2=00010, 8=01000

```
After inserting all:
Root
├── 0
│   ├── 0
│   │   ├── 0 → 00010(2), 00011(3)
│   │   └── 1 → 00101(5)
│   └── 1
│       ├── 0 → 01000(8), 01010(10)
│       └── ...
└── 1
    └── 1 → 11001(25)

Query: maxXOR for num=5 (00101)
  bit 4: num=0, want 1 → go to 1 (exists!). XOR |= 10000
  bit 3: num=0, want 1 → go to 1 (exists!). XOR |= 01000
  bit 2: num=1, want 0 → go to 0 (exists!). XOR |= 00100
  bit 1: num=0, want 1 → go to 0 (only 0 exists). 
  bit 0: num=1, want 0 → go to 1 (only 1 exists).
  Result: XOR = 11100 = 28 (5 XOR 25 = 28) ✓
```

## Walkthrough 3: Word Search II

**Board**:
```
o a a n
e t a e
i h k r
e i f l
```
**Words**: ["oath", "eat"]

```
Trie built from words:
Root → o → a → t → h (word="oath")
Root → e → a → t (word="eat")

DFS from (1,0) 'e':
  → (1,1) 'a': matches trie path e→a
    → (1,2) 'a': no 'a' child of trie node at 'a' 
    → (0,1) 'a': no... wait
    → (2,1) 'h': no 'h' child
  Hmm, 'e→a→t' exists!
  → (1,1) 'a' → (0,1) 'a'? No, need 't'
  → (1,1) 'a' → (1,2) 'a'? Need 't'
  → (1,1) 'a' → (2,1) 'h'? Need 't'
  
Actually starting at (0,0) 'o':
  → trie has o→a→t→h
  → (0,0)o → (0,1)a → (0,2)a? Need 't'. No.
  → (0,0)o → (0,1)a → (1,1)t ✓ → need 'h'
  → (1,1)t → (2,1)h ✓ → word found! "oath"

For "eat": start at (1,0)e or any 'e'
  (1,0)e → (1,1) is 't' not 'a'... try (0,3)e
  Actually (2,3)e? No... (0,3)? That's 'n'
  
  Ah: board[row][col]. Let me re-read.
  (1,0)='e', need e→a: neighbors of (1,0) are (0,0)='o', (2,0)='i', (1,1)='t'. None are 'a'.
  (3,0)='e': neighbors (2,0)='i', (3,1)='i'. None.
  Hmm - "eat" exists at e(0,3)→a(1,3)? No, (0,3)='n'.
  
  Grid indices: row 0=[o,a,a,n], row 1=[e,t,a,e], row 2=[i,h,k,r], row 3=[e,i,f,l]
  e at (1,0),(1,3),(3,0): 
  (1,3)e → neighbors (0,3)n,(2,3)r,(1,2)a ✓ → (1,2)a → neighbors (0,2)a,(1,1)t ✓ 
  Found "eat"!
```
