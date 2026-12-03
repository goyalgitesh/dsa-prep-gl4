/*
============================================================
 3. Merge Two Overlapping Screenshots
============================================================
 Source     : Google — Onsite (full discussion in experience set)
 Difficulty : Medium/Hard
 Day 15 — Gap Fillers (NEW tool: Z-algorithm / prefix-function matching)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You screenshot a blog twice because it doesn't fit on one screen. The two
 screenshots may share overlapping content (the bottom of screenshot 1 is
 the same as the top of screenshot 2). Remove the overlap and return the
 merged document.

 Each screenshot is a vector<string> (rows). Both have the same dimensions:
   screenshot1.size() == screenshot2.size()
   every row has equal width.

 vector<string> mergeScreenshots(vector<string>& s1, vector<string>& s2);

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 s1 = [AAA, BBB, CCC]   s2 = [BBB, CCC, DDD]
   -> [AAA, BBB, CCC, DDD]      (suffix BBB,CCC of s1 == prefix of s2)

 s1 = [AAA, BBB]        s2 = [CCC, DDD]
   -> [AAA, BBB, CCC, DDD]      (no overlap)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - n = number of rows, m = row width.
 - A naive "try every overlap length and compare" is O(n^2 * m).
 - Target: O(n * m).

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 This reduces to: find the longest SUFFIX of s1 that is also a PREFIX of
 s2 (compared row by row). That is exactly the "border" question that
 string-matching automata answer in linear time. Flatten rows into tokens,
 then run the prefix-function (KMP failure) or Z-algorithm on
 (s2 + separator + s1) and read off the largest border that is a whole
 number of rows. Mind the row-width multiple when converting char index
 back to a row count.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day15-gap-fillers/03-merge-overlapping-screenshots.java      (or: java 03-merge-overlapping-screenshots.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
