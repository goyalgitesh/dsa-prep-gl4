/* Real recorded traces + opt-in external execution. */
(function(){
'use strict';
const E=window.AlgoPathExtras;if(!E)return;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const langs={cpp:'cpp',java:'java',python:'311'};
const ids=new Set('arrays prefix-sum two-pointers sliding-window variable-window minimum-window-substring count-subarrays-target-sum hash-design matrix linked-lists floyd-cycle references stack monotonic-stack binary-search intervals heaps heap-sift backtracking trees tries segment-tree bfs dfs shortest-path union-find linear-dp grid-dp knapsack bit-manipulation math-bits z-algorithm greedy'.split(' '));
const samples={
cpp:{
'Pointers, aliases and dereferencing':'#include <iostream>\nint main() {\n    int x = 42;\n    int* p = &x;\n    int& alias = x;\n    *p = 99;\n    alias += 1;\n    int* q = p;\n    *q = 7;\n    std::cout << x;\n}',
'Linked list reversal':'#include <iostream>\nstruct Node { int val; Node* next; };\nint main() {\n    Node* head = new Node{1,new Node{2,new Node{3,nullptr}}};\n    Node* prev=nullptr;\n    Node* cur=head;\n    while(cur) {\n        Node* next=cur->next;\n        cur->next=prev;\n        prev=cur;\n        cur=next;\n    }\n    head=prev;\n    while(head) {\n        Node* next=head->next;\n        std::cout<<head->val<<" ";\n        delete head;\n        head=next;\n    }\n}',
'Stack array and heap allocation':'#include <iostream>\nint main(){\n    int a[3]={2,4,6};\n    int* p=new int[3]{1,3,5};\n    int* q=&a[1];\n    *q=9;\n    p[1]=*q;\n    std::cout<<a[1]<<" "<<p[1];\n    delete[] p;\n    p=nullptr;\n}',
'Tree recursion':'#include <iostream>\nstruct Node{int val;Node* left;Node* right;};\nvoid inorder(Node* n){\n    if(!n)return;\n    inorder(n->left);\n    std::cout<<n->val<<" ";\n    inorder(n->right);\n}\nint main(){\n    Node a{1,nullptr,nullptr},b{3,nullptr,nullptr};\n    Node root{2,&a,&b};\n    inorder(&root);\n}',
'Binary heap sift up':'#include <iostream>\n#include <algorithm>\nint main(){\n    int heap[4]={4,7,9,2};\n    int i=3;\n    while(i>0){\n        int parent=(i-1)/2;\n        if(heap[parent]<=heap[i])break;\n        std::swap(heap[parent],heap[i]);\n        i=parent;\n    }\n    std::cout<<heap[0];\n}',
'Matrix transpose':'#include <iostream>\nint main(){\n    int a[2][3]={{1,2,3},{4,5,6}};\n    int out[3][2]={};\n    for(int r=0;r<2;r++)\n        for(int c=0;c<3;c++)\n            out[c][r]=a[r][c];\n    std::cout<<out[2][1];\n}',
'Graph BFS':'#include <iostream>\n#include <queue>\nint main(){\n    int g[4][4]={{0,1,1,0},{1,0,0,1},{1,0,0,1},{0,1,1,0}};\n    bool seen[4]={true,false,false,false};\n    std::queue<int> q;\n    q.push(0);\n    while(!q.empty()){\n        int u=q.front();q.pop();\n        std::cout<<u<<" ";\n        for(int v=0;v<4;v++)if(g[u][v]&&!seen[v]){\n            seen[v]=true;q.push(v);\n        }\n    }\n}'},
java:{
'Array references and aliasing':'public class Demo {\n    public static void main(String[] args){\n        int[] a={1,2,3};\n        int[] b=a;\n        b[0]=99;\n        int[] c=a.clone();\n        c[0]=7;\n        System.out.println(a[0]);\n    }\n}',
'Linked list reversal':'public class Demo {\n    static class Node {\n        int val; Node next;\n        Node(int v,Node n){val=v;next=n;}\n    }\n    public static void main(String[] args){\n        Node head=new Node(1,new Node(2,new Node(3,null)));\n        Node prev=null,cur=head;\n        while(cur!=null){\n            Node next=cur.next;\n            cur.next=prev;\n            prev=cur;\n            cur=next;\n        }\n        head=prev;\n        System.out.println(head.val);\n    }\n}',
'Tree recursion':'public class Demo {\n    static class Node {\n        int val; Node left,right;\n        Node(int v,Node l,Node r){val=v;left=l;right=r;}\n    }\n    static void inorder(Node n){\n        if(n==null)return;\n        inorder(n.left);\n        System.out.println(n.val);\n        inorder(n.right);\n    }\n    public static void main(String[] args){\n        Node root=new Node(2,new Node(1,null,null),new Node(3,null,null));\n        inorder(root);\n    }\n}',
'Matrix transpose':'public class Demo {\n    public static void main(String[] args){\n        int[][] a={{1,2,3},{4,5,6}};\n        int[][] out=new int[3][2];\n        for(int r=0;r<2;r++)\n            for(int c=0;c<3;c++)out[c][r]=a[r][c];\n        System.out.println(out[2][1]);\n    }\n}',
'Binary heap sift up':'public class Demo {\n    public static void main(String[] args){\n        int[] heap={4,7,9,2};\n        int i=3;\n        while(i>0){\n            int p=(i-1)/2;\n            if(heap[p]<=heap[i])break;\n            int tmp=heap[p];heap[p]=heap[i];heap[i]=tmp;\n            i=p;\n        }\n        System.out.println(heap[0]);\n    }\n}',
'Graph BFS':'public class Demo {\n    public static void main(String[] args){\n        int[][] g={{0,1,1,0},{1,0,0,1},{1,0,0,1},{0,1,1,0}};\n        boolean[] seen=new boolean[4];\n        int[] queue=new int[4];int front=0,back=0;\n        seen[0]=true;queue[back++]=0;\n        while(front<back){\n            int u=queue[front++];\n            for(int v=0;v<4;v++)if(g[u][v]==1&&!seen[v]){\n                seen[v]=true;queue[back++]=v;\n            }\n        }\n    }\n}'},
python:{'References and mutation':'a = [1, 2]\nb = a\nb[0] = 99\nc = a.copy()\nc.append(3)\nprint(a,b,c)'}
};
let draft=null,wanted=null,cache=null;
function liveURL(code,lang,input=[],embed=false){
if(!langs[lang]||!code.trim())throw Error('Select a language and enter a complete program.');
const u='https://pythontutor.com/'+(embed?'iframe-embed.html':'visualize.html')+'?via=ai#code='+encodeURIComponent(code)+'&mode=display&py='+langs[lang]+'&curInstr=0&rawInputLstJSON='+encodeURIComponent(JSON.stringify(input))+'&textReferences=false';
if(code.length>2000||u.length>5600)throw Error('Snippet exceeds the external visualizer link limit. Shorten it or copy the code into the external editor.');
return u
}
function openRecorded(id){wanted=id;draft=null;location.hash='debugger'}
function openCode(code,lang){draft={code,lang};wanted=null;location.hash='debugger'}
const prevHighlight=E.highlight;
E.highlight=function(body,path){
const originals=[...body.querySelectorAll('pre')].filter(p=>!p.closest('.ap-code')&&!p.closest('.ap-lab')).map(p=>{const c=p.querySelector('code')||p;return {p,code:c.textContent,lang:E.language(c,path,c.textContent)}});
prevHighlight(body,path);
for(const x of originals){if(!langs[x.lang])continue;const h=x.p.closest('.ap-code')?.querySelector('.ap-code-head');if(!h||h.querySelector('[data-debug-code]'))continue;const b=document.createElement('button');b.type='button';b.dataset.debugCode='1';b.textContent='Debug code';b.onclick=()=>openCode(x.code,x.lang);h.append(b)}
};
const prevMount=E.mount;E.mount=function(host,options,preferred){prevMount(host,options,preferred);const s=host.querySelector('.ap-lab-header select');if(!s||host.querySelector('.ap-open-debug'))return;const b=document.createElement('button');b.type='button';b.className='btn ap-open-debug';const refresh=()=>b.textContent=ids.has(s.value)?'Related line-by-line code trace →':'Explore Visual Debugger →';refresh();s.addEventListener('change',refresh);b.onclick=()=>{wanted=ids.has(s.value)?s.value:null;draft=null;location.hash='debugger'};host.append(b)};
const fmt=v=>v?.ref?'↗ '+v.ref:v?.value===null?'None':typeof v?.value==='string'?JSON.stringify(v.value):String(v?.value);
function value(v,prev){const cls=prev!==undefined&&JSON.stringify(v)!==JSON.stringify(prev)?' dbg-changed':'';return v?.ref?'<button type="button" class="dbg-ref'+cls+'" data-ref="'+esc(v.ref)+'">'+esc(fmt(v))+'</button>':'<span class="dbg-value'+cls+'">'+esc(fmt(v))+'</span>'}
let graphId=0;
function graph(nodes,edges,active=[]){
if(!nodes.length)return '';
const W=390,H=220,p={},id='dbgArrow'+(++graphId);nodes.forEach((n,i)=>{const a=2*Math.PI*i/nodes.length-Math.PI/2;p[n.id]=[W/2+145*Math.cos(a),H/2+75*Math.sin(a)]});
let s='<svg class="dbg-graph" viewBox="0 0 390 220" role="img" aria-label="Runtime references diagram"><defs><marker id="'+id+'" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="var(--muted)"/></marker></defs>';
for(const e of edges){const a=p[e.from],b=p[e.to];if(!a||!b)continue;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(!l){s+='<path d="M'+(a[0]-10)+' '+(a[1]-18)+' C'+(a[0]-35)+' '+(a[1]-50)+' '+(a[0]+35)+' '+(a[1]-50)+' '+(a[0]+10)+' '+(a[1]-18)+'" marker-end="url(#'+id+')"/>';continue}const x=a[0]+dx/l*21,y=a[1]+dy/l*21,xx=b[0]-dx/l*24,yy=b[1]-dy/l*24;s+='<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" marker-end="url(#'+id+')"/>';if(e.label!==undefined)s+='<text class="dbg-edge" x="'+((x+xx)/2)+'" y="'+((y+yy)/2-7)+'">'+esc(e.label)+'</text>'}
for(const n of nodes){const [x,y]=p[n.id];s+='<circle class="'+(active.includes(n.id)?'dbg-hot':'')+'" cx="'+x+'" cy="'+y+'" r="21"/><text x="'+x+'" y="'+(y+4)+'">'+esc(n.label)+'</text>'}return s+'</svg>'
}
function diagrams(f){
const by=new Map(f.heap.map(o=>[o.id,o])),vars=new Map(f.stack.flatMap(s=>s.vars)),get=k=>by.get(vars.get(k)?.ref),parts=[];
const nodes=f.heap.filter(o=>o.type==='Node');if(nodes.length){const n=nodes.map(o=>({id:o.id,label:fmt(o.items.find(([k])=>k==='value')?.[1])})),edges=nodes.flatMap(o=>o.items.filter(([k,v])=>['next','left','right'].includes(k)&&v.ref).map(([k,v])=>({from:o.id,to:v.ref,label:k})));parts.push('<section class="dbg-diagram"><h4>Linked nodes · actual field references</h4>'+graph(n,edges,['head','cur','prev','root','node','slow','fast'].map(k=>vars.get(k)?.ref))+'</section>')}
for(const [name,v] of vars){if(typeof v?.value!=='string'||!['s','text','pattern'].includes(name))continue;
const chars=Array.from(v.value),l=vars.get('l')?.value,r=vars.get('r')?.value;
parts.push('<section class="dbg-diagram"><h4>'+esc(name)+' · character positions (value view)</h4><div class="dbg-array">'+chars.map((c,i)=>'<div class="dbg-cell'+(i===l||i===r?' dbg-changed':'')+'">'+esc(c)+'<small>'+i+(i===l?' · l':'')+(i===r?' · r':'')+'</small></div>').join('')+'</div></section>');
}
const g=get('graph');if(g?.type==='dict'){let edges=[];for(const [k,v] of g.items)for(const [,x] of by.get(v.ref)?.items||[]){const t=by.get(x.ref);if(t?.items.length>=2)edges.push({from:k,to:String(t.items[0][1].value),label:t.items[1][1].value});else if(x.value!==undefined)edges.push({from:k,to:String(x.value)})}parts.push('<section class="dbg-diagram"><h4>Graph adjacency</h4>'+graph(g.items.map(([k])=>({id:k,label:k})),edges,['u','v'].map(k=>String(vars.get(k)?.value)))+'</section>')}
const h=get('heap');if(h?.items.length){const n=h.items.map(([k,v])=>({id:k,label:v.ref?(by.get(v.ref)?.items.map(x=>fmt(x[1])).join(',')||v.ref):fmt(v)}));parts.push('<section class="dbg-diagram"><h4>Heap array → binary tree</h4>'+graph(n,n.slice(1).map((x,i)=>({from:String(Math.floor(i/2)),to:x.id})))+'<p class="dbg-muted">Derived from the array named heap.</p></section>')}
for(const [name,v] of vars){const o=by.get(v?.ref);if(!o||!['list','tuple','deque','dict','set'].includes(o.type))continue;
if(o.items.length&&o.items.every(([,x])=>['list','tuple'].includes(by.get(x.ref)?.type))){parts.push('<section class="dbg-diagram"><h4>'+esc(name)+' · nested sequence / matrix</h4><div class="dbg-matrix">'+o.items.map(([,x])=>'<div class="dbg-array">'+by.get(x.ref).items.map(([k,z])=>'<span class="dbg-cell">'+esc(fmt(z))+'</span>').join('')+'</div>').join('')+'</div></section>')}
else parts.push('<section class="dbg-diagram"><h4>'+esc(name)+' · '+(name==='stack'?'LIFO stack':name==='queue'?'FIFO queue':o.type==='dict'?'key/value map':o.type==='set'?'set (display order only)':'indexed sequence')+'</h4><div class="dbg-array">'+(o.items.map(([k,z])=>'<div class="dbg-cell">'+esc(fmt(z))+'<small>'+esc(k)+'</small></div>').join('')||'<em>empty</em>')+'</div></section>')}
return parts.join('')
}
function changes(old,f){
if(!old)return ['Initial snapshot: no previous step.'];
const messages=[],fmtVal=v=>v?fmt(v):'—',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const o of f.heap){
const before=old.heap.find(x=>x.id===o.id);
if(!before){messages.push(o.id+' ('+o.type+') is now reachable'+(o.items.length?' with '+o.items.length+' entries':' and empty')+'.');continue}
if(o.type==='set'){
const prev=before.items.map(x=>x[1]),now=o.items.map(x=>x[1]);
for(const v of prev)if(!now.some(x=>same(x,v)))messages.push(o.id+': remove '+fmtVal(v));
for(const v of now)if(!prev.some(x=>same(x,v)))messages.push(o.id+': add '+fmtVal(v));
continue;
}
if(['list','deque','tuple'].includes(o.type)){
const prev=before.items.map(x=>x[1]),now=o.items.map(x=>x[1]);
const eq=(a,b)=>same(a,b);
if(now.length===prev.length+1&&prev.every((v,i)=>eq(v,now[i]))){messages.push(o.id+': append/push '+fmtVal(now.at(-1)));continue}
if(prev.length===now.length+1&&now.every((v,i)=>eq(v,prev[i]))){messages.push(o.id+': remove/pop last '+fmtVal(prev.at(-1)));continue}
if(prev.length===now.length+1&&now.every((v,i)=>eq(v,prev[i+1]))){messages.push(o.id+': remove first '+fmtVal(prev[0]));continue}
if(now.length===prev.length+1&&prev.every((v,i)=>eq(v,now[i+1]))){messages.push(o.id+': insert at front '+fmtVal(now[0]));continue}
}
const a=new Map(before.items),b=new Map(o.items);
for(const [k,v] of b){if(!a.has(k))messages.push(o.id+'['+k+']: insert '+fmtVal(v));else if(!same(a.get(k),v))messages.push(o.id+'['+k+']: update '+fmtVal(a.get(k))+' → '+fmtVal(v))}
for(const [k,v] of a)if(!b.has(k))messages.push(o.id+'['+k+']: remove '+fmtVal(v))
}
for(const o of old.heap)if(!f.heap.some(x=>x.id===o.id))messages.push(o.id+' is no longer reachable from displayed frames (not proof of deallocation).');
for(let i=0;i<f.stack.length;i++){const frame=f.stack[i],prev=old.stack[i];if(!prev||frame.name!==prev.name){messages.push('Enter '+frame.name+' frame.');continue}
const a=new Map(prev.vars);for(const [k,v] of frame.vars)if(!a.has(k)||!same(a.get(k),v))messages.push(frame.name+'.'+k+': '+fmtVal(a.get(k))+' → '+fmtVal(v));for(const [k,v] of a)if(!frame.vars.some(x=>x[0]===k))messages.push(frame.name+'.'+k+' leaves scope.')}
if(old.stack.length>f.stack.length)messages.push('Return: '+(old.stack.length-f.stack.length)+' call frame(s) left the stack.');
return messages.length?messages:['No visible change in locals or reachable objects since the previous event.'];
}
function explainLine(line){
const s=line.trim(),comment=s.match(/\s+#\s+(.+)$/);
if(comment)return comment[1];
if(/^def /.test(s))return 'Define a reusable function; its body runs when called.';
if(/^class /.test(s))return 'Define a class; its instances will have their own object identities.';
if(/^for /.test(s))return 'Advance the loop and bind the next item, or exit when exhausted.';
if(/^while /.test(s))return 'Evaluate the condition; continue only while it is true.';
if(/^(if|elif) /.test(s))return 'Evaluate this condition to choose the next branch.';
if(/^else:/.test(s))return 'Run this branch only when the preceding condition was false.';
if(/^return\b/.test(s))return 'Compute the result and return control to the caller.';
if(/\.append\(|\.appendleft\(|heappush\(/.test(s))return 'Insert an item into the container; inspect the next snapshot for its new state.';
if(/\.pop\(|\.popleft\(|heappop\(|\.remove\(|\bdel /.test(s))return 'Remove an item; inspect the next snapshot to see which value disappeared.';
if(/\.add\(/.test(s))return 'Add a value to the set if it is not already present.';
if(/^print\(/.test(s))return 'Write the evaluated value to the console.';
if(/=/.test(s))return 'Evaluate the right-hand expression, then bind or update the target.';
return 'Execute this statement and compare the next runtime snapshot.';
}
function native(host,ex,onLive){
let i=0,timer=null,breaks=new Set(),selected='';
const src=ex.code.trimEnd().split('\n'),colors=E.colorLines(ex.code.trimEnd(),'python');
host.innerHTML='<div class="dbg-heading"><div><span class="eyebrow">REAL PYTHON TRACE · RECORDED AT BUILD</span><h2>'+esc(ex.title)+'</h2><p class="dbg-muted">The active line is about to execute; return events show a completed call. Object IDs are stable symbolic identities, not physical addresses.</p></div><button type="button" class="btn" data-edit>Edit & run live</button></div><div class="dbg-controls">'+[['first','|←'],['prev','← Back'],['next','Step into →'],['over','Step over'],['out','Step out'],['continue','Continue'],['play','▶ Play'],['last','→|']].map(([k,t])=>'<button type="button" class="btn '+(k==='next'?'primary':'')+'" data-act="'+k+'">'+t+'</button>').join('')+'<select aria-label="Debugger playback speed"><option value="1200">0.5×</option><option value="600" selected>1×</option><option value="250">2×</option></select></div><div class="dbg-scrub"><input type="range" aria-label="Execution step" min="0" max="'+(ex.frames.length-1)+'" value="0"><output></output></div><div class="dbg-grid"><section class="dbg-source"><header><b>Source · Python</b><small>Click line numbers to set breakpoints</small></header><div class="dbg-code" tabindex="0">'+src.map((_,j)=>'<div class="dbg-line" data-line="'+(j+1)+'"><button type="button" class="dbg-num" aria-label="Breakpoint at line '+(j+1)+'" aria-pressed="false">'+(j+1)+'</button><span>'+colors[j]+'</span></div>').join('')+'</div><div class="dbg-event" aria-live="polite"></div><p class="dbg-muted" data-line-explain></p><section class="dbg-diagram"><h4>Changes since the previous event</h4><ul data-deltas></ul></section></section><section class="dbg-memory"><header><b>Runtime memory</b><small>Click ↗ object ID to follow a reference</small></header><div class="dbg-memory-grid"><section><h3>Call stack</h3><div data-stack></div></section><section><h3>Objects / heap</h3><div data-heap></div></section></div><div data-diagrams></div></section></div><section class="dbg-output"><h3>Console output</h3><pre></pre></section><p class="dbg-muted">Python-level locals and reachable compound objects only. Built-in calls execute as one source event; interpreter internals and physical memory addresses are not captured.</p>';
const $=s=>host.querySelector(s),slider=$('.dbg-scrub input'),play=$('[data-act=play]');
function stop(){if(timer!==null)clearInterval(timer);timer=null;play.textContent='▶ Play'}
function draw(scroll=true){
if(!host.isConnected){stop();return}const f=ex.frames[i],old=ex.frames[i-1];slider.value=i;$('output').textContent=(i+1)+' / '+ex.frames.length+' · line '+f.line;
host.querySelectorAll('.dbg-line').forEach(e=>{const n=Number(e.dataset.line);e.classList.toggle('dbg-current',n===f.line);e.classList.toggle('dbg-break',breaks.has(n));e.firstElementChild.setAttribute('aria-pressed',String(breaks.has(n)))});
if(scroll){const pane=$('.dbg-code'),cur=$('.dbg-current');if(cur){const y=cur.getBoundingClientRect().top-pane.getBoundingClientRect().top+pane.scrollTop;if(y<pane.scrollTop||y+cur.offsetHeight>pane.scrollTop+pane.clientHeight)pane.scrollTop=Math.max(0,y-pane.clientHeight/3)}}
$('.dbg-event').textContent=f.event==='return'?'Return from '+f.stack.at(-1)?.name+' → '+fmt(f.return):'Next: '+(src[f.line-1]||'').trim();
$('[data-line-explain]').textContent=f.event==='return'?'This call has completed; the returned value is shown above.':explainLine(src[f.line-1]||'');
$('[data-deltas]').innerHTML=changes(old,f).map(x=>'<li>'+esc(x)+'</li>').join('');
$('[data-stack]').innerHTML=f.stack.slice().reverse().map((s,j)=>{let p=old?.stack[f.stack.length-1-j];return '<div class="dbg-frame '+(j===0?'dbg-active-frame':'')+'"><h4>'+esc(s.name==='<module>'?'Global frame':s.name)+' <small>line '+s.line+'</small></h4>'+s.vars.map(([k,v])=>'<div class="dbg-var"><code>'+esc(k)+'</code>'+value(v,p?.vars.find(([x])=>x===k)?.[1])+'</div>').join('')+'</div>'}).join('');
$('[data-heap]').innerHTML=f.heap.map(o=>{let p=old?.heap.find(x=>x.id===o.id);return '<div class="dbg-object '+(selected===o.id?'dbg-selected':'')+'" data-object="'+esc(o.id)+'"><h4>'+esc(o.id)+' · '+esc(o.type)+'</h4>'+(o.items.map(([k,v])=>'<div class="dbg-var"><code>'+esc(k)+'</code>'+value(v,p?.items.find(([x])=>x===k)?.[1])+'</div>').join('')||'<small>empty</small>')+'</div>'}).join('')||'<p class="dbg-muted">No reachable compound objects yet.</p>';
$('[data-diagrams]').innerHTML=diagrams(f);$('.dbg-output pre').textContent=f.stdout||'—';
for(const a of ['first','prev'])$('[data-act='+a+']').disabled=i===0;for(const a of ['next','over','out','continue','last'])$('[data-act='+a+']').disabled=i===ex.frames.length-1
}
function move(n){stop();i=Math.max(0,Math.min(ex.frames.length-1,n));draw()}
function jump(kind){const depth=ex.frames[i].stack.length;let j=i+1;while(j<ex.frames.length-1){const f=ex.frames[j];if(kind==='over'&&f.stack.length<=depth||kind==='out'&&f.stack.length<depth||kind==='continue'&&breaks.has(f.line))break;j++}move(j)}
host.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const a=b.dataset.act;if(a==='first')move(0);else if(a==='last')move(ex.frames.length-1);else if(a==='prev')move(i-1);else if(a==='next')move(i+1);else if(['over','out','continue'].includes(a))jump(a);else if(a==='play'){if(timer!==null){stop();return}if(i===ex.frames.length-1)i=0;draw();play.textContent='❚❚ Pause';timer=setInterval(()=>{if(!host.isConnected||!play.isConnected||host.closest('[hidden]')||i>=ex.frames.length-1){stop();return}i++;draw();if(breaks.has(ex.frames[i].line)||i===ex.frames.length-1)stop()},Number($('.dbg-controls select').value))}});
slider.oninput=()=>move(Number(slider.value));host.querySelectorAll('.dbg-num').forEach(b=>b.onclick=()=>{let n=Number(b.parentElement.dataset.line);breaks.has(n)?breaks.delete(n):breaks.add(n);draw(false)});
host.onclick=e=>{let r=e.target.closest('[data-ref]');if(r){selected=r.dataset.ref;draw(false);host.querySelector('[data-object="'+selected+'"]')?.scrollIntoView({block:'nearest'})}};
$('[data-edit]').onclick=()=>{stop();onLive({code:ex.code,lang:'python'})};draw(false);
}
function live(host,examples,initial){
host.innerHTML='<div class="dbg-heading"><div><span class="eyebrow">LIVE EXECUTION · PYTHON TUTOR</span><h2>Custom code debugger</h2><p class="dbg-muted">Run a small standalone C++, Java or Python program and inspect actual execution, variables, frames, heap objects and references. Source is not sent until you explicitly run or open the external debugger.</p></div></div><div class="dbg-live-tools"><label>Language<select data-lang aria-label="Debugger language"><option value="cpp">C++</option><option value="java">Java</option><option value="python">Python</option></select></label><label>Example<select data-template aria-label="Debugger example"></select></label><button type="button" class="btn" data-load>Load example</button></div><label class="dbg-editor-label">Complete program<textarea data-code spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Source code"></textarea></label><label class="dbg-editor-label">Optional program input (one line per input call)<textarea data-input rows="2" aria-label="Program input"></textarea></label><p class="dbg-muted">Include main() for C++, and one public class with main() for Java. Small single-file programs only; external limits apply. Never submit confidential code or secrets.</p><label class="dbg-consent"><input type="checkbox" data-consent> I understand that execution sends my code to Python Tutor or OneCompiler, third-party services.</label><div class="dbg-controls"><button type="button" class="btn primary" data-run>Run & visualize</button><button type="button" class="btn" data-full-run>Compile & run full program</button><button type="button" class="btn" data-external>Open debugger in new tab</button><button type="button" class="btn" data-copy>Copy source</button><button type="button" class="btn" data-clear>Clear visualization</button></div><p class="dbg-status" role="status"></p><div data-embed></div><p class="dbg-muted">External engine: <a href="https://pythontutor.com/visualize.html" target="_blank" rel="noopener noreferrer">Python Tutor</a>. Container internals and physical memory addresses depend on engine support. <a href="https://pythontutor.com/visualize.html" target="_blank" rel="noopener noreferrer">Open empty external editor</a> for longer snippets.</p>';
const $=s=>host.querySelector(s),lang=$('[data-lang]'),template=$('[data-template]'),code=$('[data-code]'),input=$('[data-input]'),consent=$('[data-consent]'),status=$('.dbg-status'),embed=$('[data-embed]');
const options=()=>lang.value==='python'?{...samples.python,...Object.fromEntries(examples.map(e=>[e.title,e.code]))}:samples[lang.value];
function fill(){template.replaceChildren(...Object.keys(options()).map(k=>new Option(k,k)))}
function load(){code.value=options()[template.value]||'';input.value='';consent.checked=false;embed.replaceChildren();status.textContent=''}
function set(d){lang.value=d?.lang||'cpp';fill();load();if(d?.code!==undefined)code.value=d.code}
lang.onchange=()=>{fill();load()};$('[data-load]').onclick=load;set(initial);
code.oninput=input.oninput=()=>{consent.checked=false;embed.replaceChildren();status.textContent='Source changed. Run again to see a matching trace.'};
function execute(external){try{if(!consent.checked)throw Error('Confirm the external execution notice first.');const u=liveURL(code.value,lang.value,input.value?input.value.replace(/\r\n/g,'\n').split('\n'):[],!external);if(external){window.open(u,'_blank','noopener,noreferrer');status.textContent='Requested external debugger in new tab.';return}embed.replaceChildren();const frame=document.createElement('iframe');frame.className='dbg-iframe';frame.title='Live execution visualization from Python Tutor';frame.referrerPolicy='no-referrer';frame.src=u;embed.append(frame);status.textContent='External visualization requested. If it cannot load in this frame, open the debugger in a new tab.'}catch(e){if(consent.checked&&/link limit/.test(e.message)){window.AlgoPathFullRunner.open(embed,code.value,lang.value,input.value,status);return}status.textContent=e.message}}
$('[data-full-run]').onclick=()=>{if(!consent.checked){status.textContent='Confirm the external execution notice first.';return}window.AlgoPathFullRunner.open(embed,code.value,lang.value,input.value,status)};
$('[data-run]').onclick=()=>execute(false);$('[data-external]').onclick=()=>execute(true);$('[data-copy]').onclick=()=>{if(typeof copyText==='function')copyText(code.value);else navigator.clipboard?.writeText(code.value)};$('[data-clear]').onclick=()=>{embed.replaceChildren();consent.checked=false;status.textContent='Visualization cleared.'};set.refresh=()=>{const previous=template.value;fill();if([...template.options].some(o=>o.value===previous))template.value=previous};return set
}
async function page(host){
const d=draft;draft=null;host.innerHTML='<div class="dbg-tabs"><button class="btn primary" type="button" data-native>Built-in traces</button><button class="btn" type="button" data-live>Run custom code</button></div><div id="dbgNative"><p>Loading verified trace catalog…</p></div><div id="dbgLive" hidden></div>';
const n=host.querySelector('#dbgNative'),l=host.querySelector('#dbgLive'),nt=host.querySelector('[data-native]'),lt=host.querySelector('[data-live]');
function show(mode){n.hidden=mode!=='native';l.hidden=mode!=='live';nt.classList.toggle('primary',mode==='native');lt.classList.toggle('primary',mode==='live')}
nt.onclick=()=>show('native');lt.onclick=()=>show('live');show(d?'live':'native');let examples=[],loadLive=live(l,examples,d);
try{if(!cache){let r=await fetch('./debugger-traces.json');if(!r.ok)throw Error('HTTP '+r.status);cache=await r.json()}if(!host.isConnected)return;examples.push(...cache.examples);if(!examples.length)throw Error('Empty trace catalog');
loadLive.refresh();
n.innerHTML='<div class="dbg-picker"><label>Recorded Python example<select aria-label="Recorded example">'+examples.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.category+' · '+e.title)+'</option>').join('')+'</select></label></div><div data-native-host></div>';
const s=n.querySelector('select'),panel=n.querySelector('[data-native-host]');s.value=examples.some(e=>e.id===wanted)?wanted:'linked-lists';wanted=null;const choose=()=>native(panel,examples.find(e=>e.id===s.value)||examples[0],x=>{loadLive(x);show('live')});s.onchange=choose;choose()
}catch(e){if(host.isConnected)n.innerHTML='<div class="empty">Recorded traces unavailable: '+esc(e.message)+'. Custom code mode is still available.</div>'}
}
const oldPage=E.page;E.page=function(route){if(route==='debugger'){const h=document.getElementById('apDebugger');if(h)page(h)}else oldPage(route)};
window.AlgoPathDebugger={liveURL,ids,samples,openCode,openRecorded};
})();
