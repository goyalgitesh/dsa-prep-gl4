# Counting & Grouping Problems

## Problem 1: Group Anagrams (LC 49)

**Problem:** Given an array of strings, group anagrams together.

**Key Insight:** Two strings are anagrams if they have the same character frequency. Use sorted string or frequency signature as hash key.

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        
        for (const string& s : strs) {
            string key = s;
            sort(key.begin(), key.end());
            groups[key].push_back(s);
        }
        
        vector<vector<string>> result;
        for (auto& [key, group] : groups) {
            result.push_back(move(group));
        }
        return result;
    }
};
// Time: O(n * k log k) where k = max string length
// Space: O(n * k)
```

**Optimization with frequency key (avoids sorting):**

```cpp
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    
    for (const string& s : strs) {
        string key(26, '0');
        for (char c : s) key[c - 'a']++;
        groups[key].push_back(s);
    }
    
    vector<vector<string>> result;
    for (auto& [k, v] : groups) result.push_back(move(v));
    return result;
}
// Time: O(n * k) - linear in total characters
// Space: O(n * k)
```

---

## Problem 2: Valid Sudoku (LC 36)

**Problem:** Determine if a 9x9 Sudoku board is valid (no repeats in rows, columns, or 3x3 boxes).

**Key Insight:** Use hash sets to track seen numbers for each row, column, and box.

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        unordered_set<int> rows[9], cols[9], boxes[9];
        
        for (int i = 0; i < 9; i++) {
            for (int j = 0; j < 9; j++) {
                if (board[i][j] == '.') continue;
                int num = board[i][j] - '0';
                int boxIdx = (i / 3) * 3 + (j / 3);
                
                if (rows[i].count(num) || cols[j].count(num) || boxes[boxIdx].count(num))
                    return false;
                
                rows[i].insert(num);
                cols[j].insert(num);
                boxes[boxIdx].insert(num);
            }
        }
        return true;
    }
};
// Time: O(81) = O(1)
// Space: O(81) = O(1)
```

**Alternative: Encode as single string in one set:**

```cpp
bool isValidSudoku(vector<vector<char>>& board) {
    unordered_set<string> seen;
    for (int i = 0; i < 9; i++) {
        for (int j = 0; j < 9; j++) {
            if (board[i][j] == '.') continue;
            string c(1, board[i][j]);
            if (!seen.insert(c + " in row " + to_string(i)).second ||
                !seen.insert(c + " in col " + to_string(j)).second ||
                !seen.insert(c + " in box " + to_string(i/3) + to_string(j/3)).second)
                return false;
        }
    }
    return true;
}
```

---

## Problem 3: Find Players With Zero or One Losses (LC 2225)

**Problem:** Given matches[i] = [winner, loser], find players with 0 losses and players with exactly 1 loss. Return sorted.

**Key Insight:** Count losses per player. Track all players who participated.

```cpp
class Solution {
public:
    vector<vector<int>> findWinners(vector<vector<int>>& matches) {
        map<int, int> lossCount;  // using map for automatic sorting
        
        for (auto& m : matches) {
            if (lossCount.find(m[0]) == lossCount.end())
                lossCount[m[0]] = 0;  // ensure winner is tracked
            lossCount[m[1]]++;
        }
        
        vector<int> zeroLoss, oneLoss;
        for (auto& [player, losses] : lossCount) {
            if (losses == 0) zeroLoss.push_back(player);
            else if (losses == 1) oneLoss.push_back(player);
        }
        
        return {zeroLoss, oneLoss};
    }
};
// Time: O(n log n) due to ordered map
// Space: O(n) where n = number of unique players
```

---

## Problem 4: Subdomain Visit Count (LC 811)

**Problem:** Given ["9001 discuss.leetcode.com"], count visits to each subdomain (discuss.leetcode.com, leetcode.com, com all get 9001).

**Key Insight:** For each domain, extract all suffixes and accumulate counts.

```cpp
class Solution {
public:
    vector<string> subdomainVisits(vector<string>& cpdomains) {
        unordered_map<string, int> counts;
        
        for (const string& cd : cpdomains) {
            int spaceIdx = cd.find(' ');
            int count = stoi(cd.substr(0, spaceIdx));
            string domain = cd.substr(spaceIdx + 1);
            
            // Add count for full domain and all parent domains
            counts[domain] += count;
            for (int i = 0; i < domain.size(); i++) {
                if (domain[i] == '.') {
                    counts[domain.substr(i + 1)] += count;
                }
            }
        }
        
        vector<string> result;
        for (auto& [domain, count] : counts) {
            result.push_back(to_string(count) + " " + domain);
        }
        return result;
    }
};
// Time: O(n * L) where L = max domain length
// Space: O(n * L)
```

---

## Problem 5: Group Shifted Strings (LC 249)

**Problem:** Given strings, group those that can become each other by shifting all characters by the same amount. e.g., "abc" -> "bcd" -> ... -> "xyz".

**Key Insight:** Normalize each string by computing the difference sequence between consecutive characters (mod 26).

```cpp
class Solution {
public:
    vector<vector<string>> groupStrings(vector<string>& strings) {
        unordered_map<string, vector<string>> groups;
        
        for (const string& s : strings) {
            string key = getKey(s);
            groups[key].push_back(s);
        }
        
        vector<vector<string>> result;
        for (auto& [k, v] : groups) {
            result.push_back(move(v));
        }
        return result;
    }
    
private:
    string getKey(const string& s) {
        if (s.empty()) return "";
        string key;
        for (int i = 1; i < s.size(); i++) {
            int diff = ((s[i] - s[i-1]) + 26) % 26;  // +26 to handle negative
            key += to_string(diff) + ",";
        }
        return key;
    }
};
// Time: O(n * k) where k = max string length
// Space: O(n * k)
```

---

## Problem 6: Longest Consecutive Sequence (LC 128)

**Problem:** Given unsorted array, find the length of the longest consecutive elements sequence in O(n) time.

**Key Insight:** Use a hash set. For each number, only start counting if (num-1) is NOT in the set (this is the start of a sequence).

```cpp
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> numSet(nums.begin(), nums.end());
        int maxLen = 0;
        
        for (int num : numSet) {
            // Only start counting from the beginning of a sequence
            if (numSet.count(num - 1)) continue;
            
            int length = 1;
            while (numSet.count(num + length)) {
                length++;
            }
            maxLen = max(maxLen, length);
        }
        return maxLen;
    }
};
// Time: O(n) - each element visited at most twice
// Space: O(n)
```

**Why this is O(n):** The inner while loop only executes for sequence starts. Every element is visited at most once as a sequence start and at most once as part of another sequence's extension.

---

## Problem 7: First Missing Positive (LC 41)

**Problem:** Given unsorted array, find the smallest missing positive integer in O(n) time and O(1) space.

**Key Insight:** Use the array itself as a hash map. Place each number in its "correct" position (value i at index i-1). This is "index-as-hash."

```cpp
class Solution {
public:
    int firstMissingPositive(vector<int>& nums) {
        int n = nums.size();
        
        // Place each number i at index i-1
        for (int i = 0; i < n; i++) {
            while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                swap(nums[i], nums[nums[i] - 1]);
            }
        }
        
        // First index where nums[i] != i+1 is the answer
        for (int i = 0; i < n; i++) {
            if (nums[i] != i + 1) return i + 1;
        }
        return n + 1;
    }
};
// Time: O(n) - each element swapped at most once to its correct position
// Space: O(1) - in-place
```

**Why this is O(n):** Each swap places at least one element in its correct position. An element is never moved from its correct position. So total swaps across all iterations of the outer loop is at most n.

---

## Problem 8: Find All Duplicates in an Array (LC 442)

**Problem:** Array where 1 <= a[i] <= n, some elements appear twice. Find all duplicates in O(n) time, O(1) extra space.

**Key Insight:** Use index-as-hash by negating the value at index (a[i]-1). If already negative, it is a duplicate.

```cpp
class Solution {
public:
    vector<int> findDuplicates(vector<int>& nums) {
        vector<int> result;
        
        for (int i = 0; i < nums.size(); i++) {
            int idx = abs(nums[i]) - 1;
            if (nums[idx] < 0) {
                result.push_back(idx + 1);
            } else {
                nums[idx] = -nums[idx];
            }
        }
        return result;
    }
};
// Time: O(n)
// Space: O(1) extra (output not counted)
```

---

## Pattern Summary

| Pattern | When to Use | Examples |
|---------|-------------|----------|
| Frequency counting | Count occurrences, find modes | LC 2225, LC 811 |
| Grouping by key | Items share a computed property | LC 49, LC 249 |
| Index as hash | Array with values in [1,n], O(1) space needed | LC 41, LC 442 |
| Set for existence | Need O(1) contains check | LC 128, LC 36 |

## Key Takeaways

1. **Choosing the hash key is the core insight** - for grouping problems, the key defines the groups
2. **Index-as-hash** gives O(1) space when values are bounded by array length
3. **Sequence detection** with sets: only start from sequence beginnings to maintain O(n)
4. **Negation trick** marks "visited" indices without extra space
