# Common Tricks and Templates

## Trick 1: Frequency Array for Anagram Problems

### The Pattern
Instead of sorting strings (O(k log k)), use a frequency array as a hash key (O(k)).

### Template: Group Anagrams

```cpp
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    
    for (const string& s : strs) {
        string key = getFreqKey(s);
        groups[key].push_back(s);
    }
    
    vector<vector<string>> result;
    for (auto& [key, group] : groups) {
        result.push_back(move(group));
    }
    return result;
}

// O(k) key generation instead of O(k log k) sorting
string getFreqKey(const string& s) {
    int freq[26] = {};
    for (char c : s) freq[c - 'a']++;
    
    string key;
    for (int i = 0; i < 26; i++) {
        if (freq[i] > 0) {
            key += (char)('a' + i);
            key += to_string(freq[i]);
        }
    }
    return key;
}
```

### Sliding Window Anagram Detection

```cpp
// Find all anagram start indices of p in s (LC 438)
vector<int> findAnagrams(string s, string p) {
    if (s.size() < p.size()) return {};
    
    vector<int> result;
    int freq[26] = {};
    int m = p.size();
    
    // Initialize: count pattern chars as "needed"
    for (char c : p) freq[c - 'a']++;
    
    int needed = m; // total characters still needed
    
    for (int i = 0; i < s.size(); i++) {
        // Add character to window
        if (freq[s[i] - 'a']-- > 0) needed--;
        
        // Remove character from window (window too large)
        if (i >= m) {
            if (freq[s[i - m] - 'a']++ >= 0) needed++;
        }
        
        // Check if window is a complete anagram
        if (needed == 0) result.push_back(i - m + 1);
    }
    return result;
}
```

### Key Insight
The `needed` counter avoids checking all 26 frequencies each time. Only increment/decrement when crossing the zero boundary.

---

## Trick 2: KMP Template (Production-Ready)

### Minimal KMP for Interviews

```cpp
// Returns all starting positions where pattern occurs in text
vector<int> kmpSearch(const string& text, const string& pattern) {
    int n = text.size(), m = pattern.size();
    if (m == 0) return {};
    
    // Build failure function
    vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m; ) {
        if (pattern[i] == pattern[len]) {
            lps[i++] = ++len;
        } else if (len) {
            len = lps[len - 1];
        } else {
            i++;
        }
    }
    
    // Search
    vector<int> matches;
    for (int i = 0, j = 0; i < n; ) {
        if (text[i] == pattern[j]) {
            i++; j++;
            if (j == m) {
                matches.push_back(i - m);
                j = lps[j - 1];
            }
        } else if (j) {
            j = lps[j - 1];
        } else {
            i++;
        }
    }
    return matches;
}
```

### KMP Applications Beyond Pattern Matching

```cpp
// Application 1: Find shortest period of a string
// Period = smallest repeating unit. E.g., "abcabc" has period "abc"
int shortestPeriod(const string& s) {
    int n = s.size();
    vector<int> lps = computeLPS(s); // standard KMP failure function
    int period = n - lps[n - 1];
    // Verify it divides n evenly
    if (n % period == 0) return period;
    return n; // no repeating period
}

// Application 2: Count occurrences of pattern as prefix-suffix
// lps chain: lps[n-1] -> lps[lps[n-1]-1] -> ... -> 0
// Each value in the chain is a valid prefix-suffix length
vector<int> allPrefixSuffixLengths(const string& s) {
    vector<int> lps = computeLPS(s);
    vector<int> lengths;
    int len = lps.back();
    while (len > 0) {
        lengths.push_back(len);
        len = lps[len - 1];
    }
    return lengths; // sorted descending
}
```

---

## Trick 3: Rabin-Karp Template (Production-Ready)

### Double-Hash Version (Collision-Safe)

```cpp
struct RollingHash {
    static const long long MOD1 = 1e9 + 7, BASE1 = 31;
    static const long long MOD2 = 1e9 + 9, BASE2 = 37;
    
    vector<long long> h1, h2, pw1, pw2;
    
    RollingHash(const string& s) {
        int n = s.size();
        h1.resize(n + 1, 0); h2.resize(n + 1, 0);
        pw1.resize(n + 1, 1); pw2.resize(n + 1, 1);
        
        for (int i = 0; i < n; i++) {
            h1[i + 1] = (h1[i] * BASE1 + s[i]) % MOD1;
            h2[i + 1] = (h2[i] * BASE2 + s[i]) % MOD2;
            pw1[i + 1] = pw1[i] * BASE1 % MOD1;
            pw2[i + 1] = pw2[i] * BASE2 % MOD2;
        }
    }
    
    // Get hash of s[l..r] (inclusive) in O(1)
    pair<long long, long long> getHash(int l, int r) {
        long long hash1 = (h1[r + 1] - h1[l] * pw1[r - l + 1] % MOD1 + MOD1 * 2) % MOD1;
        long long hash2 = (h2[r + 1] - h2[l] * pw2[r - l + 1] % MOD2 + MOD2 * 2) % MOD2;
        return {hash1, hash2};
    }
    
    // Compare substrings in O(1)
    bool equal(int l1, int r1, int l2, int r2) {
        return getHash(l1, r1) == getHash(l2, r2);
    }
};
```

### Usage Examples

```cpp
// Example 1: Find longest common substring of two strings
int longestCommonSubstring(const string& a, const string& b) {
    RollingHash ha(a), hb(b);
    
    int lo = 0, hi = min(a.size(), b.size()), result = 0;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (hasCommonSubstring(a, b, ha, hb, mid)) {
            result = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return result;
}

bool hasCommonSubstring(const string& a, const string& b,
                        RollingHash& ha, RollingHash& hb, int len) {
    if (len == 0) return true;
    set<pair<long long, long long>> hashesA;
    for (int i = 0; i + len - 1 < a.size(); i++) {
        hashesA.insert(ha.getHash(i, i + len - 1));
    }
    for (int i = 0; i + len - 1 < b.size(); i++) {
        if (hashesA.count(hb.getHash(i, i + len - 1))) return true;
    }
    return false;
}
```

---

## Trick 4: String Comparison Tricks

### Custom Comparators for Sorting

```cpp
// Trick: Compare a+b vs b+a for optimal concatenation order
// Used in: Largest Number (LC 179)
sort(strs.begin(), strs.end(), [](const string& a, const string& b) {
    return a + b > b + a;
});

// Trick: Sort strings by multiple criteria
sort(strs.begin(), strs.end(), [](const string& a, const string& b) {
    if (a.size() != b.size()) return a.size() < b.size(); // shorter first
    return a < b; // then lexicographic
});
```

### Lexicographic Tricks

```cpp
// Find lexicographically smallest rotation of a string
// Booth's Algorithm - O(n)
int leastRotation(const string& s) {
    int n = s.size();
    string ss = s + s;
    vector<int> f(2 * n, -1);
    int k = 0;
    
    for (int j = 1; j < 2 * n; j++) {
        int i = f[j - 1 - k];
        while (i != -1 && ss[j] != ss[k + i + 1]) {
            if (ss[j] < ss[k + i + 1]) k = j - i - 1;
            i = f[i];
        }
        if (i == -1 && ss[j] != ss[k + i + 1]) {
            if (ss[j] < ss[k + i + 1]) k = j;
            f[j - k] = -1;
        } else {
            f[j - k] = i + 1;
        }
    }
    return k; // starting index of smallest rotation
}

// Simpler approach for interviews (O(n) average with hashing)
string smallestRotation(const string& s) {
    string doubled = s + s;
    int n = s.size();
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (doubled.compare(i, n, doubled, best, n) < 0) {
            best = i;
        }
    }
    return s.substr(best) + s.substr(0, best);
}
```

### Suffix Comparison

```cpp
// Compare two suffixes efficiently using string hashing
// Find longest common prefix (LCP) of two suffixes using binary search + hash
int lcp(const RollingHash& rh, int i, int j, int n) {
    int lo = 0, hi = min(n - i, n - j);
    while (lo < hi) {
        int mid = (lo + hi + 1) / 2;
        if (rh.getHash(i, i + mid - 1) == rh.getHash(j, j + mid - 1)) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    return lo;
}
```

---

## Trick 5: Handling Unicode and Special Characters

### ASCII Frequency Array

```cpp
// For problems with only lowercase letters
int freq[26] = {};   // index: c - 'a'

// For problems with any printable ASCII
int freq[128] = {};  // direct indexing

// For problems with any byte
int freq[256] = {};  // direct indexing
```

### String to Integer Safely

```cpp
// Handle potential overflow when building numbers from strings
long long safeParseInt(const string& s, int start, int end) {
    long long num = 0;
    int sign = 1;
    int i = start;
    
    if (i < end && (s[i] == '+' || s[i] == '-')) {
        sign = (s[i] == '-') ? -1 : 1;
        i++;
    }
    
    while (i < end && isdigit(s[i])) {
        // Check overflow BEFORE multiplication
        if (num > (LLONG_MAX - (s[i] - '0')) / 10) {
            return (sign == 1) ? LLONG_MAX : LLONG_MIN;
        }
        num = num * 10 + (s[i] - '0');
        i++;
    }
    return num * sign;
}
```

### UTF-8 Awareness

```cpp
// In competitive programming / interviews, strings are usually ASCII
// But know these basics:

// Check if string is valid UTF-8 (LC 393)
bool validUtf8(vector<int>& data) {
    int remaining = 0; // bytes remaining in current character
    
    for (int byte : data) {
        if (remaining == 0) {
            if ((byte >> 7) == 0) remaining = 0;       // 1-byte char: 0xxxxxxx
            else if ((byte >> 5) == 0b110) remaining = 1; // 2-byte: 110xxxxx
            else if ((byte >> 4) == 0b1110) remaining = 2; // 3-byte: 1110xxxx
            else if ((byte >> 3) == 0b11110) remaining = 3; // 4-byte: 11110xxx
            else return false;
        } else {
            if ((byte >> 6) != 0b10) return false; // continuation: 10xxxxxx
            remaining--;
        }
    }
    return remaining == 0;
}
```

---

## Trick 6: Monotone Stack for Lexicographic Problems

### Remove K Digits to Get Smallest Number (LC 402)

```cpp
string removeKdigits(string num, int k) {
    string result; // acts as a stack
    
    for (char c : num) {
        // Remove larger digits from stack when we have removals left
        while (!result.empty() && k > 0 && result.back() > c) {
            result.pop_back();
            k--;
        }
        result.push_back(c);
    }
    
    // Remove remaining from the end
    while (k > 0) { result.pop_back(); k--; }
    
    // Remove leading zeros
    int start = 0;
    while (start < result.size() && result[start] == '0') start++;
    
    string ans = result.substr(start);
    return ans.empty() ? "0" : ans;
}
```

### Pattern: Building Lexicographically Smallest/Largest String

```cpp
// Generic template: build smallest string by removing characters
string buildSmallest(const string& s, /* constraints */) {
    string stack;
    int removals = /* allowed removals */;
    
    for (int i = 0; i < s.size(); i++) {
        while (!stack.empty() && removals > 0 && stack.back() > s[i]) {
            stack.pop_back();
            removals--;
        }
        stack.push_back(s[i]);
    }
    // Handle remaining removals
    while (removals > 0) { stack.pop_back(); removals--; }
    return stack;
}
```

---

## Trick 7: Bit Manipulation for String Problems

### Character Set as Bitmask

```cpp
// Represent lowercase character presence as a 26-bit mask
int charMask(const string& s) {
    int mask = 0;
    for (char c : s) mask |= (1 << (c - 'a'));
    return mask;
}

// Check if two strings share any characters
bool shareChars(const string& a, const string& b) {
    return (charMask(a) & charMask(b)) != 0;
}

// Maximum product of lengths of two words with no common letters (LC 318)
int maxProduct(vector<string>& words) {
    int n = words.size();
    vector<int> masks(n);
    for (int i = 0; i < n; i++) masks[i] = charMask(words[i]);
    
    int result = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if ((masks[i] & masks[j]) == 0) {
                result = max(result, (int)(words[i].size() * words[j].size()));
            }
        }
    }
    return result;
}
```

---

## Trick 8: Two-Pointer Techniques for Strings

### Palindrome Check with Skipping

```cpp
// Valid Palindrome II: can remove at most one character
bool validPalindrome(string s) {
    int l = 0, r = s.size() - 1;
    while (l < r) {
        if (s[l] != s[r]) {
            // Try removing either character
            return isPalindrome(s, l + 1, r) || isPalindrome(s, l, r - 1);
        }
        l++; r--;
    }
    return true;
}

bool isPalindrome(const string& s, int l, int r) {
    while (l < r) {
        if (s[l++] != s[r--]) return false;
    }
    return true;
}
```

### Interleaving Strings Check

```cpp
// Check if c is an interleaving of a and b
bool isInterleave(string a, string b, string c) {
    int m = a.size(), n = b.size();
    if (m + n != c.size()) return false;
    
    // DP: dp[i][j] = can a[0..i-1] and b[0..j-1] form c[0..i+j-1]?
    vector<vector<bool>> dp(m + 1, vector<bool>(n + 1, false));
    dp[0][0] = true;
    
    for (int i = 0; i <= m; i++) {
        for (int j = 0; j <= n; j++) {
            if (i > 0 && a[i-1] == c[i+j-1]) dp[i][j] = dp[i][j] || dp[i-1][j];
            if (j > 0 && b[j-1] == c[i+j-1]) dp[i][j] = dp[i][j] || dp[i][j-1];
        }
    }
    return dp[m][n];
}
```

---

## Trick 9: Trie for String Problems (Quick Template)

```cpp
struct TrieNode {
    TrieNode* children[26] = {};
    bool isEnd = false;
    // Add extra fields as needed: count, word reference, etc.
};

class Trie {
    TrieNode* root;
public:
    Trie() : root(new TrieNode()) {}
    
    void insert(const string& word) {
        TrieNode* node = root;
        for (char c : word) {
            int idx = c - 'a';
            if (!node->children[idx]) {
                node->children[idx] = new TrieNode();
            }
            node = node->children[idx];
        }
        node->isEnd = true;
    }
    
    bool search(const string& word) {
        TrieNode* node = find(word);
        return node && node->isEnd;
    }
    
    bool startsWith(const string& prefix) {
        return find(prefix) != nullptr;
    }
    
private:
    TrieNode* find(const string& s) {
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

---

## Trick 10: String Builder Pattern (Avoiding O(n^2) Concatenation)

### The Problem

```cpp
// BAD: O(n^2) due to repeated copying
string result;
for (int i = 0; i < n; i++) {
    result = result + someString; // creates new string each time!
}

// GOOD: O(n) amortized with +=
string result;
result.reserve(expectedSize); // optional but helpful
for (int i = 0; i < n; i++) {
    result += someString; // appends in place (amortized O(1))
}
```

### When Building Complex Strings

```cpp
// Use ostringstream for complex formatting
#include <sstream>

string buildComplex(const vector<int>& nums) {
    ostringstream oss;
    for (int i = 0; i < nums.size(); i++) {
        if (i > 0) oss << ",";
        oss << nums[i];
    }
    return oss.str();
}

// Or pre-calculate size and use reserve
string buildEfficient(const vector<string>& parts) {
    int totalLen = 0;
    for (const string& p : parts) totalLen += p.size();
    
    string result;
    result.reserve(totalLen);
    for (const string& p : parts) result += p;
    return result;
}
```

---

## Quick Reference: Which Trick for Which Problem Type

| Problem Type | Go-To Trick |
|-------------|------------|
| Anagram detection/grouping | Frequency array (Trick 1) |
| Pattern matching | KMP template (Trick 2) |
| Substring comparison | Rolling hash (Trick 3) |
| Optimal concatenation order | Custom comparator (Trick 4) |
| Any ASCII character | freq[128] array (Trick 5) |
| Smallest/largest by removing | Monotone stack (Trick 6) |
| Character set operations | Bitmask (Trick 7) |
| Palindrome variants | Two pointers (Trick 8) |
| Prefix-based lookup | Trie (Trick 9) |
| Building large strings | Reserve + append (Trick 10) |
