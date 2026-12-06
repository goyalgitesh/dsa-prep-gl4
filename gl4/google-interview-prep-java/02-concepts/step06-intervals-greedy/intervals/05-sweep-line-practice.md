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
```java
import java.util.*;
class Main{
    static int peak(int[][] a){TreeMap<Integer,Integer>d=new TreeMap<>();for(int[]v:a){if(v[0]>v[1])throw new IllegalArgumentException();if(v[0]<v[1]){d.merge(v[0],1,Integer::sum);d.merge(v[1],-1,Integer::sum);}}int active=0,best=0;for(int v:d.values()){active+=v;best=Math.max(best,active);}return best;}
    public static void main(String[]args){Random g=new Random(7);for(int i=0;i<5000;i++){int[][]a=new int[10][2];for(int[]v:a){int x=g.nextInt(11)-5,y=g.nextInt(11)-5;v[0]=Math.min(x,y);v[1]=Math.max(x,y);}int b=0;for(int t=-5;t<=5;t++){int c=0;for(int[]v:a)if(v[0]<=t&&t<v[1])c++;b=Math.max(b,c);}if(peak(a)!=b)throw new AssertionError();}}
}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/car-pooling/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Return actual room IDs, not just peak count. Use a heap for busy rooms and an ordered pool of free IDs.
- Explain your invariant, complexity and boundary tests aloud before moving on.
