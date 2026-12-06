"""Compile and run every curated reference implementation with independent oracle checks."""
import json, subprocess, sys, tempfile
from pathlib import Path
root=Path(sys.argv[1])
manifest=json.loads((root/'content-manifest.json').read_text())
refs=[f for f in manifest['files'] if '/04-practice/reference-solutions/' in f['path']]
assert len(refs)==12, len(refs)
for f in refs:
    suffix=Path(f['path']).suffix
    with tempfile.TemporaryDirectory() as t:
        p=Path(t)
        src=p/('Main.java' if suffix=='.java' else 'main'+suffix)
        src.write_bytes((root/f['url']).read_bytes())
        if suffix=='.cpp':
            subprocess.run(['g++','-std=c++17','-O2',str(src),'-o',str(p/'a')],check=True,timeout=60)
            cmd=[str(p/'a')]
        elif suffix=='.java':
            subprocess.run(['javac','--release','17',str(src)],check=True,timeout=60)
            cmd=['java','-cp',str(p),'Main']
        else: cmd=[sys.executable,str(src)]
        output=subprocess.check_output(cmd,text=True,timeout=60)
        assert output.strip()=='PASS', (f['path'],output)
        print('Reference oracle tests passed:',f['path'])
print('Validated',len(refs),'curated reference implementations in C++, Java and Python.')
