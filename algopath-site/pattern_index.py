#!/usr/bin/env python3
"""Index explicitly structured problem/pattern tables and named practice prompts.
No external data or inferred pattern assignment is written by this extractor.
"""
import json,re,sys
from pathlib import Path
def cells(line):
    return [re.sub(r'\\\|','|',x.strip()) for x in re.split(r'(?<!\\)\|',line.strip().strip('|'))]
def clean(s):
    return re.sub(r'[*\x60]','',re.sub(r'\[([^]]+)\]\([^)]+\)',r'\1',s)).strip()
def slug(s):
    return re.sub(r'\s+','-',re.sub(r'[^\w\s-]','',s.lower().strip()).replace('_','')) or 'heading'
def index(root):
    manifest=json.loads((root/'content-manifest.json').read_text())
    out=[]; practice=[]; headings=[]
    for f in manifest['files']:
        path=f['path']
        if not re.search(r'google-interview-prep-(cpp|java|python)/',path): continue
        if re.search(r'/04-practice/problems/day\d+.*\.(cpp|java|py)$',path):
            s=(root/f['url']).read_text(encoding='utf-8',errors='replace')
            lines=s.splitlines()
            title=next((re.sub(r'^\s*(?:#|\*)?\s*\d+\.\s*','',l).strip(' #*') for l in lines[:15] if re.match(r'^\s*(?:#|\*)?\s*\d+\.\s+\S',l)),Path(path).stem)
            m=re.search(r'^\s*(?:#|\*)?\s*PROBLEM\s*\r?\n\s*(?:#|\*)?\s*-{4,}\s*\r?\n(.*?)(?=^\s*(?:#|\*)?\s*-{4,}\s*$|\Z)',s,re.S|re.M|re.I)
            prompt='\n'.join(re.sub(r'^\s*(?:#|\*)\s?','',line).strip() for line in m.group(1).splitlines()).strip() if m else ''
            # Extract only statement sections, never approach/solution comments.
            sections={}
            matches=list(re.finditer(r'^\s*(?:#|\*)?\s*(PROBLEM|INPUT|OUTPUT|EXAMPLES|CONSTRAINTS)\s*\r?\n\s*(?:#|\*)?\s*-{4,}\s*\r?\n',s,re.M|re.I))
            for match in matches:
                tail=s[match.end():]
                end=re.search(r'^\s*(?:#|\*)?\s*(?:-{4,}|={4,})\s*$',tail,re.M)
                if end: tail=tail[:end.start()]
                else: continue
                sections[match.group(1).upper()]='\n'.join(re.sub(r'^\s*(?:#|\*)\s?','',line).rstrip() for line in tail.splitlines()).strip()[:6000]
            title=re.sub(r'^\d+[- ]','',title).strip()
            if not title or title==Path(path).stem: title=re.sub(r'^\d+-','',Path(path).stem).replace('-',' ').capitalize()
            difficulty=re.search(r'Difficulty\s*:\s*([^\n\r]+)',s,re.I)
            starter=bool(re.search(r'TODO:\s*design your interface,\s*implement,\s*and test',s,re.I))
            practice.append({'path':path,'title':title,'prompt':sections.get('PROBLEM',prompt[:4000]),'sections':sections,'difficulty':difficulty.group(1).strip(' */#') if difficulty else 'Unspecified','sourceStatus':'starter' if starter else 'source-present'});continue
        if not path.lower().endswith('.md'):continue
        s=(root/f['url']).read_text(encoding='utf-8',errors='replace')
        lines=s.splitlines(); heading=''; fence=False; i=0; seen=set(); parents=[]; anchor=''
        while i<len(lines):
            l=lines[i]
            if re.match(r'^\s*(?:\x60{3,}|~{3,})',l):
                fence=not fence;i+=1;continue
            if fence:i+=1;continue
            h=re.match(r'^#{1,4}\s+(.+)',l)
            if h:
                heading=clean(h.group(1).rstrip('#').strip())
                level=len(l)-len(l.lstrip('#'))
                anchor=slug(heading)
                original=anchor; suffix=2
                while anchor in seen:
                    anchor=original+'-'+str(suffix); suffix+=1
                seen.add(anchor)
                parents=[(lv,tx) for lv,tx in parents if lv<level]
                if '/02-concepts/' in path:
                    headings.append({'path':path,'heading':heading,'anchor':anchor,'level':level,'parents':[tx for lv,tx in parents]})
                parents.append((level,heading))
            if '|' not in l or i+1>=len(lines) or not re.match(r'^\s*\|?\s*:?-{2,}',lines[i+1]):i+=1;continue
            hdr=[clean(x).lower() for x in cells(l)]
            p=next((j for j,x in enumerate(hdr) if re.match(r'^(problem(?:s|\s+name|\s*/.*)?|question|leetcode problem|lc problem|title)$',x)),None)
            q=next((j for j,x in enumerate(hdr) if re.search(r'pattern|key insight|approach|technique|variant|solution idea|^why$|^edit$|^delta$',x)),None)
            if p is None or q is None or p==q:i+=1;continue
            i+=2
            while i<len(lines) and lines[i].lstrip().startswith('|'):
                vals=cells(lines[i]);i+=1
                if len(vals)<=max(p,q):continue
                title,insight=clean(vals[p]),clean(vals[q])
                if not title or not insight or title=='—' or len(title)>220:continue
                out.append({'title':title,'insight':insight[:700],'path':path,'section':heading,'anchor':anchor})
    refs={f['path'] for f in manifest['files'] if '/04-practice/reference-solutions/' in f['path']}
    for item in practice:
        path=item['path']
        name=re.sub(r'^\d+-','',Path(path).name)
        ref=path.split('/04-practice/')[0]+'/04-practice/reference-solutions/'+name
        if ref in refs: item['referencePath']=ref
    # Explicit versioned records; raw text dumps are never a practice source.
    paths={f['path'] for f in manifest['files']}
    assert len({p['path'] for p in practice})==len(practice)
    assert all(p['path'] in paths and p['title'] and p['sourceStatus'] in ('starter','source-present') for p in practice)
    assert all(p['path'] in paths and p['title'] and p['insight'] for p in out)
    result={'schemaVersion':1,'practice':practice,'sourceRows':out,'headings':headings,'referenceOnly':[f['path'] for f in manifest['files'] if '/problem-bank/' in f['path'] and f['path'].lower().endswith('.txt')]}
    (root/'pattern-source-index.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('Pattern source index: %d practice files, %d explicit problem/pattern rows.'%(len(practice),len(out)))
if __name__=='__main__':index(Path(sys.argv[1]))
