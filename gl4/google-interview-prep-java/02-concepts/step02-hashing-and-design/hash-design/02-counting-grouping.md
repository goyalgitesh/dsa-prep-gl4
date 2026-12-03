# Counting & Grouping Problems

## Problem 1: Group Anagrams (LC 49)

**Problem:** Given an array of strings, group anagrams together.

**Key Insight:** Two strings are anagrams if they have the same character frequency. Use sorted string or frequency signature as hash key.

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        
        for (String s : strs) {
            char[] arr = s.toCharArray();
            Arrays.sort(arr);
            String key = new String(arr);
            groups.computeIfAbsent(key, x -> new ArrayList<>()).add(s);
        }
        
        return new ArrayList<>(groups.values());
    }
}
// Time: O(n * k log k) where k = max string length
// Space: O(n * k)
```

**Optimization with frequency key (avoids sorting):**

```java
List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    
    for (String s : strs) {
        char[] key = new char[26];
        Arrays.fill(key, '0');
        for (char c : s.toCharArray()) key[c - 'a']++;
        groups.computeIfAbsent(new String(key), x -> new ArrayList<>()).add(s);
    }
    
    return new ArrayList<>(groups.values());
}
// Time: O(n * k) - linear in total characters
// Space: O(n * k)
```

---

## Problem 2: Valid Sudoku (LC 36)

**Problem:** Determine if a 9x9 Sudoku board is valid (no repeats in rows, columns, or 3x3 boxes).

**Key Insight:** Use hash sets to track seen numbers for each row, column, and box.

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        @SuppressWarnings("unchecked")
        Set<Integer>[] rows = new Set[9], cols = new Set[9], boxes = new Set[9];
        for (int i = 0; i < 9; i++) {
            rows[i] = new HashSet<>();
            cols[i] = new HashSet<>();
            boxes[i] = new HashSet<>();
        }
        
        for (int i = 0; i < 9; i++) {
            for (int j = 0; j < 9; j++) {
                if (board[i][j] == '.') continue;
                int num = board[i][j] - '0';
                int boxIdx = (i / 3) * 3 + (j / 3);
                
                if (rows[i].contains(num) || cols[j].contains(num) || boxes[boxIdx].contains(num))
                    return false;
                
                rows[i].add(num);
                cols[j].add(num);
                boxes[boxIdx].add(num);
            }
        }
        return true;
    }
}
// Time: O(81) = O(1)
// Space: O(81) = O(1)
```

**Alternative: Encode as single string in one set:**

```java
boolean isValidSudoku(char[][] board) {
    Set<String> seen = new HashSet<>();
    for (int i = 0; i < 9; i++) {
        for (int j = 0; j < 9; j++) {
            if (board[i][j] == '.') continue;
            String c = String.valueOf(board[i][j]);
            if (!seen.add(c + " in row " + i) ||
                !seen.add(c + " in col " + j) ||
                !seen.add(c + " in box " + (i / 3) + (j / 3)))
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

```java
class Solution {
    public List<List<Integer>> findWinners(int[][] matches) {
        TreeMap<Integer, Integer> lossCount = new TreeMap<>();  // using TreeMap for automatic sorting
        
        for (int[] m : matches) {
            lossCount.putIfAbsent(m[0], 0);  // ensure winner is tracked
            lossCount.merge(m[1], 1, Integer::sum);
        }
        
        List<Integer> zeroLoss = new ArrayList<>(), oneLoss = new ArrayList<>();
        for (Map.Entry<Integer, Integer> e : lossCount.entrySet()) {
            if (e.getValue() == 0) zeroLoss.add(e.getKey());
            else if (e.getValue() == 1) oneLoss.add(e.getKey());
        }
        
        return List.of(zeroLoss, oneLoss);
    }
}
// Time: O(n log n) due to ordered map
// Space: O(n) where n = number of unique players
```

---

## Problem 4: Subdomain Visit Count (LC 811)

**Problem:** Given ["9001 discuss.leetcode.com"], count visits to each subdomain (discuss.leetcode.com, leetcode.com, com all get 9001).

**Key Insight:** For each domain, extract all suffixes and accumulate counts.

```java
class Solution {
    public List<String> subdomainVisits(String[] cpdomains) {
        Map<String, Integer> counts = new HashMap<>();
        
        for (String cd : cpdomains) {
            int spaceIdx = cd.indexOf(' ');
            int count = Integer.parseInt(cd.substring(0, spaceIdx));
            String domain = cd.substring(spaceIdx + 1);
            
            // Add count for full domain and all parent domains
            counts.merge(domain, count, Integer::sum);
            for (int i = 0; i < domain.length(); i++) {
                if (domain.charAt(i) == '.') {
                    counts.merge(domain.substring(i + 1), count, Integer::sum);
                }
            }
        }
        
        List<String> result = new ArrayList<>();
        for (Map.Entry<String, Integer> e : counts.entrySet()) {
            result.add(e.getValue() + " " + e.getKey());
        }
        return result;
    }
}
// Time: O(n * L) where L = max domain length
// Space: O(n * L)
```

---

## Problem 5: Group Shifted Strings (LC 249)

**Problem:** Given strings, group those that can become each other by shifting all characters by the same amount. e.g., "abc" -> "bcd" -> ... -> "xyz".

**Key Insight:** Normalize each string by computing the difference sequence between consecutive characters (mod 26).

```java
class Solution {
    public List<List<String>> groupStrings(String[] strings) {
        Map<String, List<String>> groups = new HashMap<>();
        
        for (String s : strings) {
            String key = getKey(s);
            groups.computeIfAbsent(key, x -> new ArrayList<>()).add(s);
        }
        
        return new ArrayList<>(groups.values());
    }
    
    private String getKey(String s) {
        if (s.isEmpty()) return "";
        StringBuilder key = new StringBuilder();
        for (int i = 1; i < s.length(); i++) {
            int diff = ((s.charAt(i) - s.charAt(i - 1)) + 26) % 26;  // +26 to handle negative
            key.append(diff).append(",");
        }
        return key.toString();
    }
}
// Time: O(n * k) where k = max string length
// Space: O(n * k)
```

---

## Problem 6: Longest Consecutive Sequence (LC 128)

**Problem:** Given unsorted array, find the length of the longest consecutive elements sequence in O(n) time.

**Key Insight:** Use a hash set. For each number, only start counting if (num-1) is NOT in the set (this is the start of a sequence).

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> numSet = new HashSet<>();
        for (int x : nums) numSet.add(x);
        int maxLen = 0;
        
        for (int num : numSet) {
            // Only start counting from the beginning of a sequence
            if (numSet.contains(num - 1)) continue;
            
            int length = 1;
            while (numSet.contains(num + length)) {
                length++;
            }
            maxLen = Math.max(maxLen, length);
        }
        return maxLen;
    }
}
// Time: O(n) - each element visited at most twice
// Space: O(n)
```

**Why this is O(n):** The inner while loop only executes for sequence starts. Every element is visited at most once as a sequence start and at most once as part of another sequence's extension.

---

## Problem 7: First Missing Positive (LC 41)

**Problem:** Given unsorted array, find the smallest missing positive integer in O(n) time and O(1) space.

**Key Insight:** Use the array itself as a hash map. Place each number in its "correct" position (value i at index i-1). This is "index-as-hash."

```java
class Solution {
    public int firstMissingPositive(int[] nums) {
        int n = nums.length;
        
        // Place each number i at index i-1
        for (int i = 0; i < n; i++) {
            while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int j = nums[i] - 1;  // compute target index first (nums[i] changes during the swap)
                int tmp = nums[j];
                nums[j] = nums[i];
                nums[i] = tmp;
            }
        }
        
        // First index where nums[i] != i+1 is the answer
        for (int i = 0; i < n; i++) {
            if (nums[i] != i + 1) return i + 1;
        }
        return n + 1;
    }
}
// Time: O(n) - each element swapped at most once to its correct position
// Space: O(1) - in-place
```

**Why this is O(n):** Each swap places at least one element in its correct position. An element is never moved from its correct position. So total swaps across all iterations of the outer loop is at most n.

---

## Problem 8: Find All Duplicates in an Array (LC 442)

**Problem:** Array where 1 <= a[i] <= n, some elements appear twice. Find all duplicates in O(n) time, O(1) extra space.

**Key Insight:** Use index-as-hash by negating the value at index (a[i]-1). If already negative, it is a duplicate.

```java
class Solution {
    public List<Integer> findDuplicates(int[] nums) {
        List<Integer> result = new ArrayList<>();
        
        for (int i = 0; i < nums.length; i++) {
            int idx = Math.abs(nums[i]) - 1;
            if (nums[idx] < 0) {
                result.add(idx + 1);
            } else {
                nums[idx] = -nums[idx];
            }
        }
        return result;
    }
}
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
