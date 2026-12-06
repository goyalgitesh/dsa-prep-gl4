
(function () {
'use strict';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wordSet = s => new Set(s.split(/\s+/));
const kw = wordSet('if else elif for while do switch case default break continue return yield try catch finally throw throws raise except assert with as in is not and or pass del global nonlocal lambda def class struct enum union namespace using typedef template typename concept requires public private protected static final abstract virtual override const constexpr consteval volatile mutable inline explicit friend new delete import from package extends implements super this self synchronized transient native strictfp void auto goto sizeof alignof noexcept operator await async match export let var function of typeof instanceof defer select range');
const types = wordSet('int long short double float char bool boolean byte unsigned signed size_t int64_t uint64_t string String vector array deque list tuple pair set multiset map unordered_map unordered_set priority_queue queue stack iterator ArrayList LinkedList HashMap HashSet TreeMap TreeSet PriorityQueue List Map Set Collections Arrays Optional Integer Long Double Boolean StringBuilder Iterable dict frozenset bytes object range Counter defaultdict deque heapq bisect ListNode TreeNode Node');
const constants = wordSet('true false True False None null nullptr NULL INT_MAX INT_MIN LONG_MAX MAX_VALUE MIN_VALUE INF Infinity NaN');
const labels = {cpp:'C++',java:'Java',python:'Python',c:'C',js:'JavaScript',ts:'TypeScript',bash:'Shell',json:'JSON',yaml:'YAML',sql:'SQL',text:'Plain text',pseudo:'Pseudocode',html:'HTML',css:'CSS',xml:'XML'};
function language(code, path, text) {
  let tag = (Array.from(code.classList).find(x=>x.startsWith('language-'))||'').slice(9).toLowerCase();
  let aliases={'c++':'cpp','cxx':'cpp','cc':'cpp','hpp':'cpp','c++17':'cpp','cpp17':'cpp','py':'python','python3':'python','javascript':'js','typescript':'ts','sh':'bash','shell':'bash','console':'bash','yml':'yaml','plaintext':'text','txt':'text','pseudo-code':'pseudo','pseudocode':'pseudo'};
  if(tag) return aliases[tag]||tag;
  let ext=(path.match(/\.([^.\/]+)$/)||[])[1];
  if(ext && !['md','markdown','txt'].includes(ext))return aliases[ext]||ext;
  // Unlabelled decision trees/ASCII illustrations stay plain, not incorrectly colored as code.
  if(/[┌└├┬─│→↓]/.test(text)&&!/[{};]|^\s*def\s/m.test(text))return 'text';
  if(/^\s*(?:async\s+)?def\s+\w+|^\s*from\s+\w+\s+import|^\s*import\s+\w+\s*$/m.test(text))return 'python';
  if(/#include|std::|vector\s*<|unordered_map\s*</.test(text))return 'cpp';
  if(/\b(?:public\s+(?:class|static)|System\.out|import java\.)/.test(text))return 'java';
  if(/\b(?:return|while|for|if|class)\b/.test(text)&&/[{};()]/.test(text))return path.includes('prep-python')?'python':path.includes('prep-java')?'java':'cpp';
  return 'text';
}
function tokenize(text, lang) {
  if(!['cpp','c','java','python','js','ts','bash','json','yaml','sql','pseudo'].includes(lang))return [{v:text,t:''}];
  const python=lang==='python', hashComments=python||['bash','yaml','pseudo'].includes(lang);
  const pattern=/(\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\r\n]*|#[^\r\n]*|--[^\r\n]*|"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*'|[\p{L}_$][\p{L}\p{N}_$]*|\b(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?:[uUlLfF]+)?\b|[=+\-*\/%<>!&|^~?:]+|[()[\]{}.,;]|\s+|.)/gu;
  // Treat // as floor division in Python and -- as decrement in C++/Java.
  let out=[], m;
  while((m=pattern.exec(text))){
    let v=m[0], t='';
    if(v.startsWith('//')&&python){out.push({v:'//',t:'operator'},...tokenize(v.slice(2),lang));continue}
    if(v.startsWith('--')&&lang!=='sql'){out.push({v:'--',t:'operator'},...tokenize(v.slice(2),lang));continue}
    if(v.startsWith('#')&&!hashComments&&!['cpp','c'].includes(lang)){out.push({v:'#',t:'operator'},...tokenize(v.slice(1),lang));continue}
    if(v.startsWith('/*')||v.startsWith('//')||hashComments&&v.startsWith('#')||lang==='sql'&&v.startsWith('--'))t='comment';
    else if(v.startsWith('#'))t='directive';
    else if(/^['"]/.test(v))t='string';
    else if(/^\d/.test(v))t='number';
    else if(constants.has(v))t='constant';
    else if(types.has(v))t='type';
    else if(kw.has(v)||lang==='sql'&&/^(select|where|join|group|order|by|as|from|having|limit|insert|update|delete)$/i.test(v))t='keyword';
    else if(/^[\p{L}_$]/u.test(v)&&/^\s*\(/.test(text.slice(pattern.lastIndex)))t='function';
    else if(/^[=+\-*\/%<>!&|^~?:]+$/.test(v))t='operator';
    else if(/^[()[\]{}.,;]$/.test(v))t='punctuation';
    out.push({v,t});
  }
  return out;
}
function colorLines(text,lang){
  const lines=['']; let i=0;
  for(const {v,t} of tokenize(text,lang)){
    const pieces=v.split('\n');
    pieces.forEach((p,j)=>{if(j){lines.push('');i++}if(p)lines[i]+=t?'<span class="ap-token-'+t+'">'+esc(p)+'</span>':esc(p)});
  }
  return lines;
}
function highlight(body,path){
  for(const pre of body.querySelectorAll('pre')){
    if(pre.closest('.ap-lab')||pre.closest('.ap-code'))continue;
    const code=pre.querySelector('code')||pre, original=code.textContent;
    const languageId=language(code,path,original), label=labels[languageId]||languageId;
    let wrap=pre.parentElement;
    if(!wrap.classList.contains('code-shell')){wrap=document.createElement('div');wrap.className='code-shell';pre.before(wrap);wrap.append(pre)}
    wrap.classList.add('ap-code');
    const wrapInitially=typeof matchMedia==='function'&&matchMedia('(max-width: 600px)').matches&&!['text','plaintext','plain','ascii','none'].includes(languageId);
    wrap.classList.toggle('ap-wrap',wrapInitially);
    pre.tabIndex=0;pre.setAttribute('aria-label',label+' code block');
    wrap.querySelector('.code-copy')?.remove();
    const header=document.createElement('div');header.className='ap-code-head';
    const n=original.split('\n').length-(original.endsWith('\n')?1:0);
    header.innerHTML='<strong>'+esc(label)+'</strong><span class="ap-code-meta">'+n+' line'+(n===1?'':'s')+'</span><button type="button" data-ap-wrap aria-pressed="'+String(wrapInitially)+'">'+(wrapInitially?'Unwrap':'Wrap')+'</button><button type="button" data-ap-copy>Copy code</button>';
    pre.before(header);
    let lines=colorLines(original,languageId);
    if(original.endsWith('\n'))lines.pop();
    pre.innerHTML='<code>'+lines.map((l,i)=>'<span class="ap-code-line"><span class="ap-code-num" aria-hidden="true">'+(i+1)+'</span><span class="ap-code-src">'+(l||'')+'</span></span>').join('\n')+'</code>';
    header.querySelector('[data-ap-copy]').onclick=()=>{if(typeof copyText==='function')copyText(original);else if(navigator.clipboard)navigator.clipboard.writeText(original)};
    header.querySelector('[data-ap-wrap]').onclick=e=>{const on=wrap.classList.toggle('ap-wrap');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Unwrap':'Wrap';if(on)pre.scrollLeft=0};
  }
}
// Algorithm trace model. Each frame records actual algorithm state and the active flow step.
const D=[];
function add(module,id,title,description,complexity,flow,make){D.push({module,id,title,description,complexity,flow,make})}
const row=(label,values,hot=[],done=[])=>({label,values:values.map(String),hot:hot.filter(i=>i>=0&&i<values.length),done:done.filter(i=>i>=0&&i<values.length)});
const frame=(phase,note,rows=[],state={},graph=null)=>({phase,note,rows,state,graph});
const seq=n=>Array.from({length:n},(_,i)=>i);
add(1,'prefix-sum','Prefix sum · range query','Build cumulative totals, then subtract the prefix before a range.','Build O(n) · query O(1) · space O(n)',['Initialize','Accumulate','Subtract'],()=>{
  let a=[2,4,-1,3,5],p=[0],f=[frame(0,'Set prefix[0] = 0.',[row('Input',a),row('Prefix',p) ])];
  a.forEach((x,i)=>{p.push(p[i]+x);f.push(frame(1,'prefix['+(i+1)+'] = '+p[i]+' + '+x+' = '+p[i+1],[row('Input',a,[i]),row('Prefix',[...p],[i+1])]))});
  f.push(frame(2,'Sum of indices 1 through 3 = prefix[4] − prefix[1] = 8 − 2 = 6.',[row('Input',a,[1,2,3]),row('Prefix',p,[1,4])],{answer:6}));return f
});
add(1,'two-pointers','Two pointers · sorted two sum','Move inward according to whether the pair sum is too large or too small.','Time O(n) · space O(1)',['Compare','Move left','Move right','Found'],()=>{
  let a=[1,3,4,6,9,12],l=0,r=a.length-1,f=[],target=10;
  while(l<r){let s=a[l]+a[r],phase=s===target?3:s<target?1:2;f.push(frame(phase,a[l]+' + '+a[r]+' = '+s+(s===target?' = target. Found!':s<target?' < 10: advance left.':' > 10: retreat right.'),[row('Sorted array',a,[l,r])],{left:l,right:r,sum:s,target}));if(s===target)break;s<target?l++:r--}return f
});
add(1,'sliding-window','Sliding window · fixed size','Slide a window of length 3 without recomputing the entire sum.','Time O(n) · space O(1)',['Initialize','Add right / remove left','Update best'],()=>{
  let a=[2,1,5,1,3,2],sum=0,best=-Infinity,f=[];
  a.forEach((x,r)=>{sum+=x;if(r>=3)sum-=a[r-3];let l=Math.max(0,r-2);if(r>=2)best=Math.max(best,sum);f.push(frame(r<2?0:r===2?2:1,r<2?'Expand the initial window.':r===2?'First complete window.':'Add '+x+', remove '+a[r-3]+', compare with best.',[row('Array',a,seq(r-l+1).map(i=>l+i))],{left:l,right:r,sum,best:Number.isFinite(best)?best:'—'}))});return f
});
add(1,'variable-window','Sliding window · longest valid substring','Find the longest substring without repeating characters; shrink only when invalid.','Time O(n) · space O(alphabet)',['Expand','Shrink if duplicate','Update best'],()=>{
  let a=[...'abcaeb'],seen=new Set(),l=0,best=0,f=[];
  a.forEach((x,r)=>{f.push(frame(0,'Try adding '+x+'.',[row('String',a,seq(r-l+1).map(i=>l+i))],{left:l,right:r}));while(seen.has(x)){let removed=a[l];seen.delete(removed);l++;f.push(frame(1,'Remove '+removed+' from the left to restore uniqueness.',[row('String',a,seq(r-l+1).map(i=>l+i))],{left:l,right:r}))}seen.add(x);best=Math.max(best,r-l+1);f.push(frame(2,'Window is valid. Best length = '+best+'.',[row('String',a,seq(r-l+1).map(i=>l+i))],{best,window:[...seen].join('')}))});return f
});
add(1,'matrix','Matrix · spiral traversal','Visit the perimeter, then shrink the four boundaries.','Time O(mn) · auxiliary space O(1), excluding output',['Top row','Right column','Bottom row','Left column'],()=>{
  let a=[[1,2,3],[4,5,6],[7,8,9]],out=[],seen=new Set(),f=[];
  [[0,0,0],[0,1,0],[0,2,0],[1,2,1],[2,2,1],[2,1,2],[2,0,2],[1,0,3],[1,1,0]].forEach(([r,c,phase])=>{seen.add(r*3+c);out.push(a[r][c]);f.push(frame(phase,'Visit ('+r+','+c+') → '+a[r][c],[...a.map((v,i)=>row('Row '+i,v,i===r?[c]:[],seq(3).filter(j=>seen.has(i*3+j)))),row('Output',[...out])]))});return f
});
add(2,'hash-design','Hash map · two sum','Store previously seen values and look for target minus current value.','Expected time O(n) · space O(n)',['Compute complement','Lookup','Store','Found'],()=>{
  let a=[4,2,7,11],m=new Map(),f=[];for(let i=0;i<a.length;i++){let need=9-a[i];if(m.has(need)){f.push(frame(3,'Found complement '+need+' at index '+m.get(need)+'.',[row('Input',a,[m.get(need),i]),row('Map',[...m].map(([k,v])=>k+' → '+v))],{answer:m.get(need)+', '+i}));break}m.set(a[i],i);f.push(frame(2,'Complement '+need+' absent. Store '+a[i]+' → '+i+'.',[row('Input',a,[i]),row('Map',[...m].map(([k,v])=>k+' → '+v))],{need}))}return f
});
add(3,'string-matching','KMP · prefix function','Reuse a proper prefix that is also a suffix when a character mismatches.','Time O(m) for prefix table · space O(m)',['Compare','Fallback','Extend','Record'],()=>{
  let p=[...'ababac'],pi=Array(p.length).fill(0),f=[frame(3,'pi[0] = 0.',[row('Pattern',p,[0]),row('Prefix table',pi,[0])])];
  for(let i=1;i<p.length;i++){let j=pi[i-1];while(j>0&&p[i]!==p[j]){f.push(frame(1,'Mismatch '+p[i]+' vs '+p[j]+'. Fall back from '+j+' to '+pi[j-1]+'.',[row('Pattern',p,[i,j]),row('Prefix table',[...pi])],{i,j}));j=pi[j-1]}if(p[i]===p[j])j++;pi[i]=j;f.push(frame(3,'Record pi['+i+'] = '+j+'.',[row('Pattern',p,[i]),row('Prefix table',[...pi],[i])],{i,j}))}return f
});
add(4,'linked-lists','Linked list · reverse pointers','Save the next node before redirecting the current pointer.','Time O(n) · space O(1)',['Save next','Reverse link','Advance'],()=>{
  let nodes=['1','2','3'],f=[],edges=[[0,1],[1,2]];
  f.push(frame(0,'Start with prev = null and cur = 1.',[],{prev:'null',cur:1},{nodes,edges,hot:[0],directed:true}));
  for(let i=0;i<3;i++){edges=edges.filter(([a])=>a!==i);if(i>0)edges.push([i,i-1]);f.push(frame(1,'Reverse node '+(i+1)+' → '+(i===0?'null':i)+', then advance.',[],{prev:i+1,cur:i===2?'null':i+2},{nodes,edges:[...edges],hot:[i],directed:true}))}return f
});
add(4,'monotonic-stack','Monotonic stack · next greater element','Pop smaller pending elements when a greater value appears.','Time O(n) · space O(n)',['Inspect','Pop smaller','Push index'],()=>{
  let a=[2,1,4,3],s=[],ans=Array(a.length).fill(-1),f=[];
  a.forEach((v,i)=>{while(s.length&&a[s.at(-1)]<v){let j=s.pop();ans[j]=v;f.push(frame(1,'Pop index '+j+': next greater is '+v+'.',[row('Input',a,[i,j]),row('Stack indices',[...s]),row('Answers',[...ans],[j])]))}s.push(i);f.push(frame(2,'Push index '+i+'; stack values remain non-increasing.',[row('Input',a,[i]),row('Stack indices',[...s]),row('Answers',[...ans])]))});f.push(frame(0,'Remaining indices have no greater element to the right.',[row('Input',a),row('Answers',ans)],{answer:ans.join(', ')}));return f
});
add(4,'stack','Stack · valid parentheses','Push opening brackets, pop matching closing brackets.','Time O(n) · space O(n)',['Read','Push','Match / pop','Check empty'],()=>{
  let a=[...'([]){}'],s=[],f=[],pairs={')':'(',']':'[','}':'{'};
  a.forEach((x,i)=>{let open='([{'.includes(x);if(open)s.push(x);else s.pop();f.push(frame(open?1:2,open?'Push '+x+'.':'Match '+pairs[x]+' with '+x+' and pop.',[row('Input',a,[i]),row('Stack (bottom → top)',[...s])]))});f.push(frame(3,'Stack is empty; every opening bracket was matched.',[row('Input',a)],{valid:true}));return f
});
add(5,'binary-search','Binary search · lower bound','Find first index whose value is at least 7 using a half-open interval.','Time O(log n) · space O(1)',['Choose mid','Discard left','Keep left','Done'],()=>{
  let a=[1,3,5,7,7,9,12],l=0,r=a.length,f=[];
  while(l<r){let m=l+Math.floor((r-l)/2),oldL=l,oldR=r;if(a[m]<7)l=m+1;else r=m;f.push(frame(a[m]<7?1:2,'a['+m+'] = '+a[m]+(a[m]<7?' < 7: move low.':' ≥ 7: keep the left half.'),[row('Search interval',a,[m],seq(oldR-oldL).map(j=>oldL+j))],{low:l,high:r,mid:m}))}
  f.push(frame(3,'low = high = '+l+'. First index ≥ 7 is '+l+'.',[row('Sorted array',a,[l])],{answer:l}));return f
});
add(6,'intervals','Merge intervals · overlap','Sort by start, then extend the last interval whenever ranges overlap.','Time O(n log n) · space O(n) for output',['Sort','Compare','Merge / append'],()=>{
  let a=[[1,3],[2,6],[8,10],[9,12]],out=[],f=[];
  a.forEach((v,i)=>{let last=out.at(-1),merge=last&&v[0]<=last[1];if(merge)last[1]=Math.max(last[1],v[1]);else out.push([...v]);f.push(frame(2,merge?'Overlap: extend the last end.':'No overlap: append interval.',[row('Sorted intervals',a.map(x=>'['+x+']'),[i]),row('Merged',out.map(x=>'['+x+']'))]))});return f
});
add(6,'greedy','Greedy · interval scheduling','Select the compatible interval with earliest finish to maximize count.','Time O(n log n) · space O(n) for selected output',['Sort by finish','Check compatibility','Accept / skip'],()=>{
  let a=[[1,3],[2,5],[4,6],[6,8]],end=-Infinity,out=[],f=[];
  a.forEach((v,i)=>{let ok=v[0]>=end;if(ok){end=v[1];out.push('['+v+']')}f.push(frame(2,ok?'Accept ['+v+']; next start must be ≥ '+end+'.':'Skip ['+v+']; overlaps previous selection.',[row('Intervals',a.map(x=>'['+x+']'),[i]),row('Selected',[...out])],{count:out.length}))});return f
});
add(7,'heaps','Min heap · maintain top K','Keep only the largest three items; the root is the smallest retained item.','Time O(n log k) · space O(k)',['Read value','Insert / replace','Sift to restore'],()=>{
  let a=[4,9,7,2,10,8],h=[],f=[];
  function up(i){while(i){let p=(i-1)>>1;if(h[p]<=h[i])break;[h[p],h[i]]=[h[i],h[p]];i=p}}
  function down(i){while(true){let j=i,l=i*2+1,r=l+1;if(l<h.length&&h[l]<h[j])j=l;if(r<h.length&&h[r]<h[j])j=r;if(j===i)break;[h[j],h[i]]=[h[i],h[j]];i=j}}
  a.forEach((v,i)=>{let note;if(h.length<3){h.push(v);up(h.length-1);note='Insert '+v+'.'}else if(v>h[0]){note='Replace root '+h[0]+' with '+v+' and sift down.';h[0]=v;down(0)}else note='Skip '+v+'; not in top three.';f.push(frame(2,note,[row('Stream',a,[i]),row('Heap array',[...h],[0])],{root:h[0]},{nodes:h.map(String),edges:seq(h.length).slice(1).map(j=>[(j-1)>>1,j]),hot:[0],tree:true}))});return f
});
add(7,'two-heaps','Two heaps · streaming median','Maintain balanced lower and upper halves.','Time O(log n) per insert with heaps · O(n) space',['Insert','Rebalance','Read median'],()=>{
  let a=[5,2,8,1,9],lo=[],hi=[],f=[];a.forEach((v,i)=>{if(!lo.length||v<=lo[0])lo.push(v);else hi.push(v);lo.sort((a,b)=>b-a);hi.sort((a,b)=>a-b);if(lo.length>hi.length+1){hi.push(lo.shift());hi.sort((a,b)=>a-b)}if(hi.length>lo.length){lo.push(hi.shift());lo.sort((a,b)=>b-a)}let median=lo.length===hi.length?(lo[0]+hi[0])/2:lo[0];f.push(frame(2,'Insert '+v+', rebalance halves, then read heap roots (shown sorted for clarity).',[row('Stream',a,[i]),row('Lower max-heap values',[...lo],[0]),row('Upper min-heap values',[...hi],[0])],{median}))});return f
});
add(8,'backtracking','Backtracking · subsets','Choose, explore, undo; every leaf represents one subset.','Time O(n·2^n) including output · recursion O(n)',['Choose','Explore','Emit','Undo'],()=>{
  let f=[],out=[],a=['A','B','C'],path=[];function dfs(i){if(i===a.length){out.push('['+path.join(',')+']');f.push(frame(2,'Emit subset '+out.at(-1)+'.',[row('Current choice',[...path]),row('Emitted subsets',[...out])],{depth:i}));return}path.push(a[i]);f.push(frame(0,'Include '+a[i]+'.',[row('Current choice',[...path])],{depth:i}));dfs(i+1);path.pop();f.push(frame(3,'Undo '+a[i]+'; explore the exclude branch.',[row('Current choice',[...path])],{depth:i}));dfs(i+1)}dfs(0);return f
});
add(9,'trees','Binary tree · inorder traversal','Visit left subtree, node, then right subtree.','Time O(n) · space O(h)',['Recurse left','Visit node','Recurse right'],()=>{
  let nodes=['4','2','6','1','3','5','7'],edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]],out=[],f=[];
  function dfs(i){if(i>=nodes.length)return;f.push(frame(0,'Descend left from '+nodes[i]+'.',[row('Output',[...out])],{node:nodes[i]},{nodes,edges,hot:[i],tree:true}));dfs(i*2+1);out.push(nodes[i]);f.push(frame(1,'Visit '+nodes[i]+'.',[row('Output',[...out])],{node:nodes[i]},{nodes,edges,hot:[i],tree:true}));dfs(i*2+2)}dfs(0);return f
});
add(9,'tries','Trie · prefix search','Follow one edge per character; shared prefixes reuse nodes.','Time O(L) per operation · space O(total stored characters)',['Start root','Follow character','Check prefix'],()=>{
  let nodes=['root','c','a','t','r','d','o','g'],edges=[[0,1],[1,2],[2,3],[2,4],[0,5],[5,6],[6,7]],f=[];
  [0,1,2,4].forEach((i,j)=>f.push(frame(j===0?0:j===3?2:1,j===0?'Start at root.':'Follow '+nodes[i]+(j===3?'; word car exists.':'.'),[],{prefix:'car'.slice(0,j)},{nodes,edges,hot:[i],positions:[[50,80],[140,35],[230,35],[320,15],[320,55],[140,125],[230,125],[320,125]]})));return f
});
add(9,'segment-tree','Segment tree · range sum','Split partially overlapping ranges and combine fully covered nodes.','Build O(n) · query O(log n) · space O(n)',['Check overlap','Split','Combine'],()=>{
  let nodes=['10','6','4','2','4','1','3'],edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]],g=hot=>({nodes,edges,hot,tree:true});
  return [frame(0,'Query [1,2] partly overlaps root [0,3].',[],{query:'[1,2]'},g([0])),frame(1,'Split into [0,1] and [2,3].',[],{},g([1,2])),frame(0,'Ignore disjoint leaves 0 and 3; take leaves 1 and 2.',[],{},g([4,5])),frame(2,'Combine 4 + 1 = 5.',[],{answer:5},g([4,5]))]
});
const graph={nodes:['A','B','C','D','E','F'],edges:[[0,1],[0,2],[1,3],[1,4],[2,4],[3,5],[4,5]],positions:[[35,75],[115,25],[115,125],[225,25],[225,125],[315,75]]};
add(10,'bfs','Graph BFS · shortest unweighted distance','Use a queue; mark nodes when enqueued to prevent duplicates.','Time O(V+E) · space O(V)',['Dequeue','Discover neighbors','Enqueue'],()=>{
  let adj=graph.nodes.map(()=>[]);graph.edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a)});let q=[0],dist=Array(6).fill(-1),f=[];dist[0]=0;
  while(q.length){let v=q.shift();let discovered=[];for(let u of adj[v])if(dist[u]<0){dist[u]=dist[v]+1;q.push(u);discovered.push(u)}f.push(frame(2,'Expand '+graph.nodes[v]+'. '+(discovered.length?'Discover '+discovered.map(i=>graph.nodes[i]).join(', ')+'.':'No unvisited neighbors.'),[row('Queue',q.map(i=>graph.nodes[i])),row('Distances',[...dist])],{current:graph.nodes[v]},{...graph,hot:[v,...discovered]}))}return f
});
add(10,'dfs','Graph DFS · depth-first traversal','Explore an unvisited neighbor before returning to siblings.','Time O(V+E) · space O(V)',['Visit','Explore','Return'],()=>{
  let adj=graph.nodes.map(()=>[]);graph.edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a)});let seen=new Set(),path=[],out=[],f=[];function dfs(v){seen.add(v);path.push(v);out.push(graph.nodes[v]);f.push(frame(0,'Visit '+graph.nodes[v]+'.',[row('Call stack',path.map(i=>graph.nodes[i])),row('Visit order',[...out])],{}, {...graph,hot:[v]}));for(let u of adj[v])if(!seen.has(u))dfs(u);path.pop();f.push(frame(2,'Return from '+graph.nodes[v]+'.',[row('Call stack',path.map(i=>graph.nodes[i]))],{}, {...graph,hot:[v]}))}dfs(0);return f
});
add(10,'shortest-path','Dijkstra · nonnegative weighted graph','Finalize the smallest tentative distance, then relax outgoing edges.','With min heap: O((V+E) log V) · space O(V+E)',['Select minimum','Relax edges','Finalize'],()=>{
  let nodes=['A','B','C','D'],edges=[[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5]],dist=[0,Infinity,Infinity,Infinity],done=new Set(),f=[],positions=[[35,75],[180,25],[180,125],[315,75]];
  for(let k=0;k<nodes.length;k++){let v=seq(4).filter(i=>!done.has(i)).sort((a,b)=>dist[a]-dist[b])[0];if(!Number.isFinite(dist[v]))break;done.add(v);let updates=[];edges.forEach(([a,b,w])=>{if(a===v&&dist[a]+w<dist[b]){dist[b]=dist[a]+w;updates.push(nodes[b]+'='+dist[b])}});f.push(frame(1,'Finalize '+nodes[v]+'. '+(updates.length?'Relax: '+updates.join(', ')+'.':'No improvements.'),[row('Distance A, B, C, D',dist.map(x=>Number.isFinite(x)?x:'∞'),[v],[...done])],{finalized:[...done].map(i=>nodes[i]).join(', ')},{nodes,edges,positions,hot:[v],directed:true}))}return f
});
add(10,'topological-sort','Topological sort · Kahn algorithm','Process nodes with zero incoming edges, then reduce neighbor indegrees.','Time O(V+E) · space O(V+E)',['Find indegree 0','Remove node','Decrease neighbors'],()=>{
  let nodes=['A','B','C','D'],edges=[[0,2],[1,2],[2,3]],ind=[0,0,2,1],q=[0,1],out=[],f=[];
  while(q.length){let v=q.shift();out.push(nodes[v]);edges.forEach(([a,b])=>{if(a===v&&--ind[b]===0)q.push(b)});f.push(frame(2,'Remove '+nodes[v]+' and reduce its outgoing neighbors’ indegree.',[row('Indegrees',[...ind],[v]),row('Queue',q.map(i=>nodes[i])),row('Order',[...out])],{}, {nodes,edges,hot:[v],directed:true,positions:[[50,30],[50,120],[185,75],[310,75]]}))}return f
});
add(10,'union-find','Union find · connected components','Find component representatives and union different roots by size.','Amortized O(α(n)) per operation · space O(n)',['Find roots','Union by size','Check connectivity'],()=>{
  let p=seq(5),size=Array(5).fill(1),f=[];const find=x=>p[x]===x?x:p[x]=find(p[x]);
  [[0,1],[2,3],[1,2],[0,3]].forEach(([a,b])=>{let x=find(a),y=find(b),same=x===y;if(!same){if(size[x]<size[y])[x,y]=[y,x];p[y]=x;size[x]+=size[y]}f.push(frame(same?2:1,same?a+' and '+b+' already share a root.':'Connect '+a+' and '+b+' by attaching root '+y+' to '+x+'.',[row('Parent array',[...p],[a,b]),row('Component size at roots',size.map((s,i)=>p[i]===i?s:'—'))],{roots:seq(5).filter(i=>p[i]===i).length}))});return f
});
add(11,'linear-dp','Linear DP · house robber','At each house, choose between skipping and taking plus the best non-adjacent total.','Time O(n) · space O(n), reducible to O(1)',['Define state','Compare choices','Store best'],()=>{
  let a=[2,7,9,3,1],dp=[0],f=[];
  a.forEach((v,i)=>{let skip=dp[i],take=v+(dp[i-1]||0);dp.push(Math.max(skip,take));f.push(frame(2,'dp['+(i+1)+'] = max(skip '+skip+', take '+take+') = '+dp[i+1]+'.',[row('House values',a,[i]),row('DP prefix',[...dp],[i+1])],{skip,take,best:dp[i+1]}))});return f
});
add(11,'grid-dp','Grid DP · unique paths','Each cell receives paths from above and from the left.','Time O(mn) · space O(mn), reducible to O(n)',['Base case','Read neighbors','Add paths'],()=>{
  let a=Array.from({length:3},()=>Array(4).fill(0)),f=[];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){a[r][c]=r===0&&c===0?1:(a[r-1]?.[c]||0)+(a[r][c-1]||0);f.push(frame(r===0&&c===0?0:2,'dp['+r+']['+c+'] = '+a[r][c]+'.',a.map((v,i)=>row('Row '+i,[...v],i===r?[c]:[])),{paths:a[r][c]}))}return f
});
add(11,'knapsack','0/1 knapsack · capacity 5','Update capacities in descending order so each item can be used at most once.','Time O(nW) · space O(W)',['Choose item','Scan capacities backward','Update maximum'],()=>{
  let items=[[2,3],[3,4],[4,5]],dp=Array(6).fill(0),f=[];
  for(let i=0;i<items.length;i++){let [w,v]=items[i];for(let c=5;c>=w;c--){let old=dp[c],take=dp[c-w]+v;dp[c]=Math.max(old,take);f.push(frame(2,'Item weight '+w+', value '+v+'; dp['+c+'] = max('+old+', '+take+').',[row('Items (weight,value)',items.map(x=>'('+x+')'),[i]),row('Capacity 0…5',[...dp],[c,c-w])],{capacity:c,best:dp[c]}))}}return f
});
add(11,'two-sequence-dp','Sequence DP · longest common subsequence','Match equal characters or take the maximum of neighboring states.','Time O(mn) · space O(mn)',['Compare characters','Choose recurrence','Store length'],()=>{
  let a='abc',b='ac',dp=Array.from({length:4},()=>Array(3).fill(0)),f=[];
  for(let i=1;i<=3;i++)for(let j=1;j<=2;j++){let match=a[i-1]===b[j-1];dp[i][j]=match?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);f.push(frame(2,match?'Match '+a[i-1]+': diagonal + 1.':'Mismatch: max(top, left).',dp.map((r,k)=>row(k===0?'Empty':a[k-1],[...r],k===i?[j]:[])),{i,j,length:dp[i][j]}))}return f
});
add(12,'bit-manipulation','Bit manipulation · XOR cancellation','Pairs cancel because x XOR x = 0; XOR is associative and commutative.','Time O(n) · space O(1)',['Read','XOR','Return'],()=>{
  let a=[6,3,6,5,3],acc=0,f=[];a.forEach((v,i)=>{let old=acc;acc^=v;f.push(frame(i===a.length-1?2:1,old+' XOR '+v+' = '+acc+'.',[row('Input',a,[i]),row('Accumulator bits',acc.toString(2).padStart(4,'0').split(''))],{accumulator:acc}))});return f
});
add(12,'math-bits','Math · Euclidean GCD','Replace (a,b) with (b,a mod b) until b is zero.','Time O(log min(a,b)) · space O(1)',['Compute remainder','Replace pair','Done'],()=>{
  let a=48,b=18,f=[];while(b){let r=a%b;f.push(frame(1,a+' mod '+b+' = '+r+'.',[row('Current pair',[a,b]),row('Next pair',[b,r])],{remainder:r}));[a,b]=[b,r]}f.push(frame(2,'b = 0, so gcd = '+a+'.',[row('Result',[a,0])],{gcd:a}));return f
});
add(12,'reservoir-sampling','Reservoir sampling · select one item','Replace the selected item with probability 1/i at stream position i.','Time O(n) · space O(1)',['Read item','Random draw','Replace / keep'],()=>{
  let a=['A','B','C','D'],draws=[0,1,0,2],selected='—',f=[];a.forEach((v,i)=>{let replace=draws[i]===0;if(replace)selected=v;f.push(frame(2,'Example draw '+draws[i]+' from [0,'+i+']; '+(replace?'replace with '+v:'keep '+selected)+'.',[row('Stream',a,[i]),row('Reservoir',[selected])],{probability:'1/'+(i+1),selected}))});return f
});
function graphHTML(g){
  const ns=g.nodes, n=ns.length;
  const pos=g.positions||(g.tree?ns.map((_,i)=>{let level=Math.floor(Math.log2(i+1)),first=2**level-1,slot=i-first;return [(slot+.5)*350/(2**level),25+level*55]}):ns.map((_,i)=>[35+i*280/Math.max(1,n-1),75]));
  const marker='ap-arr-'+(++graphCount);
  let s='<svg class="ap-graph" viewBox="0 0 350 '+(g.tree?190:155)+'" role="img" aria-label="Algorithm graph"><defs><marker id="'+marker+'" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="var(--muted)"/></marker></defs>';
  for(const [a,b,w] of g.edges){const [x,y]=pos[a],[xx,yy]=pos[b],l=Math.hypot(xx-x,yy-y)||1,ux=(xx-x)/l,uy=(yy-y)/l;s+='<line x1="'+(x+ux*19)+'" y1="'+(y+uy*19)+'" x2="'+(xx-ux*20)+'" y2="'+(yy-uy*20)+'" '+(g.directed?'marker-end="url(#'+marker+')"':'')+'/>';if(w!==undefined)s+='<text x="'+((x+xx)/2)+'" y="'+((y+yy)/2-9)+'" style="font-size:11px">'+esc(w)+'</text>'}
  ns.forEach((v,i)=>{let [x,y]=pos[i];s+='<circle class="'+(g.hot.includes(i)?'hot':'')+'" cx="'+x+'" cy="'+y+'" r="19"/><text x="'+x+'" y="'+y+'">'+esc(v)+'</text>'});return s+'</svg>'
}
let graphCount=0;
function scene(f){return (f.graph?graphHTML(f.graph):'')+f.rows.map(r=>'<div class="ap-row-label">'+esc(r.label)+'</div><div class="ap-cells">'+(r.values.length?r.values.map((v,i)=>'<div class="ap-cell '+(r.hot.includes(i)?'hot':r.done.includes(i)?'done':'')+'">'+esc(v)+'<small>'+i+'</small></div>').join(''):'<span class="muted small">empty</span>')+'</div>').join('')+'<div class="ap-state">'+Object.entries(f.state).map(([k,v])=>'<span>'+esc(k)+': '+esc(v)+'</span>').join('')+'</div>'}
function mount(host, options, preferred) {
  if(!options.length||host.dataset.apMounted)return;
  host.dataset.apMounted='1';host.classList.add('ap-lab');
  const chosen=options.find(x=>x.id===preferred)||options[0];
  host.innerHTML='<div class="ap-lab-header"><div><div class="eyebrow">Interactive algorithm lab</div><div class="ap-lab-title"></div></div><select class="ap-select" aria-label="Choose algorithm">'+options.map(d=>'<option value="'+d.id+'">'+esc(d.title)+'</option>').join('')+'</select></div><div class="ap-desc"></div><div class="ap-flow"></div><div class="ap-scene"></div><div class="ap-note" aria-live="polite"></div><div class="ap-note" data-lab-changes></div><div class="ap-lab-controls"><button data-lab="reset" type="button">↺ Reset</button><button data-lab="prev" type="button">← Prev</button><button data-lab="play" type="button">▶ Play</button><button data-lab="next" type="button" class="ap-primary">Next →</button><input type="range" min="0" value="0" aria-label="Algorithm step"><output></output><select class="ap-select" aria-label="Playback speed"><option value="1500">0.5×</option><option value="800" selected>1×</option><option value="350">2×</option></select></div><div class="ap-complexity"></div>';
  const $=sel=>host.querySelector(sel),select=$('.ap-lab-header select'),speed=$('.ap-lab-controls select'),slider=$('input'),play=$('[data-lab=play]');
  let d=chosen,frames=d.make(),i=0,timer=null;
  function pause(){if(timer!==null)clearInterval(timer);timer=null;play.textContent='▶ Play'}
  function draw(){if(!host.isConnected){pause();return}const f=frames[i];$('.ap-lab-title').textContent=d.title;$('.ap-desc').textContent=d.description;$('.ap-flow').innerHTML=d.flow.map((label,j)=>(j?'<span class="ap-flow-arrow">→</span>':'')+'<span class="ap-flow-node '+(f.phase===j?'active':'')+'">'+esc(label)+'</span>').join('');$('.ap-scene').innerHTML=scene(f);$('.ap-note').textContent=f.note;const prev=frames[i-1],delta=[];if(prev){for(const r of f.rows){const old=prev.rows.find(x=>x.label===r.label);if(!old){delta.push('New row: '+(r.label||'container'));continue}for(let j=0;j<Math.max(old.values.length,r.values.length);j++){const a=old.values[j],b=r.values[j];if(JSON.stringify(a)!==JSON.stringify(b))delta.push((r.label||'container')+'['+j+']: '+(a===undefined?'insert '+b:b===undefined?'remove '+a:a+' → '+b))}}for(const [k,v] of Object.entries(f.state))if(JSON.stringify(prev.state[k])!==JSON.stringify(v))delta.push(k+': '+(prev.state[k]===undefined?'—':prev.state[k])+' → '+v)}$('[data-lab-changes]').textContent='Conceptual state changes (not runtime memory): '+(prev?(delta.join(' · ')||'No displayed value changed.'):'Initial state.');$('.ap-complexity').textContent=d.complexity;slider.max=String(frames.length-1);slider.value=String(i);$('output').textContent=(i+1)+' / '+frames.length;$('[data-lab=prev]').disabled=i===0;$('[data-lab=next]').disabled=i===frames.length-1}
  function start(){if(i===frames.length-1)i=0;draw();play.textContent='❚❚ Pause';timer=setInterval(()=>{if(!host.isConnected||host.closest('details')?.open===false||i>=frames.length-1){pause();return}i++;draw();if(i===frames.length-1)pause()},Number(speed.value))}
  select.value=chosen.id;select.onchange=()=>{pause();d=options.find(x=>x.id===select.value);frames=d.make();i=0;draw()};slider.oninput=()=>{pause();i=Number(slider.value);draw()};speed.onchange=()=>{if(timer!==null){pause();start()}};
  host.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{switch(b.dataset.lab){case'play':timer!==null?pause():start();break;case'reset':pause();i=0;draw();break;case'prev':pause();i=Math.max(0,i-1);draw();break;case'next':pause();i=Math.min(frames.length-1,i+1);draw();break}});
  draw();
}
function preferred(path,options){
  let p=path.toLowerCase();
  let rules=[['variable-window',/variable|longest.*substring/],['sliding-window',/sliding-window|window-counting/],['prefix-sum',/prefix-sum|prefix-state/],['two-pointers',/two-pointers/],['matrix',/\/matrix\//],['monotonic-stack',/monotonic-stack/],['linked-lists',/linked-list/],['stack',/\/stack\//],['two-heaps',/two-heaps/],['intervals',/intervals\/|merge-and-insert/],['greedy',/greedy\//],['segment-tree',/segment-tree/],['tries',/\/tries\//],['bfs',/bfs|traversal/],['dfs',/dfs/],['shortest-path',/shortest-path|dijkstra/],['topological-sort',/topo/],['union-find',/union-find|dsu/],['grid-dp',/grid-dp|grid-toolkit/],['knapsack',/knapsack/],['two-sequence-dp',/two-sequence|sequences-strings/],['linear-dp',/linear/],['reservoir-sampling',/reservoir/],['bit-manipulation',/bit-manipulation/]];
  return rules.find(([id,re])=>options.some(x=>x.id===id)&&re.test(p))?.[0]||options[0]?.id
}
function doc(body,path){
  highlight(body,path);
  let match=path.match(/\/02-concepts\/step(\d\d)/);
  if(!match||!/\.(md|markdown)$/i.test(path))return;
  let options=D.filter(x=>x.module===Number(match[1]));if(!options.length||body.querySelector('.ap-lab'))return;
  let host=document.createElement('section'),heading=body.querySelector('h1');if(heading)heading.after(host);else body.prepend(host);
  mount(host,options,preferred(path,options));
}
function page(route){
  let match=route.match(/^module\/(\d+)$/);if(!match)return;
  let old=document.getElementById('viz');if(!old||old.querySelector('.ap-lab'))return;
  let options=D.filter(x=>x.module===Number(match[1])+1);if(!options.length)return;
  let host=document.createElement('section');old.after(host);mount(host,options,options[0].id);
}
window.AlgoPathExtras={document:doc,page,tokenize,colorLines,language,examples:D,mount,highlight};
})();
