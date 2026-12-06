// P065 | Use a min-priority queue over the smallest known maximum CELL height, including the source. Relax with max(cost,height[next]); discard stale heap entries. First popped destination is optimal. This is not the minimum edge-difference problem. O(RC log(RC)) time, O(RC) space on a grid. Assume a nonempty rectangular grid.
#include <bits/stdc++.h>
using namespace std;
using G=vector<vector<int>>;
const int dr[]={1,-1,0,0},dc[]={0,0,1,-1};
int solve(const G& g){
    int r=g.size(),c=g[0].size();
    vector<vector<long long>> d(r,vector<long long>(c,LLONG_MAX));
    using S=tuple<long long,int,int>;
    priority_queue<S,vector<S>,greater<S>> q;
    d[0][0]=g[0][0];q.emplace(d[0][0],0,0);
    while(!q.empty()){
        auto [v,i,j]=q.top();q.pop();
        if(v!=d[i][j])continue;if(i==r-1&&j==c-1)return v;
        for(int k=0;k<4;++k){
            int x=i+dr[k],y=j+dc[k];
            if(x>=0&&x<r&&y>=0&&y<c){
                long long w=max(v,(long long)g[x][y]);
                if(w<d[x][y]){d[x][y]=w;q.emplace(w,x,y);}
            }
        }
    }
    throw logic_error("unreachable");
}
int brute(const G& g){
    int r=g.size(),c=g[0].size();set<int> hs;
    for(auto& row:g)for(int x:row)hs.insert(x);
    for(int h:hs){
        if(g[0][0]>h)continue;
        vector<vector<bool>> seen(r,vector<bool>(c));
        queue<pair<int,int>> q;q.emplace(0,0);seen[0][0]=true;
        while(!q.empty()){
            auto [i,j]=q.front();q.pop();if(i==r-1&&j==c-1)return h;
            for(int k=0;k<4;++k){int x=i+dr[k],y=j+dc[k];if(x>=0&&x<r&&y>=0&&y<c&&!seen[x][y]&&g[x][y]<=h){seen[x][y]=true;q.emplace(x,y);}}
        }
    }
    throw logic_error("unreachable");
}
int main(){
    mt19937 rng(17);assert(solve({{-7}})==-7);
    for(int t=0;t<3000;++t){
        int r=1+rng()%5,c=1+rng()%5;vector<int> a(200);iota(a.begin(),a.end(),-100);shuffle(a.begin(),a.end(),rng);
        G g(r,vector<int>(c));for(int i=0;i<r;++i)for(int j=0;j<c;++j)g[i][j]=a[i*c+j];
        assert(solve(g)==brute(g));
    }
    cout<<"PASS\n";
}
