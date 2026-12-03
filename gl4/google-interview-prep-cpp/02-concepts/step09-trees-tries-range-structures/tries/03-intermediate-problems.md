# Trie - Intermediate Problems

## Problem 1: Word Search II (LC 212)

**Pattern**: Trie + DFS backtracking on grid. Build trie from words, then DFS from each cell.

```cpp
class Solution {
    struct Node { Node* ch[26] = {}; string* word = nullptr; };
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        Node* root = new Node();
        for (auto& w : words) {
            Node* n = root;
            for (char c : w) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
            n->word = &w;
        }
        
        vector<string> result;
        int m = board.size(), n = board[0].size();
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                dfs(board, root, i, j, result);
        return result;
    }
    
    void dfs(vector<vector<char>>& board, Node* node, int r, int c, vector<string>& result) {
        if (r<0||r>=board.size()||c<0||c>=board[0].size()||board[r][c]=='#') return;
        char ch = board[r][c];
        Node* next = node->ch[ch-'a'];
        if (!next) return;
        if (next->word) { result.push_back(*next->word); next->word = nullptr; }
        
        board[r][c] = '#';
        int dirs[] = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) dfs(board, next, r+dirs[d], c+dirs[d+1], result);
        board[r][c] = ch;
    }
};
```

---

## Problem 2: Stream of Characters (LC 1032)

**Pattern**: Reverse trie — insert words in reverse, search backwards from stream end.

```cpp
class StreamChecker {
    struct Node { Node* ch[26] = {}; bool end = false; };
    Node* root = new Node();
    string stream;
public:
    StreamChecker(vector<string>& words) {
        for (auto& w : words) {
            Node* n = root;
            for (int i = w.size()-1; i >= 0; i--) {
                if (!n->ch[w[i]-'a']) n->ch[w[i]-'a'] = new Node();
                n = n->ch[w[i]-'a'];
            }
            n->end = true;
        }
    }
    bool query(char letter) {
        stream += letter;
        Node* n = root;
        for (int i = stream.size()-1; i >= 0; i--) {
            if (!n->ch[stream[i]-'a']) return false;
            n = n->ch[stream[i]-'a'];
            if (n->end) return true;
        }
        return false;
    }
};
```

---

## Problem 3: Short Encoding of Words (LC 820)

**Pattern**: Build reverse trie. Count leaf nodes × (depth + 1 for '#').

```cpp
class Solution {
public:
    int minimumLengthEncoding(vector<string>& words) {
        struct Node { Node* ch[26] = {}; };
        Node* root = new Node();
        unordered_map<Node*, int> leaves;
        
        for (auto& w : words) {
            Node* n = root;
            for (int i = w.size()-1; i >= 0; i--) {
                if (!n->ch[w[i]-'a']) n->ch[w[i]-'a'] = new Node();
                n = n->ch[w[i]-'a'];
            }
            leaves[n] = w.size();
        }
        
        int result = 0;
        for (auto& [node, len] : leaves) {
            bool isLeaf = true;
            for (int i = 0; i < 26; i++) if (node->ch[i]) { isLeaf = false; break; }
            if (isLeaf) result += len + 1;
        }
        return result;
    }
};
```

---

## Problem 4: Maximum XOR of Two Numbers in an Array (LC 421)

**Pattern**: XOR Trie — insert all numbers, for each number find max XOR by choosing opposite bits.

```cpp
class Solution {
public:
    int findMaximumXOR(vector<int>& nums) {
        struct Node { Node* ch[2] = {}; };
        Node* root = new Node();
        
        for (int num : nums) {
            Node* n = root;
            for (int i = 30; i >= 0; i--) {
                int bit = (num >> i) & 1;
                if (!n->ch[bit]) n->ch[bit] = new Node();
                n = n->ch[bit];
            }
        }
        
        int result = 0;
        for (int num : nums) {
            Node* n = root;
            int xorVal = 0;
            for (int i = 30; i >= 0; i--) {
                int bit = (num >> i) & 1;
                int want = 1 - bit;
                if (n->ch[want]) { xorVal |= (1 << i); n = n->ch[want]; }
                else n = n->ch[bit];
            }
            result = max(result, xorVal);
        }
        return result;
    }
};
```

---

## Problem 5: Longest Word in Dictionary (LC 720)

**Pattern**: Trie — BFS/DFS to find longest word where every prefix is also a valid word.

```cpp
class Solution {
public:
    string longestWord(vector<string>& words) {
        struct Node { Node* ch[26] = {}; bool end = false; };
        Node* root = new Node(); root->end = true;
        
        for (auto& w : words) {
            Node* n = root;
            for (char c : w) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
            n->end = true;
        }
        
        string result, current;
        dfs(root, current, result);
        return result;
    }
    
    void dfs(auto* node, string& current, string& result) {
        if (current.size() > result.size()) result = current;
        for (int i = 0; i < 26; i++) {
            if (node->ch[i] && node->ch[i]->end) {
                current += ('a' + i);
                dfs(node->ch[i], current, result);
                current.pop_back();
            }
        }
    }
};
```

---

## Problem 6: Palindrome Pairs (LC 336)

**Pattern**: Trie of reversed words. For each word, find complementary palindrome suffixes/prefixes.

```cpp
class Solution {
public:
    vector<vector<int>> palindromePairs(vector<string>& words) {
        unordered_map<string, int> map;
        for (int i = 0; i < words.size(); i++) map[words[i]] = i;
        
        vector<vector<int>> result;
        for (int i = 0; i < words.size(); i++) {
            string& w = words[i];
            for (int j = 0; j <= w.size(); j++) {
                string left = w.substr(0, j), right = w.substr(j);
                
                if (isPalin(right)) {
                    string revLeft(left.rbegin(), left.rend());
                    if (map.count(revLeft) && map[revLeft] != i)
                        result.push_back({i, map[revLeft]});
                }
                if (j > 0 && isPalin(left)) {
                    string revRight(right.rbegin(), right.rend());
                    if (map.count(revRight) && map[revRight] != i)
                        result.push_back({map[revRight], i});
                }
            }
        }
        return result;
    }
    
    bool isPalin(string& s) {
        int l = 0, r = s.size()-1;
        while (l < r) if (s[l++] != s[r--]) return false;
        return true;
    }
};
```
