# Parsing Problems

## Problem 1: Basic Calculator II - LC 227

**Difficulty**: Medium  
**Key Concepts**: Stack-based evaluation, operator precedence

### Problem
Implement a basic calculator to evaluate a string expression with +, -, *, / and non-negative integers. Integer division truncates toward zero.

### Approach
Use a stack to handle operator precedence. When we see * or /, compute immediately. For + and -, push to stack and sum at the end.

### Solution

```java
class Solution {
    public int calculate(String s) {
        Deque<Long> stk = new ArrayDeque<>();
        long num = 0;
        char op = '+'; // previous operator

        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);

            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            }

            // Process when we hit an operator or end of string
            if ((!Character.isDigit(c) && c != ' ') || i == s.length() - 1) {
                if (op == '+') stk.push(num);
                else if (op == '-') stk.push(-num);
                else if (op == '*') {
                    long top = stk.pop();
                    stk.push(top * num);
                }
                else if (op == '/') {
                    long top = stk.pop();
                    stk.push(top / num);
                }
                op = c;
                num = 0;
            }
        }

        long result = 0;
        while (!stk.isEmpty()) {
            result += stk.pop();
        }
        return (int) result;
    }
}
```

### O(1) Space Solution (No Stack)

```java
class Solution {
    public int calculate(String s) {
        long result = 0, lastNum = 0, num = 0;
        char op = '+';

        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            }
            if ((!Character.isDigit(c) && c != ' ') || i == s.length() - 1) {
                if (op == '+') { result += lastNum; lastNum = num; }
                else if (op == '-') { result += lastNum; lastNum = -num; }
                else if (op == '*') { lastNum *= num; }
                else if (op == '/') { lastNum /= num; }
                op = c;
                num = 0;
            }
        }
        return (int) (result + lastNum);
    }
}
```

### Complexity
- Time: O(n)
- Space: O(n) with stack, O(1) without

### Key Interview Points
- Track the PREVIOUS operator, not the current one
- Handle end of string as a trigger to process the last number
- For Basic Calculator I (with parentheses): use recursion or explicit stack for nested expressions
- Follow-up: Basic Calculator III combines all operators + parentheses

---

## Problem 2: Decode String - LC 394

**Difficulty**: Medium  
**Key Concepts**: Stack, recursion, nested structures

### Problem
Decode encoded string: `3[a2[c]]` -> `accaccacc`

### Approach
Use a stack to handle nested brackets. When we see `]`, pop and repeat the string.

### Solution (Stack-based)

```java
class Solution {
    public String decodeString(String s) {
        Deque<StringBuilder> strStack = new ArrayDeque<>();
        Deque<Integer> numStack = new ArrayDeque<>();
        StringBuilder current = new StringBuilder();
        int num = 0;

        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '[') {
                strStack.push(current);
                numStack.push(num);
                current = new StringBuilder();
                num = 0;
            } else if (c == ']') {
                StringBuilder prev = strStack.pop();
                int repeat = numStack.pop();
                StringBuilder expanded = new StringBuilder();
                for (int i = 0; i < repeat; i++) {
                    expanded.append(current);
                }
                current = prev.append(expanded);
            } else {
                current.append(c);
            }
        }
        return current.toString();
    }
}
```

### Solution (Recursive)

```java
class Solution {
    private int i = 0; // shared cursor (C++ passed `int& i`)

    public String decodeString(String s) {
        i = 0;
        return decode(s);
    }

    private String decode(String s) {
        StringBuilder result = new StringBuilder();
        while (i < s.length() && s.charAt(i) != ']') {
            if (Character.isDigit(s.charAt(i))) {
                int num = 0;
                while (i < s.length() && Character.isDigit(s.charAt(i))) {
                    num = num * 10 + (s.charAt(i++) - '0');
                }
                i++; // skip '['
                String nested = decode(s);
                i++; // skip ']'
                for (int j = 0; j < num; j++) {
                    result.append(nested);
                }
            } else {
                result.append(s.charAt(i++));
            }
        }
        return result.toString();
    }
}
```

### Complexity
- Time: O(output length) - each character in the output is produced once
- Space: O(nesting depth) for stack/recursion

### Key Interview Points
- Stack approach: push context when entering `[`, pop when exiting `]`
- Recursive approach: cleaner but harder to get the index management right
- Pass index by reference in recursive solution
- Numbers can be multi-digit (e.g., `100[a]`)

---

## Problem 3: Sort Characters By Frequency - LC 451

**Difficulty**: Medium  
**Key Concepts**: Frequency counting, bucket sort

### Problem
Sort characters in a string by frequency (descending). Characters with equal frequency can be in any order.

### Approach
Count frequencies, then sort by frequency. Bucket sort gives O(n) time.

### Solution (Bucket Sort)

```java
class Solution {
    public String frequencySort(String s) {
        // Count frequency
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : s.toCharArray()) freq.merge(c, 1, Integer::sum);

        // Bucket sort: bucket[i] = characters that appear i times
        int maxFreq = 0;
        for (int f : freq.values()) maxFreq = Math.max(maxFreq, f);

        List<List<Character>> buckets = new ArrayList<>();
        for (int i = 0; i <= maxFreq; i++) buckets.add(new ArrayList<>());
        for (Map.Entry<Character, Integer> e : freq.entrySet()) {
            buckets.get(e.getValue()).add(e.getKey());
        }

        // Build result from highest frequency bucket down
        StringBuilder result = new StringBuilder();
        for (int i = maxFreq; i >= 1; i--) {
            for (char c : buckets.get(i)) {
                result.append(String.valueOf(c).repeat(i)); // append character i times
            }
        }
        return result.toString();
    }
}
```

### Solution (Priority Queue - simpler but O(n log n))

```java
class Solution {
    public String frequencySort(String s) {
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : s.toCharArray()) freq.merge(c, 1, Integer::sum);

        // Sort by frequency (max-heap on count, then char)
        PriorityQueue<int[]> pq = new PriorityQueue<>(
            (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
        for (Map.Entry<Character, Integer> e : freq.entrySet()) {
            pq.offer(new int[]{e.getValue(), e.getKey()});
        }

        StringBuilder result = new StringBuilder();
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            result.append(String.valueOf((char) top[1]).repeat(top[0]));
        }
        return result.toString();
    }
}
```

### Complexity
- Bucket Sort: Time O(n), Space O(n)
- Priority Queue: Time O(n log k), Space O(n) where k = unique characters

### Key Interview Points
- Bucket sort is optimal here since max bucket index = n
- Case sensitive: 'a' and 'A' are different characters
- This is a good warm-up problem to show bucket sort knowledge

---

## Problem 4: Longest Absolute File Path - LC 388

**Difficulty**: Medium  
**Key Concepts**: Stack-based parsing, level tracking

### Problem
Given a string representing a file system in a format like `"dir\n\tsubdir1\n\t\tfile.ext"`, find the longest absolute path to a file.

### Approach
Track the cumulative path length at each depth level using a stack or hash map.

### Solution

```java
class Solution {
    public int lengthLongestPath(String input) {
        // pathLen[depth] = cumulative path length at that depth (including '/')
        Map<Integer, Integer> pathLen = new HashMap<>();
        pathLen.put(-1, 0); // base case: before root

        int maxLen = 0;

        for (String line : input.split("\n")) {
            // Count depth (number of leading tabs)
            int depth = 0;
            while (depth < line.length() && line.charAt(depth) == '\t') depth++;

            String name = line.substring(depth);

            if (name.indexOf('.') >= 0) {
                // It's a file
                maxLen = Math.max(maxLen, pathLen.getOrDefault(depth - 1, 0) + name.length());
            } else {
                // It's a directory
                pathLen.put(depth, pathLen.getOrDefault(depth - 1, 0) + name.length() + 1); // +1 for '/'
            }
        }
        return maxLen;
    }
}
```

### Complexity
- Time: O(n) where n = length of input string
- Space: O(d) where d = maximum depth

### Key Interview Points
- The '\t' character gives the depth level
- A "file" is identified by having a '.' in its name
- We only care about the cumulative length, not the actual path
- The hash map implicitly "pops" deeper entries when we encounter shallower ones
- Edge case: no files at all -> return 0

---

## Problem 5: Integer to English Words - LC 273

**Difficulty**: Hard  
**Key Concepts**: Recursive decomposition, number chunking

### Problem
Convert a non-negative integer to its English words representation (e.g., 1234567 -> "One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven").

### Approach
Process number in groups of three digits (thousands, millions, billions). Recursively convert each group.

### Solution

```java
class Solution {
    public String numberToWords(int num) {
        if (num == 0) return "Zero";
        return helper(num);
    }

    private final String[] ones = {"", "One", "Two", "Three", "Four", "Five", "Six",
                                   "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
                                   "Thirteen", "Fourteen", "Fifteen", "Sixteen",
                                   "Seventeen", "Eighteen", "Nineteen"};
    private final String[] tens = {"", "", "Twenty", "Thirty", "Forty", "Fifty",
                                   "Sixty", "Seventy", "Eighty", "Ninety"};
    private final String[] thousands = {"", "Thousand", "Million", "Billion"};

    private String helper(int num) {
        String result = "";
        int groupIdx = 0;

        while (num > 0) {
            int group = num % 1000;
            if (group != 0) {
                String groupStr = convertGroup(group);
                if (!thousands[groupIdx].isEmpty()) {
                    groupStr += " " + thousands[groupIdx];
                }
                if (!result.isEmpty()) {
                    result = groupStr + " " + result;
                } else {
                    result = groupStr;
                }
            }
            num /= 1000;
            groupIdx++;
        }
        return result;
    }

    private String convertGroup(int num) {
        if (num == 0) return "";
        if (num < 20) return ones[num];
        if (num < 100) {
            String result = tens[num / 10];
            if (num % 10 != 0) result += " " + ones[num % 10];
            return result;
        }
        // num >= 100
        String result = ones[num / 100] + " Hundred";
        if (num % 100 != 0) result += " " + convertGroup(num % 100);
        return result;
    }
}
```

### Complexity
- Time: O(1) - bounded number of operations for 32-bit integers
- Space: O(1)

### Key Interview Points
- Handle special cases: 0, teens (11-19 are irregular)
- Process in chunks of 3 digits
- No leading/trailing/double spaces
- Max value: 2,147,483,647 = "Two Billion ..."
- This is a detail-heavy problem - be methodical about edge cases

---

## Problem 6: Text Justification - LC 68

**Difficulty**: Hard  
**Key Concepts**: Greedy packing, space distribution

### Problem
Format text into lines of maxWidth. Each line should be fully justified (left and right aligned) by distributing extra spaces evenly. The last line is left-justified.

### Approach
1. Greedily pack words into lines
2. For each line (except last): distribute spaces evenly between words
3. Last line: left-justify with single spaces

### Solution

```java
class Solution {
    public List<String> fullJustify(String[] words, int maxWidth) {
        List<String> result = new ArrayList<>();
        int i = 0, n = words.length;

        while (i < n) {
            // Step 1: Determine how many words fit on this line
            int lineLen = words[i].length();
            int j = i + 1;
            while (j < n && lineLen + 1 + words[j].length() <= maxWidth) {
                lineLen += 1 + words[j].length();
                j++;
            }

            int numWords = j - i;
            int totalSpaces = maxWidth - lineLen + (numWords - 1); // remove min spaces, add back

            StringBuilder line = new StringBuilder();

            // Step 2: Build the line
            if (j == n || numWords == 1) {
                // Last line or single word: left-justify
                for (int k = i; k < j; k++) {
                    if (k > i) line.append(" ");
                    line.append(words[k]);
                }
                line.append(" ".repeat(maxWidth - line.length())); // pad right
            } else {
                // Middle line: distribute spaces evenly
                int gaps = numWords - 1;
                int charsLen = lineLen - (numWords - 1); // total chars without any spaces
                int totalSpace = maxWidth - charsLen;
                int spacePerGap = totalSpace / gaps;
                int extraSpaces = totalSpace % gaps; // first 'extraSpaces' gaps get one more

                for (int k = i; k < j; k++) {
                    if (k > i) {
                        int spaces = spacePerGap + (k - i <= extraSpaces ? 1 : 0);
                        line.append(" ".repeat(spaces));
                    }
                    line.append(words[k]);
                }
            }

            result.add(line.toString());
            i = j;
        }
        return result;
    }
}
```

### Complexity
- Time: O(n) where n = total characters in all words
- Space: O(maxWidth) per line

### Key Interview Points
- Three cases: single word, last line, middle line
- Extra spaces go to LEFT gaps first (distribute left to right)
- Single word on a line: pad with spaces on the right
- This problem is purely about careful implementation - no tricky algorithms
- Common follow-up: What if we want to minimize "raggedness" (DP solution)?

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Basic Calculator II | Stack with operator precedence | O(n) | O(n)/O(1) |
| Decode String | Stack or recursion for nesting | O(output) | O(depth) |
| Sort Characters by Frequency | Bucket sort | O(n) | O(n) |
| Longest Absolute File Path | Level tracking with map | O(n) | O(d) |
| Integer to English Words | Chunk-by-1000 decomposition | O(1) | O(1) |
| Text Justification | Greedy packing + space distribution | O(n) | O(maxWidth) |
