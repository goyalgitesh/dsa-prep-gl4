# Trie - Advanced Problems

## Problem 1: Maximum XOR With an Element From Array (LC 1707)

**Pattern**: Sort queries and numbers by limit. Insert numbers up to limit before each query.

```cpp
class Solution {
public:
    vector<int> maximizeXor(vector<int>& nums, vector<vector<int>>& queries) {
        sort(nums.begin(), nums.end());
        int n = queries.size();
        vector<int> idx(n); iota(idx.begin(), idx.end(), 0);
        sort(idx.begin(), idx.end(), [&](int a, int b) { return queries[a][1] < queries[b][1]; });
        
        struct Node { Node* ch[2] = {}; };
        Node* root = new Node();
        vector<int> result(n, -1);
        int j = 0;
        
        for (int i : idx) {
            int xi = queries[i][0], mi = queries[i][1];
            while (j < nums.size() && nums[j] <= mi) {
                Node* node = root;
                for (int b = 30; b >= 0; b--) {
                    int bit = (nums[j] >> b) & 1;
                    if (!node->ch[bit]) node->ch[bit] = new Node();
                    node = node->ch[bit];
                }
                j++;
            }
            if (j == 0) continue;
            
            Node* node = root;
            int xorVal = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (xi >> b) & 1, want = 1 - bit;
                if (node->ch[want]) { xorVal |= (1 << b); node = node->ch[want]; }
                else node = node->ch[bit];
            }
            result[i] = xorVal;
        }
        return result;
    }
};
```

---

## Problem 2: Concatenated Words (LC 472)

**Pattern**: Sort by length. For each word, check if it can be formed by concatenating shorter words (DFS/DP on trie).

```cpp
class Solution {
    struct Node { Node* ch[26] = {}; bool end = false; };
    Node* root = new Node();
public:
    vector<string> findAllConcatenatedWordsInADict(vector<string>& words) {
        sort(words.begin(), words.end(), [](auto& a, auto& b) { return a.size() < b.size(); });
        vector<string> result;
        for (auto& w : words) {
            if (w.empty()) continue;
            if (canForm(w, 0)) result.push_back(w);
            else insert(w);
        }
        return result;
    }
    
    void insert(string& w) {
        Node* n = root;
        for (char c : w) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
        n->end = true;
    }
    
    bool canForm(string& w, int start) {
        if (start == w.size()) return true;
        Node* n = root;
        for (int i = start; i < w.size(); i++) {
            if (!n->ch[w[i]-'a']) return false;
            n = n->ch[w[i]-'a'];
            if (n->end && canForm(w, i+1)) return true;
        }
        return false;
    }
};
```

---

## Problem 3: Prefix and Suffix Search (LC 745)

**Pattern**: Insert "{suffix}#{word}" for all suffixes. Query with "{suffix}#{prefix}".

```cpp
class WordFilter {
    struct Node { Node* ch[27] = {}; int idx = -1; };
    Node* root = new Node();
public:
    WordFilter(vector<string>& words) {
        for (int k = 0; k < words.size(); k++) {
            string& w = words[k];
            for (int i = w.size(); i >= 0; i--) {
                string key = w.substr(i) + "#" + w;
                Node* n = root;
                for (char c : key) {
                    int ci = (c == '#') ? 26 : c - 'a';
                    if (!n->ch[ci]) n->ch[ci] = new Node();
                    n = n->ch[ci];
                    n->idx = k;
                }
            }
        }
    }
    int f(string pref, string suff) {
        string key = suff + "#" + pref;
        Node* n = root;
        for (char c : key) {
            int ci = (c == '#') ? 26 : c - 'a';
            if (!n->ch[ci]) return -1;
            n = n->ch[ci];
        }
        return n->idx;
    }
};
```

---

## Problem 4: Count Pairs With XOR in a Range (LC 1803)

**Pattern**: XOR Trie with subtree counts. For each number, count how many previous numbers give XOR < high+1 minus XOR < low.

```cpp
class Solution {
    struct Node { int ch[2] = {-1,-1}; int count = 0; };
    vector<Node> nodes;
    
    void insert(int num) {
        int curr = 0;
        for (int i = 14; i >= 0; i--) {
            int bit = (num >> i) & 1;
            if (nodes[curr].ch[bit] == -1) { nodes[curr].ch[bit] = nodes.size(); nodes.push_back({}); }
            curr = nodes[curr].ch[bit];
            nodes[curr].count++;
        }
    }
    
    int countLess(int num, int limit) {
        int curr = 0, count = 0;
        for (int i = 14; i >= 0; i--) {
            int numBit = (num >> i) & 1;
            int limBit = (limit >> i) & 1;
            if (limBit == 1) {
                if (nodes[curr].ch[numBit] != -1) count += nodes[nodes[curr].ch[numBit]].count;
                curr = nodes[curr].ch[1 - numBit];
            } else {
                curr = nodes[curr].ch[numBit];
            }
            if (curr == -1) break;
        }
        return count;
    }
public:
    int countPairs(vector<int>& nums, int low, int high) {
        nodes.push_back({});
        int result = 0;
        for (int num : nums) {
            result += countLess(num, high + 1) - countLess(num, low);
            insert(num);
        }
        return result;
    }
};
```

---

## Problem 5: Word Squares (LC 425)

**Pattern**: Trie + backtracking. For each row, use prefix from columns above to find candidates.

```cpp
class Solution {
    struct Node { Node* ch[26] = {}; vector<int> wordsWithPrefix; };
public:
    vector<vector<string>> wordSquares(vector<string>& words) {
        int n = words[0].size();
        Node* root = new Node();
        for (int i = 0; i < words.size(); i++) {
            Node* node = root;
            node->wordsWithPrefix.push_back(i);
            for (char c : words[i]) {
                if (!node->ch[c-'a']) node->ch[c-'a'] = new Node();
                node = node->ch[c-'a'];
                node->wordsWithPrefix.push_back(i);
            }
        }
        
        vector<vector<string>> result;
        vector<string> square;
        for (auto& w : words) { square.push_back(w); backtrack(words, root, square, n, result); square.pop_back(); }
        return result;
    }
    
    void backtrack(vector<string>& words, Node* root, vector<string>& square, int n, vector<vector<string>>& result) {
        if (square.size() == n) { result.push_back(square); return; }
        int row = square.size();
        string prefix;
        for (int i = 0; i < row; i++) prefix += square[i][row];
        
        Node* node = root;
        for (char c : prefix) { if (!node->ch[c-'a']) return; node = node->ch[c-'a']; }
        
        for (int idx : node->wordsWithPrefix) {
            square.push_back(words[idx]);
            backtrack(words, root, square, n, result);
            square.pop_back();
        }
    }
};
```
