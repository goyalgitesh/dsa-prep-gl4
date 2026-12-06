# Sweep line: overlap counts and endpoint semantics

**Study priority:** Must know. [P039](#patterns/P039) · [P041](#patterns/P041) · [P042](#patterns/P042)

## Recognize

Count simultaneous activities, peak demand or coverage changes at endpoints.

## Invariant and correctness

Between consecutive event times the active count is constant. For half-open [s,e), departures at t are removed before arrivals at t; summing all deltas at a coordinate implements that rule.

## Reusable approach

Create +1 at start and -1 at end for nonempty half-open intervals. Sort and group equal coordinates; scan cumulative delta and maximum. Closed intervals require a different tie convention; weighted capacity uses weights instead of ±1. Area union needs active covered length, not just count.

## Worked dry run

[1,3),[3,5),[2,4): grouped changes at 1:+1,2:+1,3:0,4:-1,5:-1. Peak is 2, not 3.

## Complexity

O(n log n) time and O(n) event storage; O(n) scan after sorted events.

## Edge-case checklist

Touching endpoints; zero-duration half-open intervals; identical intervals; negative coordinates; empty input; reject reversed endpoints.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```cpp
#include <bits/stdc++.h>
using namespace std;
int peak(const vector<pair<int,int>>& a){map<int,int>d;for(auto [s,e]:a){if(s>e)throw invalid_argument("reversed");if(s<e){++d[s];--d[e];}}int active=0,best=0;for(auto [t,v]:d){active+=v;best=max(best,active);}return best;}
int main(){assert(peak({{1,3},{3,5},{2,4}})==2);assert(peak({{1,1}})==0);mt19937 g(7);for(int i=0;i<5000;i++){vector<pair<int,int>>a;for(int j=0;j<10;j++){int x=(int)(g()%11)-5,y=(int)(g()%11)-5;a.emplace_back(min(x,y),max(x,y));}int b=0;for(int t=-5;t<=5;t++){int c=0;for(auto [s,e]:a)c+=s<=t&&t<e;b=max(b,c);}assert(peak(a)==b);}}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/car-pooling/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Return actual room IDs, not just peak count. Use a heap for busy rooms and an ordered pool of free IDs.
- Explain your invariant, complexity and boundary tests aloud before moving on.
