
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
  a.forEach((x,r)=>{f.push(frame(0,'Try adding '+x+'.',[row('String',a,seq(r-l+1).map(i=>l+i))],{left:l,right:r,best}));while(seen.has(x)){let removed=a[l];seen.delete(removed);l++;f.push(frame(1,'Remove '+removed+' from the left to restore uniqueness.',[row('String',a,seq(r-l+1).map(i=>l+i))],{left:l,right:r,best}))}seen.add(x);best=Math.max(best,r-l+1);f.push(frame(2,'Window is valid. Best length = '+best+'.',[row('String',a,seq(r-l+1).map(i=>l+i))],{left:l,right:r,best,window:a.slice(l,r+1).join('')}))});return f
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
  a.forEach((v,i)=>{while(s.length&&a[s.at(-1)]<v){let j=s.pop();ans[j]=v;f.push(frame(1,'Pop index '+j+': next greater is '+v+'.',[row('Input',a,[i,j]),row('Stack indices',[...s]),row('Answers',[...ans],[j])]))}s.push(i);f.push(frame(2,'Push index '+i+'; stack values remain non-increasing.',[row('Input',a,[i]),row('Stack indices',[...s]),row('Answers',[...ans])]))});f.push(frame(0,'Remaining indices have no greater element to the right.',[row('Input',a),row('Stack indices',[...s]),row('Answers',ans)],{answer:ans.join(', ')}));return f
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

/* Concept diagrams are computed from the teaching frame, not invented runtime memory. */

function partitionFrames(input){
 const a=[...input],frames=[];let l=0,i=0,r=a.length-1;
 const emit=(phase,note,op=null)=>frames.push({...frame(phase,note,[row('Values',[...a],i<=r?[i]:[])],{left:l,scan:i,right:r}),diagram:{kind:'three-way',values:[...a],left:l,scan:i,right:r,op}});
 emit(0,'Initially every value is unknown. Left and scan start at 0, right at the final index.');
 while(i<=r){
   const value=a[i];emit(0,'Inspect a['+i+'] = '+value+'.');
   if(value===0){const from=i,to=l;[a[l],a[i]]=[a[i],a[l]];l++;i++;emit(1,'Move zero into the zero region. Advance left and scan; the element swapped back is already resolved.',{from,to});}
   else if(value===1){i++;emit(2,'One belongs in the middle region; advance scan.');}
   else{const from=i,to=r;[a[i],a[r]]=[a[r],a[i]];r--;emit(3,'Move two into the right region. Do not advance scan: the incoming value still needs inspection.',{from,to});}
 }
 emit(4,'Unknown region is empty. The three finalized regions form the sorted array.');return frames;
}

function histogramFrames(heights){
  const stack=[],frames=[];let best=0,bestRect=null;
  const emit=(phase,note,i,action,rect=null)=>frames.push({...frame(phase,note,[row('Heights',heights,i<heights.length?[i]:[]),row('Stack indices',[...stack])],{best}),diagram:{kind:'histogram',heights:[...heights],stack:[...stack],i,action,rect,best,bestRect:bestRect&&{...bestRect}}});
  emit(0,'Start with an empty stack. Each bar is one unit wide.',0,'Inspect');
  for(let i=0;i<=heights.length;i++){
    const current=i===heights.length?0:heights[i];
    emit(0,i===heights.length?'Virtual zero-height bar: flush remaining positive bars.':'Inspect index '+i+' (height '+current+').',i,'Inspect');
    while(stack.length&&heights[stack.at(-1)]>current){
      const j=stack.pop(),left=stack.at(-1)??-1,width=i-left-1,height=heights[j],area=width*height;
      const rect={start:left+1,end:i-1,height,width,area,left,right:i,popped:j};
      if(area>best){best=area;bestRect={...rect}}
      emit(1,'Pop index '+j+': height '+height+' cannot cross the shorter bar at '+i+'. The remaining stack top is '+left+'. Width = '+i+' − ('+left+') − 1 = '+width+'; area = '+height+' × '+width+' = '+area+'.',i,'Pop & measure',rect);
    }
    if(i<heights.length){stack.push(i);emit(2,'Push index '+i+'. Its right boundary is still unknown.',i,'Push')}
  }
  emit(3,'All positive bars have been evaluated. Largest rectangle area = '+best+'.',heights.length,'Complete',bestRect);
  return frames;
}
function palindromeFrames(s){
 const chars=Array.from(s),frames=[];let best={start:0,length:0};
 const emit=(phase,note,l,r,c,g,match)=>frames.push({...frame(phase,note,[row('String',chars,[l,r])],{best:best.length}),diagram:{kind:'palindrome',chars:[...chars],l,r,c,g,match,best:{...best}}});
 for(let c=0;c<chars.length;c++)for(let g=0;g<=1;g++){
   let l=c,r=c+g;emit(0,'Choose '+(g?'even center between '+c+' and '+(c+1):'odd center at '+c)+'.',l,r,c,g,null);
   while(l>=0&&r<chars.length&&chars[l]===chars[r]){
      const length=r-l+1;if(length>best.length)best={start:l,length};
      emit(1,'Compare '+chars[l]+' and '+chars[r]+': match. Valid length '+length+'. Expand outward.',l,r,c,g,true);l--;r++;
   }
   emit(2,l<0||r>=chars.length?'Stop: one pointer is outside the string.':'Stop: '+chars[l]+' and '+chars[r]+' do not match.',l,r,c,g,false);
 }
 emit(3,'Return the longest palindrome: '+chars.slice(best.start,best.start+best.length).join('')+'.',-1,-1,-1,0,null);
 return frames;
}
const teaching={"three-way-partition":"Maintain [0,left) as zeroes, [left,scan) as ones, [scan,right] as unknown, and (right,n) as twos. A swap from the right requires rechecking scan.","prefix-sum":"Subtract prefix totals at the two range boundaries; never scan the interior again.","two-pointers":"Sorted order lets each comparison eliminate an endpoint and all pairs involving it.","sliding-window":"After filling k cells, add one incoming value and subtract one outgoing value.","variable-window":"The window is unique after repair; move left until the duplicate disappears.","matrix":"Shrink each of the four boundaries after traversing it; do not visit any cell twice.","hash-design":"Look up the complement among earlier indices before inserting the current index.","string-matching":"A mismatch reuses a shorter known matching border rather than restarting comparisons.","linked-lists":"prev heads the reversed prefix; cur heads the untouched suffix. Save next before rewiring.","monotonic-stack":"Pending indices have non-increasing values; a greater arrival resolves smaller stack tops.","stack":"Only the most recent unmatched opening bracket can match the current closing bracket.","binary-search":"The first true boundary remains between low and high; the indices still to examine are [low,high).","intervals":"The merged output is sorted and disjoint; only its last interval can overlap the next input.","greedy":"The earliest finishing compatible interval leaves the most room for later choices.","heaps":"The root is the smallest retained top-K value; reject arrivals that cannot improve it.","two-heaps":"Lower values are ≤ upper values and the halves differ in size by at most one.","backtracking":"One decision per recursion level; undo the choice before exploring its sibling.","trees":"Visit left subtree, then node, then right subtree; only a BST guarantees sorted output.","tries":"Each edge consumes a character; a terminal mark distinguishes a word from a mere prefix.","segment-tree":"Fully covered nodes contribute their stored aggregate; disjoint nodes contribute nothing.","bfs":"FIFO order processes nondecreasing hop distances; mark a vertex on enqueue.","dfs":"The call stack is the active path; mark visited before descending into a neighbor.","shortest-path":"For nonnegative weights, the smallest tentative distance is safe to finalize.","topological-sort":"Only zero-indegree vertices are eligible; removing one reduces its neighbors’ dependencies.","union-find":"A root identifies a component; compression changes parent links but not membership.","linear-dp":"Skip this item or take it together with the best compatible earlier prefix.","grid-dp":"Each cell adds the path counts from its top and left neighbors; the start has one path.","knapsack":"Read the smaller capacity before updating the larger one; descending order avoids reusing an item.","two-sequence-dp":"Matching characters extend the diagonal; otherwise choose the maximum of top and left.","bit-manipulation":"Equal values cancel under XOR; the accumulator represents all processed values.","math-bits":"Replacing (a,b) by (b,a mod b) preserves common divisors.","reservoir-sampling":"After t arrivals, every seen item has retention probability 1/t.","difference-array":"Start an increment at l and cancel it at r+1; prefix accumulation reconstructs values.","kadane":"The best subarray ending here either restarts here or extends the previous ending.","minimum-window-substring":"The window is valid only when every required count is met; shrink while valid.","sliding-window-maximum":"Deque indices increase, values decrease; expire front and remove dominated tail.","count-subarrays-target-sum":"Query current prefix minus target before recording the current prefix.","trapping-rain-water":"The smaller of the two maximum boundary heights limits water.","implement-lru-cache":"The map and list represent identical keys; list order tracks recency independently of lookup.","time-based-key-value-store":"The latest eligible version is immediately before the upper bound of the query time.","compressed-vector-dot-product":"Only matching indices contribute; advance the smaller unmatched index.","z-algorithm":"Reuse the known Z-box and compare beyond its right boundary only as needed.","rolling-hash":"Remove the leading contribution, shift, append; verify characters after a hash match.","decompress-nested-repeats":"Save outer text and repeat count; on close restore context and append repeated inner text.","floyd-cycle":"Slow moves one link, fast two; after meeting, reset one and move both equally to the entry.","largest-rectangle":"A shorter incoming bar establishes a right boundary; the remaining stack limits the left.","palindrome-center":"Expand only while endpoints match; test both single-character and between-character centers.","min-threshold-enabling-grid-path":"Increasing the threshold only adds allowed cells; feasibility cannot turn false again.","binary-search-answer":"Larger capacity never requires more days; greedy packing tests each candidate.","sweep-line":"Starts increment active intervals, ends decrement; process half-open ends before tied starts.","balanced-cut-overlap-squares-union-area":"Merge active x intervals within each strip so overlap contributes only once.","k-pairs-smallest-sums":"Each sorted row contributes its first unseen pair; pop the least row head.","sliding-window-average-excluding-top-k":"Excluded values must be the k largest; keep the sum of the remainder.","permutations":"The path uses each item at most once; restore unused items after recursion.","word-search":"A path follows neighboring cells without reusing a cell in the same word.","fenwick-tree":"Index i covers a suffix of length lowbit(i); prefix jumps cover disjoint blocks.","ordered-set-balanced-bst":"Floor is the largest key ≤ query; ceiling is the smallest key ≥ query.","distance-sum-from-every-tree-node":"Rerooting brings subtree nodes one step closer and other nodes one step farther.","autocomplete-trie-topk":"Shared prefixes share paths; rank by current terminal weights, removing stale cached results.","lowest-common-ancestor":"Return target hits upward; the first node combining both hits is their lowest common ancestor.","bellman-ford":"Relax edges repeatedly; a further reachable improvement after V−1 passes signals a negative cycle.","floyd-warshall":"Compare the previous path with the path through the newly permitted intermediate.","kruskal":"Process edges by increasing weight; reject those joining already connected vertices.","prim":"Choose the cheapest crossing edge between the visited tree and unvisited vertices.","bipartite":"Every edge must connect opposite colors; a same-color edge proves failure.","multi-source-bfs":"Seed all sources at distance zero before exploring; first visit is nearest-source distance.","clone-graph":"Create one clone per original before recursing, so cycles cannot duplicate nodes.","tarjan-scc":"Low-link considers active ancestors; a root with low=discovery closes one SCC.","bridges":"A child subtree has no route back to an ancestor when low[child]>disc[parent].","coin-change":"Choose the least reachable predecessor dp[x−coin]+1; unreachable amounts stay infinite.","lis":"tails stores smallest possible ending per length, not necessarily one actual subsequence.","lis-adjacent-diff-at-most-k":"Extend only predecessors with value in [x−k,x−1].","odd-even-jump":"Follow the precomputed target and switch parity; good states eventually reach the last index.","interval-dp":"Choosing the last balloon fixes its outside neighbors and separates two subproblems.","bitmask-dp":"The mask records used jobs; its population count determines the next worker.","state-machine-dp":"Cash and hold transitions read previous-day states; final cash is realized profit.","modular-exponentiation":"result × base^e stays congruent to the original power.","sieve":"Cross out multiples of each prime; unmarked integers remain candidates.","bitmask-subsets":"Each bit controls one element and each mask represents one unique subset.","earliest-fully-connected-time":"Only active friendships connect vertices; deletions can split components.","top-k-subset-sums-descending":"Subtract minimum exclusions from the maximum sum; preserve multiplicity.","median-of-merged-rle-arrays":"A run of count c covers c sorted ranks; skip the entire run at once.","find-all-recipes-producible":"A recipe becomes ready only when all its requirements have been satisfied.","count-smaller-elements-to-right":"The rank structure contains processed suffix elements; query strictly smaller ranks before insertion.","compute-turnstile-crossing-times":"Serve FIFO within each direction; previous-second direction determines priority.","largest-single-color-rectangle":"Consecutive same-color column heights convert each row into a histogram.","minimize-max-height-grid-path":"Path cost extends by max(previous cost, next height), not by addition.","pattern-p005":"atMost(K−1) is a subset of atMost(K); subtract their counts.","pattern-p007":"The write prefix is stable, valid output; unread values are at or after read.","pattern-p009":"Keep the old generation in bit 0 while writing the next generation into bit 1.","pattern-p010":"Add top and left prefix totals and subtract their shared area once.","pattern-p012":"Equal normalized prefix remainders imply a divisible range sum.","pattern-p013":"Equivalent words share a canonical signature and therefore one bucket.","pattern-p015":"Keep the minimum prefix before a possible start separately for each endpoint key.","pattern-p019":"Move reversible old/new records between undo and redo stacks.","pattern-p021":"Expire only from the front of a monotone timestamp queue; left boundary is excluded.","pattern-p022":"An arrival-ordered index can skip subtrees whose minimum party size is too large.","pattern-p027":"A star absorbs zero or more characters; literals consume exactly one matching character.","pattern-p037":"A valid median partition satisfies max(left)≤min(right) across both arrays.","pattern-p041":"The busy heap orders finish times; the free heap orders room IDs.","pattern-p043":"Only allowed entries enter the output, in arrival order.","pattern-p048":"Partition around a pivot and keep only the region containing the target rank.","pattern-p051":"A candidate survives only if its predicted feedback equals the observed feedback.","pattern-p052":"A state wins if any legal successor is losing for the next player.","pattern-p060":"Decompose k into powers of two and follow precomputed ancestor jumps.","pattern-p067":"Zero-cost improvements go to the deque front; one-cost improvements go to the back.","pattern-p075":"The visited key is (vertex, acquired-key state), not merely vertex.","pattern-p085":"Remaining sum and tightness determine legal suffix digits.","pattern-p090":"The overlap is counted once in each set size; subtract it once.","pattern-p091":"Merge compares only the smallest remaining head of each sorted half.","pattern-p092":"Process writes backward so the first assignment to a position is its final value.","pattern-p093":"An equal adjacent difference extends a run and adds one more ending slice.","pattern-p094":"Pair the smallest unmatched nonnegative value with its double and consume both counts.","pattern-p095":"Compare taking a job plus its best compatible predecessor against skipping it.","pattern-p096":"A mandatory waypoint splits a valid route into two independent shortest subpaths.","pattern-p097":"The first prefix above the threshold marks the first infeasible customer.","pattern-p100":"Subtract each word’s first character modulo 26 to remove a cyclic shift.","pattern-p101":"Spend deletions on larger earlier digits when a smaller digit arrives.","pattern-p102":"Removing two ends leaves one contiguous middle; maximize its length at the required sum.","pattern-p103":"Only components touching the current frontier can connect to a future row.","pattern-p104":"Cumulative weights partition equally likely tickets into disjoint intervals.","pattern-p105":"Prune invalid time prefixes; compare only valid times after the current time.","pattern-p107":"Check parent indices and unique root; traversal must reach all nodes without cycles.","pattern-p108":"Each retained character stores a matching state; popping a match restores the previous state.","pattern-p109":"History and the eligible pool are disjoint; uniformly sample only eligible items.","pattern-p110":"Filter blocked vertices and their edges before traversing."};
function diagramSVG(f,id){
 const d=f.diagram;
 const txt=(x,y,s,cls='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+esc(s)+'</text>';
 const rect=(x,y,w,h,cls)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="3" class="'+cls+'"/>';
 const line=(x,y,xx,yy,cls)=>'<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" class="'+cls+'"/>';
 const svg=(body,h=240,label='Algorithm diagram')=>'<svg class="concept-svg" viewBox="0 0 560 '+h+'" role="img" aria-label="'+esc(label)+'">'+body+'</svg>';


 { // Local scope keeps existing renderer helpers independent.
 const get=n=>f.rows.find(r=>r.label===n);
 const arr=(values,y,hot=[],w0=65)=>{const w=Math.min(w0,480/Math.max(1,values.length)),x=(560-values.length*w)/2,c=i=>x+(i+.5)*w;let s='';values.forEach((v,i)=>s+=rect(x+i*w+2,y,w-4,38,'cv-cell '+(hot.includes(i)?'cv-current':''))+txt(c(i),y+19,v,'cv-value'));if(!values.length)s+=txt(280,y+19,'empty','cv-tick');return {s,c,x,w}};
 const ar=(x,y,xx,yy)=>{let dx=xx-x,dy=yy-y,n=Math.hypot(dx,dy)||1,u=dx/n,v=dy/n;return line(x,y,xx,yy,'cv-measure')+'<path d="M '+(xx-u*7-v*4)+' '+(yy-v*7+u*4)+' L '+xx+' '+yy+' L '+(xx-u*7+v*4)+' '+(yy-v*7-u*4)+'" class="cv-measure"/>'};
 const wrap2=(kind,s,h,label,detail='')=>'<div class="cv-visual" data-concept-kind="'+kind+'">'+svg(s,h,label)+(detail?'<div class="cv-equation">'+esc(detail)+'</div>':'')+'</div>';
 if(id==='stack'||id==='monotonic-stack'){
   const a=get('Input'),st=get('Stack indices')||get('Stack (bottom → top)'),ans=get('Answers'),vals=st?.values||[],mono=id==='monotonic-stack',q=arr(a.values,43,a.hot);
   let s=txt(280,18,mono?'Incoming value resolves pending smaller indices':'Match the most recent unmatched opener','cv-label')+q.s;
   a.values.forEach((_,i)=>s+=txt(q.c(i),92,i,'cv-tick'));
   s+=txt(150,118,'STACK · TOP FIRST','cv-label');
   vals.slice().reverse().forEach((val,j)=>{const y=132+j*42;s+=rect(65,y,170,35,'cv-cell '+(!j?'cv-current':''))+txt(150,y+17,mono?'i='+val+' · value '+a.values[Number(val)]:val,'cv-value')});
   if(!vals.length)s+=txt(150,150,'empty','cv-tick');
   if(mono&&ans){s+=txt(410,118,'NEXT GREATER ANSWERS','cv-label');ans.values.forEach((val,j)=>{const y=132+j*42;s+=rect(305,y,210,35,'cv-cell '+(ans.hot.includes(j)?'cv-best':'')+(val==='-1'?' cv-discard':''))+txt(410,y+17,'index '+j+' → '+val,'cv-value')});if(ans.hot.length){s+=ar(240,149,299,149);s+=txt(280,130,'resolve','cv-tick')}}
   else{s+=txt(410,118,'CURRENT OPERATION','cv-label')+rect(305,132,210,38,'cv-cell cv-current')+txt(410,151,f.state.valid?'all matched':f.note.startsWith('Push')?'push opener':'match and pop','cv-value')}
   return wrap2('stack-result',s,Math.max(220,145+Math.max(vals.length,ans?.values.length||1)*42),'Input, stack and result',mono?'The stack contains only unresolved indices. −1 is the default for no greater value.':f.state.valid?'Every opener matched and the stack is empty.':'A closing bracket must match the top, not any earlier opener.');
 }
 if(id==='linked-lists'&&f.graph){
   const g=f.graph,n=g.nodes.length,w=90,gap=75,x=(560-n*w-(n-1)*gap)/2,c=i=>x+i*(w+gap)+w/2,out=new Set(g.edges.map(x=>x[0]));let s=txt(280,18,'Reverse next links, not values','cv-label');
   g.nodes.forEach((v,i)=>{s+=rect(c(i)-45,82,90,45,'cv-cell '+(g.hot.includes(i)?'cv-current':''))+txt(c(i),104,v,'cv-value');if(!out.has(i))s+=txt(c(i),147,'next = null','cv-tick')});
   for(const [a,b] of g.edges){let dir=Math.sign(b-a);s+=ar(c(a)+dir*48,105,c(b)-dir*48,105)}
   for(const [key,y] of [['prev',42],['cur',61]]){let j=g.nodes.indexOf(String(f.state[key]));if(j>=0)s+=txt(c(j),y,key,'cv-value')+ar(c(j),y+8,c(j),79);else s+=txt(key==='prev'?75:485,y,key+' = null','cv-tick')}
   return wrap2('linked-references',s,164,'Linked-list next references and pointers',f.state.cur==='null'?'prev is the new head.':'The reversed prefix and the unread suffix remain separate.');
 }
 if(['sliding-window','variable-window','minimum-window-substring','sliding-window-maximum','two-pointers','binary-search'].includes(id)){
   const a=f.rows[0],n=a.values.length,w=Math.min(65,490/n),x=(560-n*w)/2,c=i=>x+(i+.5)*w,st=f.state,bin=id==='binary-search',pair=id==='two-pointers',dq=id==='sliding-window-maximum';
   let l=st.left??a.hot[0],r=st.right??a.hot.at(-1),s=txt(280,18,bin?'Find the first qualifying boundary':pair?'Compare sorted endpoints':dq?'Window and monotonic deque':'Maintain the active contiguous window','cv-label');
   const pointer=(i,y,lab)=>{if(i<0||i>=n||i===undefined)return;s+=txt(c(i),y,lab,'cv-tick')+ar(c(i),y+8,c(i),70)};
   for(let i=0;i<n;i++){let cls='cv-cell';if(bin){if(st.answer!==undefined&&i===st.answer)cls+=' cv-best';else if(st.low!==undefined&&(i<st.low||i>st.high))cls+=' cv-discard';if(i===st.mid)cls+=' cv-current'}else if(i===l||i===r)cls+=' cv-current';else if(!pair&&l!==undefined&&i>=l&&i<=r)cls+=' cv-best';else if(pair&&i>r)cls+=' cv-discard';s+=rect(x+i*w+2,74,w-4,42,cls)+txt(c(i),95,a.values[i],'cv-value')+txt(c(i),129,i,'cv-tick')}
   if(bin){if(st.mid!==undefined)pointer(st.mid,46,'mid');if(st.low!==undefined)s+=line(x+st.low*w,140,x+st.high*w,140,'cv-measure')+txt(280,155,'Next interval ['+st.low+', '+st.high+')','cv-value');else s+=txt(280,153,'First qualifying index = '+st.answer,'cv-value');return wrap2('search',s,180,'Compared midpoint and remaining search interval',st.answer===undefined?'The high boundary may itself be the answer. The interval shows indices still to inspect.':'No indices remain to inspect; the boundary is determined.')}
   if(l!==undefined&&r!==undefined){pointer(l,32,l===r?'L / R':'left');if(l!==r)pointer(r,51,'right');if(!pair)s+=rect(x+l*w,69,(r-l+1)*w,52,'cv-outline');else s+=line(c(l),143,c(r),143,'cv-measure')+txt((c(l)+c(r))/2,159,st.sum+' vs '+st.target,'cv-value')}
   if(dq){let indices=get('Deque indices')?.values||[],q=arr(indices.map(j=>j+':'+a.values[Number(j)]),177,indices.length?[0]:[],84);s+=txt(280,160,'Deque · front is maximum · index:value','cv-label')+q.s;indices.forEach((j,i)=>s+=ar(c(Number(j)),136,q.c(i),174));s+=txt(280,237,'Output: '+((get('Output')?.values||[]).join(', ')||'not emitted in this step'),'cv-value');return wrap2('window',s,257,'Array, deque and maximum output')}
   if(id==='minimum-window-substring'){const counts={A:0,B:0,C:0};if(l!==undefined)for(let i=l;i<=r;i++)if(Object.hasOwn(counts,a.values[i]))counts[a.values[i]]++;let keys=Object.keys(counts),q=arr(keys.map(k=>k+': '+counts[k]+'/1'),174,keys.flatMap((k,i)=>counts[k]<1?[i]:[]),100);s+=txt(280,159,'Required characters · present / needed','cv-label')+q.s+txt(280,228,'Best: '+(st.best??'—'),'cv-value');return wrap2('window',s,247,'Window, character requirements and best candidate')}
   if(id==='variable-window'){let counts={};if(l!==undefined)for(let i=l;i<=r;i++)counts[a.values[i]]=(counts[a.values[i]]||0)+1;let keys=Object.keys(counts),q=arr(keys.map(k=>k+': '+counts[k]),174,keys.flatMap((k,i)=>counts[k]>1?[i]:[]),80);s+=txt(280,159,'Window character counts','cv-label')+q.s+txt(280,228,Object.values(counts).some(v=>v>1)?'Duplicate → shrink left':'Unique → valid window','cv-value');return wrap2('window',s,247,'Window and its frequency constraint',st.best!==undefined?'Best length so far: '+st.best:'Check the active range before recording a best length.')}
   if(id==='sliding-window'){s+=txt(280,156,'Sum = '+st.sum+' · Best = '+st.best,'cv-value');return wrap2('window',s,181,'Window boundaries and running sum',f.note)}
   return wrap2('pointers',s,180,'Endpoint pointers and target comparison',f.note);
 }
 }


 {const get=n=>f.rows.find(r=>r.label===n);
 const arrow2=(x,y,xx,yy)=>{let dx=xx-x,dy=yy-y,n=Math.hypot(dx,dy)||1,u=dx/n,v=dy/n;return line(x,y,xx,yy,'cv-measure')+'<path d="M '+(xx-u*7-v*4)+' '+(yy-v*7+u*4)+' L '+xx+' '+yy+' L '+(xx-u*7+v*4)+' '+(yy-v*7-u*4)+'" class="cv-measure"/>'};
 const wrap3=(kind,s,h,label,detail='')=>'<div class="cv-visual" data-concept-kind="'+kind+'">'+svg(s,h,label)+(detail?'<div class="cv-equation">'+esc(detail)+'</div>':'')+'</div>';
 if(id==='grid-dp'||id==='two-sequence-dp'||id==='floyd-warshall'){
   const r=f.rows.filter(x=>id==='grid-dp'?/^Row /.test(x.label):true),n=r[0].values.length,w=83,h=61,x=(560-n*w)/2,y=65,c=(i,j)=>[x+(j+.5)*w,y+(i+.5)*h];
   let cur=null,src=[],formula='',s=txt(280,18,id==='grid-dp'?'Count paths into each cell':id==='two-sequence-dp'?'Compare the two prefix endings':'Allow an additional intermediate vertex','cv-label');
   if(id==='grid-dp'){let i=r.findIndex(x=>x.hot.length),j=r[i].hot[0];cur=[i,j];if(i)src.push([i-1,j]);if(j)src.push([i,j-1]);formula=i===0&&j===0?'Start cell = 1 path':'dp['+i+']['+j+'] = '+(i?r[i-1].values[j]:'0')+' + '+(j?r[i].values[j-1]:'0')+' = '+r[i].values[j];}
   if(id==='two-sequence-dp'){let {i,j}=f.state;cur=[i,j];let match='abc'[i-1]==='ac'[j-1];src=match?[[i-1,j-1]]:[[i-1,j],[i,j-1]];formula=match?'Match '+ 'abc'[i-1]+': '+r[i-1].values[j-1]+' + 1 = '+r[i].values[j]:'Mismatch '+ 'abc'[i-1]+' vs '+'ac'[j-1]+': max('+r[i-1].values[j]+', '+r[i].values[j-1]+') = '+r[i].values[j];}
   if(id==='floyd-warshall'&&f.phase>0){cur=[0,2];src=[[0,1],[1,2]];formula='A→B→C costs 3 + 2 = 5; compare with direct cost 10. '+(f.phase===2?'Store 5.':'Next: store the smaller cost.');}
   for(let j=0;j<n;j++)s+=txt(c(0,j)[0],49,id==='two-sequence-dp'?['∅','a','c'][j]:id==='floyd-warshall'?['A','B','C'][j]:j,'cv-tick');
   r.forEach((row,i)=>{s+=txt(x-24,c(i,0)[1],row.label==='Empty'?'∅':id==='grid-dp'?i:row.label,'cv-value');row.values.forEach((val,j)=>{let [xx,yy]=c(i,j),active=cur?.[0]===i&&cur?.[1]===j,dep=src.some(([a,b])=>a===i&&b===j),future=cur&&id!=='floyd-warshall'&&(i>cur[0]||i===cur[0]&&j>cur[1])&&i>=(id==='two-sequence-dp'?1:0)&&j>=(id==='two-sequence-dp'?1:0);s+=rect(xx-w/2+5,yy-h/2+5,w-10,h-10,'cv-cell '+(active?'cv-current':dep?'cv-best':future?'cv-discard':''))+txt(xx,yy,future?'·':val,'cv-value')})});
   if(cur)for(const q of src){let [a,b]=c(...q),[xx,yy]=c(...cur),dx=xx-a,dy=yy-b,len=Math.hypot(dx,dy)||1;s+=arrow2(a+dx/len*24,b+dy/len*24,xx-dx/len*24,yy-dy/len*24)}
   return wrap3(id==='grid-dp'?'matrix':'dp-table',s,y+r.length*h+12,'DP dependency cells, arrows and active destination',formula||'Initial direct-edge distances.');
 }
 if(id==='kruskal'||id==='prim'||id==='bipartite'||id==='bridges'){
   let bip=id==='bipartite',bridge=id==='bridges',nodes=bip?['A','B','C']:['A','B','C','D'],pts=bip?[[100,135],[280,45],[460,135]]:[[65,130],[205,45],[345,130],[495,130]],edges=bip?[[0,1],[1,2],[2,0]]:bridge?[[0,1],[1,2],[2,0],[2,3]]:[[0,1,1],[1,2,2],[0,2,3],[2,3,4]],chosen=(get('Chosen')?.values||[]).map(x=>x.split(':')[0]),front=(get('Frontier')?.values||[]).map(x=>x.split(':')[0]),colors=get('Colors')?.values||[],vis=get('Visited')?.values||[],s=txt(280,18,bip?'Adjacent nodes must have opposite colors':bridge?'A bridge is the only connection to a subtree':'Keep accepted edges visible throughout','cv-label');
   for(const [a,b,w] of edges){let [x,y]=pts[a],[xx,yy]=pts[b],key=nodes[a]+nodes[b],accepted=chosen.includes(key)||chosen.includes(key[1]+key[0]),conflict=bip&&f.state.answer===false&&colors[a]===colors[b],cut=bridge&&get('Bridge')&&a===2&&b===3,skip=id==='kruskal'&&f.note.startsWith('AC connects')&&key==='AC',frontier=front.includes(key);s+=line(x,y,xx,yy,accepted?'cv-edge-accepted':conflict||cut||skip?'cv-edge-rejected':frontier?'cv-edge-frontier':'cv-grid');if(w!==undefined)s+=txt((x+xx)/2,(y+yy)/2-12,w,'cv-value');if(conflict||cut||skip)s+=txt((x+xx)/2,(y+yy)/2+14,conflict?'conflict':cut?'bridge':'skip','cv-tick')}
   nodes.forEach((n,i)=>{let [x,y]=pts[i],col=colors[i],label=col&&col!=='?'?n+' '+col:n,style=col==='red'?'cv-node-red':col==='blue'?'cv-node-blue':vis.includes(n)?'cv-best':'';s+='<circle cx="'+x+'" cy="'+y+'" r="24" class="cv-cell '+style+'"/>'+txt(x,y,n,'cv-value');if(col)s+=txt(x,y+35,col,'cv-tick');const low=get('Low-link')?.values[i],disc=get('Discovery')?.values[i];if(low!==undefined||disc!==undefined)s+=txt(x,y+36,low!==undefined?'low='+low:'disc='+disc,'cv-tick')});
   return wrap3('graph-topology',s,190,bip?'Two-color graph and conflicting edge':bridge?'Bridge and low-link graph':'Minimum spanning tree with selected and frontier edges',bip?'Same-color edge is invalid.':bridge?f.note:'Solid teal = accepted; dashed blue = frontier; red = rejected. Weight: '+(f.state.answer??f.state.weight??0));
 }
 }

 if(d?.kind?.startsWith('authored-')){
   const wrap=(body,h)=>'<div class="cv-visual" data-concept-kind="'+esc(d.kind)+'">'+svg(body,h,d.title)+(d.caption?'<div class="cv-equation">'+esc(d.caption)+'</div>':'')+'</div>';
   const title=txt(280,18,d.title,'cv-label');
   const arrow=(x,y,xx,yy,lab='')=>{const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)||1,u=dx/l,v=dy/l;return line(x,y,xx,yy,'cv-measure')+'<path d="M '+(xx-u*8-v*4)+' '+(yy-v*8+u*4)+' L '+xx+' '+yy+' L '+(xx-u*8+v*4)+' '+(yy-v*8-u*4)+'" class="cv-measure"/>'+(lab?txt((x+xx)/2,(y+yy)/2-8,lab,'cv-tick'):'')};
   if(d.kind==='authored-lanes'){
     const pos=[],n=d.rows.length;let s=title;
     d.rows.forEach((r,i)=>{const width=Math.min(140,440/Math.max(1,r.values.length)),start=(560-width*r.values.length)/2,y=60+i*105;pos.push(r.values.map((_,j)=>[start+(j+.5)*width,y+19,width]));s+=txt(280,y-14,r.label,'cv-label');if(!r.values.length)s+=txt(280,y+20,'empty','cv-tick');r.values.forEach((val,j)=>{s+=rect(start+j*width+3,y,width-6,38,'cv-cell '+(r.hot.includes(j)?'cv-current':r.dim.includes(j)?'cv-discard':''))+txt(start+(j+.5)*width,y+19,val,'cv-value')})});
     const regionCount={};for(const [r,l,h,label] of d.regions||[]){if(!pos[r]?.[l]||!pos[r]?.[h])continue;let [x,y,w]=pos[r][l],xx=pos[r][h][0],offset=regionCount[r]||0;regionCount[r]=offset+1;let by=y+30+offset*15;s+=line(x-w/2+4,by,xx+w/2-4,by,'cv-measure')+line(x-w/2+4,by-5,x-w/2+4,by,'cv-measure')+line(xx+w/2-4,by-5,xx+w/2-4,by,'cv-measure')+txt((x+xx)/2,by+9,label,'cv-tick')}
     for(const [r,i,q,j,label] of d.links||[]){if(!pos[r]?.[i]||!pos[q]?.[j])continue;const [x,y]=pos[r][i],[xx,yy]=pos[q][j];if(r===q){const bend=y-45;s+='<path d="M '+x+' '+(y-21)+' Q '+((x+xx)/2)+' '+bend+' '+xx+' '+(y-21)+'" class="cv-measure" fill="none"/>'+txt((x+xx)/2,bend-2,label,'cv-tick')}else{const dir=Math.sign(yy-y);s+=arrow(x,y+dir*21,xx,yy-dir*21,label)}}
     return wrap(s,70+n*105);
   }
   if(d.kind==='authored-graph'){
     let s=title;const nodes=d.nodes;for(const [i,j,label] of d.edges){const [x,y]=nodes[i],[xx,yy]=nodes[j],dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy)||1;const u=dx/len,v=dy/len;s+=arrow(x+u*28,y+v*22,xx-u*28,yy-v*22,label)}
     nodes.forEach(([x,y,label],i)=>{const width=Math.max(46,Math.min(112,String(label).length*8+14));s+=rect(x-width/2,y-19,width,38,'cv-cell '+(d.hot.includes(i)?'cv-current':''))+txt(x,y,label,'cv-value')});
     return wrap(s,Math.max(...nodes.map(n=>n[1]))+42);
   }
   if(d.kind==='authored-grid'){
     let s=title,n=d.values[0].length,w=Math.min(80,450/n),x=(560-n*w)/2,y=45;d.values.forEach((r,i)=>r.forEach((v,j)=>{s+=rect(x+j*w+2,y+i*54,w-4,48,'cv-cell '+(d.hot.some(([a,b])=>a===i&&b===j)?'cv-current':''))+txt(x+(j+.5)*w,y+i*54+24,v,'cv-value')}));
     for(const [r,c,rr,cc] of d.links){const xx=x+(c+.5)*w,yy=y+r*54+24,xxx=x+(cc+.5)*w,yyy=y+rr*54+24,dx=xxx-xx,dy=yyy-yy,len=Math.hypot(dx,dy)||1;s+=arrow(xx+dx/len*23,yy+dy/len*23,xxx-dx/len*23,yyy-dy/len*23)}
     return wrap(s,65+d.values.length*54);
   }
   if(d.kind==='authored-timeline'){
     const min=Math.min(...d.ranges.map(r=>r[0])),max=Math.max(...d.ranges.map(r=>r[1])),x=v=>80+(v-min)*400/Math.max(1,max-min);let s=title;
     d.ranges.forEach(([l,r,label],i)=>{const y=45+i*48;s+=rect(x(l),y,x(r)-x(l),33,'cv-cell '+(d.hot.includes(i)?'cv-current':''))+txt((x(l)+x(r))/2,y+16,label,'cv-value')});
     for(let i=min;i<=max;i++)s+=txt(x(i),60+d.ranges.length*48,i,'cv-tick');return wrap(s,85+d.ranges.length*48);
   }
   if(d.kind==='authored-venn'){
     let s=title+'<circle cx="225" cy="115" r="78" class="cv-cell cv-best"/><circle cx="335" cy="115" r="78" class="cv-cell cv-current"/>'+txt(175,62,'A','cv-label')+txt(385,62,'B','cv-label')+txt(190,115,d.counts[0],'cv-value')+txt(280,115,d.stage===1?'2 × 2':'2','cv-value')+txt(370,115,d.counts[2],'cv-value');return wrap(s,210);
   }
   if(d.kind==='authored-series'){
     const max=Math.max(1,...d.values,d.threshold),x=i=>75+i*410/Math.max(1,d.values.length-1),y=v=>180-v*130/max;let s=title+line(45,y(d.threshold),520,y(d.threshold),'cv-boundary')+txt(55,y(d.threshold)-9,'budget','cv-tick');
     d.values.forEach((v,i)=>{if(i)s+=line(x(i-1),y(d.values[i-1]),x(i),y(v),'cv-measure');s+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="8" class="cv-cell '+(d.hot.includes(i)?'cv-current':'')+'"/>'+txt(x(i),y(v)-17,v,'cv-value')+txt(x(i),199,i,'cv-tick')});return wrap(s,220);
   }
 }


 if(d?.kind==='three-way'){
   const a=d.values,n=a.length,w=Math.min(68,480/Math.max(n,1)),x=(560-w*n)/2,c=i=>x+(i+.5)*w;
   let s=txt(280,18,'Maintain four regions while sorting 0, 1 and 2','cv-label');
   a.forEach((v,i)=>{const cls=i<d.left?'cv-region-zero':i<d.scan?'cv-region-one':i>d.right?'cv-region-two':'cv-region-unknown';s+=rect(x+i*w+2,87,w-4,42,'cv-cell '+cls+(i===d.scan&&d.scan<=d.right?' cv-focus':''))+txt(c(i),108,v,'cv-value')+txt(c(i),141,i,'cv-tick')});
   const pointer=(i,y,name)=>{const px=Math.max(20,Math.min(540,c(i)));s+=txt(px,y,name,'cv-tick')+line(px,y+8,px,81,'cv-measure')+'<path d="M '+(px-4)+' 76 L '+px+' 82 L '+(px+4)+' 76" class="cv-measure" fill="none"/>'};
   pointer(d.left,31,'left');pointer(d.right,48,'right');if(d.scan<=d.right)pointer(d.scan,65,'scan');
   for(const [l,r,lab] of [[0,d.left-1,'zeroes'],[d.left,d.scan-1,'ones'],[d.scan,d.right,'unknown'],[d.right+1,n-1,'twos']])if(l<=r){const a=x+l*w+3,b=x+(r+1)*w-3;s+=line(a,160,b,160,'cv-measure')+line(a,155,a,160,'cv-measure')+line(b,155,b,160,'cv-measure')+txt((a+b)/2,173,lab,'cv-tick')}
   if(d.op){const a=c(d.op.from),b=c(d.op.to);if(a!==b)s+='<path d="M '+a+' 86 Q '+((a+b)/2)+' 52 '+b+' 86" class="cv-measure" fill="none"/>';s+=txt(280,204,'Swap indices '+d.op.from+' and '+d.op.to,'cv-value')}
   return '<div class="cv-visual" data-concept-kind="three-way">'+svg(s,220,'Three-way partition with zero, one, unknown and two regions')+'<div class="cv-equation">left = '+d.left+' · scan = '+d.scan+' · right = '+d.right+'</div></div>';
 }

 if(d?.kind==='histogram'){
   const a=d.heights,n=a.length,w=420/Math.max(n+1,1),x=i=>55+i*w,base=190,scale=125/Math.max(1,...a);
   let s=txt(280,19,'HEIGHT × WIDTH = AREA','cv-label')+line(40,base,530,base,'cv-axis');
   for(let h=0;h<=Math.max(...a,0);h++){s+=txt(32,base-h*scale+4,h,'cv-tick')+line(40,base-h*scale,530,base-h*scale,'cv-grid')}
   a.forEach((h,i)=>{s+=rect(x(i)+2,base-h*scale,w-4,h*scale,'cv-bar '+(d.stack.includes(i)?'cv-in-stack':'')+(i===d.i?' cv-current':''))+txt(x(i)+w/2,base-h*scale-8,h,'cv-value')+txt(x(i)+w/2,base+20,i,'cv-tick')});
   if(d.i===n)s+=line(x(n),35,x(n),base,'cv-boundary')+txt(x(n)+w/2,base+20,'0*','cv-tick');
   if(d.rect){const r=d.rect;s+=rect(x(r.start)+1,base-r.height*scale,w*r.width-2,r.height*scale,'cv-area')+line(x(r.start),base+32,x(r.end+1),base+32,'cv-measure')+txt((x(r.start)+x(r.end+1))/2,base+49,'width '+r.width,'cv-value');s+=line(x(r.start),40,x(r.start),base,'cv-boundary')+line(x(r.end+1),40,x(r.end+1),base,'cv-boundary');}
   const stack='<div class="cv-stack"><strong>Monotonic stack · top →</strong><div>'+ (d.stack.map(i=>'<span class="cv-stack-item">i='+i+' · h='+a[i]+'</span>').join('')||'<span class="cv-empty">empty</span>')+'</div></div>';
   const calc=d.rect?'<div class="cv-equation">left boundary '+d.rect.left+' · right boundary '+d.rect.right+'<br><strong>'+d.rect.height+' × '+d.rect.width+' = '+d.rect.area+'</strong> &nbsp; Best so far: '+d.best+'</div>':'<div class="cv-equation">'+esc(d.action)+' · Best area: '+d.best+'</div>';
   return '<div class="cv-visual" data-concept-kind="histogram">'+svg(s,255,'Histogram bars and current rectangle')+stack+calc+'</div>';
 }
 if(d?.kind==='palindrome'){
   const n=d.chars.length,w=Math.min(86,440/Math.max(1,n)),start=(560-n*w)/2,x=i=>start+i*w;
   let s=txt(280,24,'Compare both sides of the center','cv-label');
   for(let i=0;i<n;i++){let c='cv-cell';if(i>=d.best.start&&i<d.best.start+d.best.length)c+=' cv-best';if(i===d.l||i===d.r)c+=d.match===false?' cv-mismatch':' cv-current';s+=rect(x(i)+3,82,w-6,54,c)+txt(x(i)+w/2,115,d.chars[i],'cv-value')+txt(x(i)+w/2,152,i,'cv-tick')}
   if(d.c>=0){let cx=x(d.c)+(d.g?w:w/2);s+=line(cx,48,cx,75,'cv-boundary')+txt(cx,42,d.g?'even center':'odd center','cv-tick')}
   for(const [p,label] of [[d.l,'L'],[d.r,'R']])if(p>=0&&p<n&&(label==='L'||d.l!==d.r))s+=txt(x(p)+w/2,179,d.l===d.r?'L / R':label,'cv-value');
   if(d.l>=0&&d.r<n&&d.l!==d.r){s+='<path class="cv-measure" d="M '+(x(d.l)+w/2)+' 79 Q 280 34 '+(x(d.r)+w/2)+' 79" fill="none"/>'}
   return '<div class="cv-visual" data-concept-kind="palindrome">'+svg(s,200,'Palindrome center and outward comparison')+'<div class="cv-equation">Longest so far: <strong>'+esc(d.chars.slice(d.best.start,d.best.start+d.best.length).join('')||'—')+'</strong> · length '+d.best.length+'</div></div>';
 }
 // Shared representations only for frame types whose data supports the semantics.
 const state=f.state||{},rows=f.rows||[];
 if(['sliding-window','variable-window','minimum-window-substring','two-pointers','binary-search','sliding-window-maximum'].includes(id)&&rows[0]?.values.length){
   const a=rows[0].values,n=a.length,w=Math.min(58,484/n),start=(560-n*w)/2,x=i=>start+i*w;
   const valid=Number.isInteger(state.left)&&Number.isInteger(state.right),binary=id==='binary-search',window=id!=='two-pointers'&&!binary;
   let s=txt(280,20,binary?'The remaining search interval':window?'The active contiguous window':'Compare two endpoints','cv-label');
   for(let i=0;i<n;i++){let c='cv-cell';if(binary&&Number.isInteger(state.low)&&Number.isInteger(state.high)&&!(i>=state.low&&i<state.high))c+=' cv-discard';if(rows[0].hot.includes(i))c+=' cv-current';s+=rect(x(i)+2,56,w-4,46,c)+txt(x(i)+w/2,83,a[i],'cv-value')+txt(x(i)+w/2,118,i,'cv-tick')}
   if(valid){let l=state.left,r=state.right;if(l>=0&&r<n&&l<=r){if(window)s+=rect(x(l),51,(r-l+1)*w,56,'cv-outline');s+=txt(x(l)+w/2,143,'L','cv-value')+txt(x(r)+w/2,159,'R','cv-value');}}
   if(binary&&Number.isInteger(state.low)&&Number.isInteger(state.high)){const l=state.low,r=state.high;if(r>l)s+=rect(x(l),51,(r-l)*w,56,'cv-outline');s+=txt(280,147,'Remaining: ['+l+', '+r+')','cv-value')}
   return '<div class="cv-visual" data-concept-kind="'+(binary?'search':window?'window':'pointers')+'">'+svg(s,180,'Active range and pointer positions')+'</div>';
 }
 if(id==='intervals'||id==='greedy'||id==='sweep-line'){
   const parsed=rows.map(r=>({label:r.label,values:r.values.map(v=>String(v).match(/^\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*[\])]/)),hot:r.hot})).filter(r=>r.values.length&&r.values.every(Boolean));
   if(parsed.length){const all=parsed.flatMap(r=>r.values.flatMap(v=>[Number(v[1]),Number(v[2])])),min=Math.min(...all),max=Math.max(...all),x=v=>85+(v-min)*430/Math.max(1,max-min);let y=22,s='';
   for(const r of parsed){s+=txt(12,y,r.label,'cv-left');y+=18;for(let i=0;i<r.values.length;i++){let v=r.values[i],l=Number(v[1]),h=Number(v[2]);s+=rect(x(l),y,x(h)-x(l),20,'cv-interval '+(r.hot.includes(i)?'cv-current':''))+txt(x(l),y-3,l,'cv-tick')+txt(x(h),y-3,h,'cv-tick');y+=34}}
   return '<div class="cv-visual" data-concept-kind="intervals">'+svg(s,y+12,'Intervals drawn to scale on a shared number line')+'</div>';}
 }
 const matrix=rows.filter(r=>/^Row \d+$/.test(r.label));
 if(!['word-search','minimize-max-height-grid-path'].includes(id)&&matrix.length>1&&matrix.every(r=>r.values.length===matrix[0].values.length)){
   const n=matrix[0].values.length,w=Math.min(55,425/n),x=(560-n*w)/2;let s='';
   matrix.forEach((r,i)=>r.values.forEach((v,j)=>{let c='cv-cell '+(r.hot.includes(j)?'cv-current':r.done.includes(j)?'cv-best':'');s+=rect(x+j*w,30+i*40,w-3,37,c)+txt(x+(j+.5)*w,54+i*40,v,'cv-value')}));
   for(let j=0;j<n;j++)s+=txt(x+(j+.5)*w,20,j,'cv-tick');
   matrix.forEach((r,i)=>s+=txt(x-17,54+i*40,i,'cv-tick'));
   return '<div class="cv-visual" data-concept-kind="matrix">'+svg(s,45+matrix.length*40,'Two-dimensional grid with active cells')+'</div>';
 }

 // A stack/queue, a keyed mapping, and a DP dependency each deserve a different geometry.
 const wrap=(kind,body,h,label,extra='')=>'<div class="cv-visual" data-concept-kind="'+kind+'">'+svg(body,h,label)+extra+'</div>';
 const queue=rows.find(r=>/^(Queue|Deque|BFS queue|Monotonic deque)$/i.test(r.label));
 if(id==='union-find'){
   const p=rows.find(r=>r.label==='Parent array')?.values.map(Number);
   if(p){const levels=p.map((_,i)=>{let v=i,k=0;while(p[v]!==v&&k<p.length){v=p[v];k++}return k});
   const coords=p.map((_,i)=>[45+i*470/Math.max(1,p.length-1),46+levels[i]*65]);let s=txt(280,16,'Roots identify connected components','cv-label');
   p.forEach((v,i)=>{if(v===i)return;let [x,y]=coords[i],[xx,yy]=coords[v];s+=line(x,y-19,xx,yy+19,'cv-measure')+txt((x+xx)/2,(y+yy)/2,'↑','cv-tick')});
   p.forEach((v,i)=>{let[x,y]=coords[i];s+='<circle cx="'+x+'" cy="'+y+'" r="19" class="cv-cell '+(v===i?'cv-best':'')+'"/>'+txt(x,y,i,'cv-value')});
   return wrap('dsu',s,Math.max(110,Math.max(...levels)*65+85),'Disjoint-set parent links and roots');}
 }
 if(id==='prefix-sum'){
   const input=rows.find(r=>r.label==='Input'),prefix=rows.find(r=>r.label==='Prefix');
   if(input&&prefix){const n=input.values.length,w=420/(n+1),x=i=>60+i*w;let s=txt(280,20,'Each prefix is a boundary total','cv-label');
   input.values.forEach((v,i)=>{s+=rect(x(i)+w/2+3,52,w-6,44,'cv-cell '+(input.hot.includes(i)?'cv-current':''))+txt(x(i)+w,74,v,'cv-value')});
   prefix.values.forEach((v,i)=>{s+=line(x(i)+w/2,99,x(i)+w/2,116,'cv-grid')+txt(x(i)+w/2,132,v,prefix.hot.includes(i)?'cv-value':'cv-tick')+txt(x(i)+w/2,149,'P'+i,'cv-tick')});
   if(prefix.hot.length===2){const [l,r]=prefix.hot;s+=rect(x(l)+w/2,48,(r-l)*w,52,'cv-outline')+txt(280,177,prefix.values[r]+' − '+prefix.values[l]+' = '+state.answer,'cv-value')}
   return wrap('prefix',s,195,'Prefix totals aligned to array boundaries');}
 }
 if(id==='hash-design'){
   const input=rows.find(r=>r.label==='Input'),map=rows.find(r=>r.label==='Map');
   if(input&&map){let s=txt(280,20,'Look for a previously stored complement','cv-label'),w=400/input.values.length;
   input.values.forEach((v,i)=>{s+=rect(80+i*w,40,w-5,40,'cv-cell '+(input.hot.includes(i)?'cv-current':''))+txt(80+i*w+(w-5)/2,60,v,'cv-value')+txt(80+i*w+(w-5)/2,94,i,'cv-tick')});
   s+=txt(150,119,'KEY','cv-label')+txt(410,119,'STORED INDEX','cv-label');
   map.values.forEach((v,i)=>{const [k,val]=String(v).split(' → ');let y=135+i*38;s+=rect(90,y,120,30,'cv-cell')+txt(150,y+15,k,'cv-value')+line(215,y+15,345,y+15,'cv-measure')+txt(280,y+15,'→','cv-value')+rect(350,y,120,30,'cv-cell')+txt(410,y+15,val??'—','cv-value')});
   return wrap('hash-map',s,Math.max(175,145+38*map.values.length),'Hash-map keys point to stored indices');}
 }
 if(id==='linear-dp'&&Number.isFinite(state.skip)&&Number.isFinite(state.take)){
   let s=txt(280,20,'Choose the better of two legal transitions','cv-label')+rect(65,43,185,55,'cv-cell '+(state.skip>=state.take?'cv-best':''))+rect(310,43,185,55,'cv-cell '+(state.take>=state.skip?'cv-best':''))+txt(157,58,'Skip current','cv-tick')+txt(157,82,state.skip,'cv-value')+txt(402,58,'Take + previous compatible','cv-tick')+txt(402,82,state.take,'cv-value')+line(157,98,252,140,'cv-measure')+line(402,98,308,140,'cv-measure')+rect(195,140,170,48,'cv-current')+txt(280,164,'max = '+state.best,'cv-value');
   return wrap('dp-choice',s,205,'Two dynamic-programming dependencies converge on the optimal state');
 }
 if(queue){
   let n=queue.values.length,w=Math.min(74,430/Math.max(1,n)),x=(560-n*w)/2,s=txt(90,20,'FRONT · REMOVE','cv-label')+txt(466,20,'BACK · ADD','cv-label');
   if(!n)s+=txt(280,68,'Empty queue','cv-tick');else queue.values.forEach((v,i)=>{s+=rect(x+i*w+2,48,w-4,42,'cv-cell '+(i===0?'cv-current':''))+txt(x+(i+.5)*w,69,v,'cv-value')});
   return wrap('queue',s,110,'FIFO queue with front and back');
 }
 if(id==='fenwick-tree'){
   const values=rows.find(r=>r.label==='Tree');
   if(values){let n=values.values.length,w=440/n,x=i=>60+i*w,s=txt(280,18,'Each node covers a lowbit-sized suffix','cv-label');
   for(let i=1;i<=n;i++){let len=i&-i,y=49+Math.log2(len)*38;s+=rect(x(i-len)+2,y,len*w-4,28,'cv-cell '+(values.hot.includes(i-1)?'cv-current':''))+txt(x(i-len)+len*w/2,y+14,'T'+i+' = '+values.values[i-1],'cv-value')}
   for(let i=1;i<=n;i++)s+=txt(x(i-1)+w/2,170,i,'cv-tick');return wrap('fenwick',s,185,'Fenwick tree node ranges');}
 }


 // A diagram of a fixed example is grounded in that example's authored topology.
 const graphSpec={
 'bellman-ford':{nodes:['A','B','C'],edges:[[0,1,4],[0,2,5],[1,2,-3]],directed:true,positions:[[45,95],[180,25],[310,95]],row:'Distances'},
 'kruskal':{nodes:['A','B','C','D'],edges:[[0,1,1],[1,2,2],[0,2,3],[2,3,4]],positions:[[45,95],[125,25],[210,95],[310,95]],row:'Chosen'},
 'prim':{nodes:['A','B','C','D'],edges:[[0,1,1],[1,2,2],[0,2,3],[2,3,4]],positions:[[45,95],[125,25],[210,95],[310,95]],row:'Visited'},
 'bipartite':{nodes:['A','B','C'],edges:[[0,1],[1,2],[2,0]],positions:[[55,100],[175,25],[295,100]],row:'Colors'},
 'tarjan-scc':{nodes:['A','B','C','D'],edges:[[0,1],[1,2],[2,0],[2,3]],directed:true,positions:[[35,95],[110,25],[190,95],[310,95]],row:'Stack'},
 'bridges':{nodes:['A','B','C','D'],edges:[[0,1],[1,2],[2,0],[2,3]],positions:[[35,95],[110,25],[190,95],[310,95]],row:'Low-link'},
 'distance-sum-from-every-tree-node':{nodes:['0','1','2','3'],edges:[[0,1],[1,2],[1,3]],positions:[[175,22],[175,75],[80,130],[270,130]],row:'Answers'},
 'lowest-common-ancestor':{nodes:['3','5','1','6','2'],edges:[[0,1],[0,2],[1,3],[1,4]],tree:true,row:'Nodes'}
 }[id];
 if(graphSpec){
   const r=rows.find(x=>x.label===graphSpec.row)||rows.find(x=>x.label==='Answer'),active=[];
   if(r){
      if(['Visited','Stack'].includes(r.label))for(const v of r.values){let i=graphSpec.nodes.indexOf(v);if(i>=0)active.push(i)}
      else if(r.label==='Chosen')for(const v of r.values){for(const c of v.split(':')[0]){let i=graphSpec.nodes.indexOf(c);if(i>=0&&!active.includes(i))active.push(i)}}
      else active.push(...r.hot);
   }
   const values= r&&['Distances','Answer','Colors','Low-link','Answers'].includes(r.label)?r.values:null;
   const nodes=graphSpec.nodes.map((v,i)=>values?.[i]!==undefined?v+':'+values[i]:v);
   const legend=values?'<p class="cv-caption">Node label: vertex : '+esc(r.label.toLowerCase())+'</p>':'';
   return '<div class="cv-visual" data-concept-kind="graph-topology">'+graphHTML({...graphSpec,nodes,hot:active})+legend+'</div>';
 }
 if(id==='earliest-fully-connected-time'){
   const nodes=['0','1','2','3'],r=rows.find(r=>r.label==='Active edges'),edges=(r?.values||[]).map(v=>v.split('–').map(Number));
   return '<div class="cv-visual" data-concept-kind="dynamic-graph">'+graphHTML({nodes,edges,hot:[],positions:[[50,45],[300,45],[50,115],[300,115]]})+'<p class="cv-caption">Only currently active friendships are drawn.</p></div>';
 }
 if(id==='floyd-cycle'){
   const p=[[65,48],[180,48],[325,48],[325,137]],edges=[[0,1],[1,2],[2,3],[3,1]];let s=txt(280,18,'Follow next references at different speeds','cv-label');
   for(const [i,j] of edges){let[x,y]=p[i],[xx,yy]=p[j],len=Math.hypot(xx-x,yy-y),dx=(xx-x)/len,dy=(yy-y)/len;s+=line(x+dx*23,y+dy*23,xx-dx*23,yy-dy*23,'cv-measure')+txt(xx-dx*31,yy-dy*31,j===1&&i===3?'↖':i===2?'↓':'→','cv-value')}
   p.forEach(([x,y],i)=>{s+='<circle cx="'+x+'" cy="'+y+'" r="21" class="cv-cell '+(state.entry===i||state.slow===i||state.fast===i?'cv-current':'')+'"/>'+txt(x,y,i,'cv-value');let labels=[];if(state.slow===i)labels.push('slow');if(state.fast===i)labels.push('fast');if(state.entry===i)labels.push('entry');if(labels.length)s+=txt(x,y+38,labels.join(' + '),'cv-tick')});
   return wrap('linked-cycle',s,195,'Linked cycle with slow and fast pointers');
 }
 if(id==='two-heaps'){
   const lower=rows.find(r=>r.label==='Lower max-heap values'),upper=rows.find(r=>r.label==='Upper min-heap values');
   if(lower&&upper){let s=txt(140,20,'LOWER HALF · MAX ROOT','cv-label')+txt(420,20,'UPPER HALF · MIN ROOT','cv-label')+line(280,33,280,145,'cv-grid');
   [lower,upper].forEach((r,k)=>{const x0=k*280;r.values.forEach((v,i)=>{let level=Math.floor(Math.log2(i+1)),j=i-(2**level-1),x=x0+(j+.5)*280/(2**level),y=55+level*46;if(i){const parent=(i-1)>>1,pl=Math.floor(Math.log2(parent+1)),pj=parent-(2**pl-1),px=x0+(pj+.5)*280/(2**pl),py=55+pl*46;s+=line(px,py+18,x,y-18,'cv-grid')}s+='<circle cx="'+x+'" cy="'+y+'" r="19" class="cv-cell '+(i===0?'cv-current':'')+'"/>'+txt(x,y,v,'cv-value')});if(!r.values.length)s+=txt(x0+140,68,'empty','cv-tick')});
   s+=txt(280,167,'Median = '+state.median,'cv-value');return wrap('two-heaps',s,190,'Two heap roots and the median (halves shown sorted)');}
 }
 if(id==='backtracking'){
   const r=rows.find(r=>r.label==='Current choice'),depth=state.depth;if(r&&Number.isInteger(depth)){let s=txt(280,18,'Choose or skip one element at each level','cv-label'),chars=['A','B','C'];let mask=0;for(let d=0;d<3;d++)mask=mask*2+(r.values.includes(chars[d])?0:1);
   for(let level=0;level<=3;level++){const count=2**level;for(let j=0;j<count;j++){const x=(j+.5)*560/count,y=47+level*53,active=level<=Math.min(3,depth+1)&&j===(mask>>(3-level));if(level){const px=(Math.floor(j/2)+.5)*560/(count/2),py=y-53;s+=line(px,py+13,x,y-13,active?'cv-measure':'cv-grid')}s+='<circle cx="'+x+'" cy="'+y+'" r="13" class="cv-cell '+(active?'cv-current':'')+'"/>'+txt(x,y,level===0?'∅':j%2?'−':'+'+chars[level-1],'cv-tick')}}
   return wrap('recursion-tree',s,232,'Subset decision tree with the current choice path');}
 }
 if(id==='sweep-line'){
   const ranges=[[1,4],[2,5],[4,6]],x=v=>90+(v-1)*84;let s=txt(280,20,'Half-open meeting intervals','cv-label');
   ranges.forEach(([l,r],i)=>{const y=47+i*38;s+=txt(40,y+10,'#'+(i+1),'cv-tick')+rect(x(l),y,x(r)-x(l),20,'cv-interval')});
   for(let j=1;j<=6;j++)s+=line(x(j),38,x(j),165,'cv-grid')+txt(x(j),180,j,'cv-tick');
   const events=rows.find(r=>r.label==='Events');if(events?.hot.length){let val=events.values[events.hot.at(-1)],n=Number(val.split(':')[0]);if(Number.isFinite(n))s+=line(x(n),34,x(n),166,'cv-boundary')+txt(x(n),28,'sweep','cv-tick')}
   return wrap('sweep',s,200,'Meeting intervals and sweep position');
 }
 if(id==='trapping-rain-water'){
   const a=[3,0,2,0,4],cur=rows.find(r=>r.label==='Height')?.hot||[],upto=state.answer!==undefined?3:state.water===7?3:state.water===4?2:state.water===3?1:0,w=80,x=i=>80+i*w,base=175,scale=32;let s=txt(280,18,'Water fills only the space below the limiting wall','cv-label')+line(40,base,530,base,'cv-axis');
   a.forEach((h,i)=>{s+=rect(x(i)+2,base-h*scale,w-4,h*scale,'cv-bar '+(cur.includes(i)?'cv-current':''))+txt(x(i)+w/2,base+15,i,'cv-tick')+txt(x(i)+w/2,base-h*scale-8,h,'cv-value');if(i>=1&&i<=upto&&h<3)s+=rect(x(i)+2,base-3*scale,w-4,(3-h)*scale,'cv-water')+txt(x(i)+w/2,base-(3+h)*scale/2,3-h,'cv-value')});
   return wrap('water',s,200,'Bar heights and accumulated trapped water','<div class="cv-equation">Water counted: <strong>'+esc(state.answer??state.water??0)+'</strong></div>');
 }
 if(id==='two-sequence-dp'||id==='floyd-warshall'){
   const n=rows[0]?.values.length;if(n&&rows.every(r=>r.values.length===n)){const w=65,x=280-n*w/2;let s=txt(280,18,id==='two-sequence-dp'?'LCS prefix states':'Shortest distance matrix','cv-label');
   rows.forEach((r,i)=>{s+=txt(x-23,53+i*40,r.label==='Empty'?'∅':r.label,'cv-tick');r.values.forEach((v,j)=>{s+=rect(x+j*w,34+i*40,w-4,36,'cv-cell '+(r.hot.includes(j)?'cv-current':''))+txt(x+(j+.5)*w-2,52+i*40,v,'cv-value')})});
   for(let j=0;j<n;j++)s+=txt(x+(j+.5)*w-2,27,id==='two-sequence-dp'?['∅','a','c'][j]:['A','B','C'][j],'cv-tick');
   return wrap('dp-table',s,50+rows.length*40,'Matrix of prefix or distance states');}
 }


 if(id==='string-matching'||id==='z-algorithm'){
   const a=rows.find(r=>r.label==='Pattern'||r.label==='String'),p=rows.find(r=>r.label==='Prefix table'||r.label==='Z');
   if(a&&p){let n=a.values.length,w=Math.min(64,450/n),x=(560-n*w)/2,s=txt(280,20,id==='z-algorithm'?'Matching prefix and Z-box':'Reuse the longest matching proper prefix','cv-label');
   a.values.forEach((v,i)=>{s+=rect(x+i*w+2,49,w-4,43,'cv-cell '+(a.hot.includes(i)?'cv-current':''))+txt(x+(i+.5)*w,70,v,'cv-value')+txt(x+(i+.5)*w,105,i,'cv-tick')});
   p.values.forEach((v,i)=>{s+=rect(x+i*w+2,137,w-4,36,'cv-cell '+(p.hot.includes(i)?'cv-best':''))+txt(x+(i+.5)*w,155,v,'cv-value')});
   if(id==='z-algorithm'&&Number.isInteger(state.l)&&state.r>=state.l){s+=rect(x+state.l*w,45,(state.r-state.l+1)*w,51,'cv-outline')+txt(280,120,'Z-box ['+state.l+', '+state.r+']','cv-tick')}
   if(id==='string-matching'&&Number.isInteger(state.i)){const i=state.i,j=state.j;if(Number.isInteger(j)&&j>0&&f.phase===3){s+=rect(x,45,j*w,51,'cv-outline')+rect(x+(i-j+1)*w,45,j*w,51,'cv-outline')+txt(280,120,'Matching prefix and suffix length '+j,'cv-tick')}else if(f.phase===1&&Number.isInteger(j)){s+=txt(x+(j+.5)*w,118,'j','cv-value')+txt(x+(i+.5)*w,118,'i','cv-value')}}
   return wrap('string-prefix',s,190,'String prefix and suffix comparison with computed table');}
 }
 if(id==='implement-lru-cache'){
   const r=rows.find(r=>r.label==='MRU → LRU');if(r){let n=r.values.length,w=130,gap=40,x=(560-(n*w+(n-1)*gap))/2,s=txt(280,18,'Hash map lookup → linked list node','cv-label');
   r.values.forEach((v,i)=>{let [k,val]=v.split(':'),xx=x+i*(w+gap);s+=rect(xx+25,40,w-50,30,'cv-cell')+txt(xx+w/2,55,'key '+k,'cv-tick')+line(xx+w/2,70,xx+w/2,100,'cv-measure')+txt(xx+w/2,90,'↓','cv-value')+rect(xx,101,w,53,'cv-cell '+(i===0?'cv-current':''))+txt(xx+w/2,117,'key '+k,'cv-tick')+txt(xx+w/2,137,'value '+val,'cv-value');if(i<n-1)s+=txt(xx+w+gap/2,127,'⇄','cv-value')});
   if(n)s+=txt(x+w/2,173,'MRU · front','cv-tick')+txt(x+(n-1)*(w+gap)+w/2,188,'LRU · tail','cv-tick');
   return wrap('lru',s,208,'Map lookup arrows and doubly linked recency list',state.evicted!==undefined?'<div class="cv-equation">Evicted key <strong>'+esc(state.evicted)+'</strong> from both structures.</div>':'');}
 }
 if(id==='knapsack'){
   const items=rows.find(r=>r.label==='Items (weight,value)'),dp=rows.find(r=>r.label.startsWith('Capacity '));
   if(items&&dp&&Number.isInteger(state.capacity)){const item=items.values[items.hot[0]],match=item?.match(/^\((\d+),(\d+)\)$/);if(match){const weight=Number(match[1]),value=Number(match[2]),c=state.capacity,from=c-weight,w=72,x=i=>64+i*w;
   let s=txt(280,20,'Read old capacity before writing the new capacity','cv-label')+rect(194,35,172,37,'cv-cell cv-current')+txt(280,53,'item: w='+weight+', v='+value,'cv-value');
   dp.values.forEach((v,i)=>{s+=rect(x(i),114,w-5,44,'cv-cell '+(i===c?'cv-current':i===from?'cv-best':''))+txt(x(i)+(w-5)/2,136,v,'cv-value')+txt(x(i)+(w-5)/2,172,i,'cv-tick')});
   s+='<path d="M '+(x(from)+33)+' 110 Q 280 65 '+(x(c)+33)+' 110" class="cv-measure" fill="none"/>'+txt(280,94,'+'+value+'  →','cv-value');
   return wrap('knapsack',s,194,'Descending capacity DP dependency','<div class="cv-equation">Read dp['+from+']; add '+value+'; compare with the old dp['+c+']. New dp['+c+'] = <strong>'+esc(state.best)+'</strong>.</div>');}}
 }
 if(id==='binary-search-answer'){
   const a=[2,3,4,5],mid=state.mid??state.answer;if(Number.isInteger(mid)){let groups=[[]],sum=0;
   for(const v of a){if(sum+v>mid){groups.push([]);sum=0}groups.at(-1).push(v);sum+=v}
   let s=txt(280,20,'Proposed capacity: '+mid,'cv-label');
   groups.forEach((g,i)=>{let y=44+i*48,xx=125;s+=txt(62,y+16,'Day '+(i+1),'cv-tick');for(const v of g){let w=310*v/mid;s+=rect(xx,y,w-2,31,'cv-cell cv-best')+txt(xx+w/2,y+15,v,'cv-value');xx+=w}s+=rect(125,y,310,31,'cv-outline')+txt(480,y+15,g.reduce((a,b)=>a+b,0)+' / '+mid,'cv-tick')});
   let ok=groups.length<=2;return wrap('capacity',s,58+groups.length*48,'Shipping groups under the proposed capacity','<div class="cv-equation">'+groups.length+' days needed · <strong>'+ (ok?'Feasible':'Not feasible')+'</strong> (limit 2 days).</div>');}
 }
 if(id==='time-based-key-value-store'){
   const time=[1,4,8],val=['foo','bar','baz'],r=rows.find(r=>r.label==='Timestamps'||r.label==='Values');let x=v=>75+52*v,s=txt(280,20,'Find the latest version at or before the query','cv-label')+line(70,99,530,99,'cv-axis');
   time.forEach((t,i)=>{s+=line(x(t),90,x(t),108,'cv-axis')+rect(x(t)-35,43,70,35,'cv-cell '+(r?.hot.includes(i)?'cv-current':''))+txt(x(t),60,val[i],'cv-value')+txt(x(t),118,t,'cv-tick')});if(f.phase!==0)s+=line(x(6),35,x(6),108,'cv-boundary')+txt(x(6),133,'query 6','cv-tick');
   return wrap('version-timeline',s,154,'Timestamped versions on a number line');
 }


 // The remaining teaching diagrams preserve the original example's data and relationships.
 const rowOf=label=>rows.find(r=>r.label===label);
 const cells=(a,y,hot=[],opts={})=>{const w=Math.min(opts.max||65,460/Math.max(1,a.length)),x=(560-a.length*w)/2;let body='';a.forEach((v,i)=>{body+=rect(x+i*w+2,y,w-4,38,'cv-cell '+(hot.includes(i)?'cv-current':opts.dim?.includes(i)?'cv-discard':''))+txt(x+(i+.5)*w,y+19,v,'cv-value');if(opts.indices)body+=txt(x+(i+.5)*w,y+49,i,'cv-tick')});return {body,x,w,c:i=>x+(i+.5)*w}};
 const arrow=(x,y,xx,yy)=>{let dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy)||1,u=dx/len,v=dy/len;return line(x,y,xx,yy,'cv-measure')+'<path d="M '+(xx-u*9-v*5)+' '+(yy-v*9+u*5)+' L '+xx+' '+yy+' L '+(xx-u*9+v*5)+' '+(yy-v*9-u*5)+'" class="cv-measure"/>'};
 const title=s=>txt(280,18,s,'cv-label');
 const note=s=>'<div class="cv-equation">'+esc(s)+'</div>';
 const tableGrid=(a,hot=[],y=42)=>{let n=a[0].length,w=Math.min(66,430/n),x=(560-n*w)/2,s='';a.forEach((r,i)=>r.forEach((v,j)=>{s+=rect(x+j*w+2,y+i*42,w-4,38,'cv-cell '+(hot.some(([r,c])=>r===i&&c===j)?'cv-current':''))+txt(x+(j+.5)*w,y+i*42+19,v,'cv-value')}));return {body:s,x,w,c:(i,j)=>[x+(j+.5)*w,y+i*42+19]}};
 if(id==='monotonic-stack'||id==='stack'){
   const a=rowOf('Input');if(a){const q=cells(a.values,40,a.hot,{indices:true});let s=title(id==='stack'?'All opening brackets have been matched':'Unresolved indices have no next greater value')+q.body;
   if(id==='stack')s+=txt(280,132,'Stack empty → valid','cv-value');
   else{const ans=rowOf('Answers').values,b=cells(ans,126);s+=b.body;ans.forEach((v,i)=>{s+=arrow(q.c(i),96,b.c(i),122)});s+=txt(280,115,'next greater value for each index','cv-tick')}
   return wrap('stack-result',s,183,'Stack termination and final answers');}
 }
 if(id==='bit-manipulation'){
   const a=rowOf('Input'),bits=rowOf('Accumulator bits'),cur=Number(a.values[a.hot[0]]),res=state.accumulator,prev=cur^res,b=n=>n.toString(2).padStart(bits.values.length,'0').split('');
   let s=title('XOR compares corresponding bits')+cells(b(prev),35).body+txt(43,54,prev,'cv-value')+txt(85,100,'XOR','cv-label')+cells(b(cur),82).body+txt(43,101,cur,'cv-value')+line(144,128,416,128,'cv-axis')+cells(bits.values,142,bits.values.flatMap((v,i)=>v==='1'?[i]:[])).body+txt(43,161,res,'cv-value');
   return wrap('xor-bits',s,195,'Bitwise exclusive OR with operands and result',note(prev+' XOR '+cur+' = '+res+'; equal bits cancel.'));
 }
 if(id==='math-bits'){
   const pair=rowOf('Current pair');if(!pair)return wrap('euclid',title('Remainder zero: stop')+rect(210,55,140,65,'cv-cell cv-best')+txt(280,88,'GCD = '+state.gcd,'cv-value'),140,'GCD result');
   const [a,b]=pair.values.map(Number),r=state.remainder,scale=440/a;let s=title('Divide into complete groups and a remainder'),x=60;for(let i=0;i<Math.floor(a/b);i++){s+=rect(x,55,b*scale-2,54,'cv-cell')+txt(x+b*scale/2,82,b,'cv-value');x+=b*scale}if(r)s+=rect(x,55,r*scale-2,54,'cv-current')+txt(x+r*scale/2,82,r,'cv-value');s+=txt(280,135,a+' = '+Math.floor(a/b)+' × '+b+' + '+r,'cv-value')+txt(280,163,'Next: gcd('+b+', '+r+')','cv-tick');return wrap('euclid',s,182,'Euclidean division into groups');
 }
 if(id==='reservoir-sampling'){
   const a=rowOf('Stream'),i=a.hot[0],q=cells(a.values,42,[i],{dim:a.values.flatMap((_,j)=>j>i?[j]:[])});let s=title('One retained sample from the observed stream')+q.body+arrow(q.c(i),85,280,128)+rect(210,130,140,48,'cv-cell cv-best')+txt(280,154,state.selected,'cv-value')+txt(280,116,'replace with probability '+state.probability,'cv-tick');return wrap('reservoir',s,195,'Streaming sample and replacement probability');
 }
 if(id==='difference-array'){
   const r=rows[0];let s=title('Mark endpoints instead of touching every element'),q=cells(r.values,92,r.hot,{indices:true});s+=q.body;
   if(r.label==='Difference'){let [l,h]=r.hot;if(l!==undefined&&h!==undefined){s+=rect(q.x+l*q.w,43,(h-l)*q.w,27,'cv-area')+txt((q.c(l)+q.c(h))/2-q.w/2,56,'range addition','cv-tick')+arrow(q.c(l),72,q.c(l),89)+arrow(q.c(h),72,q.c(h),89)+txt(q.c(l),37,'start +','cv-tick')+txt(q.c(h),37,'stop −','cv-tick')}}
   else{for(let i=0;i<r.values.length-1;i++)s+=arrow(q.c(i)+13,75,q.c(i+1)-13,75);s+=txt(280,52,'Accumulate from left to right','cv-value')}
   return wrap('difference',s,155,'Range markers and prefix accumulation');
 }
 if(id==='kadane'){
   const a=rowOf('Input'),i=a.hot[0],v=a.values.map(Number);let start=0,bestStart=0,bestEnd=0,end=v[0],best=v[0];for(let j=1;j<=i;j++){if(v[j]>end+v[j]){end=v[j];start=j}else end+=v[j];if(end>best){best=end;bestStart=start;bestEnd=j}}const q=cells(a.values,68,[i],{indices:true,dim:a.values.flatMap((_,j)=>j>i?[j]:[])});let s=title('Restart or extend the best range ending here')+q.body+rect(q.x+start*q.w,62,(i-start+1)*q.w,50,'cv-outline')+txt(280,135,'Current ending sum: '+state.ending,'cv-value')+rect(q.x+bestStart*q.w,148,(bestEnd-bestStart+1)*q.w,21,'cv-area')+txt(280,188,'Best sum so far: '+state.best,'cv-value');return wrap('kadane',s,205,'Current and best contiguous subarray');
 }
 if(id==='count-subarrays-target-sum'){
   const a=rowOf('Input'),p=[0];a.values.forEach(v=>p.push(p.at(-1)+Number(v)));const i=a.hot[0],w=460/(a.values.length+1),x=j=>50+j*w;let s=title('Equal prefix differences identify matching ranges');
   a.values.forEach((v,j)=>s+=rect(x(j)+w/2+2,72,w-4,38,'cv-cell '+(j===i?'cv-current':''))+txt(x(j)+w,91,v,'cv-value'));p.forEach((v,j)=>s+=txt(x(j)+w/2,127,j<=(i??-1)+1?v:'?','cv-tick'));
   if(i!==undefined)for(let j=0;j<=i;j++)if(p[i+1]-p[j]===2){let l=x(j)+w/2,r=x(i+1)+w/2;s+='<path d="M '+l+' 66 Q '+((l+r)/2)+' '+(26+j*7)+' '+r+' 66" class="cv-measure" fill="none"/>'}s+=txt(280,153,'Matching subarrays so far: '+state.count,'cv-value');return wrap('prefix-difference',s,172,'Prefix boundary values and matching spans');
 }
 if(id==='compressed-vector-dot-product'){
   const a=[['1:2','4:3'],['0:5','4:7']],r=[rowOf('A'),rowOf('B')],p=r.map(x=>x?.hot[0]??1);let s=title('Merge nonzero index lists; multiply only equal indices');for(let j=0;j<2;j++){s+=txt(65,62+j*82,j?'B':'A','cv-label');a[j].forEach((v,k)=>{let x=170+k*190,y=42+j*82;s+=rect(x,y,120,42,'cv-cell '+(k===p[j]?'cv-current':''))+txt(x+60,y+21,v,'cv-value');if(k===0)s+=arrow(x+124,y+21,x+184,y+21)})}if(state.answer!==undefined)s+=arrow(420,87,420,120)+txt(280,195,'3 × 7 = 21','cv-value');return wrap('sparse-merge',s,214,'Sparse vector pointers and matching index');
 }
 if(id==='rolling-hash'){
   const a=['1','2','3','4','5'],r=rowOf('Digits'),hot=r?.hot||[2,3],q=cells(a,60,hot,{indices:true}),v=state.hash??34;let s=title('Slide the hashed substring, then verify matching text')+q.body+rect(q.x+hot[0]*q.w,55,2*q.w,48,'cv-outline')+arrow((q.c(hot[0])+q.c(hot[1]))/2,112,280,142)+rect(210,144,140,40,'cv-cell '+(v===34?'cv-best':''))+txt(280,164,'hash '+v,'cv-value');return wrap('rolling-window',s,198,'Rolling substring hash and active range',note(v===34?'Hash equals 34; compare digits before accepting.':'Target hash: 34.'));
 }
 if(id==='decompress-nested-repeats'){
   const ctx=rowOf('Context')?.values||[],q=cells(Array.from('3[a2[c]]'),40,rowOf('Input')?.hot||[]),s=title('Suspend outer strings until a bracket closes')+q.body;let b=s+txt(140,109,'Saved contexts','cv-label')+txt(420,109,'Current text','cv-label');
   ctx.slice().reverse().forEach((v,i)=>{b+=rect(55,125+i*40,170,33,'cv-cell '+(!i?'cv-current':''))+txt(140,141+i*40,v,'cv-value')});if(!ctx.length)b+=txt(140,145,'empty','cv-tick');b+=rect(312,125,216,45,'cv-cell cv-best')+txt(420,147,state.answer??state.current??'—','cv-value');if(ctx.length)b+=arrow(230,147,305,147);return wrap('decode-stack',b,Math.max(192,130+ctx.length*40),'Nested repeat stack and current decoded string');
 }
 if(id==='balanced-cut-overlap-squares-union-area'){
   let x=v=>145+v*90,y=v=>305-v*90,s=title('Count union area once in overlapping squares');s+=rect(x(0),y(2),180,180,'cv-cell cv-best')+rect(x(1),y(3),180,180,'cv-cell cv-current')+rect(x(1),y(2),90,90,'cv-area');let h=state.answer??(state.cumulative===2?1:state.cumulative===5?2:state.half?3:0);s+=line(x(0)-25,y(h),x(3)+25,y(h),'cv-boundary')+txt(100,y(h),'y='+h,'cv-value');for(let j=0;j<=3;j++){s+=txt(x(j),322,j,'cv-tick')}return wrap('union-area',s,340,'Overlapping squares and horizontal sweep line',note(state.answer!==undefined?'Half of union area 7 is 3.5; cut at y=1.5.':'Overlap is counted once, not twice.'));
 }
 if(id==='k-pairs-smallest-sums'){
   const a=[1,7,11],b=[2,4,6],front=rowOf('Heap candidates')?.values||[],out=rowOf('Output')?.values||[];let s=title('Sorted pair-sum grid: advance the popped row'),w=86,x=151;
   a.forEach((v,i)=>{s+=txt(x-33,68+i*48,'A='+v,'cv-tick');b.forEach((u,j)=>{let k='('+v+','+u+')',c=front.some(z=>z.startsWith(k+':'))?'cv-current':out.includes(k)?'cv-best':'';s+=rect(x+j*w,49+i*48,w-5,40,'cv-cell '+c)+txt(x+j*w+40,69+i*48,v+u,'cv-value')})});b.forEach((v,j)=>s+=txt(x+j*w+40,38,'B='+v,'cv-tick'));return wrap('pair-frontier',s,205,'Pair-sum matrix, frontier and emitted cells',note('Highlighted frontier candidates compete for the next smallest sum.'));
 }
 if(id==='sliding-window-average-excluding-top-k'){
   const keep=rowOf('Keep'),exclude=rowOf('Exclude');if(keep&&exclude){let s=title('Partition the window by rank'),a=cells(keep.values,55,[]),b=cells(exclude.values,130,[0]);s+=a.body+b.body+txt(280,43,'included values','cv-tick')+txt(280,118,'excluded largest','cv-tick');return wrap('rank-partition',s,182,'Kept values and excluded maximum',note('Average = '+state.sum+' / '+keep.values.length+' = '+state.average));}
   const out=rowOf('Output');return wrap('rank-partition',title('Averages after each slide')+cells(out.values,55).body,110,'Computed averages');
 }
 if(id==='permutations'){
   const path=rowOf('Path')?.values||[],unused=rowOf('Unused')?.values||['A','B','C'].filter(x=>!path.includes(x)),out=rowOf('Remaining outputs')?.values||[];let s=title('Choose an unused item; restore it on return'),q=cells(path,65);s+=q.body+txt(280,52,'Current path','cv-tick')+txt(280,133,'Unused choices','cv-tick');const u=cells(unused,147);s+=u.body;unused.forEach((v,j)=>{s+=arrow(u.c(j),143,path.length?q.c(path.length-1):280,108)});if(out.length)s+=txt(280,211,out.join(' · '),'cv-value');return wrap('permutation-path',s,230,'Current permutation path and available choices');
 }
 if(id==='word-search'){
   const a=[['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],path=[[0,0],[0,1],[0,2],[1,2],[2,2],[2,1]],n=state.answer?6:(state.matched||'').length,q=tableGrid(a,path.slice(0,n));let s=title('Trace the word through adjacent cells')+q.body;for(let i=1;i<n;i++){let [x,y]=q.c(...path[i-1]),[xx,yy]=q.c(...path[i]);let dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy);s+=arrow(x+dx/l*17,y+dy/l*17,xx-dx/l*17,yy-dy/l*17)}return wrap('word-path',s,183,'Word-search path on the complete board');
 }
 if(id==='fenwick-tree'&&!rowOf('Tree')){
   let s=title('Prefix(3) decomposes into two disjoint blocks')+rect(65,60,280,44,'cv-cell cv-best')+txt(205,82,'tree[2] = 8','cv-value')+rect(349,60,140,44,'cv-current')+txt(419,82,'tree[3] = 3','cv-value')+txt(280,135,'8 + 3 = 11','cv-value');return wrap('fenwick',s,155,'Two disjoint Fenwick prefix blocks');
 }
 if(id==='ordered-set-balanced-bst'){
   const a=[2,5,8,11],x=v=>65+(v-2)*45;let s=title('Predecessor and successor surround the query')+line(45,95,520,95,'cv-axis');a.forEach(v=>{s+=line(x(v),83,x(v),107,'cv-measure')+txt(x(v),121,v,'cv-value')});s+=line(x(6),43,x(6),108,'cv-boundary')+txt(x(6),35,'query 6','cv-value')+arrow(x(6)-5,68,x(5)+4,68)+arrow(x(6)+5,68,x(8)-4,68)+txt(x(5),52,'floor','cv-tick')+txt(x(8),52,'ceiling','cv-tick');return wrap('ordered-neighbors',s,148,'Ordered keys and nearest bounds');
 }
 if(id==='autocomplete-trie-topk'){
   const ranked=(rowOf('Ranked')||rowOf('Candidates')).values,words=new Map(ranked.map(v=>v.split(':'))),nodes=['root','c','a','t','r',...(words.has('cart')?['t']:[])],edges=[[0,1],[1,2],[2,3],[2,4],...(words.has('cart')?[[4,5]]:[])],positions=[[35,75],[100,75],[165,75],[245,30],[245,110],[315,110]];nodes[3]+=':'+words.get('cat');nodes[4]+=':'+words.get('car');if(nodes.length===6)nodes[5]+=':'+words.get('cart');return '<div class="cv-visual" data-concept-kind="ranked-trie">'+graphHTML({nodes,edges,positions,hot:[1,2],directed:true})+note('Prefix ca shares a path; rank terminal weights: '+ranked.join(', '))+'</div>';
 }
 if(id==='clone-graph'){
   const n=rowOf('Clone edges')?3:rowOf('Map')?.values.length??1,pts=[[75,55],[35,140],[125,140]],s0=title('One clone identity per original vertex');let s=s0;
   for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){s+=line(...pts[i],...pts[j],'cv-grid');if(rowOf('Clone edges'))s+=line(pts[i][0]+350,pts[i][1],pts[j][0]+350,pts[j][1],'cv-grid')}
   pts.forEach(([x,y],i)=>{let v='ABC'[i];s+='<circle cx="'+x+'" cy="'+y+'" r="19" class="cv-cell"/>'+txt(x,y,v,'cv-value');if(i<n){s+='<circle cx="'+(x+350)+'" cy="'+y+'" r="19" class="cv-cell cv-best"/>'+txt(x+350,y,v+'′','cv-value')+arrow(x+22,y,x+328,y)}});return wrap('clone-identities',s,174,'Original and clone identities joined by mapping arrows');
 }
 if(id==='coin-change'){
   const r=rowOf('DP'),q=cells(r.values,100,r.hot,{indices:true}),s0=title('Minimum coins from already solved amounts');let s=s0+q.body;for(const i of r.hot){if(i===0)continue;let val=Number(r.values[i]);for(const c of [1,3,4])if(i>=c&&Number(r.values[i-c])+1===val){s+='<path d="M '+q.c(i-c)+' 96 Q '+((q.c(i-c)+q.c(i))/2)+' 34 '+q.c(i)+' 96" class="cv-measure" fill="none"/>'+txt((q.c(i-c)+q.c(i))/2,50,'+'+c,'cv-tick');break}}return wrap('coin-dependency',s,166,'Coin change recurrence links amounts');
 }
 if(id==='lis'){
   const a=rowOf('Input'),t=rowOf('Tails'),q=cells(a.values,45,a.hot,{dim:a.values.flatMap((_,i)=>i>a.hot[0]?[i]:[])}),b=cells(t.values,136,t.hot,{indices:true});let s=title('Replace the smallest possible ending value')+q.body+b.body+arrow(q.c(a.hot[0]),86,b.c(t.hot[0]),132)+txt(280,116,'lower_bound in tails','cv-tick');return wrap('lis-tails',s,196,'Incoming value updates the tails position',note('Length '+state.length+'; tails is not necessarily an actual subsequence.'));
 }
 if(id==='lis-adjacent-diff-at-most-k'){
   const r=rowOf('Best by value'),sub=rowOf('Subsequence');let s=title('Only extend values in [x−k, x−1]');if(r||sub){const a=r?r.values.map(v=>v.split(':')):sub.values.map((v,i)=>[v,i+1]),x=v=>60+Number(v)*27;a.forEach(([v,n])=>{s+=rect(x(v),145-Number(n)*21,22,Number(n)*21,'cv-bar cv-best')+txt(x(v)+11,157,v,'cv-tick')+txt(x(v)+11,135-Number(n)*21,n,'cv-value')});s+=line(48,145,510,145,'cv-axis')}else s+=cells(rowOf('Input').values,75).body;return wrap('bounded-lis',s,178,'Best subsequence length indexed by ending value');
 }
 if(id==='odd-even-jump'){
   const a=[10,13,12,14,15],q=cells(a,81,[],{indices:true}),odd=[2,3,3,4,-1],even=[-1,2,-1,-1,-1];let s=title('Alternate odd and even jump destinations')+q.body;
   if(!rowOf('Array'))for(let i=0;i<a.length;i++){for(const [j,y,bend] of [[odd[i],76,31],[even[i],134,182]])if(j>=0)s+='<path d="M '+q.c(i)+' '+y+' Q '+((q.c(i)+q.c(j))/2)+' '+bend+' '+q.c(j)+' '+y+'" class="cv-measure" fill="none"/>'}
   const good=rowOf('Odd good');if(good)good.values.forEach((v,i)=>s+=txt(q.c(i),154,v==='true'?'✓':v==='false'?'×':'?','cv-value'));return wrap('jump-arcs',s,191,'Odd jumps above, even jumps below, reachable starts marked');
 }
 if(id==='interval-dp'){
   const a=['1','3','1','5','1'],q=cells(a,47),s0=title('Choose the last balloon inside each interval');let s=s0+q.body;const r=rows[0];if(r.label==='Singleton scores'||r.label==='Length-2 scores'){let len=r.label==='Singleton scores'?1:2;r.values.forEach((v,i)=>{let x=q.x+(i+1)*q.w;s+=rect(x,110+i*28,len*q.w,23,'cv-area')+txt(x+len*q.w/2,121+i*28,v,'cv-value')})}if(r.label==='Scores by last')r.values.forEach((v,i)=>{s+=arrow(q.c(i+1),89,q.c(i+1),124)+txt(q.c(i+1),142,v,'cv-value')});return wrap('interval-dp',s,205,'Balloon intervals and choices for the final removal');
 }
 if(id==='bitmask-dp'){
   const a=rowOf('DP').values,p=[[280,42],[145,107],[415,107],[280,185]],edges=[[0,1],[0,2],[1,3],[2,3]];let s=title('Add one unused job per transition');edges.forEach(([i,j])=>{let [x,y]=p[i],[xx,yy]=p[j];s+=arrow(x,y+17,xx,yy-17)});p.forEach(([x,y],i)=>s+=rect(x-44,y-16,88,32,'cv-cell '+(rowOf('DP').hot.includes(i)?'cv-current':''))+txt(x,y,i.toString(2).padStart(2,'0')+': '+a[i],'cv-value'));return wrap('mask-dag',s,212,'Assignment mask state graph');
 }
 if(id==='state-machine-dp'){
   let s=title('Two states: holding a share or holding cash')+rect(55,63,180,67,'cv-cell cv-best')+rect(325,63,180,67,'cv-cell cv-current')+txt(145,82,'CASH','cv-label')+txt(415,82,'HOLD','cv-label')+txt(145,109,state.cash??state.answer,'cv-value')+txt(415,109,state.hold??1,'cv-value')+arrow(238,77,322,77)+txt(280,62,'buy','cv-tick')+arrow(322,118,238,118)+txt(280,137,'sell','cv-tick');return wrap('state-machine',s,158,'Buy and sell state transitions');
 }
 if(id==='modular-exponentiation'){
   const a=rowOf('Exponent bits')?.values||['0'];let s=title('Read low bit, square base, halve exponent')+cells(a,43,[a.length-1]).body+rect(45,115,140,45,'cv-cell')+txt(115,137,'base '+(state.base??4),'cv-value')+rect(375,115,140,45,'cv-cell cv-best')+txt(445,137,'result '+(state.result??state.answer),'cv-value')+arrow(189,137,371,137)+txt(280,119,'multiply if bit 1','cv-tick');return wrap('binary-power',s,177,'Binary exponentiation bit and accumulator');
 }
 if(id==='sieve'){
   const a=rowOf('Candidates')?.values||Array.from({length:11},(_,i)=>[2,3,5,7,11].includes(i+2)?String(i+2):'×'),n=a.length,w=74;let s=title('Cross out multiples; remaining values are prime');a.forEach((v,i)=>{let x=60+(i%6)*w,y=44+Math.floor(i/6)*54;s+=rect(x,y,w-5,40,'cv-cell '+(v==='×'?'cv-discard':rowOf('Candidates')?.hot.includes(i)?'cv-current':!rowOf('Candidates')?'cv-best':''))+txt(x+(w-5)/2,y+20,i+2,'cv-value');if(v==='×')s+=line(x+8,y+8,x+w-13,y+32,'cv-boundary')+line(x+8,y+32,x+w-13,y+8,'cv-boundary')});return wrap('sieve',s,163,'Prime sieve with crossed-out composites');
 }
 if(id==='bitmask-subsets'){
   const bits=rowOf('Bits')?.values||['0','0','0'],q=cells(bits,48,bits.flatMap((v,i)=>v==='1'?[i]:[])),b=cells(['A','B','C'],129,bits.flatMap((v,i)=>v==='1'?[i]:[]));let s=title('Each bit controls one element')+q.body+b.body;bits.forEach((v,i)=>{if(v==='1')s+=arrow(q.c(i),90,b.c(i),125)});return wrap('bit-selection',s,185,'Mask bits select elements');
 }
 if(id==='top-k-subset-sums-descending'){
   const a=rowOf('Heap exclusions')?.values||[],out=rowOf('Output').values;let s=title('Largest sums come from smallest exclusions')+txt(280,42,'Total = 6','cv-value');a.forEach((v,i)=>{let x=80+i*145;s+=rect(x,70,130,42,'cv-cell '+(!i?'cv-current':''))+txt(x+65,91,v,'cv-value')});if(a.length)s+=arrow(145,115,280,145);s+=cells(out,151,[],{max:90}).body;return wrap('exclusion-frontier',s,207,'Exclusion candidates and emitted subset sums');
 }
 if(id==='median-of-merged-rle-arrays'){
   const spans=[[1,2],[2,3],[5,1]],x=i=>60+i*72;let s=title('Count complete runs without expanding the data'),start=0;spans.forEach(([v,n])=>{s+=rect(x(start),55,n*72-3,46,'cv-cell '+(n===3?'cv-best':''))+txt(x(start)+n*36,78,v+' × '+n,'cv-value');start+=n});for(let j=0;j<6;j++)s+=txt(x(j)+36,117,j,'cv-tick');if(state.middle1!==undefined||state.answer!==undefined){for(const j of [2,3])s+=arrow(x(j)+36,151,x(j)+36,123);s+=txt(280,171,'middle ranks 2 and 3','cv-value')}return wrap('run-ranks',s,190,'Compressed runs laid out by rank');
 }
 if(id==='find-all-recipes-producible'){
   const nodes=['flour','yeast','meat','eggs','bread','sandwich','cake'],positions=[[38,35],[38,95],[38,155],[38,215],[185,65],[315,125],[185,215]],edges=[[0,4],[1,4],[4,5],[2,5],[3,6]],ready=rowOf('Ready')?.values||[],made=rowOf('Produced')?.values||[];return '<div class="cv-visual" data-concept-kind="recipe-dependencies">'+graphHTML({nodes,positions:positions.map(([x,y])=>[x,y*.65]),edges,directed:true,hot:nodes.flatMap((v,i)=>ready.includes(v)||made.includes(v)||i<3?[i]:[])})+note('Eggs are unavailable; cake remains blocked.')+'</div>';
 }
 if(id==='count-smaller-elements-to-right'){
   const a=[5,2,6,1],ans=rowOf('Answer')?.values||['?','?','?','?'],freq=rowOf('Frequency')?.values||[1,1,1,1],q=cells(a,42),b=cells(ans,100);let s=title('Scan right to left; count strictly smaller ranks')+q.body+b.body+txt(280,94,'answers','cv-tick');freq.forEach((v,i)=>{let x=110+i*90,h=Number(v)*25;s+=rect(x,207-h,68,h,'cv-bar cv-best')+txt(x+34,218,[1,2,5,6][i],'cv-tick')});return wrap('rank-frequency',s,240,'Input answers and rank frequency bars');
 }
 if(id==='compute-turnstile-crossing-times'){
   const a=rowOf('Answer')?.values||['?','?','?','?'];let s=title('The door serves one direction per second')+rect(245,45,70,64,'cv-cell cv-current')+txt(280,77,'DOOR','cv-value')+arrow(85,62,240,62)+arrow(475,94,320,94)+txt(120,40,'enter','cv-tick')+txt(440,119,'exit','cv-tick');
   a.forEach((v,i)=>{let x=80+i*105;s+=rect(x,155,85,38,'cv-cell '+(v==='?'?'cv-discard':'cv-best'))+txt(x+42,174,'P'+i+': '+v,'cv-value')});return wrap('turnstile',s,212,'Opposite direction doorway and crossing times');
 }
 if(id==='largest-single-color-rectangle'){
   const a=[['B','A','A','C'],['B','A','A','B'],['C','C','A','A'],['B','B','C','C']],r=rows.find(r=>/^Row /.test(r.label)),i=r?Number(r.label.slice(4)):3,q=tableGrid(a,a.flatMap((row,j)=>row.flatMap((v,k)=>v==='A'&&j<=i?[[j,k]]:[]))),h=rowOf('Heights')?.values||['0','0','0','0'];let s=title('Build consecutive A heights down each column')+q.body;h.forEach((v,j)=>{let x=q.x+j*q.w;s+=rect(x+3,272-Number(v)*18,q.w-6,Number(v)*18,'cv-bar cv-best')+txt(x+q.w/2,287,v,'cv-tick')});if(i>=1)s+=rect(q.x+q.w,42,2*q.w,80,'cv-area');return wrap('color-histogram',s,300,'Matrix color runs and resulting histogram',note('Best rectangle area: '+(state.best??state.answer)));
 }
 if(id==='minimize-max-height-grid-path'){
   const a=[[0,4,6],[1,2,5],[8,3,7]],path=[[0,0],[1,0],[1,1],[2,1],[2,2]],hot=state.answer?path:rowOf('Heap')?[[1,0],[0,1]]:rows.flatMap(r=>/^Row /.test(r.label)?r.hot.map(c=>[Number(r.label.slice(4)),c]):[]),q=tableGrid(a,hot);let s=title('Minimize the highest cell along a path')+q.body;if(state.answer)for(let i=1;i<path.length;i++){let [x,y]=q.c(...path[i-1]),[xx,yy]=q.c(...path[i]);let dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy);s+=arrow(x+dx/l*16,y+dy/l*16,xx-dx/l*16,yy-dy/l*16)}return wrap('bottleneck-grid',s,181,'Grid frontier and bottleneck route');
 }

 const st=rows.find(r=>/^(Stack|Stack indices|Monotone stack|Stack \(bottom → top\))$/i.test(r.label));
 if(st){const h=34,x=190,w=180;let s=txt(280,20,'Top of stack','cv-label');st.values.slice().reverse().forEach((v,i)=>{s+=rect(x,35+i*h,w,h-4,'cv-cell '+(i===0?'cv-current':''))+txt(x+w/2,55+i*h,v,'cv-value')});if(!st.values.length)s+=txt(280,60,'Empty','cv-tick');return '<div class="cv-visual" data-concept-kind="stack">'+svg(s,Math.max(90,50+st.values.length*h),'Stack shown vertically with top at the top')+'</div>';}
 return '';
}

function scene(f,id){const graphic=diagramSVG(f,id)+(f.graph&&id!=='linked-lists'?graphHTML(f.graph):'');const raw=f.rows.map(r=>'<div class="ap-row-label">'+esc(r.label)+'</div><div class="ap-cells">'+(r.values.length?r.values.map((v,i)=>'<div class="ap-cell '+(r.hot.includes(i)?'hot':r.done.includes(i)?'done':'')+'">'+esc(v)+'<small>'+i+'</small></div>').join(''):'<span class="muted small">empty</span>')+'</div>').join('')+'<div class="ap-state">'+Object.entries(f.state).map(([k,v])=>'<span>'+esc(k)+': '+esc(v)+'</span>').join('')+'</div>';const core={bfs:['Queue','Distances'],dfs:['Call stack','Visit order'],trees:['Output'],heaps:['Stream','Heap array'],'shortest-path':['Distance A, B, C, D'],'topological-sort':['Indegrees','Queue','Order'],'hash-design':['Map'],'union-find':['Parent array'],'tarjan-scc':['Discovery','Low-link','Stack','Components'],'bridges':['Discovery','Low-link','Bridge'],'kruskal':['Chosen'],'prim':['Frontier','Visited'],'find-all-recipes-producible':['Missing counts','Ready','Produced']}[id]||[];const main=f.rows.filter(r=>core.includes(r.label));const companion=main.length?'<div class="cv-companion">'+main.map(r=>'<div><strong>'+esc(r.label)+'</strong><div class="cv-companion-values">'+(r.values.map((v,i)=>'<span class="'+(r.hot.includes(i)?'active':r.done.includes(i)?'done':'')+'">'+esc(v)+'</span>').join('')||'<span>empty</span>')+'</div></div>').join('')+'</div>':'';return graphic?graphic+companion+(f.rows.length||Object.keys(f.state).length?'<details class="cv-raw"><summary>Show container values and variables</summary>'+raw+'</details>':''):raw}
function mount(host, options, preferred) {
  if(!options.length||host.dataset.apMounted)return;
  host.dataset.apMounted='1';host.classList.add('ap-lab');
  const chosen=options.find(x=>x.id===preferred)||options[0];
  host.innerHTML='<div class="ap-lab-header"><div><div class="eyebrow">Interactive algorithm lab</div><div class="ap-lab-title"></div></div><select class="ap-select" aria-label="Choose algorithm">'+options.map(d=>'<option value="'+d.id+'">'+esc(d.title)+'</option>').join('')+'</select></div><div class="ap-desc"></div><section class="cv-learning-contract"><strong>What stays true as the algorithm runs</strong><p data-invariant></p></section><div data-custom-example hidden class="cv-custom"><label data-custom-label></label><input type="text" data-custom-input aria-label="Custom example input"><button type="button" data-custom-apply>Visualize input</button><button type="button" data-custom-default>Use default</button><span role="status" data-custom-status></span></div><div class="ap-flow"></div><div class="cv-stage"><div class="cv-stage-head"><span data-phase-name></span><span data-progress></span></div><div class="ap-scene"></div></div><div class="cv-explanation"><strong>What happens in this step?</strong><div class="ap-note" aria-live="polite"></div></div><details class="cv-state-details"><summary>Inspect state changes</summary><div class="ap-note" data-lab-changes></div></details><div class="ap-lab-controls"><button data-lab="reset" type="button">↺ Reset</button><button data-lab="prev" type="button">← Prev</button><button data-lab="play" type="button">▶ Play</button><button data-lab="next" type="button" class="ap-primary">Next →</button><input type="range" min="0" value="0" aria-label="Algorithm step"><output></output><select class="ap-select" aria-label="Playback speed"><option value="1500">0.5×</option><option value="800" selected>1×</option><option value="350">2×</option></select></div><div class="ap-complexity"></div>';
  const $=sel=>host.querySelector(sel),select=$('.ap-lab-header select'),speed=$('.ap-lab-controls select'),slider=$('input[aria-label="Algorithm step"]'),play=$('[data-lab=play]');
  let d=chosen,frames=d.make(),i=0,timer=null;
  function setupInput(){const box=$('[data-custom-example]'),hist=d.id==='largest-rectangle',pal=d.id==='palindrome-center',part=d.id==='three-way-partition';box.hidden=!(hist||pal||part);$('[data-custom-label]').textContent=hist?'Try bar heights (comma separated, 1–10 bars, 0–20)':part?'Try 0, 1 and 2 (comma separated, 1–12 values)':'Try a string (1–14 characters)';$('[data-custom-input]').value=hist?'2,1,2':pal?'abba':part?'2,0,2,1,1,0':'';$('[data-custom-status]').textContent='';}
  $('[data-custom-apply]').onclick=()=>{pause();try{let raw=$('[data-custom-input]').value;if(d.id==='largest-rectangle'){let items=raw.split(',').map(s=>s.trim());if(items.length<1||items.length>10||items.some(s=>!/^\d+$/.test(s)||Number(s)>20))throw Error('Use 1–10 integer heights from 0 to 20.');frames=histogramFrames(items.map(Number));}else if(d.id==='three-way-partition'){let items=raw.split(',').map(s=>s.trim());if(items.length<1||items.length>12||items.some(s=>!/^[012]$/.test(s)))throw Error('Use 1–12 values from 0, 1 and 2.');frames=partitionFrames(items.map(Number));}else if(d.id==='palindrome-center'){if(!raw.length||Array.from(raw).length>14)throw Error('Use 1–14 characters.');frames=palindromeFrames(raw);}i=0;$('[data-custom-status]').textContent='Input loaded.';draw();}catch(err){$('[data-custom-status]').textContent=err.message;}};
  $('[data-custom-default]').onclick=()=>{pause();frames=d.make();i=0;setupInput();draw();};setupInput();
  function pause(){if(timer!==null)clearInterval(timer);timer=null;play.textContent='▶ Play'}
  function draw(){if(!host.isConnected){pause();return}const f=frames[i];$('[data-phase-name]').textContent=d.flow[f.phase];$('[data-progress]').textContent='Step '+(i+1)+' of '+frames.length;$('.ap-lab-title').textContent=d.title;$('.ap-desc').textContent=d.description;$('[data-invariant]').textContent=teaching[d.id]||d.description;$('.ap-flow').innerHTML=d.flow.map((label,j)=>(j?'<span class="ap-flow-arrow">→</span>':'')+'<span class="ap-flow-node '+(f.phase===j?'active':'')+'">'+esc(label)+'</span>').join('');const wasOpen=$('.ap-scene .cv-raw')?.open;$('.ap-scene').innerHTML=scene(f,d.id);if(wasOpen&&$('.ap-scene .cv-raw'))$('.ap-scene .cv-raw').open=true;$('.ap-note').textContent=f.note;const prev=frames[i-1],delta=[];if(prev){for(const r of f.rows){const old=prev.rows.find(x=>x.label===r.label);if(!old){delta.push('New row: '+(r.label||'container'));continue}for(let j=0;j<Math.max(old.values.length,r.values.length);j++){const a=old.values[j],b=r.values[j];if(JSON.stringify(a)!==JSON.stringify(b))delta.push((r.label||'container')+'['+j+']: '+(a===undefined?'insert '+b:b===undefined?'remove '+a:a+' → '+b))}}for(const [k,v] of Object.entries(f.state))if(JSON.stringify(prev.state[k])!==JSON.stringify(v))delta.push(k+': '+(prev.state[k]===undefined?'—':prev.state[k])+' → '+v)}$('[data-lab-changes]').textContent='Conceptual state changes (not runtime memory): '+(prev?(delta.join(' · ')||(f.diagram?.kind?.startsWith('authored-')?'This conceptual scene illustrates a relationship; refer to the highlighted elements and step explanation.':'No displayed value changed.')):'Initial state.');$('.ap-complexity').textContent=d.complexity;slider.max=String(frames.length-1);slider.value=String(i);$('output').textContent=(i+1)+' / '+frames.length;$('[data-lab=prev]').disabled=i===0;$('[data-lab=next]').disabled=i===frames.length-1}
  function start(){if(i===frames.length-1)i=0;draw();play.textContent='❚❚ Pause';timer=setInterval(()=>{if(!host.isConnected||host.closest('details')?.open===false||i>=frames.length-1){pause();return}i++;draw();if(i===frames.length-1)pause()},Number(speed.value))}
  select.value=chosen.id;select.onchange=()=>{pause();d=options.find(x=>x.id===select.value);frames=d.make();i=0;setupInput();draw()};slider.oninput=()=>{pause();i=Number(slider.value);draw()};speed.onchange=()=>{if(timer!==null){pause();start()}};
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
window.AlgoPathExtras={document:doc,page,tokenize,colorLines,language,examples:D,mount,highlight,histogramFrames,palindromeFrames,partitionFrames,diagramSVG,teaching};
})();
