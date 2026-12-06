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
```java
import java.util.*;
class Main{
    static List<Integer> matches(String s,String p){int n=s.length(),m=p.length();List<Integer>a=new ArrayList<>();int[]pi=new int[m];if(m==0){for(int i=0;i<=n;i++)a.add(i);return a;}for(int i=1,j=0;i<m;i++){while(j>0&&p.charAt(i)!=p.charAt(j))j=pi[j-1];if(p.charAt(i)==p.charAt(j))j++;pi[i]=j;}for(int i=0,j=0;i<n;i++){while(j>0&&s.charAt(i)!=p.charAt(j))j=pi[j-1];if(s.charAt(i)==p.charAt(j))j++;if(j==m){a.add(i-m+1);j=pi[j-1];}}return a;}
    public static void main(String[] args){Random r=new Random(3);for(int k=0;k<5000;k++){StringBuilder s=new StringBuilder(),p=new StringBuilder();int n=r.nextInt(20),m=r.nextInt(8);for(int i=0;i<n;i++)s.append((char)('a'+r.nextInt(2)));for(int i=0;i<m;i++)p.append((char)('a'+r.nextInt(2)));List<Integer>b=new ArrayList<>();for(int i=0;i+m<=n;i++)if(s.substring(i,i+m).equals(p.toString()))b.add(i);if(!matches(s.toString(),p.toString()).equals(b))throw new AssertionError();}}
}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Process text in chunks and report absolute match offsets without concatenating the whole text.
- Explain your invariant, complexity and boundary tests aloud before moving on.
