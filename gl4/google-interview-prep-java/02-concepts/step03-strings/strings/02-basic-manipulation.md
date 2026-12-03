# Basic String Manipulation Problems

## Problem 1: String to Integer (atoi) - LC 8

**Difficulty**: Medium  
**Key Concepts**: Parsing, overflow handling, state machine

### Problem
Implement `atoi` which converts a string to a 32-bit signed integer. Handle whitespace, optional sign, digits, and overflow.

### Approach
1. Skip leading whitespace
2. Handle optional sign (+/-)
3. Convert digits, checking for overflow before each multiplication/addition

### Solution

```java
class Solution {
    public int myAtoi(String s) {
        int i = 0, n = s.length();

        // Step 1: Skip whitespace
        while (i < n && s.charAt(i) == ' ') i++;

        // Step 2: Handle sign
        int sign = 1;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) {
            sign = (s.charAt(i) == '-') ? -1 : 1;
            i++;
        }

        // Step 3: Convert digits with overflow check
        int result = 0;
        while (i < n && Character.isDigit(s.charAt(i))) {
            int digit = s.charAt(i) - '0';

            // Overflow check BEFORE computation
            if (result > Integer.MAX_VALUE / 10 ||
                (result == Integer.MAX_VALUE / 10 && digit > Integer.MAX_VALUE % 10)) {
                return (sign == 1) ? Integer.MAX_VALUE : Integer.MIN_VALUE;
            }

            result = result * 10 + digit;
            i++;
        }

        return result * sign;
    }
}
```

### Complexity
- Time: O(n)
- Space: O(1)

### Key Interview Points
- The overflow check `result > Integer.MAX_VALUE/10` must happen BEFORE `result * 10 + digit`
- Integer.MAX_VALUE = 2147483647, Integer.MIN_VALUE = -2147483648 (asymmetric)
- Follow-up: Implement as a state machine for cleaner code

---

## Problem 2: Integer to Roman - LC 12

**Difficulty**: Medium  
**Key Concepts**: Greedy, mapping

### Problem
Convert an integer (1 to 3999) to its Roman numeral representation.

### Approach
Greedy: use the largest possible Roman numeral symbols first. Include subtractive forms (IV, IX, XL, etc.) in the lookup table.

### Solution

```java
class Solution {
    public String intToRoman(int num) {
        // Include subtractive forms in descending order
        int[] values = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
        String[] symbols = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

        StringBuilder result = new StringBuilder();
        for (int k = 0; k < values.length; k++) {
            while (num >= values[k]) {
                result.append(symbols[k]);
                num -= values[k];
            }
        }
        return result.toString();
    }
}
```

### Complexity
- Time: O(1) - bounded by max value 3999
- Space: O(1)

### Key Interview Points
- The trick is including subtractive forms (4, 9, 40, 90, 400, 900) in the table
- Greedy works because each symbol's value is independent
- For Roman to Integer: scan right to left, subtract if current < next

---

## Problem 3: Reverse Words in a String - LC 151

**Difficulty**: Medium  
**Key Concepts**: Two pointers, string manipulation, in-place

### Problem
Given a string, reverse the order of words. Words are separated by spaces. Remove leading/trailing/extra spaces.

### Approach 1: Using stringstream (Clean interview solution)

```java
class Solution {
    public String reverseWords(String s) {
        // split on runs of whitespace (the Java analogue of `iss >> word`)
        String trimmed = s.trim();
        if (trimmed.isEmpty()) return "";
        List<String> words = new ArrayList<>(Arrays.asList(trimmed.split("\\s+")));

        Collections.reverse(words);

        StringBuilder result = new StringBuilder();
        for (int i = 0; i < words.size(); i++) {
            if (i > 0) result.append(" ");
            result.append(words.get(i));
        }
        return result.toString();
    }
}
```

### Approach 2: O(1) extra space (follow-up)

```java
class Solution {
    // (Java Strings are immutable, so "O(1) extra space" here means O(1) beyond the char[] copy.)
    public String reverseWords(String str) {
        char[] s = str.toCharArray();
        // Step 1: Reverse entire string
        reverse(s, 0, s.length - 1);

        int n = s.length;
        int write = 0; // position to write next character

        for (int i = 0; i < n; i++) {
            if (s[i] != ' ') {
                // Add space between words
                if (write != 0) s[write++] = ' ';

                // Copy word and reverse it
                int j = i;
                while (j < n && s[j] != ' ') {
                    s[write++] = s[j++];
                }
                // Reverse the word we just wrote
                reverse(s, write - (j - i), write - 1);
                i = j; // skip to end of word
            }
        }
        return new String(s, 0, write);
    }

    private void reverse(char[] a, int l, int r) {   // inclusive bounds
        while (l < r) { char t = a[l]; a[l++] = a[r]; a[r--] = t; }
    }
}
```

### Complexity
- Approach 1: Time O(n), Space O(n)
- Approach 2: Time O(n), Space O(1)

### Key Interview Points
- The O(1) space approach: reverse all, then reverse each word
- Handle multiple spaces carefully
- Classic "reverse twice" pattern appears in many problems

---

## Problem 4: Zigzag Conversion - LC 6

**Difficulty**: Medium  
**Key Concepts**: Simulation, pattern recognition

### Problem
Write a string in a zigzag pattern on numRows rows, then read line by line.

### Approach
Instead of simulating, notice the pattern in indices:
- Row 0: indices 0, 2*(numRows-1), 4*(numRows-1), ...
- Row i (middle): indices i, 2*(numRows-1)-i, 2*(numRows-1)+i, ...
- Row numRows-1: indices numRows-1, 3*(numRows-1), 5*(numRows-1), ...

### Solution

```java
class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) return s;

        StringBuilder result = new StringBuilder();
        int cycle = 2 * (numRows - 1); // length of one full zigzag cycle

        for (int row = 0; row < numRows; row++) {
            for (int i = row; i < s.length(); i += cycle) {
                result.append(s.charAt(i)); // downward character

                // Middle rows have an additional character in each cycle
                if (row > 0 && row < numRows - 1) {
                    int mid = i + cycle - 2 * row;
                    if (mid < s.length()) {
                        result.append(s.charAt(mid)); // upward character
                    }
                }
            }
        }
        return result.toString();
    }
}
```

### Complexity
- Time: O(n)
- Space: O(1) extra (output not counted)

### Key Interview Points
- The cycle length is `2 * (numRows - 1)`
- Middle rows have two characters per cycle
- Edge case: numRows = 1 (no zigzag)

---

## Problem 5: Count and Say - LC 38

**Difficulty**: Medium  
**Key Concepts**: Simulation, run-length encoding

### Problem
Generate the nth term of the "count and say" sequence: 1, 11, 21, 1211, 111221, ...

### Approach
Iteratively build each term by doing run-length encoding of the previous term.

### Solution

```java
class Solution {
    public String countAndSay(int n) {
        String current = "1";

        for (int i = 2; i <= n; i++) {
            StringBuilder next = new StringBuilder();
            int j = 0;
            while (j < current.length()) {
                char ch = current.charAt(j);
                int count = 0;
                while (j < current.length() && current.charAt(j) == ch) {
                    j++;
                    count++;
                }
                next.append(count).append(ch);
            }
            current = next.toString();
        }
        return current;
    }
}
```

### Complexity
- Time: O(2^n) in the worst case (each term can roughly double)
- Space: O(2^n) for storing the current term

### Key Interview Points
- Simple simulation problem - focus on clean implementation
- Run-length encoding is a common pattern
- The sequence grows exponentially

---

## Problem 6: Multiply Strings - LC 43

**Difficulty**: Medium  
**Key Concepts**: Math simulation, carry handling

### Problem
Multiply two non-negative integers represented as strings without using BigInteger libraries.

### Approach
Simulate grade-school multiplication:
- `num1[i] * num2[j]` contributes to position `i + j` and `i + j + 1` in the result

### Solution

```java
class Solution {
    public String multiply(String num1, String num2) {
        int m = num1.length(), n = num2.length();
        int[] result = new int[m + n];

        // Multiply digit by digit
        for (int i = m - 1; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                int mul = (num1.charAt(i) - '0') * (num2.charAt(j) - '0');
                int p1 = i + j, p2 = i + j + 1; // positions in result
                int sum = mul + result[p2];

                result[p2] = sum % 10;
                result[p1] += sum / 10;
            }
        }

        // Convert to string, skip leading zeros
        StringBuilder str = new StringBuilder();
        for (int digit : result) {
            if (!(str.length() == 0 && digit == 0)) {
                str.append(digit);
            }
        }
        return str.length() == 0 ? "0" : str.toString();
    }
}
```

### Complexity
- Time: O(m * n)
- Space: O(m + n)

### Key Interview Points
- Position mapping: `num1[i] * num2[j]` goes to `result[i+j]` and `result[i+j+1]`
- Handle carries in a separate pass or inline
- Edge case: "0" * anything = "0"
- This is essentially how hardware multipliers work

---

## Problem 7: Encode and Decode Strings - LC 271

**Difficulty**: Medium  
**Key Concepts**: Serialization, delimiter design

### Problem
Design an algorithm to encode a list of strings to a single string and decode it back.

### Approach
Use length-prefixed encoding: for each string, store its length followed by a delimiter, then the string itself. This handles any character in the strings.

### Solution

```java
public class Codec {
    // Encodes a list of strings to a single string
    public String encode(List<String> strs) {
        StringBuilder encoded = new StringBuilder();
        for (String s : strs) {
            encoded.append(s.length()).append('#').append(s);
        }
        return encoded.toString();
    }

    // Decodes a single string to a list of strings
    public List<String> decode(String s) {
        List<String> result = new ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int hashPos = s.indexOf('#', i);
            int len = Integer.parseInt(s.substring(i, hashPos));
            result.add(s.substring(hashPos + 1, hashPos + 1 + len));
            i = hashPos + 1 + len;
        }
        return result;
    }
}
```

### Complexity
- Time: O(n) for both encode and decode, where n = total characters
- Space: O(1) extra (output not counted)

### Key Interview Points
- Length-prefixed encoding is unambiguous for any character set
- Alternative: use escaping (e.g., escape the delimiter), but more complex
- This pattern is used in real protocols (HTTP chunked transfer, Protocol Buffers)
- Cannot use a simple delimiter because strings might contain any character

---

## Problem 8: Largest Number - LC 179

**Difficulty**: Medium  
**Key Concepts**: Custom comparator, sorting, string concatenation

### Problem
Given a list of non-negative integers, arrange them to form the largest number.

### Approach
Custom sort: compare two numbers by which concatenation order produces a larger result.

### Solution

```java
class Solution {
    public String largestNumber(int[] nums) {
        // Convert to strings
        String[] strs = new String[nums.length];
        for (int i = 0; i < nums.length; i++) {
            strs[i] = String.valueOf(nums[i]);
        }

        // Custom comparator: a+b vs b+a (a goes first when a+b is larger)
        Arrays.sort(strs, (a, b) -> (b + a).compareTo(a + b));   // "30" + "3" = "303" < "3" + "30" = "330"

        // Edge case: all zeros
        if (strs[0].equals("0")) return "0";

        StringBuilder result = new StringBuilder();
        for (String s : strs) {
            result.append(s);
        }
        return result.toString();
    }
}
```

### Complexity
- Time: O(n * k * log n) where k = average number length (comparison is O(k))
- Space: O(n * k)

### Key Interview Points
- The comparator `a+b > b+a` defines a valid total ordering (prove transitivity)
- Edge case: [0, 0] should return "0", not "00"
- Proof of correctness: if a+b > b+a and b+c > c+b, then a+c > c+a (transitive)
- Follow-up: Can you prove this comparator gives the globally optimal arrangement?

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| String to Integer | Overflow check before op | O(n) | O(1) |
| Integer to Roman | Greedy with value table | O(1) | O(1) |
| Reverse Words | Reverse twice / stringstream | O(n) | O(1)/O(n) |
| Zigzag Conversion | Cycle pattern recognition | O(n) | O(1) |
| Count and Say | Run-length encoding | O(2^n) | O(2^n) |
| Multiply Strings | Position-based multiplication | O(mn) | O(m+n) |
| Encode/Decode Strings | Length-prefixed encoding | O(n) | O(1) |
| Largest Number | Custom comparator sort | O(nk log n) | O(nk) |
