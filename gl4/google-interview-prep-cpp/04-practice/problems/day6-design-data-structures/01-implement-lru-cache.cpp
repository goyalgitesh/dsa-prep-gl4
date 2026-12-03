/*
============================================================
 1. Implement an LRU Cache
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (O(1) design — a must-know)
 Day 6 — Design Data Structures

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design and simulate a key-value cache with a fixed capacity using Least
 Recently Used (LRU) eviction. The cache stores integer keys and values
 and must support two operations:
   get(key)        : returns the value for the key if it exists, else -1.
   put(key, value) : inserts or updates a key.

 Whenever a key is accessed by get or inserted/updated by put, it becomes
 the most recently used key. If a new key is inserted when the cache is
 already full, evict the least recently used key first.

 Both operations should run in O(1) average time.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Construct with a capacity, then process a list of operations. Each get
 returns a value (or -1); each put returns None.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  capacity = 2,
            [("put",1,1),("put",2,2),("get",1),("put",3,3),("get",2),
             ("put",4,4),("get",1),("get",3),("get",4)]
   Output:  [None, None, 1, None, -1, None, -1, 3, 4]
   Why   :  After inserting 1 and 2, get(1) makes key 1 most recent.
            Putting 3 evicts key 2. Putting 4 later evicts key 1. Final
            gets return -1, 3, and 4.

 Example 2
   Input :  capacity = 1,
            [("put",2,1),("get",2),("put",2,2),("get",2),("put",3,3),
             ("get",2),("get",3)]
   Output:  [None, 1, None, 2, None, -1, 3]
   Why   :  With capacity 1, updating key 2 changes its value to 2.
            Inserting key 3 then evicts key 2.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The O(1) requirement on BOTH operations dictates the structure. Decide
 what gives O(1) lookup and what gives O(1) recency reordering, and how
 they reference each other.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your LRUCache class, implement, and test below.

class Cache {
private:
int capacity;
list<pair<int,int>> lru;
unordered_map<int,list<pair<int,int>>::iterator> lookups;

public: 

  Cache(int cap) {
    capacity = cap;
  }

  void put(int key, int value) {

    if (lookups.count(key)) {
            auto it = lookups[key];
            it->second = value; // Update the value
            lru.splice(lru.begin(), lru, it); // Move to front
            return; // We are done!
      }
      
    if(lru.size() == capacity) {
      auto leastUsed = lru.back();
      int leastkey = leastUsed.first;
      lookups.erase(leastkey); // evict least used key from map
      lru.pop_back(); // evict least used {key,value} from list
    }

      lru.push_front({key,value});
      lookups[key] = lru.begin();

  } 


  int get(int key) {
    if(!lookups.count(key)) return -1;

    auto it = lookups[key];
    auto value = it->second;
    
    lru.splice(lru.begin(),lru,it); 
    /*
    true magic of C++ std::list::splice. When you use splice, 
    C++ unlinks the node from its current position and links it to the front of the list. 
    It does not destroy or recreate the node in memory.
    Because the physical node in memory never moved or changed its address, 
    the iterator inside your map is still 100% valid. 
    It is still pointing to the exact same node, which just happens to be at the front of the list now.

    By using splice, you avoid destroying the node, which means you never have to update the map!
    */

    return value;
  }


};



int main() {
    return 0;
}
