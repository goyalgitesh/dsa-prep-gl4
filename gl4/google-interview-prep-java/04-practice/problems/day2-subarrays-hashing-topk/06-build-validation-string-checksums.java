/*
============================================================
 6. Build a Validation String from Checksums  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a lowercase string s, a non-empty string validation_chars,
 and an integer k. Split s into consecutive substrings of length k. You
 may assume len(s) is a multiple of k.

 For each substring:
   - Convert each character to its zero-based alphabet index:
       a = 0, b = 1, ..., z = 25.
   - Compute the checksum as the sum of those values.
   - Compute checksum % len(validation_chars).
   - Use that result as an index into validation_chars and append the
     selected character to the answer.

 Return the final validation string.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 s                : lowercase string
 validation_chars : non-empty string
 k                : integer chunk size

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The validation string.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  s = "abcd", validation_chars = "wxyz", k = 2
   Output:  "xx"
   Why   :  "ab" -> 0+1=1 -> index 1 -> 'x';
            "cd" -> 2+3=5 -> 5%4=1 -> 'x'.

 Example 2
   Input :  s = "zzzz", validation_chars = "abc", k = 2
   Output:  "cc"
   Why   :  Each "zz" has checksum 50; 50%3=2 -> 'c'.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(s) <= 10^5
 - 1 <= len(validation_chars) <= 10^5
 - 1 <= k <= 10^5
 - len(s) is a multiple of k
 - s contains only lowercase English letters

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The open file code.cpp contains a related variant ("Build an Email
 Verification String") with a different weighting scheme and a possibly
 short last chunk. Try both to compare the small differences.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day2-subarrays-hashing-topk/06-build-validation-string-checksums.java      (or: java 06-build-validation-string-checksums.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
