"""Regression tests against actual published original implementations and corrected examples."""
import json,subprocess,sys,tempfile,itertools
from pathlib import Path
root=Path(sys.argv[1]); manifest=json.loads((root/'content-manifest.json').read_text())['files']
def get(slug):
    return next(f for f in manifest if '/prep-cpp/' in f['path'] and f['path'].endswith(slug)) if False else next(f for f in manifest if 'google-interview-prep-cpp/04-practice/problems/' in f['path'] and f['path'].endswith(slug))
def run(slug,driver):
    f=get(slug)
    with tempfile.TemporaryDirectory() as d:
        p=Path(d);(p/'original.hpp').write_bytes((root/f['url']).read_bytes())
        (p/'test.cpp').write_text('#include <bits/stdc++.h>\nusing namespace std;\n#define main original_main\n#include "original.hpp"\n#undef main\n'+driver)
        subprocess.run(['g++','-std=c++17','-O2','-fsanitize=undefined','-fno-sanitize-recover=undefined',str(p/'test.cpp'),'-o',str(p/'test')],check=True,timeout=90)
        subprocess.run([str(p/'test')],check=True,timeout=60)
    print('Original implementation regression passed:',f['path'])
run('01-count-subarrays-target-sum.cpp',r'''
long long oracle(vector<int>& a,int k){
    long long ans=0;
    for(int i=0;i<(int)a.size();i++){long long s=0;for(int j=i;j<(int)a.size();j++){s+=a[j];ans+=(s==k);}}
    return ans;
}
int main(){
    vector<int> zero(200000,0);assert(validSubarrays(zero,0)==20000100000LL);
    vector<int> big{1000000000,1000000000,1000000000,-1000000000,-1000000000,-1000000000};
    assert(validSubarrays(big,0)==oracle(big,0));
    mt19937 rng(314);for(int t=0;t<10000;t++){vector<int> a(rng()%15);for(auto& x:a)x=(int)(rng()%11)-5;int k=(int)(rng()%15)-7;assert(validSubarrays(a,k)==oracle(a,k));}
}
''')
run('02-split-gold-chain-fairly.cpp',r'''
bool oracle(vector<int> a){
    for(int r=0;r<(int)a.size();r++){auto b=a;b.erase(b.begin()+r);long long total=accumulate(b.begin(),b.end(),0LL),p=0;for(int k=0;k+1<(int)b.size();k++){p+=b[k];if(p==total-p)return true;}}
    return false;
}
int main(){
    mt19937 rng(314);for(int t=0;t<30000;t++){vector<int> a(rng()%11);for(int& x:a)x=(int)(rng()%11)-5;assert(splitChain(a)==oracle(a));}
    vector<int> a{1000000000,1000000000,1000000000};assert(splitChain(a));vector<int> z{0,0,0};assert(splitChain(z));
}
''')
run('01-time-based-key-value-store.cpp',r'''
int main(){
    TimeBasedStore s;s.set("a","left",INT_MIN);s.set("a","right",INT_MAX);
    assert(s.getClosest("a",0)=="right");assert(s.getClosest("a",-1)=="left");
    s.set("a","updated",INT_MAX);assert(s.getClosest("a",INT_MAX)=="updated");assert(s.getClosest("missing",0)=="");
    mt19937 rng(314);for(int t=0;t<200;t++){TimeBasedStore store;map<int,string> m;int ts=-100;
    for(int i=0;i<30;i++){ts+=rng()%7;string v=to_string(i);m[ts]=v;store.set("k",v,ts);}
    for(int q=-110;q<120;q++){auto best=min_element(m.begin(),m.end(),[&](auto&a,auto&b){return make_pair(abs((long long)a.first-q),a.first)<make_pair(abs((long long)b.first-q),b.first);});assert(store.getClosest("k",q)==best->second);}
    }
}
''')
def bank(a,t):
    best=0
    for i in range(len(a)):
        bal=t
        for j in range(i,len(a)):
            bal-=a[j]
            if bal<0:break
            best=max(best,j-i+1)
    return best
assert bank([1,-3,5,-2,1],1)==2
assert bank([-2,5,1,3,2,-3,-1,4,1],5)==5
def unlock(c,target,tol=2,m=10):
    return all(min((x-y)%m,(y-x)%m)<=tol for x,y in zip(c,target))
u,b=(0,1,2),(3,4,5)
assert unlock((0,9,4),u) and unlock((1,3,7),b)
assert not (unlock((0,4,5),u) or unlock((0,4,5),b))
assert sum(unlock(c,u) or unlock(c,b) for c in itertools.product(range(10),repeat=3))==242
for f in manifest:
    if 'bank-maximize-customers.' in f['path'] and '/problems/' in f['path']:
        assert '[1, -3, 5, -2, 1]   -> 2' in (root/f['url']).read_text()
    if 'lock-combinations-within-tolerance.' in f['path'] and '/problems/' in f['path']:
        assert 'Expected count: 242.' in (root/f['url']).read_text()
print('Cross-language corrected example checks passed.')
