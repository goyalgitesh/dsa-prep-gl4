/*
============================================================
 3. Check Whether Every Subsequence of Length >= 3 Can Be Rearranged Into a Dictionary Word  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (subsequence enumeration + anagram signatures)
 Day 7 — Strings, Backtracking & Mixed

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a lowercase string s and a dictionary of valid words, return True
 if every distinct subsequence of s whose length is at least 3 can be
 rearranged to form some dictionary word. A subsequence keeps the
 original order but does not need to be contiguous. Rearranging means the
 subsequence and the dictionary word must contain exactly the same
 letters with the same counts.

 If s has length less than 3, return True. If the same subsequence string
 can be formed from multiple index choices, it only needs to be checked
 once.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 s          : lowercase string
 dictionary : list of valid words

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  s = "eat", dictionary = ["tea"]
   Output:  True
   Why   :  The only subsequence of length >= 3 is "eat", which can be
            rearranged into "tea".

 Example 2
   Input :  s = "abcd", dictionary = ["cba","dba","cad","dcb","dcba"]
   Output:  True
   Why   :  Subsequences "abc","abd","acd","bcd","abcd" all have matching
            anagram signatures in the dictionary.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(s) <= 18
 - 0 <= len(dictionary) <= 3000
 - 1 <= len(word) <= 18 for each word
 - s and all dictionary words contain only lowercase English letters

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Same enumeration skeleton as Part 1, but the membership test changes
 from exact match to anagram match. Decide on a canonical "signature" for
 a multiset of letters so lookups stay cheap.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day7-strings-backtracking-mixed/03-every-subsequence-rearranged-dictionary-word.java      (or: java 03-every-subsequence-rearranged-dictionary-word.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
