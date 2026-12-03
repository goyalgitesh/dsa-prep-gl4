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

import java.util.*;

// Run:  ../run.sh day7-strings-backtracking-mixed/01-decompress-nested-repeats.java      (or: java 01-decompress-nested-repeats.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
