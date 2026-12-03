# Toolkit 07 — Frequency + Order: Top-K, Bucketing, Greedy Scheduling

> Covers: bucket sort by count (the O(n) top-K), heaps with custom comparators and the
> tie-breaking trap, sort-by-frequency, ordered-map greedy consumption (k-consecutive
> groups), the max-frequency scheduling formula, and heap-based rearrangement
> (reorganize string, k-distance apart).

**Trigger phrases:** "top k frequent", "sort by frequency", "k most", "least frequent",
"cooldown", "n units apart", "no two adjacent the same", "groups of k consecutive",
"straight hands", "idle time".

**The fork that decides everything:**

```
Do you need the FULL ordering by frequency, or just the top K?
├─ top K only, and counts are bounded by n → BUCKET by count: O(n). Best answer.
├─ top K with a tie-break rule (lexicographic, etc.) → heap of size K, or partial_sort.
├─ full ordering → bucket (O(n)) or sort the (count, value) pairs (O(u log u)).
└─ you must CONSUME items in count order while counts CHANGE → heap, re-pushed each step.
```

---

## 1. Bucket by count — the O(n) top-K everyone should show

```cpp
// LC 347 Top K Frequent Elements — O(n) time, no heap.
vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int,int> cnt;
    for (int x : nums) cnt[x]++;
    int n = nums.size();
    // A count can never exceed n, so bucket[c] = all values with frequency exactly c.
    vector<vector<int>> bucket(n + 1);
    for (auto& [v, c] : cnt) bucket[c].push_back(v);

    vector<int> res;
    for (int c = n; c >= 1 && (int)res.size() < k; c--)      // walk buckets DESCENDING
        for (int v : bucket[c]) {
            res.push_back(v);
            if ((int)res.size() == k) break;
        }
    return res;
}
// The bound "count ≤ n" is what makes counting-sort applicable — say that sentence; it's the
// justification for beating the heap's O(n log k).
// Heap alternative (min-heap of size k, evict the smallest count): O(n log k), and it's what
// you'd use for a STREAM where n isn't known. Mention the tradeoff.
```

```cpp
// LC 451 Sort Characters By Frequency — same bucket, rebuilding the string.
string frequencySort(string s) {
    array<int,128> cnt{};
    for (char c : s) cnt[(unsigned char)c]++;
    vector<vector<char>> bucket(s.size() + 1);
    for (int c = 0; c < 128; c++) if (cnt[c]) bucket[cnt[c]].push_back((char)c);
    string res;
    res.reserve(s.size());
    for (int f = s.size(); f >= 1; f--)
        for (char c : bucket[f]) res.append(f, c);    // append the char f times
    return res;
}
// `string::append(count, char)` is the clean way to emit runs. O(n) total.
```

```cpp
// LC 692 Top K Frequent Words — the TIE-BREAK trap.
vector<string> topKFrequent(vector<string>& words, int k) {
    unordered_map<string,int> cnt;
    for (auto& w : words) cnt[w]++;
    // We want: higher count first; equal count → lexicographically SMALLER first.
    // Using a MIN-heap of size k, the comparator must be INVERTED: the heap's "top" must be
    // the worst element (lowest count, or lexicographically LARGEST on a tie) so we pop it.
    auto worse = [](const pair<string,int>& a, const pair<string,int>& b) {
        if (a.second != b.second) return a.second > b.second;   // ">" ⇒ smaller count on top
        return a.first < b.first;                               // "<" ⇒ larger word on top
    };
    priority_queue<pair<string,int>, vector<pair<string,int>>, decltype(worse)> pq(worse);
    for (auto& kv : cnt) {
        pq.push(kv);
        if ((int)pq.size() > k) pq.pop();               // evict the worst
    }
    vector<string> res(pq.size());
    for (int i = pq.size() - 1; i >= 0; i--) { res[i] = pq.top().first; pq.pop(); }
    return res;                                        // popped worst-first ⇒ fill BACKWARDS
}
// Two things people get wrong and both are fatal here:
//  1. C++ priority_queue's comparator means "a comes BEFORE b" ⇒ top is the LAST in that
//     order. For a min-heap you pass GREATER-than. When mixing two keys with opposite
//     directions, write the comparator as "is a WORSE than b" and read it out loud on an
//     example before trusting it.
//  2. Popping gives worst → best, so the result must be filled back-to-front (or reversed).
// Simpler alternative to state: collect all pairs, sort with the natural comparator, take
// the first k — O(u log u), obviously correct. Do that if the heap comparator is fighting you.
```

---

## 2. Heap + hash map: "kth largest" and streaming order

```cpp
// LC 703 Kth Largest Element in a Stream — min-heap capped at k.
class KthLargest {
    priority_queue<int, vector<int>, greater<int>> pq;   // MIN-heap: top is the kth largest
    int k;
public:
    KthLargest(int k, vector<int>& nums) : k(k) {
        for (int x : nums) add(x);
    }
    int add(int val) {
        pq.push(val);
        if ((int)pq.size() > k) pq.pop();                // drop everything below the top k
        return pq.top();                                 // the smallest of the k largest
    }
};
// INVARIANT to say: "the heap always holds exactly the k largest values seen, so its minimum
// IS the kth largest." O(log k) per add, O(k) space.
// 215 Kth Largest in an Array is the same idea, or nth_element for O(n) average.
```

For median-from-stream (295) and its two-heap balance rule, see toolkit 09 §3 — it belongs with
the streaming designs.

---

## 3. Ordered-map greedy — consuming counts from the smallest key

When items must form **runs of consecutive values**, the greedy is forced: the smallest
remaining value must start a run, because nothing smaller can ever absorb it. That requires
**ordered** iteration → `std::map`.

```cpp
// LC 1296 Divide Array in Sets of K Consecutive Numbers (== 846 Hand of Straights).
bool isPossibleDivide(vector<int>& nums, int k) {
    if (nums.size() % k) return false;                   // cheap impossibility check first
    map<int,int> cnt;                                    // ORDERED — the whole point
    for (int x : nums) cnt[x]++;
    while (!cnt.empty()) {
        int start = cnt.begin()->first;                  // smallest remaining MUST start a run
        int need = cnt.begin()->second;                  // and all its copies start runs too
        for (int v = start; v < start + k; v++) {
            auto it = cnt.find(v);
            if (it == cnt.end() || it->second < need) return false;   // can't complete the run
            it->second -= need;
            if (it->second == 0) cnt.erase(it);
        }
    }
    return true;
}
// Two optimizations in one: consuming ALL `need` copies at once (not one run at a time) keeps
// it O(u·k) instead of O(n·k). The exchange argument for correctness: the minimum element has
// no smaller partner, so its run is uniquely determined — no choice means no backtracking.
// Guard: n % k != 0 → false. Erase-at-zero so begin() is always a live value.
```

Same greedy shape: 659 "split array into consecutive subsequences", which needs a second map
answering "can I extend an existing run?" — two maps, `cnt` (values remaining) and `endingAt`
(runs currently ending at each value). Prefer extending an existing run over starting a new one.

---

## 4. Scheduling by max frequency — the formula and the heap

```cpp
// LC 621 Task Scheduler — minimum total time with a cooldown of n between equal tasks.
int leastInterval(vector<char>& tasks, int n) {
    array<int,26> cnt{};
    for (char c : tasks) cnt[c-'a']++;
    int maxFreq = *max_element(cnt.begin(), cnt.end());
    int numMax = count(cnt.begin(), cnt.end(), maxFreq);   // how many tasks tie at the max

    // Build the schedule around the most frequent task:
    //   A _ _ _ A _ _ _ A        (maxFreq-1) gaps of size (n+1), then the final block
    // Every tied task rides in the final block, hence + numMax.
    int framed = (maxFreq - 1) * (n + 1) + numMax;
    // If there are enough other tasks, they fill all idle slots and nothing is wasted —
    // the answer is then simply the number of tasks.
    return max(framed, (int)tasks.size());
}
// The max() is the entire subtlety: the formula counts IDLE time, which only exists when
// tasks are scarce. With many distinct tasks the frame overflows and the answer is just n.
// Draw the A _ _ _ A diagram on the whiteboard — that's the expected derivation.
// The heap simulation (below) is the answer for "output an actual schedule" or when tasks
// have distinct cooldowns.
```

```cpp
// LC 767 Reorganize String — no two adjacent equal. Feasibility + construction.
string reorganizeString(string s) {
    array<int,26> cnt{};
    for (char c : s) cnt[c-'a']++;
    int n = s.size();
    int maxFreq = *max_element(cnt.begin(), cnt.end());
    // FEASIBILITY: the most frequent char needs a gap after each occurrence except the last.
    if (maxFreq > (n + 1) / 2) return "";

    // CONSTRUCTION without a heap: place the most frequent char at even indices first, then
    // fill the rest. Even slots number (n+1)/2, exactly the feasibility bound.
    int maxChar = max_element(cnt.begin(), cnt.end()) - cnt.begin();
    string res(n, ' ');
    int idx = 0;
    auto place = [&](int c, int times) {
        while (times--) {
            if (idx >= n) idx = 1;                 // switch from even slots to odd slots
            res[idx] = 'a' + c;
            idx += 2;
        }
    };
    place(maxChar, cnt[maxChar]);
    cnt[maxChar] = 0;
    for (int c = 0; c < 26; c++) if (cnt[c]) { place(c, cnt[c]); cnt[c] = 0; }
    return res;
}
// The even-slot argument is cleaner and faster than the heap, and it explains WHY the bound
// is (n+1)/2. The heap version (always take the two most frequent remaining chars) is the
// one to write if the interviewer wants the general "k distance apart" version:

// LC 358 Rearrange String k Distance Apart — heap + cooldown QUEUE.
string rearrangeString(string s, int k) {
    if (k <= 1) return s;
    unordered_map<char,int> cnt;
    for (char c : s) cnt[c]++;
    priority_queue<pair<int,char>> pq;                    // max-heap by remaining count
    for (auto& [c, f] : cnt) pq.push({f, c});
    queue<tuple<int,int,char>> cooling;                    // (readyAtIndex, remaining, char)
    string res;
    while ((int)res.size() < (int)s.size()) {
        if (!pq.empty()) {
            auto [f, c] = pq.top(); pq.pop();
            res += c;
            if (f - 1 > 0) cooling.push({(int)res.size() + k - 1, f - 1, c});
        } else if (!cooling.empty()) {
            return "";                                     // must idle, but idling is illegal
        }
        // Release anything whose cooldown has expired.
        while (!cooling.empty() && get<0>(cooling.front()) <= (int)res.size()) {
            auto [t, f, c] = cooling.front(); cooling.pop();
            pq.push({f, c});
        }
    }
    return res;
}
// The heap+queue pair is THE template for every cooldown problem: heap = "available now,
// ordered by urgency", queue = "unavailable until time t", FIFO because cooldowns are equal.
// Greedy justification: always emitting the most-remaining task minimizes future forced idles
// (an exchange argument). Guard: k ≤ 1 needs no rearrangement.
```

**Feasibility formulas worth memorizing** (they answer "is it even possible?" instantly):

| Question | Condition |
|---|---|
| Rearrange so no two adjacent are equal | `maxFreq ≤ (n+1)/2` |
| Schedule with cooldown n, allowing idle | always possible; length = `max(n, (maxFreq−1)(n+1)+numMax)` |
| Rearrange k apart with **no** idle | `(maxFreq−1)·k + numMax ≤ n` |
| Form a palindrome | at most one odd count |
| Split into k-consecutive runs | `n % k == 0` + the greedy succeeds |

---

## 5. Counting problems that only *look* like they need order

```cpp
// LC 1207 Unique Number of Occurrences — counts of counts.
bool uniqueOccurrences(vector<int>& arr) {
    unordered_map<int,int> cnt;
    for (int x : arr) cnt[x]++;
    unordered_set<int> freqs;
    for (auto& [v, c] : cnt)
        if (!freqs.insert(c).second) return false;         // insert().second == "was new"
    return true;
}

// LC 2225 Find Players With Zero or One Losses — the output ORDER is the trap.
vector<vector<int>> findWinners(vector<vector<int>>& matches) {
    map<int,int> losses;                                   // ORDERED: output must be ascending
    for (auto& m : matches) {
        if (!losses.count(m[0])) losses[m[0]] = 0;         // winners must appear with 0 losses
        losses[m[1]]++;
    }
    vector<vector<int>> res(2);
    for (auto& [p, l] : losses) {
        if (l == 0) res[0].push_back(p);
        else if (l == 1) res[1].push_back(p);
    }
    return res;
}
// Using `map` gives sorted output for free — that's the legitimate reason to pick it here.
// The subtle bug: a player who only ever wins must still be inserted (with 0), otherwise
// they're missing from the answer.
```

| Problem | Shape |
|---|---|
| 387 First Unique Character | count pass, then **scan the string in order** for the first count-1 |
| 2351 First Letter to Appear Twice | seen-mask, return on the first repeat |
| 3121 Special Characters II | first-uppercase index vs last-lowercase index |
| 1512 / 2364 | pair counting → toolkit 02 §2 |
| 594 Longest Harmonious Subsequence | `max(cnt[v] + cnt[v+1])` over values present |
| 2150 Lonely Numbers | `cnt[v]==1 && !cnt[v-1] && !cnt[v+1]` |
| 2784 Check if Array is Good | sorted equals `[1..n-1, n-1]`, or count check |
| 1189 / 1160 / 383 | per-word feasibility from a count array |
| 3016 Min Pushes to Type | counts sorted desc, `Σ cnt[i] · (i/8 + 1)` |

```cpp
// LC 387 First Unique Character — the "count then re-scan in order" idiom.
int firstUniqChar(string s) {
    array<int,26> cnt{};
    for (char c : s) cnt[c-'a']++;
    for (int i = 0; i < (int)s.size(); i++)
        if (cnt[s[i]-'a'] == 1) return i;          // scan the STRING, not the map — order matters
    return -1;
}
// Iterating the map instead of the string is the classic wrong answer: unordered_map has no
// order, so you'd return an arbitrary unique character's index.
```

---

## 6. Two special orderings on your list

```cpp
// LC 1048 Longest String Chain — sort by LENGTH, then DP over a hash map of words.
int longestStrChain(vector<string>& words) {
    sort(words.begin(), words.end(),
         [](const string& a, const string& b) { return a.size() < b.size(); });
    unordered_map<string,int> best;                 // word -> longest chain ending at it
    int ans = 0;
    for (auto& w : words) {
        int cur = 1;
        for (int i = 0; i < (int)w.size(); i++) {   // try deleting each character
            string pred = w.substr(0, i) + w.substr(i + 1);
            auto it = best.find(pred);
            if (it != best.end()) cur = max(cur, it->second + 1);
        }
        best[w] = max(best[w], cur);                // max() guards duplicate words
        ans = max(ans, cur);
    }
    return ans;
}
// Sorting by length makes every predecessor already processed — that's what licenses the DP.
// Generating the L predecessors (delete one char) is cheaper than checking all pairs: O(n·L²)
// versus O(n²·L). Recognizing "predecessors are enumerable" is the key move, and it's the
// same instinct as 139 Word Break (toolkit 12 §5).

// LC 1046-style / 2034 preview: when counts CHANGE and you need the extreme repeatedly,
// use a multiset or a lazy heap — see toolkit 09 §5.
```

---

## Edge-case quick list for this toolkit

- Bucket size must be `n + 1` (a count can equal n); walk buckets descending for top-K.
- C++ `priority_queue` comparator is "a before b" ⇒ **top is last**; write it as "is a worse
  than b" and trace one example.
- Popping a size-k heap yields worst→best: fill the result backwards or reverse it.
- Ties in top-K word problems need an explicit rule; if the comparator is confusing, sort
  instead and say why.
- Ordered greedy (846/1296) needs `std::map` and erase-at-zero; consume all copies at once.
- 621: `max(framed, n)`; count how many tasks tie at the max frequency.
- 767: check `maxFreq ≤ (n+1)/2` before constructing; place the max-frequency char first.
- 358: heap + FIFO cooldown queue; empty heap with a non-empty queue ⇒ impossible.
- 387-style problems: re-scan the **input order**, never the map's order.
- Players/items with zero events must still be inserted (2225).
