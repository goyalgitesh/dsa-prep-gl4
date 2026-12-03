# Trie - Fundamentals

## What is a Trie?

A trie (prefix tree) is a tree data structure where each node represents a character. Paths from root to nodes represent prefixes, and paths to marked nodes represent complete words. It enables O(L) insert/search/prefix operations where L = word length.

## Node Structure

### Array-Based (faster, fixed charset)
```cpp
struct TrieNode {
    TrieNode* children[26] = {};
    bool isEnd = false;
};
```

### Map-Based (flexible charset)
```cpp
struct TrieNode {
    unordered_map<char, TrieNode*> children;
    bool isEnd = false;
};
```

## Template: Basic Trie

```cpp
class Trie {
    struct TrieNode {
        TrieNode* children[26] = {};
        bool isEnd = false;
    };
    TrieNode* root;
public:
    Trie() : root(new TrieNode()) {}
    
    void insert(string& word) {
        TrieNode* node = root;
        for (char c : word) {
            int idx = c - 'a';
            if (!node->children[idx]) node->children[idx] = new TrieNode();
            node = node->children[idx];
        }
        node->isEnd = true;
    }
    
    bool search(string& word) {
        TrieNode* node = find(word);
        return node && node->isEnd;
    }
    
    bool startsWith(string& prefix) {
        return find(prefix) != nullptr;
    }
    
private:
    TrieNode* find(string& s) {
        TrieNode* node = root;
        for (char c : s) {
            int idx = c - 'a';
            if (!node->children[idx]) return nullptr;
            node = node->children[idx];
        }
        return node;
    }
};
```

## When to Use Trie vs HashMap

| Trie | HashMap |
|------|---------|
| Prefix queries needed | Exact match only |
| Autocomplete/suggestions | Simple word lookup |
| Lexicographic ordering | Order doesn't matter |
| Shared prefixes save space | Short words, no prefix relation |
| XOR optimization | No bit-level operations |
| Word Search II (prune early) | Few words to search |

## Time & Space Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Insert | O(L) | O(L) per word |
| Search | O(L) | - |
| Prefix check | O(L) | - |
| Total space | - | O(N × L × charset_size) worst case |

## XOR Trie Template

For finding maximum XOR of two numbers:
```cpp
struct XORTrie {
    int children[2] = {-1, -1}; // indices into node pool
};

class XORTrieTree {
    vector<XORTrie> nodes;
public:
    XORTrieTree() { nodes.push_back({}); }
    
    void insert(int num) {
        int curr = 0;
        for (int i = 30; i >= 0; i--) {
            int bit = (num >> i) & 1;
            if (nodes[curr].children[bit] == -1) {
                nodes[curr].children[bit] = nodes.size();
                nodes.push_back({});
            }
            curr = nodes[curr].children[bit];
        }
    }
    
    int maxXOR(int num) {
        int curr = 0, result = 0;
        for (int i = 30; i >= 0; i--) {
            int bit = (num >> i) & 1;
            int want = 1 - bit; // want opposite bit for max XOR
            if (nodes[curr].children[want] != -1) {
                result |= (1 << i);
                curr = nodes[curr].children[want];
            } else {
                curr = nodes[curr].children[bit];
            }
        }
        return result;
    }
};
```
