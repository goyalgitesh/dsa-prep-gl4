#include <bits/stdc++.h>
using namespace std;


vector<int> buildPrefix(vector<int> &nums) {
    int n = nums.size();
    vector<int> prefix(n,0);
    for(int i=0; i<nums.size(); i++) {
        prefix[i+1] = prefix[i] + nums[i];
    }

    return prefix;
}


int main() {


    return 0;
}