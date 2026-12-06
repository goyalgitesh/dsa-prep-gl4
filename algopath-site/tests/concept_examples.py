"""Run each new standalone concept example, without executing arbitrary Markdown snippets."""
import json,re,subprocess,sys,tempfile
from pathlib import Path
root=Path(sys.argv[1])
files=json.loads((root/'content-manifest.json').read_text())['files']
count=0
for f in files:
    if '/02-concepts/' not in f['path'] or not f['path'].endswith('.md'):continue
    s=(root/f['url']).read_text()
    if '<!-- CURATED_STANDALONE_EXAMPLE -->' not in s:continue
    m=re.search(r'<!-- CURATED_STANDALONE_EXAMPLE -->\s*`{3}(cpp|java|python)\n(.*?)\n`{3}',s,re.S)
    assert m,f['path']
    lang,code=m.groups()
    with tempfile.TemporaryDirectory() as d:
        p=Path(d);src=p/('Main.java' if lang=='java' else 'main.cpp' if lang=='cpp' else 'main.py');src.write_text(code)
        if lang=='cpp':
            subprocess.run(['g++','-std=c++17','-O2','-fsanitize=undefined','-fno-sanitize-recover=undefined',str(src),'-o',str(p/'a')],check=True,timeout=90);cmd=[str(p/'a')]
        elif lang=='java':
            subprocess.run(['javac','--release','17',str(src)],check=True,timeout=90);cmd=['java','-cp',d,'Main']
        else:cmd=[sys.executable,str(src)]
        subprocess.run(cmd,check=True,timeout=60)
    count+=1
    print('Curated concept example passed:',f['path'])
assert count==18,count
for f in files:
    if '/04-practice/problems/' not in f['path'] or not re.search(r'/07-next-closest-time\.(cpp|java|py)$',f['path']):continue
    suffix=Path(f['path']).suffix
    with tempfile.TemporaryDirectory() as d:
        p=Path(d);src=p/('Main.java' if suffix=='.java' else 'main'+suffix);src.write_bytes((root/f['url']).read_bytes())
        if suffix=='.cpp':
            subprocess.run(['g++','-std=c++17','-O2',str(src),'-o',str(p/'a')],check=True,timeout=90);cmd=[str(p/'a')]
        elif suffix=='.java':
            subprocess.run(['javac','--release','17',str(src)],check=True,timeout=90);cmd=['java','-cp',d,'Main']
        else:cmd=[sys.executable,str(src)]
        subprocess.run(cmd,check=True,timeout=60)
        print('Next closest time wraparound test passed:',f['path'])

