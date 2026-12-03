/*
============================================================
 3. Compute Turnstile Crossing Times
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium / Hard  (simulation with priority + time jumping)
 Day 6 — Design Data Structures

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n people waiting to use a single-door turnstile. Person i
 arrives at time[i] and wants to use the turnstile in direction[i], where
 0 means enter and 1 means exit. The arrays are ordered by nondecreasing
 arrival time, and each index represents a distinct person.

 At each integer time unit, at most one person can use the turnstile. A
 person is considered waiting if they have arrived and have not used the
 turnstile yet.

 When multiple people are waiting at the same time, choose who goes next
 using these rules:
   - If the turnstile was used in the previous time unit, then people
     going in the same direction as the previous user have priority.
   - If the turnstile was not used in the previous time unit, then
     exiting people have priority.
   - If multiple waiting people have the same priority, the person with
     the smaller index goes first.

 Return an array answer of length n, where answer[i] is the time when
 person i uses the turnstile.

 Your solution should run in O(n) time by jumping the current time
 forward whenever nobody is waiting, instead of simulating every time
 unit across idle gaps.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 time      : list of nondecreasing arrival times
 direction : list of 0 (enter) / 1 (exit)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list answer of length n.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  time = [0,0,1,5], direction = [0,1,1,0]
   Output:  [2,0,1,5]
   Why   :  At t=0 the turnstile was idle, so exiting person 1 goes first.
            At t=1 person 2 also wants to exit and keeps priority. Person
            0 enters at t=2, and after an idle gap person 3 enters at t=5.

 Example 2
   Input :  time = [0,0,0], direction = [0,1,0]
   Output:  [1,0,2]
   Why   :  All arrive at t=0. Because the turnstile was idle, exiting
            person 1 goes first at t=0. Then persons 0 and 2 enter in
            increasing index order.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= n == len(time) == len(direction) <= 2 * 10^5
 - 0 <= time[i] <= 10^9
 - direction[i] is either 0 or 1
 - time is sorted in nondecreasing order

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The O(n) requirement is the trap: never loop minute-by-minute across
 idle gaps. Track the "previous use" state and jump time forward to the
 next arrival when no one waits.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day6-design-data-structures/03-compute-turnstile-crossing-times.java      (or: java 03-compute-turnstile-crossing-times.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
