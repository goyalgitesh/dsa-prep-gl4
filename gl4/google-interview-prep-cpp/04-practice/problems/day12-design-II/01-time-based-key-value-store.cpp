/*
============================================================
 1. Part 2: Time-Based Key-Value Store with Closest Timestamp Queries
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Process a sequence of operations for a time-based key-value
 store. Each operation is either ['set', key, value, timestamp]
 or ['getClosest', key, timestamp].

 For every getClosest operation, return the stored value whose
 timestamp is closest to the query timestamp. If two timestamps
 are equally close, choose the value with the smaller timestamp.
 If the key does not exist, return an empty string "".

 Timestamps for the same key are given in non-decreasing order.
 If the same key is set multiple times at the same timestamp,
 the latest value replaces the earlier one.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A sequence of operations, each one of:
   ['set', key, value, timestamp]
   ['getClosest', key, timestamp]

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of the values returned by each getClosest operation,
 in order.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [['set', 'foo', 'x', 5], ['set', 'foo', 'y', 10],
             ['set', 'foo', 'z', 15], ['getClosest', 'foo', 11],
             ['getClosest', 'foo', 14], ['getClosest', 'foo', 12]]
   Output:  ['y', 'z', 'y']
   Why   :  For 11, timestamp 10 is closest. For 14, timestamp 15
            is closest. For 12, timestamp 10 is closer than 15.

 Example 2
   Input :  [['set', 'a', 'one', 1], ['set', 'a', 'two', 3],
             ['set', 'b', 'bee', 2], ['getClosest', 'a', 2],
             ['getClosest', 'a', 4], ['getClosest', 'b', 10],
             ['getClosest', 'c', 5]]
   Output:  ['one', 'two', 'bee', '']
   Why   :  For key 'a' at time 2, timestamps 1 and 3 are equally
            close, so choose the smaller timestamp 1. Key 'c' does
            not exist, so return an empty string.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= number of operations <= 2 * 10^5
 - Keys and values are strings
 - Timestamps fit in a 32-bit signed integer range
 - For the same key, set operations arrive in non-decreasing
   timestamp order

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Mind the exact tie-break rule and the boundary cases where the
 query falls before the first or after the last stored timestamp.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

class TimeBasedStore {
private:
unordered_map<string,vector<pair<int,string>>> store;

public:

void set(string key, string value, int timestamp) {

  auto &history = store[key];

  if(!history.empty() && history.back().first == timestamp) {
    history.back().second = value;
  }
  else {
    store[key].push_back({timestamp,value});
  }


}

string getClosest(string key, int timestamp) {
  if(!store.count(key)) return ""; // key doesn't exist

  auto &history = store[key];

  int low = 0;
  int high = history.size()-1;
  string closestValue = "";

  auto it = lower_bound(history.begin(),history.end(),
  make_pair(timestamp,""),[](const auto &a, const auto &b) {
    return a.first < b.first; 
  });

  if(it == history.end()) { // bigger than all timestamps
    return history.back().second;

  }

  else if(it == history.begin()) {
    return history.front().second;
  }

  else {
    auto prev_it = it-1;

    long long diff_right = (long long)it->first - timestamp;
    long long diff_left = (long long)timestamp - prev_it->first;

    if(diff_left <= diff_right) {
      return prev_it->second;
    }
    else {
      return it->second;
    }

  }


  return closestValue;

}



};

int main() {
    return 0;
}
