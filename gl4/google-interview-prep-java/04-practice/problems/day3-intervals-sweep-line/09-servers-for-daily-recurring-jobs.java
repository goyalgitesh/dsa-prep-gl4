/*
============================================================
 4. Compute servers needed for daily recurring jobs
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (Technical Screen)
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You operate a cluster of identical servers that run
 recurring daily jobs. For a single day, you are given a list
 of job execution intervals. Each interval has:
   - job_id (string or integer),
   - start_time (timestamp within that day),
   - end_time (timestamp within that day), with
     start_time < end_time.

 Interpret each interval as a half-open time range
 [start_time, end_time) during which that job must be running
 on some server on that day.

 Rules and constraints:
   - Each physical server can execute at most one job at a
     time.
   - However, if multiple intervals in the input correspond
     to the same job_id, they may overlap in time on the same
     server (they are considered parts or retries of the same
     job and do not consume extra capacity).
   - If a job's true execution would extend past midnight
     into the next day, it is conceptually truncated at the
     end of the current day for scheduling purposes; for each
     day you only see the portion that falls within that
     day's 24-hour window.

 Tasks:
   1. Given all job intervals for a single day (potentially
      with repeated job_ids and overlapping intervals),
      compute the minimum number of servers required to
      schedule all the jobs under the above rules.
   2. Describe the time and space complexity of your
      algorithm in terms of the number of intervals m.

 Follow-up:
   Some rare jobs are extremely long-running and conceptually
   span multiple days without restart. For such a multi-day
   job, you decide to reserve a dedicated server that is not
   shared with any other jobs, but which may still handle
   different intervals of that same job_id. Explain how you
   would extend or adapt your solution to:
   - Detect which jobs require a dedicated server based on
     their multi-day duration or configuration.
   - Account for these dedicated servers when computing the
     total number of servers needed for the system.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - A list of intervals, each (job_id, start_time, end_time)
   for a single day.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - The minimum number of servers required for that day.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Each interval is half-open [start_time, end_time) with
   start_time < end_time.
 - Intervals sharing the same job_id may overlap on a single
   server without consuming extra capacity.
 - Express complexity in terms of m, the number of intervals.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is interval-based capacity planning, but with a twist:
 same-job_id intervals do not count as overlapping. Think
 about what "concurrent usage" means once you group by
 job_id, and watch the day-boundary truncation detail.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day3-intervals-sweep-line/09-servers-for-daily-recurring-jobs.java      (or: java 09-servers-for-daily-recurring-jobs.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
