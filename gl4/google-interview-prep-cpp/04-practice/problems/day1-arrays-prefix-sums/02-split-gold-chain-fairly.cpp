/*
============================================================
 2. Split a Gold Chain Fairly  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array weights representing the weights of
 consecutive links in a gold chain. Remove exactly one link, reconnect
 the remaining links without changing their relative order, and then cut
 the new chain once so that it becomes two non-empty contiguous parts.

 Return True if there exists some removed index r and cut index k in the
 new array such that the two parts have the same total weight.
 Otherwise, return False.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 weights : list of integers (may be negative)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [1, 2, 1]
   Output:  True
   Why   :  Remove index 1 to get [1, 1]. Cutting after k = 0 gives two
            parts with sums 1 and 1.

 Example 2
   Input :  [1, 3, 2, 2]
   Output:  False
   Why   : 
   

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(weights) <= 2000
 - -10^9 <= weights[i] <= 10^9
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

/*

[1,2,1]
  -> [1,3,4] , [4,3,1]


[1,2,3,5]
  -> [1,3,6,11] , [11,10,8,5]


[1,3,2,2]
 -> [1,4,6,8] [8,7,4,2]


totalSum = 8
halfSum = 4

i=3
curr_sum = 4
  j=4
  remainingSum = 2

*/



bool splitChain(vector<int> &links) {
  int n = links.size();
  int total = accumulate(links.begin(),links.end(),0);

  if(n < 3) return false;

  unordered_map<int,int> leftFreq;
  unordered_map<int,int> rightFreq;

  for(auto &x : links) {
    rightFreq[x]++;
  }

  int left_sum = 0;
  for(int cut=0; cut < n-1; cut++) {
    int wt = links[cut];
    rightFreq[wt]--;
    if(rightFreq[wt] == 0) rightFreq.erase(wt);
    left_sum += wt;
    int right_sum =  total - left_sum;

    if(left_sum > right_sum) {
      int need = left_sum - right_sum;
      if(leftFreq.count(need)) return true;
    }

    else if(right_sum > left_sum) {
       int need = right_sum - left_sum;
      if(rightFreq.count(need)) return true;
    }

    leftFreq[wt]++;
  }

  return false;

}

int main() {
    return 0;
}
