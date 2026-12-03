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

```java
// LC 347 Top K Frequent Elements — O(n) time, no heap.
int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int x : nums) cnt.merge(x, 1, Integer::sum);
    int n = nums.length;
    // A count can never exceed n, so bucket[c] = all values with frequency exactly c.
    List<Integer>[] bucket = new List[n + 1];
    for (int i = 0; i <= n; i++) bucket[i] = new ArrayList<>();
    for (Map.Entry<Integer, Integer> e : cnt.entrySet()) bucket[e.getValue()].add(e.getKey());

    int[] res = new int[k];
    int size = 0;
    for (int c = n; c >= 1 && size < k; c--)      // walk buckets DESCENDING
        for (int v : bucket[c]) {
            res[size++] = v;
            if (size == k) break;
        }
    return res;
}
// The bound "count ≤ n" is what makes counting-sort applicable — say that sentence; it's the
// justification for beating the heap's O(n log k).
// Heap alternative (min-heap of size k, evict the smallest count): O(n log k), and it's what
// you'd use for a STREAM where n isn't known. Mention the tradeoff.
```

```java
// LC 451 Sort Characters By Frequency — same bucket, rebuilding the string.
String frequencySort(String s) {
    int[] cnt = new int[128];
    for (char c : s.toCharArray()) cnt[c]++;
    List<Character>[] bucket = new List[s.length() + 1];
    for (int i = 0; i <= s.length(); i++) bucket[i] = new ArrayList<>();
    for (int c = 0; c < 128; c++) if (cnt[c] > 0) bucket[cnt[c]].add((char) c);
    StringBuilder res = new StringBuilder();
    for (int f = s.length(); f >= 1; f--)
        for (char c : bucket[f]) res.append(String.valueOf(c).repeat(f));   // append the char f times
    return res.toString();
}
// `String.repeat(count)` (Java 11+) is the clean way to emit runs. O(n) total.
```

```java
// LC 692 Top K Frequent Words — the TIE-BREAK trap.
List<String> topKFrequent(String[] words, int k) {
    Map<String, Integer> cnt = new HashMap<>();
    for (String w : words) cnt.merge(w, 1, Integer::sum);
    // We want: higher count first; equal count → lexicographically SMALLER first.
    // Using a MIN-heap of size k, the comparator must be INVERTED: the heap's "top" must be
    // the worst element (lowest count, or lexicographically LARGEST on a tie) so we pop it.
    // Java's PriorityQueue head is the SMALLEST per the comparator, so "smaller" here = "worse".
    PriorityQueue<Map.Entry<String, Integer>> pq = new PriorityQueue<>((a, b) -> {
        if (!a.getValue().equals(b.getValue()))
            return Integer.compare(a.getValue(), b.getValue());   // smaller count on top
        return b.getKey().compareTo(a.getKey());                  // larger word on top
    });
    for (Map.Entry<String, Integer> kv : cnt.entrySet()) {
        pq.offer(kv);
        if (pq.size() > k) pq.poll();                   // evict the worst
    }
    String[] res = new String[pq.size()];
    for (int i = res.length - 1; i >= 0; i--) res[i] = pq.poll().getKey();
    return Arrays.asList(res);                         // popped worst-first ⇒ fill BACKWARDS
}
// Two things people get wrong and both are fatal here:
//  1. Java's PriorityQueue comparator means "a is SMALLER than b" ⇒ head is the FIRST in that
//     order. For a min-heap you pass the natural order. When mixing two keys with opposite
//     directions, write the comparator so the head is the WORST element and read it out loud
//     on an example before trusting it.
//  2. Polling gives worst → best, so the result must be filled back-to-front (or reversed).
// Simpler alternative to state: collect all pairs, sort with the natural comparator, take
// the first k — O(u log u), obviously correct. Do that if the heap comparator is fighting you.
```

---

## 2. Heap + hash map: "kth largest" and streaming order

```java
// LC 703 Kth Largest Element in a Stream — min-heap capped at k.
class KthLargest {
    private final PriorityQueue<Integer> pq = new PriorityQueue<>();   // MIN-heap: head is the kth largest
    private final int k;

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }

    public int add(int val) {
        pq.offer(val);
        if (pq.size() > k) pq.poll();                    // drop everything below the top k
        return pq.peek();                                // the smallest of the k largest
    }
}
// INVARIANT to say: "the heap always holds exactly the k largest values seen, so its minimum
// IS the kth largest." O(log k) per add, O(k) space.
// 215 Kth Largest in an Array is the same idea, or quickselect for O(n) average.
```

For median-from-stream (295) and its two-heap balance rule, see toolkit 09 §3 — it belongs with
the streaming designs.

---

## 3. Ordered-map greedy — consuming counts from the smallest key

When items must form **runs of consecutive values**, the greedy is forced: the smallest
remaining value must start a run, because nothing smaller can ever absorb it. That requires
**ordered** iteration → `TreeMap` / `TreeSet`.

```java
// LC 1296 Divide Array in Sets of K Consecutive Numbers (== 846 Hand of Straights).
boolean isPossibleDivide(int[] nums, int k) {
    if (nums.length % k != 0) return false;              // cheap impossibility check first
    TreeMap<Integer, Integer> cnt = new TreeMap<>();     // ORDERED — the whole point
    for (int x : nums) cnt.merge(x, 1, Integer::sum);
    while (!cnt.isEmpty()) {
        int start = cnt.firstKey();                      // smallest remaining MUST start a run
        int need = cnt.get(start);                       // and all its copies start runs too
        for (int v = start; v < start + k; v++) {
            Integer have = cnt.get(v);
            if (have == null || have < need) return false;   // can't complete the run
            if (have == need) cnt.remove(v); else cnt.put(v, have - need);
        }
    }
    return true;
}
// Two optimizations in one: consuming ALL `need` copies at once (not one run at a time) keeps
// it O(u·k) instead of O(n·k). The exchange argument for correctness: the minimum element has
// no smaller partner, so its run is uniquely determined — no choice means no backtracking.
// Guard: n % k != 0 → false. Remove-at-zero so firstKey() is always a live value.
```

Same greedy shape: 659 "split array into consecutive subsequences", which needs a second map
answering "can I extend an existing run?" — two maps, `cnt` (values remaining) and `endingAt`
(runs currently ending at each value). Prefer extending an existing run over starting a new one.

---

## 4. Scheduling by max frequency — the formula and the heap

```java
// LC 621 Task Scheduler — minimum total time with a cooldown of n between equal tasks.
int leastInterval(char[] tasks, int n) {
    int[] cnt = new int[26];
    for (char c : tasks) cnt[c-'A']++;                     // LeetCode tasks are 'A'..'Z'
    int maxFreq = Arrays.stream(cnt).max().getAsInt();
    int numMax = (int) Arrays.stream(cnt).filter(x -> x == maxFreq).count();   // how many tasks tie at the max

    // Build the schedule around the most frequent task:
    //   A _ _ _ A _ _ _ A        (maxFreq-1) gaps of size (n+1), then the final block
    // Every tied task rides in the final block, hence + numMax.
    int framed = (maxFreq - 1) * (n + 1) + numMax;
    // If there are enough other tasks, they fill all idle slots and nothing is wasted —
    // the answer is then simply the number of tasks.
    return Math.max(framed, tasks.length);
}
// The max() is the entire subtlety: the formula counts IDLE time, which only exists when
// tasks are scarce. With many distinct tasks the frame overflows and the answer is just n.
// Draw the A _ _ _ A diagram on the whiteboard — that's the expected derivation.
// The heap simulation (below) is the answer for "output an actual schedule" or when tasks
// have distinct cooldowns.
```

```java
// LC 767 Reorganize String — no two adjacent equal. Feasibility + construction.
class Reorganize {
    char[] res;
    int idx = 0;

    void place(int c, int times) {
        while (times-- > 0) {
            if (idx >= res.length) idx = 1;            // switch from even slots to odd slots
            res[idx] = (char) ('a' + c);
            idx += 2;
        }
    }

    String reorganizeString(String s) {
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c-'a']++;
        int n = s.length();
        int maxFreq = Arrays.stream(cnt).max().getAsInt();
        // FEASIBILITY: the most frequent char needs a gap after each occurrence except the last.
        if (maxFreq > (n + 1) / 2) return "";

        // CONSTRUCTION without a heap: place the most frequent char at even indices first, then
        // fill the rest. Even slots number (n+1)/2, exactly the feasibility bound.
        int maxChar = 0;
        for (int c = 1; c < 26; c++) if (cnt[c] > cnt[maxChar]) maxChar = c;
        res = new char[n];
        Arrays.fill(res, ' ');
        place(maxChar, cnt[maxChar]);
        cnt[maxChar] = 0;
        for (int c = 0; c < 26; c++) if (cnt[c] > 0) { place(c, cnt[c]); cnt[c] = 0; }
        return new String(res);
    }
}
// The even-slot argument is cleaner and faster than the heap, and it explains WHY the bound
// is (n+1)/2. The heap version (always take the two most frequent remaining chars) is the
// one to write if the interviewer wants the general "k distance apart" version:

// LC 358 Rearrange String k Distance Apart — heap + cooldown QUEUE.
String rearrangeString(String s, int k) {
    if (k <= 1) return s;
    Map<Character, Integer> cnt = new HashMap<>();
    for (char c : s.toCharArray()) cnt.merge(c, 1, Integer::sum);
    // max-heap by remaining count; entries are {count, char}
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    for (Map.Entry<Character, Integer> e : cnt.entrySet()) pq.offer(new int[]{e.getValue(), e.getKey()});
    Deque<int[]> cooling = new ArrayDeque<>();             // {readyAtIndex, remaining, char}
    StringBuilder res = new StringBuilder();
    while (res.length() < s.length()) {
        if (!pq.isEmpty()) {
            int[] top = pq.poll();
            int f = top[0]; char c = (char) top[1];
            res.append(c);
            if (f - 1 > 0) cooling.offer(new int[]{res.length() + k - 1, f - 1, c});
        } else if (!cooling.isEmpty()) {
            return "";                                     // must idle, but idling is illegal
        }
        // Release anything whose cooldown has expired.
        while (!cooling.isEmpty() && cooling.peekFirst()[0] <= res.length()) {
            int[] t = cooling.pollFirst();
            pq.offer(new int[]{t[1], t[2]});
        }
    }
    return res.toString();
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

```java
// LC 1207 Unique Number of Occurrences — counts of counts.
boolean uniqueOccurrences(int[] arr) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int x : arr) cnt.merge(x, 1, Integer::sum);
    Set<Integer> freqs = new HashSet<>();
    for (int c : cnt.values())
        if (!freqs.add(c)) return false;                   // add() == false means "already present"
    return true;
}

// LC 2225 Find Players With Zero or One Losses — the output ORDER is the trap.
List<List<Integer>> findWinners(int[][] matches) {
    TreeMap<Integer, Integer> losses = new TreeMap<>();    // ORDERED: output must be ascending
    for (int[] m : matches) {
        losses.putIfAbsent(m[0], 0);                       // winners must appear with 0 losses
        losses.merge(m[1], 1, Integer::sum);
    }
    List<List<Integer>> res = List.of(new ArrayList<>(), new ArrayList<>());
    for (Map.Entry<Integer, Integer> e : losses.entrySet()) {
        if (e.getValue() == 0) res.get(0).add(e.getKey());
        else if (e.getValue() == 1) res.get(1).add(e.getKey());
    }
    return res;
}
// Using `TreeMap` gives sorted output for free — that's the legitimate reason to pick it here.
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

```java
// LC 387 First Unique Character — the "count then re-scan in order" idiom.
int firstUniqChar(String s) {
    int[] cnt = new int[26];
    for (char c : s.toCharArray()) cnt[c-'a']++;
    for (int i = 0; i < s.length(); i++)
        if (cnt[s.charAt(i)-'a'] == 1) return i;   // scan the STRING, not the map — order matters
    return -1;
}
// Iterating the map instead of the string is the classic wrong answer: HashMap has no
// guaranteed order, so you'd return an arbitrary unique character's index.
```

---

## 6. Two special orderings on your list

```java
// LC 1048 Longest String Chain — sort by LENGTH, then DP over a hash map of words.
int longestStrChain(String[] words) {
    Arrays.sort(words, (a, b) -> Integer.compare(a.length(), b.length()));
    Map<String, Integer> best = new HashMap<>();    // word -> longest chain ending at it
    int ans = 0;
    for (String w : words) {
        int cur = 1;
        for (int i = 0; i < w.length(); i++) {      // try deleting each character
            String pred = w.substring(0, i) + w.substring(i + 1);
            Integer prev = best.get(pred);
            if (prev != null) cur = Math.max(cur, prev + 1);
        }
        best.merge(w, cur, Math::max);              // max() guards duplicate words
        ans = Math.max(ans, cur);
    }
    return ans;
}
// Sorting by length makes every predecessor already processed — that's what licenses the DP.
// Generating the L predecessors (delete one char) is cheaper than checking all pairs: O(n·L²)
// versus O(n²·L). Recognizing "predecessors are enumerable" is the key move, and it's the
// same instinct as 139 Word Break (toolkit 12 §5).

// LC 1046-style / 2034 preview: when counts CHANGE and you need the extreme repeatedly,
// use a multiset (TreeMap of counts) or a lazy heap — see toolkit 09 §5.
```

---

## Edge-case quick list for this toolkit

- Bucket size must be `n + 1` (a count can equal n); walk buckets descending for top-K.
- Java `PriorityQueue` comparator is "a smaller than b" ⇒ **head is first**; write it as "is a worse
  than b" and trace one example.
- Popping a size-k heap yields worst→best: fill the result backwards or reverse it.
- Ties in top-K word problems need an explicit rule; if the comparator is confusing, sort
  instead and say why.
- Ordered greedy (846/1296) needs `TreeMap` and remove-at-zero; consume all copies at once.
- 621: `max(framed, n)`; count how many tasks tie at the max frequency.
- 767: check `maxFreq ≤ (n+1)/2` before constructing; place the max-frequency char first.
- 358: heap + FIFO cooldown queue; empty heap with a non-empty queue ⇒ impossible.
- 387-style problems: re-scan the **input order**, never the map's order.
- Players/items with zero events must still be inserted (2225).
