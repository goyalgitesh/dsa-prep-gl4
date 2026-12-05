#!/usr/bin/env python3
"""Build a static, fully mirrored AlgoPath website from a local repo or ZIP.
Only Python's standard library is required. The output can be deployed to any static host.
"""
import sys
import argparse, base64, hashlib, json, re, shutil, subprocess, tempfile, zipfile
from pathlib import Path, PurePosixPath

HERE = Path(__file__).resolve().parent
REPO = 'https://github.com/goyalgitesh/dsa-prep-gl4.git'
LANGS = ('cpp', 'java', 'python')

def normalized(name):
    p = PurePosixPath(name)
    if p.is_absolute() or '..' in p.parts:
        raise ValueError(f'Unsafe path: {name}')
    parts = list(p.parts)
    if parts and parts[0].startswith('dsa-prep-gl4-'):
        parts.pop(0)
    if parts and parts[0].startswith('google-interview-prep-'):
        parts.insert(0, 'gl4')
    return '/'.join(parts)

def is_metadata(name):
    return any(part.lower() == '.ds_store' for part in PurePosixPath(name).parts)

def files(source):
    if source.is_file():
        with zipfile.ZipFile(source) as z:
            for info in z.infolist():
                if not info.is_dir():
                    yield normalized(info.filename), z.read(info)
    else:
        if (source / '.git').exists():
            names = subprocess.check_output(['git','-C',str(source),'ls-files','-z']).decode().split('\0')
            for name in filter(None,names):
                f=source / name
                if not f.is_file():
                    raise ValueError(f'Tracked file missing: {name}')
                yield normalized(name), f.read_bytes()
        else:
            for f in sorted(source.rglob('*')):
                if f.is_file() and '.git' not in f.relative_to(source).parts:
                    yield normalized(f.relative_to(source).as_posix()), f.read_bytes()

def build(source, output, exclude=()):
    source, output = source.resolve(), output.resolve()
    if source.is_dir() and (output == source or source in output.parents):
        raise ValueError('Output must be outside source directory (to avoid recursively copying the site).')
    output.mkdir(parents=True, exist_ok=True)
    content = output / 'content'
    content.mkdir(exist_ok=True)
    manifest = []
    practice_payloads = {}
    excluded = []
    seen = set()
    for name, data in files(source):
        if not name or '.git' in PurePosixPath(name).parts:
            continue
        if is_metadata(name):
            excluded.append(name)
            continue
        if any(name == prefix.rstrip("/") or name.startswith(prefix.rstrip("/") + "/") for prefix in exclude):
            excluded.append(name)
            continue
        if name in seen:
            raise ValueError(f'Duplicate source path: {name}')
        seen.add(name)
        digest = hashlib.sha256(data).hexdigest()
        filename = digest + '.bin'
        if not (content / filename).exists():
            (content / filename).write_bytes(data)
        entry = {'path':name, 'size':len(data), 'sha256':digest, 'url':'content/'+filename}
        if re.search(r'\.(md|markdown|txt|cpp|cc|c|h|hpp|java|py|sh|json|csv|tsv|yaml|yml|js|ts|xml|html|css|rst|toml|ini|log|svg|sql|ipynb|gitignore)
    missing=[l for l in LANGS if not any(e['path'].startswith(f'gl4/google-interview-prep-{l}/') for e in manifest)]
    if missing:
        raise ValueError('Missing curriculum language(s): '+', '.join(missing))
    # File-by-file integrity check before publishing manifest.
    for e in manifest:
        data=(output/e['url']).read_bytes()
        if hashlib.sha256(data).hexdigest()!=e['sha256'] or len(data)!=e['size']:
            raise ValueError(f"Integrity check failed for {e['path']}")
    manifest.sort(key=lambda e:e['path'])
    shutil.copy2(HERE/'index.html', output/'index.html')
    shutil.copytree(HERE/'assets', output/'assets', dirs_exist_ok=True)
    subprocess.run([sys.executable, str(HERE/'debugger_trace.py'), str(output)], check=True)
    shutil.copy2(HERE/'THIRD-PARTY-LICENSE.txt', output/'THIRD-PARTY-LICENSE.txt')
    commit = None
    if source.is_dir() and (source / '.git').exists():
        commit = subprocess.check_output(['git','-C',str(source),'rev-parse','HEAD'],text=True).strip()
    label = 'Published repository' + (' · ' + commit[:7] if commit else '')
    bundle = {'label':label,'commit':commit,'files':manifest}
    (output/'content-manifest.json').write_text(json.dumps(bundle,ensure_ascii=False),encoding='utf-8')
    # A self-contained bootstrap eliminates the manifest-loading race and
    # makes all practice code accessible even when subresource requests fail.
    bootstrap = json.dumps({'manifest':bundle,'practice':practice_payloads},ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')
    page = (output/'index.html').read_text(encoding='utf-8')
    if '</head>' not in page:
        raise ValueError('Missing HTML head for bundled content')
    (output/'index.html').write_text(page.replace('</head>','<script type="application/json" id="apEmbeddedBundle">'+bootstrap+'</script></head>',1),encoding='utf-8')
    print(f'Embedded {len(practice_payloads)} practice payloads; published {len(manifest)} source entries.')
    subprocess.run([sys.executable, str(HERE/'pattern_index.py'), str(output)], check=True)
    (output/'.nojekyll').touch()
    counts={l:sum(e['path'].startswith(f'gl4/google-interview-prep-{l}/') for e in manifest) for l in LANGS}
    counts['shared']=len(manifest)-sum(counts.values())
    audit={'total_files':len(manifest),'counts':counts,'total_source_bytes':sum(e['size'] for e in manifest),'verified_sha256':True,'source_commit':commit,'excluded_deployment_files':sorted(excluded)}
    (output/'coverage-audit.json').write_text(json.dumps(audit,indent=2),encoding='utf-8')
    print(json.dumps(audit,indent=2));print('Website:',output/'index.html')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',nargs='?',type=Path,help='Local repo directory or downloaded repository ZIP; omit to clone from GitHub')
    p.add_argument('--output',type=Path,default=HERE.parent.parent/'algopath-dist')
    p.add_argument('--exclude',action='append',default=[],help='Exclude a deployment-only path or directory; repeat as needed')
    a=p.parse_args()
    if a.source:
        build(a.source,a.output,a.exclude)
    else:
        with tempfile.TemporaryDirectory() as t:
            source=Path(t)/'dsa-prep-gl4'
            subprocess.run(['git','clone','--depth','1',REPO,str(source)],check=True)
            build(source,a.output,a.exclude)

if __name__=='__main__':main()
, name, re.I) or PurePosixPath(name).name.lower() in ('license','makefile','dockerfile','.gitignore','.gitattributes'):
            alternate = digest + '.txt'
            if not (content / alternate).exists():
                (content / alternate).write_bytes(data)
            entry['textUrl'] = 'content/'+alternate
        if re.search(r'/04-practice/problems/day\d+.*\.(cpp|java|py)
    missing=[l for l in LANGS if not any(e['path'].startswith(f'gl4/google-interview-prep-{l}/') for e in manifest)]
    if missing:
        raise ValueError('Missing curriculum language(s): '+', '.join(missing))
    # File-by-file integrity check before publishing manifest.
    for e in manifest:
        data=(output/e['url']).read_bytes()
        if hashlib.sha256(data).hexdigest()!=e['sha256'] or len(data)!=e['size']:
            raise ValueError(f"Integrity check failed for {e['path']}")
    manifest.sort(key=lambda e:e['path'])
    shutil.copy2(HERE/'index.html', output/'index.html')
    shutil.copytree(HERE/'assets', output/'assets', dirs_exist_ok=True)
    subprocess.run([sys.executable, str(HERE/'debugger_trace.py'), str(output)], check=True)
    shutil.copy2(HERE/'THIRD-PARTY-LICENSE.txt', output/'THIRD-PARTY-LICENSE.txt')
    commit = None
    if source.is_dir() and (source / '.git').exists():
        commit = subprocess.check_output(['git','-C',str(source),'rev-parse','HEAD'],text=True).strip()
    label = 'Published repository' + (' · ' + commit[:7] if commit else '')
    (output/'content-manifest.json').write_text(json.dumps({'label':label,'commit':commit,'files':manifest},ensure_ascii=False),encoding='utf-8')
    subprocess.run([sys.executable, str(HERE/'pattern_index.py'), str(output)], check=True)
    (output/'.nojekyll').touch()
    counts={l:sum(e['path'].startswith(f'gl4/google-interview-prep-{l}/') for e in manifest) for l in LANGS}
    counts['shared']=len(manifest)-sum(counts.values())
    audit={'total_files':len(manifest),'counts':counts,'total_source_bytes':sum(e['size'] for e in manifest),'verified_sha256':True,'source_commit':commit,'excluded_deployment_files':sorted(excluded)}
    (output/'coverage-audit.json').write_text(json.dumps(audit,indent=2),encoding='utf-8')
    print(json.dumps(audit,indent=2));print('Website:',output/'index.html')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',nargs='?',type=Path,help='Local repo directory or downloaded repository ZIP; omit to clone from GitHub')
    p.add_argument('--output',type=Path,default=HERE.parent.parent/'algopath-dist')
    p.add_argument('--exclude',action='append',default=[],help='Exclude a deployment-only path or directory; repeat as needed')
    a=p.parse_args()
    if a.source:
        build(a.source,a.output,a.exclude)
    else:
        with tempfile.TemporaryDirectory() as t:
            source=Path(t)/'dsa-prep-gl4'
            subprocess.run(['git','clone','--depth','1',REPO,str(source)],check=True)
            build(source,a.output,a.exclude)

if __name__=='__main__':main()
, name):
            practice_payloads[digest] = base64.b64encode(data).decode('ascii')
        manifest.append(entry)
    missing=[l for l in LANGS if not any(e['path'].startswith(f'gl4/google-interview-prep-{l}/') for e in manifest)]
    if missing:
        raise ValueError('Missing curriculum language(s): '+', '.join(missing))
    # File-by-file integrity check before publishing manifest.
    for e in manifest:
        data=(output/e['url']).read_bytes()
        if hashlib.sha256(data).hexdigest()!=e['sha256'] or len(data)!=e['size']:
            raise ValueError(f"Integrity check failed for {e['path']}")
    manifest.sort(key=lambda e:e['path'])
    shutil.copy2(HERE/'index.html', output/'index.html')
    shutil.copytree(HERE/'assets', output/'assets', dirs_exist_ok=True)
    subprocess.run([sys.executable, str(HERE/'debugger_trace.py'), str(output)], check=True)
    shutil.copy2(HERE/'THIRD-PARTY-LICENSE.txt', output/'THIRD-PARTY-LICENSE.txt')
    commit = None
    if source.is_dir() and (source / '.git').exists():
        commit = subprocess.check_output(['git','-C',str(source),'rev-parse','HEAD'],text=True).strip()
    label = 'Published repository' + (' · ' + commit[:7] if commit else '')
    (output/'content-manifest.json').write_text(json.dumps({'label':label,'commit':commit,'files':manifest},ensure_ascii=False),encoding='utf-8')
    subprocess.run([sys.executable, str(HERE/'pattern_index.py'), str(output)], check=True)
    (output/'.nojekyll').touch()
    counts={l:sum(e['path'].startswith(f'gl4/google-interview-prep-{l}/') for e in manifest) for l in LANGS}
    counts['shared']=len(manifest)-sum(counts.values())
    audit={'total_files':len(manifest),'counts':counts,'total_source_bytes':sum(e['size'] for e in manifest),'verified_sha256':True,'source_commit':commit,'excluded_deployment_files':sorted(excluded)}
    (output/'coverage-audit.json').write_text(json.dumps(audit,indent=2),encoding='utf-8')
    print(json.dumps(audit,indent=2));print('Website:',output/'index.html')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',nargs='?',type=Path,help='Local repo directory or downloaded repository ZIP; omit to clone from GitHub')
    p.add_argument('--output',type=Path,default=HERE.parent.parent/'algopath-dist')
    p.add_argument('--exclude',action='append',default=[],help='Exclude a deployment-only path or directory; repeat as needed')
    a=p.parse_args()
    if a.source:
        build(a.source,a.output,a.exclude)
    else:
        with tempfile.TemporaryDirectory() as t:
            source=Path(t)/'dsa-prep-gl4'
            subprocess.run(['git','clone','--depth','1',REPO,str(source)],check=True)
            build(source,a.output,a.exclude)

if __name__=='__main__':main()
