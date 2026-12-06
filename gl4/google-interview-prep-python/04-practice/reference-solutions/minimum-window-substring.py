# P004 | Track outstanding required multiplicities. Expand right to meet them, then shrink left until the window ceases to be valid. Each pointer advances at most n times. O(|s|+|t|) time and O(alphabet) auxiliary space (excluding output).
from collections import Counter
def solve(s,t):
    if not t: return ""
    need=Counter(t)
    missing=len(t)
    l=0; best=(len(s)+1,0)
    for r,c in enumerate(s):
        if need[c]>0: missing-=1
        need[c]-=1
        while missing==0:
            if r-l+1<best[0]: best=(r-l+1,l)
            c=s[l]; need[c]+=1
            if need[c]>0: missing+=1
            l+=1
    n,i=best
    return "" if n>len(s) else s[i:i+n]

def brute(s,t):
    need=Counter(t)
    for n in range(len(s)+1):
        for i in range(len(s)-n+1):
            w=s[i:i+n]
            if all(Counter(w)[c]>=v for c,v in need.items()):return w
    return ""

if __name__=="__main__":
    import random
    rng=random.Random(17)
    assert solve("ADOBECODEBANC","ABC")=="BANC"
    assert solve("a","aa")==""
    for _ in range(5000):
        s="".join(rng.choices("abAB",k=rng.randrange(10)))
        t="".join(rng.choices("abAB",k=rng.randrange(5)))
        assert solve(s,t)==brute(s,t),(s,t)
    print("PASS")
