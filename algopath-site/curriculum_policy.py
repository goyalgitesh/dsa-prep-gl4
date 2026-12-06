"""Curated public curriculum; preserve original sources in Git."""
import re
from pathlib import PurePosixPath
PRIVATE_NAME=re.compile(r'^(?:session[-_ ]notes.*|progress\.md|revised-plan-from-.*|style-spec\.md|leetcodeExperience\.txt|05-coverage-map\.md|learnings\.md)$',re.I)
LEGACY_DAY=re.compile(r'/01-study-plans/25-day-plan/week\d+/day\d+\.md$',re.I)
PRIVATE_TEXT=re.compile(r'/Users/[^/\s]+/|personal-workspace|\.claude/|claude (?:session|chat|thinking|conversation|code session)|session[- ]notes|fresh chat session|ready-to-paste prompt|previous chat session|resume (?:the|this|our) session|your repo already|you (?:told|reported to) me',re.I)
PERSONAL_HEADING=re.compile(r'^#{1,6}\s+(?:your situation|session (?:notes|context|summary|history)|claude (?:notes|thinking|session)|personal (?:learning log|notes|progress)|conversation (?:history|summary)|handoff (?:notes|prompt)|what we did today)\b',re.I)
FREQUENCY=re.compile(r'\s*\(\d+%[+–-]?(?:\d+%)?\s+of\s+(?:Google\s+)?interviews\)',re.I)
def public_path(name):
    p=PurePosixPath(name)
    if any(x.startswith('.') or x.lower() in ('99-archive','__macosx','__pycache__') for x in p.parts): return False
    if name in ('README.md','LICENSE'): return True
    if not re.match(r'^gl4/google-interview-prep-(cpp|java|python)/',name): return False
    return not (PRIVATE_NAME.match(p.name) or LEGACY_DAY.search('/'+name) or re.search(r'\.(?:zip|gz|tar|7z|rar|log|bak|swp|tmp)$',name,re.I))
def clean_markdown(text):
    out=[]; block=[]; removed=0; fence=None; skip=None
    def flush():
        nonlocal removed,block
        if block:
            if PRIVATE_TEXT.search(''.join(block)): removed+=1
            else: out.extend(block)
            block=[]
    for line in text.splitlines(keepends=True):
        fm=re.match(r'^\s*(\x60{3,}|~{3,})',line)
        hm=re.match(r'^(#{1,6})\s+',line) if not fence else None
        if skip is not None:
            if hm and len(hm.group(1))<=skip: skip=None
            else: continue
        if fence:
            out.append(line)
            if fm and fm.group(1)[0]==fence[0] and len(fm.group(1))>=len(fence): fence=None
            continue
        if hm and PERSONAL_HEADING.search(line):
            flush();skip=len(hm.group(1));removed+=1;continue
        if fm:
            flush();fence=fm.group(1);out.append(line);continue
        if not line.strip() or line.lstrip().startswith('|') or hm or re.match(r'^\s*[-*]\s+',line):
            flush()
            if PRIVATE_TEXT.search(line): removed+=1
            else: out.append(FREQUENCY.sub('',line) if hm else line)
            continue
        block.append(line)
    flush()
    return ''.join(out),removed
