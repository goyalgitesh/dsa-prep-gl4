// P015 | For endpoint value x, retain the smallest prefix sum before an occurrence of x; on ties retain the earliest index. Insert the current occurrence before scoring to allow singletons. Compare candidates by descending sum, ascending left, ascending right. O(n) expected time, O(n) space.
#include <bits/stdc++.h>
using namespace std;
using V = vector<long long>;
pair<int,int> solve(const V& a) {
    unordered_map<long long,pair<long long,int>> mins;
    long long p=0, best=LLONG_MIN;
    pair<int,int> ans={-1,-1};
    for(int j=0;j<(int)a.size();++j){
        auto it=mins.find(a[j]);
        if(it==mins.end() || p<it->second.first) mins[a[j]]={p,j};
        auto [low,i]=mins.at(a[j]);
        p+=a[j]; long long score=p-low;
        pair<int,int> q={i,j};
        if(ans.first<0 || score>best || (score==best && q<ans)){
            best=score; ans=q;
        }
    }
    return ans;
}
pair<int,int> brute(const V& a){
    long long best=LLONG_MIN; pair<int,int> ans={-1,-1};
    for(int i=0;i<(int)a.size();++i){
        long long s=0;
        for(int j=i;j<(int)a.size();++j){
            s+=a[j]; if(a[i]==a[j] && (ans.first<0||s>best)){best=s;ans={i,j};}
        }
    }
    return ans;
}
int main(){
    mt19937 rng(17);
    for(int t=0;t<20000;++t){
        V a(rng()%15);for(auto& x:a)x=(int)(rng()%11)-5;
        assert(solve(a)==brute(a));
    }
    assert((solve({2,-1,2})==pair<int,int>{0,2}));
    assert((solve({5,-10,5,5})==pair<int,int>{2,3}));
    cout<<"PASS\n";
}
