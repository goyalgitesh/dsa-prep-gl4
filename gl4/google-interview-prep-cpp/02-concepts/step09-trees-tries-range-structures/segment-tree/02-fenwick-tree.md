# Fenwick tree (BIT): point addition and prefix sums

**Study priority:** Follow-up / extension. [P058](#patterns/P058) · [P001](#patterns/P001)

## Recognize

Dynamic prefix or range sums, frequency/rank queries with known compressed keys.

## Invariant and correctness

Internal node i (1-based) stores the sum over i-lowbit(i)+1 through i inclusive. Update visits covering blocks; prefix query strips the lowest set bit to cover disjoint blocks.

## Reusable approach

Expose 0-based indices; internally add one. Prefix(end) sums [0,end). Range(l,r)=prefix(r)-prefix(l). Fenwick is simpler for sums; segment trees cover arbitrary associative aggregates. Rank search requires nonnegative frequencies.

## Worked dry run

A=[2,1,4]. prefix(3)=7. Add -3 at index 2: A=[2,1,1]. range(1,3)=2. Prefix blocks are disjoint; subtracting excludes the first element.

## Complexity

O(log n) addition/query, O(n) space, O(n log n) build via repeated additions (linear construction possible).

## Edge-case checklist

Never update internal index 0; negative deltas are legal for sums; use wide totals; empty range; upper endpoint n.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```cpp
#include <bits/stdc++.h>
using namespace std;
struct BIT{
    vector<long long> t;
    BIT(int n):t(n+1){}
    void add(int i,long long x){for(++i;i<(int)t.size();i+=i&-i)t[i]+=x;}
    long long prefix(int e){long long s=0;for(;e;e-=e&-e)s+=t[e];return s;}
    long long range(int l,int r){return prefix(r)-prefix(l);}
};
int main(){BIT t(3);t.add(0,2);t.add(1,1);t.add(2,4);assert(t.prefix(3)==7);t.add(2,-3);assert(t.range(1,3)==2);mt19937 g(2);vector<long long>a(17);BIT b(17);for(int i=0;i<3000;i++){int j=g()%17,v=(int)(g()%101)-50;a[j]+=v;b.add(j,v);int e=g()%18;assert(b.prefix(e)==accumulate(a.begin(),a.begin()+e,0LL));}}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/count-of-smaller-numbers-after-self/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Support range addition and point query with a difference BIT; derive the two-BIT formula for range sums.
- Explain your invariant, complexity and boundary tests aloud before moving on.
