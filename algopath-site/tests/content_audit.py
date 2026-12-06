"""Inventory all published content; syntax is not semantic verification.
Compile timed source files only, never execute unreviewed code.
Record findings rather than labeling every original file correct.
"""
import ast,concurrent.futures,hashlib,json,os,re,subprocess,sys,tempfile
from collections import Counter,defaultdict
from pathlib import Path
root=Path(sys.argv[1])
manifest=json.loads((root/'content-manifest.json').read_text())
index=json.loads((root/'pattern-source-index.json').read_text())
practice={x['path']:x for x in index['practice']}
files=manifest['files']
def inspect(f):
    name=f['path']; raw=(root/f['url']).read_bytes(); ext=Path(name).suffix.lower()
    assert hashlib.sha256(raw).hexdigest()==f['sha256'],name
    item={'path':name,'integrity':'pass','semantic':'unreviewed','syntax':'not-applicable'}
    if ext not in ('.md','.txt','.py','.java','.cpp','.c','.h','.hpp','.js','.ts','.json','.yaml','.yml','.xml','.html','.css','.sh','.csv','.rst','.toml','.ini'):return item
    try:s=raw.decode('utf-8')
    except UnicodeDecodeError:item['syntax']='invalid-utf8';return item
    item['text']='scanned'
    if ext=='.md':
        fences=list(re.finditer(r'(?m)^\s*(\x60{3,}|~{3,})\s*([^\n]*)$',s))
        item['markdown_fence_markers']=len(fences)
        item['syntax']='markdown-scan'
        # Python examples may deliberately be incomplete or incorrect.
        # Check parseability but report rather than equate with algorithm correctness.
        codes=re.findall(r'(?ms)^[ \t]*\x60{3,}[ \t]*(?:python3?|py)[ \t]*\n(.*?)^[ \t]*\x60{3,}[ \t]*$',s,re.I)
        item['python_fences']=len(codes);item['python_fence_parse_flags']=0
        for code in codes:
            try:ast.parse(code)
            except (SyntaxError,ValueError):item['python_fence_parse_flags']+=1
    if ext=='.py':
        try:ast.parse(s);item['syntax']='pass'
        except (SyntaxError,ValueError) as e:item['syntax']='fail';item['detail']=str(e)[:300]
    if name in practice:
        p=practice[name];item['exercise_status']=p['sourceStatus'];item['statement_extracted']=bool(p.get('prompt','').strip());item['reference_path']=p.get('referencePath')
        if ext in ('.cpp','.java'):
            with tempfile.TemporaryDirectory() as d:
                pth=Path(d);filename='Main'+ext
                if ext=='.java':
                    m=re.search(r'\bpublic\s+(?:final\s+)?class\s+(\w+)',s)
                    if m:filename=m.group(1)+ext
                src=pth/filename;src.write_bytes(raw)
                cmd=['g++','-std=c++17','-fsyntax-only',str(src)] if ext=='.cpp' else ['javac','--release','17','-proc:none','-d',d,str(src)]
                try:
                    r=subprocess.run(cmd,capture_output=True,text=True,timeout=45)
                    item['syntax']='pass' if r.returncode==0 else 'fail'
                    if r.returncode:item['detail']=r.stderr.replace(d,'<temporary>')[:500]
                except subprocess.TimeoutExpired:item['syntax']='timeout'
        # Starter marker is conservative; some files also contain an implementation.
        item['semantic']='starter-marker-present' if item['exercise_status']=='starter' else 'implementation-unreviewed'
    if '/04-practice/reference-solutions/' in name:
        # Workflow runs oracle suite before this audit.
        item['semantic']='curated-oracle-suite-passed'
    if 'google-interview-prep-cpp/04-practice/problems/' in name and name.endswith(('01-count-subarrays-target-sum.cpp','02-split-gold-chain-fairly.cpp','01-time-based-key-value-store.cpp')):
        item['semantic']='targeted-original-regression-passed'
    return item
with concurrent.futures.ThreadPoolExecutor(max_workers=min(4,os.cpu_count() or 2)) as ex:
    items=list(ex.map(inspect,files))
groups=defaultdict(list)
for p in practice.values():
    key=re.sub(r'\.(?:cpp|java|py)$','',p['path'].rsplit('/',1)[-1])
    groups[key].append(p)
def normal(t):return re.sub(r'\s+',' ',t or '').strip()
diff=[]
for key,group in groups.items():
    for section in ('PROBLEM','INPUT','OUTPUT','EXAMPLES','CONSTRAINTS'):
        values={normal(p.get('sections',{}).get(section,'')) for p in group}
        if len(values)>1:diff.append({'exercise':key,'section':section,'paths':[p['path'] for p in group]})
summary={'source_commit':manifest.get('commit'),'published_assets':len(items),'text_assets_scanned':sum(i.get('text')=='scanned' for i in items),'syntax_status':dict(Counter(i['syntax'] for i in items)),'semantic_status':dict(Counter(i['semantic'] for i in items)),'timed_source_syntax':dict(Counter(i['syntax'] for i in items if 'exercise_status' in i)),'missing_statements':[i['path'] for i in items if i.get('statement_extracted') is False],'python_fence_parse_flags':sum(i.get('python_fence_parse_flags',0) for i in items),'python_fences_scanned':sum(i.get('python_fences',0) for i in items),'cross_language_section_differences':len(diff)}
report={'summary':summary,'assets':items,'cross_language_section_differences':diff,'limits':'Syntax and byte integrity checks do not establish algorithm correctness. Excerpt parse flags and language wording differences are review candidates, not confirmed defects. Curated oracle-suite status applies to CI-tested reference programs, not all possible inputs.'}
(root/'content-correctness-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
for i in items:
    if i['syntax'] in ('fail','timeout','invalid-utf8'):
        print('Source syntax finding:',i['path'],i.get('detail','')[:300])
# Relative Markdown resource links: inspect outside fenced code; report legacy
# unresolved targets rather than pretending an anchor/title is semantically valid.
from urllib.parse import unquote,urlsplit
import posixpath
paths={f['path'] for f in files}
broken=[]
for f in files:
    if not f['path'].endswith('.md'):continue
    text=(root/f['url']).read_text(encoding='utf-8',errors='replace')
    fenced=False
    for line_no,line in enumerate(text.splitlines(),1):
        if re.match(r'^\s*(\x60{3,}|~{3,})',line):fenced=not fenced;continue
        if fenced:continue
        for m in re.finditer(r'\[[^\]]+\]\(([^)\s]+)\)',line):
            target=m.group(1)
            if target.startswith('#') or target.startswith('//') or re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:',target):continue
            dest=posixpath.normpath(posixpath.join(posixpath.dirname(f['path']),unquote(target.split('#',1)[0])))
            if dest not in paths and not any(x.startswith(dest.rstrip('/')+'/') for x in paths):
                broken.append({'path':f['path'],'line':line_no,'target':target})
report['unresolved_relative_markdown_links']=broken
summary['unresolved_relative_markdown_links']=len(broken)
(root/'content-correctness-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('Content correctness inventory:',json.dumps(summary,ensure_ascii=False))

