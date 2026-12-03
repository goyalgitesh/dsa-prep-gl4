/*
============================================================
 1. Compute Minimum Number of Rooms Needed
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of meetings, where each meeting is represented as
 [start, end]. A single room can host only one meeting at a time.
 Meetings are treated as half-open intervals [start, end), so a meeting
 ending at time t does not conflict with another meeting starting at t.

 Return the minimum number of rooms required to host all meetings. If
 start == end, the meeting occupies no time and does not require a room.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 meetings : list of [start, end] pairs

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum number of rooms.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[0,30],[5,10],[15,20]]
   Output:  2
   Why   :  [0,30] overlaps with both [5,10] and [15,20], so at most 2
            rooms are needed at the same time.

 Example 2
   Input :  [[7,10],[2,4],[4,7],[10,12]]
   Output:  1
   Why   :  These meetings only touch at endpoints, so one room suffices.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= n <= 200000
 - 0 <= start <= end <= 10^9
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.


class Solution {
  public:

  int minMeetingRooms(vector<vector<int>> &meetings) {
    int n = meetings.size();
    map<int,int> meetingsCount;

    for(auto &meeting : meetings) {
      int start = meeting[0];
      int end = meeting[1];
      meetingsCount[start]++;
      meetingsCount[end]--;
    }

    int minRooms = 0;
    int count = 0;
    for(auto &it : meetingsCount) {
      count += it.second;
      minRooms = max(minRooms,count);
    }

    return minRooms;
  }

};

/*
IMPROVED VERSION

class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& meetings) {
        if (meetings.empty()) return 0;

        int n = meetings.size();
        vector<int> starts(n);
        vector<int> ends(n);

        // Separate the start and end times
        for (int i = 0; i < n; i++) {
            starts[i] = meetings[i][0];
            ends[i] = meetings[i][1];
        }

        // Sort both arrays independently
        sort(starts.begin(), starts.end());
        sort(ends.begin(), ends.end());

        int minRooms = 0;
        int activeMeetings = 0;
        int startIndex = 0, endIndex = 0;

        // Two pointers to sweep through the timeline
        while (startIndex < n) {
            // If a meeting starts before the earliest ending meeting, we need a room
            if (starts[startIndex] < ends[endIndex]) {
                activeMeetings++;
                minRooms = max(minRooms, activeMeetings);
                startIndex++;
            } 
            // Otherwise, a meeting has ended, so a room frees up
            else {
                activeMeetings--;
                endIndex++;
            }
        }

        return minRooms;
    }
};


*/


int main() {
    return 0;
}
