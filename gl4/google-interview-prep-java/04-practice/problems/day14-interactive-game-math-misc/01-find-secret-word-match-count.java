/*
============================================================
 1. Find Secret Word with Match-Count Feedback
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of unique lowercase words, and every
 word has the same length L. Exactly one word in the list is
 the secret word.

 In the original interview version, you interact with a
 black-box API:

   matchCount(guess) -> int

 It returns how many positions i satisfy
 guess[i] == secret[i].

 You may call this API at most 10 times, and every guess
 must be a word from the given list.

 In this non-interactive version, implement
 solution(words, secret) and simulate the API inside your
 function. The parameter secret is provided only so the
 judge can verify your strategy. Your function should
 repeatedly make guesses, use the returned match counts to
 eliminate impossible candidates, and return the discovered
 secret word.

 If your strategy does not find the secret within 10
 guesses, return an empty string "".

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - words : a list of unique, equal-length lowercase words
 - secret: the hidden word (one of words), used only for
   simulating matchCount

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The discovered secret word, or "" if not found within the
 allowed number of guesses.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (["acckzz", "ccbazz", "eiowzz", "abcczz"],
            "acckzz")
   Output:  'acckzz'
   Why   :  The secret is already one of the candidates.
            Using match-count feedback, the candidate set
            shrinks until `acckzz` is identified.

 Example 2
   Input :  (["secret"], "secret")
   Output:  'secret'
   Why   :  With only one word in the list, the first
            allowed guess must be the secret.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(words) <= 100
 - 1 <= len(words[i]) <= 10
 - All words are unique, lowercase, and have the same
   length L
 - secret is guaranteed to be one of the words in words
 - Your algorithm may use at most 10 simulated matchCount
   calls
 - Test data is designed so that a correct elimination
   strategy can identify the secret within the limit

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is an interactive-style query-budget problem: the
 10-call cap is the real constraint to respect, not just
 correctness. Watch how each returned count partitions the
 remaining candidate set.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day14-interactive-game-math-misc/01-find-secret-word-match-count.java      (or: java 01-find-secret-word-match-count.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
