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

```cpp
class Solution {
public:
    int myAtoi(string s) {
        int i = 0, n = s.size();
        
        // Step 1: Skip whitespace
        while (i < n && s[i] == ' ') i++;
        
        // Step 2: Handle sign
        int sign = 1;
        if (i < n && (s[i] == '+' || s[i] == '-')) {
            sign = (s[i] == '-') ? -1 : 1;
            i++;
        }
        
        // Step 3: Convert digits with overflow check
        int result = 0;
        while (i < n && isdigit(s[i])) {
            int digit = s[i] - '0';
            
            // Overflow check BEFORE computation
            if (result > INT_MAX / 10 || 
                (result == INT_MAX / 10 && digit > INT_MAX % 10)) {
                return (sign == 1) ? INT_MAX : INT_MIN;
            }
            
            result = result * 10 + digit;
            i++;
        }
        
        return result * sign;
    }
};
```

### Complexity
- Time: O(n)
- Space: O(1)

### Key Interview Points
- The overflow check `result > INT_MAX/10` must happen BEFORE `result * 10 + digit`
- INT_MAX = 2147483647, INT_MIN = -2147483648 (asymmetric)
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

```cpp
class Solution {
public:
    string intToRoman(int num) {
        // Include subtractive forms in descending order
        vector<pair<int, string>> valueSymbols = {
            {1000, "M"}, {900, "CM"}, {500, "D"}, {400, "CD"},
            {100, "C"},  {90, "XC"},  {50, "L"},  {40, "XL"},
            {10, "X"},   {9, "IX"},   {5, "V"},   {4, "IV"},
            {1, "I"}
        };
        
        string result;
        for (auto& [value, symbol] : valueSymbols) {
            while (num >= value) {
                result += symbol;
                num -= value;
            }
        }
        return result;
    }
};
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

```cpp
class Solution {
public:
    string reverseWords(string s) {
        istringstream iss(s);
        string word, result;
        vector<string> words;
        
        while (iss >> word) {
            words.push_back(word);
        }
        
        reverse(words.begin(), words.end());
        
        for (int i = 0; i < words.size(); i++) {
            if (i > 0) result += " ";
            result += words[i];
        }
        return result;
    }
};
```

### Approach 2: O(1) extra space (follow-up)

```cpp
class Solution {
public:
    string reverseWords(string s) {
        // Step 1: Reverse entire string
        reverse(s.begin(), s.end());
        
        int n = s.size();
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
                reverse(s.begin() + write - (j - i), s.begin() + write);
                i = j; // skip to end of word
            }
        }
        s.resize(write);
        return s;
    }
};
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

```cpp
class Solution {
public:
    string convert(string s, int numRows) {
        if (numRows == 1 || numRows >= s.size()) return s;
        
        string result;
        int cycle = 2 * (numRows - 1); // length of one full zigzag cycle
        
        for (int row = 0; row < numRows; row++) {
            for (int i = row; i < s.size(); i += cycle) {
                result += s[i]; // downward character
                
                // Middle rows have an additional character in each cycle
                if (row > 0 && row < numRows - 1) {
                    int mid = i + cycle - 2 * row;
                    if (mid < s.size()) {
                        result += s[mid]; // upward character
                    }
                }
            }
        }
        return result;
    }
};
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

```cpp
class Solution {
public:
    string countAndSay(int n) {
        string current = "1";
        
        for (int i = 2; i <= n; i++) {
            string next;
            int j = 0;
            while (j < current.size()) {
                char ch = current[j];
                int count = 0;
                while (j < current.size() && current[j] == ch) {
                    j++;
                    count++;
                }
                next += to_string(count) + ch;
            }
            current = next;
        }
        return current;
    }
};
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

```cpp
class Solution {
public:
    string multiply(string num1, string num2) {
        int m = num1.size(), n = num2.size();
        vector<int> result(m + n, 0);
        
        // Multiply digit by digit
        for (int i = m - 1; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                int mul = (num1[i] - '0') * (num2[j] - '0');
                int p1 = i + j, p2 = i + j + 1; // positions in result
                int sum = mul + result[p2];
                
                result[p2] = sum % 10;
                result[p1] += sum / 10;
            }
        }
        
        // Convert to string, skip leading zeros
        string str;
        for (int digit : result) {
            if (!(str.empty() && digit == 0)) {
                str += to_string(digit);
            }
        }
        return str.empty() ? "0" : str;
    }
};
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

```cpp
class Codec {
public:
    // Encodes a list of strings to a single string
    string encode(vector<string>& strs) {
        string encoded;
        for (const string& s : strs) {
            encoded += to_string(s.size()) + "#" + s;
        }
        return encoded;
    }
    
    // Decodes a single string to a list of strings
    vector<string> decode(string s) {
        vector<string> result;
        int i = 0;
        while (i < s.size()) {
            int hashPos = s.find('#', i);
            int len = stoi(s.substr(i, hashPos - i));
            result.push_back(s.substr(hashPos + 1, len));
            i = hashPos + 1 + len;
        }
        return result;
    }
};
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

```cpp
class Solution {
public:
    string largestNumber(vector<int>& nums) {
        // Convert to strings
        vector<string> strs;
        for (int num : nums) {
            strs.push_back(to_string(num));
        }
        
        // Custom comparator: a+b vs b+a
        sort(strs.begin(), strs.end(), [](const string& a, const string& b) {
            return a + b > b + a; // "30" + "3" = "303" < "3" + "30" = "330"
        });
        
        // Edge case: all zeros
        if (strs[0] == "0") return "0";
        
        string result;
        for (const string& s : strs) {
            result += s;
        }
        return result;
    }
};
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
