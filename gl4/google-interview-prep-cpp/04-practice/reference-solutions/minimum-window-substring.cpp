// P004 | Track outstanding required multiplicities. Expand right to meet them, then shrink left until the window ceases to be valid. Each pointer advances at most n times. O(|s|+|t|) time and O(alphabet) auxiliary space (excluding output).
#include <bits/stdc++.h>
using namespace std;
string solve(const string& s,const string& t){
    if(t.empty())return "";
    array<int,256> need{};for(unsigned char c:t)++need[c];
    int missing=t.size(),l=0,best=s.size()+1,start=0;
    for(int r=0;r<(int)s.size();++r){
        unsigned char c=s[r];if(need[c]>0)--missing;--need[c];
        while(missing==0){
            if(r-l+1<best){best=r-l+1;start=l;}
            unsigned char d=s[l++];if(++need[d]>0)++missing;
        }
    }
    return best>(int)s.size()?"":s.substr(start,best);
}
string brute(const string& s,const string& t){
    array<int,256> target{};for(unsigned char c:t)++target[c];
    for(int n=0;n<=(int)s.size();++n)for(int i=0;i+n<=(int)s.size();++i){
        array<int,256> f{};for(int j=i;j<i+n;++j)++f[(unsigned char)s[j]];
        bool ok=true;for(int c=0;c<256;++c)if(f[c]<target[c])ok=false;
        if(ok)return s.substr(i,n);
    }
    return "";
}
int main(){
    mt19937 rng(17);string alphabet="abAB";
    for(int t=0;t<5000;++t){
        string s(rng()%10,'a'),p(rng()%5,'a');
        for(char& c:s)c=alphabet[rng()%4];for(char& c:p)c=alphabet[rng()%4];
        assert(solve(s,p)==brute(s,p));
    }
    assert(solve("ADOBECODEBANC","ABC")=="BANC"&&solve("a","aa")=="");
    cout<<"PASS\n";
}
