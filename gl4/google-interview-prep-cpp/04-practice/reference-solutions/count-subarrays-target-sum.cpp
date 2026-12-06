// P002 | Count only earlier prefixes equal to current prefix minus k. Initialize the zero prefix once, then query before inserting the current prefix to exclude empty subarrays. Signed values forbid a monotone sum window. O(n) expected time, O(n) space; use 64-bit counts and sums.
#include <bits/stdc++.h>
using namespace std;
using V=vector<long long>;
long long solve(const V& a,long long k){
    unordered_map<long long,long long> f{{0,1}};
    long long p=0,ans=0;
    for(auto x:a){p+=x;auto it=f.find(p-k);if(it!=f.end())ans+=it->second;++f[p];}
    return ans;
}
long long brute(const V& a,long long k){
    long long ans=0;
    for(int i=0;i<(int)a.size();++i){long long s=0;for(int j=i;j<(int)a.size();++j){s+=a[j];ans+=(s==k);}}
    return ans;
}
int main(){
    mt19937 rng(17);
    for(int t=0;t<20000;++t){
        V a(rng()%15);for(auto& x:a)x=(int)(rng()%11)-5;
        int k=(int)(rng()%15)-7;assert(solve(a,k)==brute(a,k));
    }
    assert(solve({1,1,1},2)==2 && solve({1,2,3},3)==2);
    assert(solve(V(200000,0),0)==20000100000LL);
    cout<<"PASS\n";
}
