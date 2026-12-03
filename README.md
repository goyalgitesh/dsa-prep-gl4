# Google L4 Coding Interview Prep

The same material is available in three languages. Pick yours and open its `README.md`:

| Folder | Language |
|---|---|
| [`google-interview-prep-cpp/`](google-interview-prep-cpp/) | C++17 (the original notes, plus your own solutions in `04-practice/problems`) |
| [`google-interview-prep-java/`](google-interview-prep-java/) | Java 17 |
| [`google-interview-prep-python/`](google-interview-prep-python/) | Python 3.10+ |

All three folders have the same layout, step-by-step order and file names:

```
00-start-here → 03-language-guide → 01-study-plans → 02-concepts (step01..step12) → 04-practice → 05-revision
```

Other top-level folders:
- `99-archive/`: the original v1 25-day plan, the old all-in-one bundle (C++), scratch files, duplicates,
  and `original-layout-backup-2026-12-03.tar.gz`, a full backup of the folder before it was reorganized.
- `tools/`:
  - `make_stubs.py` regenerates Java/Python practice stubs from the C++ problem files.
    It never overwrites existing files.
  - `make_readmes.py` regenerates the READMEs.
  - `translate/` holds the C++ → Java/Python markdown translation pipeline.
    Its work files are in `99-archive/translation-work/`. **Don't re-run `assemble.py`.**
    The Java/Python folders were hand-cleaned after assembly, and re-running it would overwrite that cleanup.
