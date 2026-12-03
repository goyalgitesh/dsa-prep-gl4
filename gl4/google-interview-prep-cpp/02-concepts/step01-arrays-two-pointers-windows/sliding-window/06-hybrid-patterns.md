# Sliding Window - Hybrid Patterns

## Pattern 1: Sliding Window + Hash Map

### When to use
When tracking frequencies, counts of distinct elements, or matching character sets.

### Template
```cpp
unordered_map<char, int> freq;
int left = 0;
for (int right = 0; right < n; right++) {
    freq[s[right]]++;
    while (/* condition violated based on freq */) {
        freq[s[left]]--;
        if (freq[s[left]] == 0) freq.erase(s[left]);
        left++;
    }
    // update result
}
```

### Key problems: Minimum Window Substring, Longest with K Distinct, Subarrays with K Different

---

## Pattern 2: Sliding Window + Monotonic Deque

### When to use
When you need the max/min within the current window efficiently.

### Template
```cpp
deque<int> dq; // stores indices
for (int i = 0; i < n; i++) {
    // remove expired elements
    while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
    // maintain monotonic property (decreasing for max)
    while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();
    dq.push_back(i);
    // dq.front() is index of max in current window
}
```

### Key problems: Sliding Window Maximum (LC 239), Shortest Subarray Sum >= K (LC 862), Jump Game VI (LC 1696)

---

## Pattern 3: Sliding Window + Prefix Sum

### When to use
When dealing with negative numbers where simple sum tracking doesn't maintain monotonicity.

### Template
```cpp
vector<long> prefix(n + 1);
for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];
// Use deque/set on prefix values to find valid windows
```

### Example: Shortest Subarray with Sum at Least K (negative numbers allowed)
The deque maintains indices with increasing prefix values. For each new prefix[i], pop from front while `prefix[i] - prefix[front] >= k`.

---

## Pattern 4: Sliding Window + Binary Search

### When to use
When the window needs to satisfy a complex condition checkable via binary search on sorted data.

### Template
```cpp
multiset<int> window;
for (int right = 0; right < n; right++) {
    window.insert(nums[right]);
    if (right >= k) window.erase(window.find(nums[right - k]));
    
    // Binary search within the window (multiset is sorted)
    auto it = window.lower_bound(target);
    // check condition...
}
```

### Example: Contains Duplicate III (LC 220) — elements within index diff k and value diff t

```cpp
class Solution {
public:
    bool containsNearbyAlmostDuplicate(vector<int>& nums, int indexDiff, int valueDiff) {
        set<long> window;
        for (int i = 0; i < nums.size(); i++) {
            auto it = window.lower_bound((long)nums[i] - valueDiff);
            if (it != window.end() && *it <= (long)nums[i] + valueDiff)
                return true;
            window.insert(nums[i]);
            if (i >= indexDiff) window.erase(nums[i - indexDiff]);
        }
        return false;
    }
};
```

---

## Pattern 5: Sliding Window + Two Pointers (Multi-window)

### When to use
When you need to track multiple window boundaries simultaneously.

### Template: Count Subarrays with Fixed Bounds
```cpp
int lastMin = -1, lastMax = -1, lastBad = -1;
for (int i = 0; i < n; i++) {
    if (/* out of bounds */) lastBad = i;
    if (/* equals min */) lastMin = i;
    if (/* equals max */) lastMax = i;
    result += max(0, min(lastMin, lastMax) - lastBad);
}
```

---

## Pattern 6: Sliding Window + Sorting (on a separate dimension)

### When to use
When the window is defined on one axis (e.g., index proximity) but the condition involves values that benefit from sorting.

### Example: Sliding Window Median (LC 480)
```cpp
class Solution {
public:
    vector<double> medianSlidingWindow(vector<int>& nums, int k) {
        multiset<int> lo, hi; // lo = max-heap, hi = min-heap via sorted sets
        vector<double> result;
        
        for (int i = 0; i < nums.size(); i++) {
            // add element
            lo.insert(nums[i]);
            hi.insert(*lo.rbegin());
            lo.erase(prev(lo.end()));
            if (hi.size() > lo.size()) {
                lo.insert(*hi.begin());
                hi.erase(hi.begin());
            }
            
            if (i >= k - 1) {
                if (k % 2) result.push_back(*lo.rbegin());
                else result.push_back(((double)*lo.rbegin() + *hi.begin()) / 2);
                
                // remove outgoing element
                int out = nums[i - k + 1];
                if (lo.count(out)) lo.erase(lo.find(out));
                else hi.erase(hi.find(out));
                
                // rebalance
                while (lo.size() < (lo.size() + hi.size() + 1) / 2) {
                    lo.insert(*hi.begin()); hi.erase(hi.begin());
                }
                while (lo.size() > (lo.size() + hi.size() + 1) / 2) {
                    hi.insert(*lo.rbegin()); lo.erase(prev(lo.end()));
                }
            }
        }
        return result;
    }
};
```
