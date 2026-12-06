// P065 | Use a min-priority queue over the smallest known maximum CELL height, including the source. Relax with max(cost,height[next]); discard stale heap entries. First popped destination is optimal. This is not the minimum edge-difference problem. O(RC log(RC)) time, O(RC) space on a grid. Assume a nonempty rectangular grid.
import java.util.*;
class Main {
static final int[] DR={1,-1,0,0},DC={0,0,1,-1};
static int solve(int[][] g){
    int r=g.length,c=g[0].length;long[][] d=new long[r][c];
    for(long[] row:d)Arrays.fill(row,Long.MAX_VALUE);
    PriorityQueue<long[]> q=new PriorityQueue<>(Comparator.comparingLong(a->a[0]));
    d[0][0]=g[0][0];q.add(new long[]{d[0][0],0,0});
    while(!q.isEmpty()){
        long[] s=q.remove();long v=s[0];int i=(int)s[1],j=(int)s[2];
        if(v!=d[i][j])continue;if(i==r-1&&j==c-1)return (int)v;
        for(int k=0;k<4;k++){
            int x=i+DR[k],y=j+DC[k];
            if(x>=0&&x<r&&y>=0&&y<c){long w=Math.max(v,g[x][y]);if(w<d[x][y]){d[x][y]=w;q.add(new long[]{w,x,y});}}
        }
    }
    throw new AssertionError();
}
static int brute(int[][] g){
    int r=g.length,c=g[0].length;TreeSet<Integer> hs=new TreeSet<>();
    for(int[] row:g)for(int v:row)hs.add(v);
    for(int h:hs){
        if(g[0][0]>h)continue;
        boolean[][] seen=new boolean[r][c];ArrayDeque<int[]> q=new ArrayDeque<>();
        q.add(new int[]{0,0});seen[0][0]=true;
        while(!q.isEmpty()){
            int[] u=q.remove();int i=u[0],j=u[1];if(i==r-1&&j==c-1)return h;
            for(int k=0;k<4;k++){int x=i+DR[k],y=j+DC[k];if(x>=0&&x<r&&y>=0&&y<c&&!seen[x][y]&&g[x][y]<=h){seen[x][y]=true;q.add(new int[]{x,y});}}
        }
    }
    throw new AssertionError();
}
public static void main(String[] args){
    Random rng=new Random(17);if(solve(new int[][]{{-7}})!=-7)throw new AssertionError();
    for(int t=0;t<3000;t++){
        int r=1+rng.nextInt(5),c=1+rng.nextInt(5);
        List<Integer> a=new ArrayList<>();for(int i=-100;i<100;i++)a.add(i);Collections.shuffle(a,rng);
        int[][] g=new int[r][c];for(int i=0;i<r;i++)for(int j=0;j<c;j++)g[i][j]=a.get(i*c+j);
        if(solve(g)!=brute(g))throw new AssertionError();
    }
    System.out.println("PASS");
}
}
