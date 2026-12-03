/*
============================================================
 2. Part 2: Waitlist APIs - join, delete, and find earliest matching party
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Implement a batch simulator for a restaurant waitlist. Each
 operation is one of:
   ('join', userId, partySize)
   ('delete', userId)
   ('find_first_match', tableSize)

 join adds a new party to the end of the waitlist and returns
 True; if the userId is already active or partySize is not
 positive, return False.

 delete removes that user if present and returns True; otherwise
 return False.

 find_first_match returns the earliest-joined active userId
 whose partySize <= tableSize without removing them, or None if
 no match exists.

 Rejoining after deletion is allowed and counts as a new join
 time. Return a list of results for all operations in order.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A list of operations, each one of the three forms above.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of results for all operations in order (booleans for
 join/delete, a userId or None for find_first_match).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [('join', 'alice', 4), ('join', 'bob', 2),
             ('find_first_match', 2), ('find_first_match', 4)]
   Output:  [True, True, 'bob', 'alice']
   Why   :  For table size 2, only 'bob' fits. For table size 4,
            the earliest fitting party is 'alice'.

 Example 2
   Input :  [('join', 'x', 2), ('delete', 'x'), ('join', 'x', 4),
             ('find_first_match', 3), ('find_first_match', 4)]
   Output:  [True, True, True, None, 'x']
   Why   :  After deletion, 'x' can rejoin as a new entry.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(operations) <= 2 * 10^5
 - 1 <= partySize, tableSize <= 10^9 for valid operations

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The query is "earliest-joined whose size fits" — think about
 what ordering must be preserved alongside fast membership and
 deletion, and how rejoin affects ordering.
============================================================
*/


/*
can use sorted map here and unordered_set for user_id;

unordered_map<user_id,unordered_map<partySize,vector<int> timestamp>> mp;


for join:
  add in map
  if already present (check set for user_id), return false
  if partysize < 0 return false
  else add party:
     waitlist[partySize] = user_id;
  
  delete:
    delete from set
    delete from map

  partySize 

*/

#include <bits/stdc++.h>
using namespace std;

class WaitList {
private:
    // Maps user_id -> {partySize, timestamp}
    // Using a pair instead of a nested map makes it much easier to access!
    unordered_map<string, pair<int, int>> store;
    
    // Maps partySize -> ordered set of {timestamp, user_id}
    // std::map keeps active party sizes perfectly sorted from smallest to largest.
    // std::set keeps timestamps sorted so the earliest user is always at the front.
    map<int, set<pair<int, string>>> partyToUsers;
    
    int current_time = 0;

public:
    bool join(const string& user_id, int partySize) {
        // Fix: Ensure partySize is strictly positive (> 0)
        if (store.count(user_id) || partySize <= 0) return false;

        store[user_id] = {partySize, current_time};
        partyToUsers[partySize].insert({current_time, user_id});
        
        current_time++;
        return true;
    }

    // Fix: Renamed from 'delete' which is a reserved keyword in C++
    bool removeUser(const string& user_id) { 
        if (!store.count(user_id)) return false;

        // Fix: Properly extracting the pair values
        int size = store[user_id].first;
        int time = store[user_id].second;

        partyToUsers[size].erase({time, user_id});
        
        // Optimization: Remove the partySize bucket entirely if it's empty.
        // This speeds up our findFirstMatch loop later.
        if (partyToUsers[size].empty()) {
            partyToUsers.erase(size);
        }

        store.erase(user_id);
        return true;
    }

    string findFirstMatch(int tableSize) {
        int minTime = INT_MAX;
        string bestUser = "";

        // Fix: Iterate over only ACTIVE party sizes, up to the tableSize limit.
        // Because partyToUsers is a std::map, it iterates from smallest size to largest.
        for (auto it = partyToUsers.begin(); it != partyToUsers.end() && it->first <= tableSize; ++it) {
            
            // Because the inner container is a std::set, .begin() is ALWAYS 
            // the user with the smallest timestamp (earliest joined) for this size.
            auto earliestForSize = *(it->second.begin());
            
            if (earliestForSize.first < minTime) {
                minTime = earliestForSize.first;
                bestUser = earliestForSize.second;
            }
        }

        return bestUser; // Returns "" if no match is found, acting as None
    }
};

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
