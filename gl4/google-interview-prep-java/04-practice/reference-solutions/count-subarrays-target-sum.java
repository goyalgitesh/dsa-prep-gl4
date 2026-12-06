// P002 | Count only earlier prefixes equal to current prefix minus k. Initialize the zero prefix once, then query before inserting the current prefix to exclude empty subarrays. Signed values forbid a monotone sum window. O(n) expected time, O(n) space; use 64-bit counts and sums.
import java.util.*;
class Main {
static long solve(long[] a,long k){
    Map<Long,Long> f=new HashMap<>();f.put(0L,1L);
    long p=0,ans=0;
    for(long x:a){p+=x;ans+=f.getOrDefault(p-k,0L);f.merge(p,1L,Long::sum);}
    return ans;
}
static long brute(long[] a,long k){
    long ans=0;
    for(int i=0;i<a.length;i++){long s=0;for(int j=i;j<a.length;j++){s+=a[j];if(s==k)ans++;}}
    return ans;
}
public static void main(String[] args){
    Random rng=new Random(17);
    for(int t=0;t<20000;t++){
        long[] a=new long[rng.nextInt(15)];
        for(int i=0;i<a.length;i++)a[i]=rng.nextInt(11)-5;
        int k=rng.nextInt(15)-7;if(solve(a,k)!=brute(a,k))throw new AssertionError();
    }
    if(solve(new long[]{1,1,1},2)!=2||solve(new long[]{1,2,3},3)!=2||
       solve(new long[200000],0)!=20000100000L)throw new AssertionError();
    System.out.println("PASS");
}
}
