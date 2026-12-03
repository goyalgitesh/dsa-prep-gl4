/*
============================================================
 7. Design a logger that returns top-K messages
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design an in-memory logging component that supports recording
 log events and querying the top K most frequent messages.

 Each log event has:
   - timestamp (integer seconds)
   - message (string)

 Implement the following operations:
   1. log(timestamp, message): record a new log event.
   2. topK(startTime, endTime, k) -> List[str]: return up to k
      messages with the highest frequency among events with
      startTime <= timestamp <= endTime.
      - If there is a tie in frequency, break ties by
        lexicographically smaller message first (or state and
        apply a consistent tie-break rule).
      - If there are fewer than k distinct messages in the
        interval, return all of them.

 Requirements:
   - You may assume timestamps are non-decreasing across calls to
     log.
   - Use a heap in your approach for extracting the top K.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A sequence of log(timestamp, message) calls and
 topK(startTime, endTime, k) queries.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 For each topK query, a list of up to k messages ordered by the
 described frequency / tie-break rule.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Logs  :  log(1, "A"), log(2, "B"), log(3, "A"), log(10, "C")
   Query :  topK(1, 3, 2)
   Output:  ["A", "B"]
   Why   :  A appears 2 times, B appears 1 time.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Up to 2 * 10^5 total log() calls
 - Up to 2 * 10^5 total queries
 - k can be up to the number of distinct messages in the queried
   interval

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The tie-break (lexicographically smaller first) must interact
 correctly with the heap ordering; mind queries over arbitrary
 [startTime, endTime] windows rather than just recent events.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day12-design-II/07-logger-top-k-messages.java      (or: java 07-logger-top-k-messages.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
