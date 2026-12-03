# Trie - Basic Problems

## Problem 1: Implement Trie (LC 208)

```cpp
class Trie {
    struct Node { Node* ch[26] = {}; bool end = false; };
    Node* root = new Node();
public:
    void insert(string word) {
        Node* n = root;
        for (char c : word) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
        n->end = true;
    }
    bool search(string word) { Node* n = find(word); return n && n->end; }
    bool startsWith(string prefix) { return find(prefix) != nullptr; }
private:
    Node* find(string& s) { Node* n = root; for (char c : s) { if (!n->ch[c-'a']) return nullptr; n = n->ch[c-'a']; } return n; }
};
```

---

## Problem 2: Design Add and Search Words (LC 211)

**Pattern**: Trie + DFS for wildcard '.' matching.

```cpp
class WordDictionary {
    struct Node { Node* ch[26] = {}; bool end = false; };
    Node* root = new Node();
public:
    void addWord(string word) {
        Node* n = root;
        for (char c : word) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
        n->end = true;
    }
    bool search(string word) { return dfs(root, word, 0); }
    
    bool dfs(Node* node, string& word, int i) {
        if (i == word.size()) return node->end;
        if (word[i] == '.') {
            for (int j = 0; j < 26; j++)
                if (node->ch[j] && dfs(node->ch[j], word, i+1)) return true;
            return false;
        }
        if (!node->ch[word[i]-'a']) return false;
        return dfs(node->ch[word[i]-'a'], word, i+1);
    }
};
```

---

## Problem 3: Search Suggestions System (LC 1268)

**Pattern**: Trie + DFS to collect lexicographically smallest words with given prefix.

```cpp
class Solution {
public:
    vector<vector<string>> suggestedProducts(vector<string>& products, string searchWord) {
        sort(products.begin(), products.end());
        vector<vector<string>> result;
        string prefix;
        int lo = 0, hi = products.size() - 1;
        
        for (char c : searchWord) {
            prefix += c;
            lo = lower_bound(products.begin() + lo, products.begin() + hi + 1, prefix) - products.begin();
            string upper = prefix; upper.back()++;
            hi = lower_bound(products.begin() + lo, products.begin() + hi + 1, upper) - products.begin() - 1;
            
            vector<string> suggestions;
            for (int i = lo; i <= min(lo + 2, hi); i++)
                suggestions.push_back(products[i]);
            result.push_back(suggestions);
        }
        return result;
    }
};
```

---

## Problem 4: Replace Words (LC 648)

**Pattern**: Build trie of roots, for each word find shortest matching root.

```cpp
class Solution {
public:
    string replaceWords(vector<string>& dictionary, string sentence) {
        struct Node { Node* ch[26] = {}; bool end = false; };
        Node* root = new Node();
        for (auto& word : dictionary) {
            Node* n = root;
            for (char c : word) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
            n->end = true;
        }
        
        istringstream iss(sentence);
        string word, result;
        while (iss >> word) {
            Node* n = root;
            string prefix;
            bool found = false;
            for (char c : word) {
                if (!n->ch[c-'a']) break;
                n = n->ch[c-'a'];
                prefix += c;
                if (n->end) { found = true; break; }
            }
            if (!result.empty()) result += ' ';
            result += found ? prefix : word;
        }
        return result;
    }
};
```

---

## Problem 5: Map Sum Pairs (LC 677)

**Pattern**: Trie nodes store cumulative sum for all words with that prefix.

```cpp
class MapSum {
    struct Node { Node* ch[26] = {}; int val = 0; };
    Node* root = new Node();
    unordered_map<string, int> map;
public:
    void insert(string key, int val) {
        int diff = val - map[key]; map[key] = val;
        Node* n = root;
        for (char c : key) {
            if (!n->ch[c-'a']) n->ch[c-'a'] = new Node();
            n = n->ch[c-'a'];
            n->val += diff;
        }
    }
    int sum(string prefix) {
        Node* n = root;
        for (char c : prefix) { if (!n->ch[c-'a']) return 0; n = n->ch[c-'a']; }
        return n->val;
    }
};
```

---

## Problem 6: Longest Common Prefix (LC 14) - Trie Approach

```cpp
class Solution {
public:
    string longestCommonPrefix(vector<string>& strs) {
        if (strs.empty()) return "";
        struct Node { Node* ch[26] = {}; int count = 0; bool end = false; };
        Node* root = new Node();
        int n = strs.size();
        
        for (auto& s : strs) {
            Node* node = root;
            for (char c : s) {
                if (!node->ch[c-'a']) node->ch[c-'a'] = new Node();
                node = node->ch[c-'a'];
                node->count++;
            }
            node->end = true;
        }
        
        string result;
        Node* node = root;
        while (true) {
            int next = -1;
            for (int i = 0; i < 26; i++)
                if (node->ch[i] && node->ch[i]->count == n) { next = i; break; }
            if (next == -1) break;
            result += ('a' + next);
            node = node->ch[next];
        }
        return result;
    }
};
```

---

## Problem 7: Implement Magic Dictionary (LC 676)

**Pattern**: For search with exactly one change, try all single-char modifications or use trie with one-mismatch DFS.

```cpp
class MagicDictionary {
    struct Node { Node* ch[26] = {}; bool end = false; };
    Node* root = new Node();
public:
    void buildDict(vector<string> dictionary) {
        for (auto& w : dictionary) {
            Node* n = root;
            for (char c : w) { if (!n->ch[c-'a']) n->ch[c-'a'] = new Node(); n = n->ch[c-'a']; }
            n->end = true;
        }
    }
    bool search(string searchWord) { return dfs(root, searchWord, 0, false); }
    
    bool dfs(Node* node, string& w, int i, bool changed) {
        if (i == w.size()) return node->end && changed;
        for (int j = 0; j < 26; j++) {
            if (!node->ch[j]) continue;
            bool newChanged = changed || (j != w[i] - 'a');
            if (newChanged && changed && j != w[i] - 'a') continue; // already used change
            if (dfs(node->ch[j], w, i+1, newChanged)) return true;
        }
        return false;
    }
};
```

---

## Problem 8: Sum of Prefix Scores of Strings (LC 2416)

**Pattern**: Build trie, count how many words pass through each node.

```cpp
class Solution {
public:
    vector<int> sumPrefixScores(vector<string>& words) {
        struct Node { Node* ch[26] = {}; int count = 0; };
        Node* root = new Node();
        
        for (auto& w : words) {
            Node* n = root;
            for (char c : w) {
                if (!n->ch[c-'a']) n->ch[c-'a'] = new Node();
                n = n->ch[c-'a'];
                n->count++;
            }
        }
        
        vector<int> result;
        for (auto& w : words) {
            Node* n = root;
            int score = 0;
            for (char c : w) { n = n->ch[c-'a']; score += n->count; }
            result.push_back(score);
        }
        return result;
    }
};
```
