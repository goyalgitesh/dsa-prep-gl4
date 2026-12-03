/*
============================================================
 5. Find Top / Bottom-K Words in List or Stream
============================================================
 Source     : Google — Software Engineer (L4)  [Technical Screen]
 Difficulty : Medium / Design
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given words (strings) either as a finite list or as an unbounded
 stream.

 1) LIST VERSION:
    Given an array words and an integer k, return:
      - the k most frequent distinct words, and
      - the k least frequent distinct words.
    Specify how you break ties (e.g. lexicographically, or any order).

 2) STREAM VERSION (online):
    Design a data structure that supports:
      - ingest(word)  : process the next word in the stream
      - topK(k)       : return the k most frequent distinct words so far
      - bottomK(k)    : return the k least frequent distinct words so far
    Discuss time/space complexity and how to implement efficiently.

 3) VARIANT (discuss/design):
    Extend the stream design to support returning the first k and/or
    last k words that are currently non-repeating (frequency exactly 1)
    according to stream arrival order.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 List version : (words, k) -> (topK list, bottomK list)
 Stream version: ingest(word); topK(k); bottomK(k)

 ---------------------------------------------------------
 EXAMPLE (construct your own to validate)
 ---------------------------------------------------------
 words = ["a","b","a","c","b","a"], k = 1
   frequencies: a=3, b=2, c=1
   topK(1)    -> ["a"]
   bottomK(1) -> ["c"]

 ---------------------------------------------------------
 EXPECTATIONS
 ---------------------------------------------------------
 - Clearly state tie-breaking.
 - Discuss complexity for each operation in both versions.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day2-subarrays-hashing-topk/05-top-bottom-k-words.java      (or: java 05-top-bottom-k-words.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
