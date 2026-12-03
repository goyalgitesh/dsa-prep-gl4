/*
============================================================
 1. Decompress Encoded String with Nested Repeats
============================================================
 Source     : Google — Software Engineer (L4)  [Onsite]
 Difficulty : Medium  (stack / recursive parsing)
 Day 7 — Strings, Backtracking & Mixed

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an encoded string, decompress it into its expanded form.

 Encoding rules:
   - Parentheses (...) denote a group.
   - A repetition count is written in braces {n} immediately after a
     closing parenthesis ).
   - The group (...) is repeated exactly n times.
   - Groups may be nested.
   - You may assume the input is valid:
       * Parentheses/braces are properly matched.
       * Every {n} appears right after a ).
       * No need to handle invalid edge cases.
   - n is an integer in the range 2 to 99.

 Examples of expansion:
   "a(abc){3}"        -> "aabcabcabc"
   "a(b(c){2}){3}d"   -> "abccbccbccd"
       (c){2}         -> "cc"
       (b + "cc")     -> "bcc"
       (bcc){3}       -> "bccbccbcc"
       "a" + ... + "d"-> "abccbccbccd"

 Task:
   - Implement a function that takes the encoded string and returns the
     decompressed string.
   - State and justify the time and space complexity in terms of input
     length and output length.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 s : a valid encoded string

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The decompressed string.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  "a(abc){3}"
   Output:  "aabcabcabc"

 Example 2
   Input :  "a(b(c){2}){3}d"
   Output:  "abccbccbccd"

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The {n} sits AFTER the ) — unlike the more common k[...] encoding where
 the count precedes the group. Mind where you read the count relative to
 the group when you design your stack/recursion.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;



/*
encoded = "a(abc){3}"
n = 9
res = "abcabcabc"
i=5
st = {'a'}
digit = "3"
j = 8
num = 3

res = "cbacbacbaa"
res = "aabcabcabc"


*/


class Solution {
public:
    string decompressString(string& encoded) {
        stack<string> st;
        string current_str = "";

        for (int i = 0; i < encoded.length(); i++) {
            if (encoded[i] == '(') {
                // We are entering a new group. 
                // Save the string built so far on this level, and reset current_str.
                st.push(current_str);
                current_str = "";
            } 
            else if (encoded[i] == ')') {
                // 1. Extract the number inside the {}
                int j = i + 2; // Skip ')' and '{'
                string num_str = "";
                while (j < encoded.length() && isdigit(encoded[j])) {
                    num_str += encoded[j];
                    j++;
                }
                int count = stoi(num_str);
                
                // CRITICAL: Update 'i' to point to '}' so the outer loop skips the braces
                i = j; 

                // 2. Multiply the string from the current nested level
                string repeated_str = "";
                for (int k = 0; k < count; k++) {
                    repeated_str += current_str;
                }

                // 3. Pop the string from the previous level and append our new repeated chunk
                current_str = st.top() + repeated_str;
                st.pop();
            } 
            else {
                // Regular character, just add it to the current nesting level
                current_str += encoded[i];
            }
        }

        return current_str;
    }
};


int main() {
    return 0;
}
