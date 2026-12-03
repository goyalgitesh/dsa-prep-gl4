#include <bits/stdc++.h>
using namespace std;


class LRU {
private:
int cap;
list<pair<int,int>> dll;
unordered_map<int,list<pair<int,int>>::iterator> cache;

public:
LRU(int capacity) {
    cap = capacity;
}

int get(int key) {
    if (!cache.count(key)) return -1;

    auto it = cache[key];
    int value = it->second;
    dll.splice(dll.begin(),dll, it);
    return value;
}

void put(int key, int value) {
    if(cache.count(key)) {
        auto it = cache[key];
        it->second = value;
        dll.splice(dll.begin(),dll,it);
        return;
    }

    if(cap == cache.size()) {
        int key = dll.back().first;
        cache.erase(key);
        dll.pop_back();
    }

    dll.push_front({key,value});
    cache[key] = dll.begin();

}

};



int main() {




}