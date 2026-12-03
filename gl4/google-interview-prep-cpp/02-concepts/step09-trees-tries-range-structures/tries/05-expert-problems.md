# Trie - Expert Problems

## Problem 1: Design Search Autocomplete System (LC 642)

```cpp
class AutocompleteSystem {
    struct Node { Node* ch[27] = {}; unordered_map<string, int> counts; };
    Node* root = new Node();
    Node* curr;
    string input;
    
    int charIdx(char c) { return c == ' ' ? 26 : c - 'a'; }
public:
    AutocompleteSystem(vector<string>& sentences, vector<int>& times) {
        root = new Node(); curr = root;
        for (int i = 0; i < sentences.size(); i++) insert(sentences[i], times[i]);
    }
    
    void insert(string& s, int count) {
        Node* n = root;
        for (char c : s) {
            int ci = charIdx(c);
            if (!n->ch[ci]) n->ch[ci] = new Node();
            n = n->ch[ci];
            n->counts[s] += count;
        }
    }
    
    vector<string> input_(char c) {
        if (c == '#') { insert(input, 1); input = ""; curr = root; return {}; }
        input += c;
        int ci = charIdx(c);
        if (!curr->ch[ci]) { curr->ch[ci] = new Node(); curr = curr->ch[ci]; return {}; }
        curr = curr->ch[ci];
        
        vector<pair<int, string>> candidates;
        for (auto& [s, cnt] : curr->counts) candidates.push_back({-cnt, s});
        sort(candidates.begin(), candidates.end());
        
        vector<string> result;
        for (int i = 0; i < min(3, (int)candidates.size()); i++)
            result.push_back(candidates[i].second);
        return result;
    }
};
```

---

## Problem 2: Lexicographical Numbers (LC 386)

**Pattern**: Trie-like DFS traversal of numbers 1-9, then append 0-9 recursively.

```cpp
class Solution {
public:
    vector<int> lexicalOrder(int n) {
        vector<int> result;
        for (int i = 1; i <= 9; i++) dfs(i, n, result);
        return result;
    }
    void dfs(int curr, int n, vector<int>& result) {
        if (curr > n) return;
        result.push_back(curr);
        for (int i = 0; i <= 9; i++) dfs(curr * 10 + i, n, result);
    }
};
```

---

## Problem 3: Number of Matching Subsequences (LC 792)

**Pattern**: Group waiting words by their next needed character. Process string s character by character.

```cpp
class Solution {
public:
    int numMatchingSubseq(string s, vector<string>& words) {
        vector<vector<pair<int,int>>> waiting(26); // {word_idx, char_pos}
        for (int i = 0; i < words.size(); i++)
            waiting[words[i][0] - 'a'].push_back({i, 0});
        
        int count = 0;
        for (char c : s) {
            auto curr = waiting[c - 'a'];
            waiting[c - 'a'].clear();
            for (auto [wi, ci] : curr) {
                if (ci + 1 == words[wi].size()) count++;
                else waiting[words[wi][ci+1] - 'a'].push_back({wi, ci+1});
            }
        }
        return count;
    }
};
```

---

## Problem 4: Distinct Substrings of a String (using Trie)

**Pattern**: Insert all suffixes into a trie. Number of nodes = number of distinct substrings.

```cpp
int countDistinctSubstrings(string s) {
    struct Node { Node* ch[26] = {}; };
    Node* root = new Node();
    int count = 0;
    
    for (int i = 0; i < s.size(); i++) {
        Node* n = root;
        for (int j = i; j < s.size(); j++) {
            int c = s[j] - 'a';
            if (!n->ch[c]) { n->ch[c] = new Node(); count++; }
            n = n->ch[c];
        }
    }
    return count; // +1 if counting empty string
}
```

---

## Problem 5: K-th Smallest in Lexicographical Order (LC 440)

**Pattern**: Count nodes in trie subtrees without building the trie.

```cpp
class Solution {
public:
    int findKthNumber(int n, int k) {
        int curr = 1; k--;
        while (k > 0) {
            long steps = countSteps(n, curr, curr + 1);
            if (steps <= k) { k -= steps; curr++; }
            else { k--; curr *= 10; }
        }
        return curr;
    }
    
    long countSteps(int n, long curr, long next) {
        long steps = 0;
        while (curr <= n) {
            steps += min((long)n + 1, next) - curr;
            curr *= 10; next *= 10;
        }
        return steps;
    }
};
```
