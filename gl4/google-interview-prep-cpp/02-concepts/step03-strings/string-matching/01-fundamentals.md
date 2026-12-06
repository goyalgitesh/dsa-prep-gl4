# String matching: KMP and streaming prefixes

**Study priority:** Follow-up / extension. [P023](#patterns/P023) · [P024](#patterns/P024) · [P025](#patterns/P025) · [P108](#patterns/P108)

## Recognize

Exact substring matches, overlapping occurrences, or streaming text where restarting comparison is wasteful.

## Invariant and correctness

j is the length of the longest pattern prefix matching a suffix of the text processed so far. On mismatch fall back to pi[j-1]; the retained suffix is also a prefix. On full match report and fall back again to allow overlap.

## Reusable approach

Build prefix-function pi in O(m). Scan text without moving its index backward. Define empty pattern behavior: this example returns every boundary. Z-algorithm is another linear exact matcher; rolling hash needs collision verification.

## Worked dry run

Text ababa, pattern aba, pi=[0,0,1]. Match at index 0; fall back to j=1. Continue with b,a, match at index 2.

## Complexity

O(n+m+output) time, O(m) auxiliary space excluding matches. Streaming preserves j and the total processed offset.

## Edge-case checklist

Empty pattern; empty text; pattern longer than text; repeated prefix; overlapping matches; character encoding (code units vs Unicode code points). Examples use ASCII.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```cpp
#include <bits/stdc++.h>
using namespace std;
vector<int> matches(string s,string p){
    int n=s.size(),m=p.size();vector<int>ans,pi(m);
    if(!m){for(int i=0;i<=n;i++)ans.push_back(i);return ans;}
    for(int i=1,j=0;i<m;i++){while(j&&p[i]!=p[j])j=pi[j-1];if(p[i]==p[j])j++;pi[i]=j;}
    for(int i=0,j=0;i<n;i++){while(j&&s[i]!=p[j])j=pi[j-1];if(s[i]==p[j])j++;if(j==m){ans.push_back(i-m+1);j=pi[j-1];}}
    return ans;
}
int main(){assert((matches("ababa","aba")==vector<int>{0,2}));mt19937 g(3);for(int k=0;k<5000;k++){string s(g()%20,'a'),p(g()%8,'a');for(char&c:s)c+=g()%2;for(char&c:p)c+=g()%2;vector<int>b;for(int i=0;i+(int)p.size()<=(int)s.size();i++)if(s.compare(i,p.size(),p)==0)b.push_back(i);assert(matches(s,p)==b);}}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Process text in chunks and report absolute match offsets without concatenating the whole text.
- Explain your invariant, complexity and boundary tests aloud before moving on.
