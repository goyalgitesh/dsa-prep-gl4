# AlgoPath — candidate experience audit and engineering action plan
Date: 6 December 2026 | Baseline: 0356ef3eba39e92c3a12b0017d0681cc8d29b629

## Evidence and scope
- Baseline GitHub Pages build and deploy succeeded. Its logs report 1,283 published assets, 339 timed exercises, 330 lesson editions (321 phrase-matched or mapped; 9 related-only), 5,853 indexed problem-map rows, and zero matches to the existing private-text detector. Those checks do not prove semantic correctness.
- Reviewed route dispatch, dashboard, navigation, plans, practice source/index, pattern atlas/drill, visual labs, debugger integration, reading, revision, search, progress and publishing/test code. The live website could not be retrieved by the web research tool; no claim of personally visiting every rendered page. Existing Chromium/WebKit results and source inspection are evidence; expanded browser checks are part of the new release.
- Verified a concrete defect: maximum-sum equal-endpoints Java and Python files are starter skeletons, while the C++ file has implementation code. The old UI described all 339 files as complete solutions. The old lesson generator could also select a starter as a worked implementation.
- Scope: public educational site, not official Google material. Do not publish confidential interview prompts, leaked content, candidate identifiers or claims about exact interview frequency.

## Interview alignment
Google's official technical preparation video (10 Feb 2025) covers coding, testing, data structures, quantitative skills, graphs, recursion, system design and approaches: https://www.youtube.com/watch?v=we7ba0slWrc
Official nontechnical preparation: https://www.youtube.com/watch?v=TPilhhzHTnU
Official hiring overview: https://www.google.com/about/careers/applications/how-we-hire/
Recent third-party L4 reports describe technical screens, multiple coding rounds, and behavioral/leadership evaluation; exact format and number of rounds vary: https://www.hellointerview.com/guides/google/l4
Reported evolving AI/code-comprehension pilots are not universal: https://www.businessinsider.com/google-interview-process-ai-gemini-coding-comprehension-software-engineer-2026-10
Confirm round types, tools, timing, design expectations and AI permission with the recruiter. No AI or outside assistance in an actual interview unless explicitly authorized. The practice rubric below is educational, not Google's proprietary scoring.

## Candidate walkthrough by level
| Persona | Friction | Target experience |
|---|---|---|
| Beginner | 110 patterns and 12 modules without a starting point; reading completion looks like mastery; dense long templates | Small prerequisite-first core path, short recall, worked example, independent practice |
| Intermediate | Pattern labels and solution code spoil recognition; exercise files may be skeletons; repeat practice is unstructured | Blind problem statement, graduated reveal, self-rated timed attempt, due review |
| Advanced | Familiar questions inflate confidence; few explicit changed-constraint follow-ups; compiler/demo is not mock | Mixed unfamiliar prompts, follow-up transfer, manual dry-run and code-comprehension practice, self-scored rubric |
| Mobile reader | Dense document tables, heavy code, long navigation; interruptions and lost state | Responsive single-column workspace, clear controls, session recovery, no mandatory compiler for practice |

## Action register
Priority is product risk, not an interview frequency ranking. Implemented means code included in the proposed release; CI result must be checked separately.

| ID | Area | Finding / action | Release scope and acceptance |
|---|---|---|---|
| P0-01 | Source accuracy | Starter exercises presented as solutions | Detect explicit TODO starter marker at build time; label exercise; do not treat starter as implementation in atlas; test reported Python/Java files |
| P0-02 | Practice | Original code visible before independent attempt | New blind workspace uses only extracted problem/input/output/examples/constraints, no hints by default; separate reveal and source link; skip records without usable statement |
| P0-03 | Privacy | Published source and local data must not be confused | Preserve curated manifest; no freeform personal notes; local review state only; backup/import; source execution remains opt-in |
| P1-01 | Home / orientation | Too many equal-priority choices | Add candidate workspace with beginner/intermediate/advanced tracks, explicit next steps and plan links; keep original resource navigation |
| P1-02 | Concepts | Completion is not demonstrated learning | Core recall checklist with pattern links, self-rated recall, separate from reading percentage |
| P1-03 | Atlas | Many patterns equal weight; phrase match not correctness | Core pathway plus advanced catalog; source status explicit; no starter masquerading as implementation |
| P1-04 | Practice arena | Need searchable appropriate exercises | Filter by difficulty and review state, show source availability, start without revealing pattern |
| P1-05 | Mock | No end-to-end independent mock | 45-minute self-led mock with absolute deadline, pause-free elapsed time, reveal indication, five-dimension rubric; no external evaluation claim |
| P1-06 | Revision | No systematic recall queue | Due dates based on self-assessment: retry tomorrow, 3 days with help, 7 days independently; local attempt history |
| P1-07 | Advanced | Need changed constraints and reasoning, not memorized code | Six original transfer cases with follow-up, explanation, pattern link; practice code-reading / bug finding without running |
| P1-08 | Behavioral and round expectations | DSA alone is not entire loop | Official prep references, recruiter checklist, STAR reflection, conditional design and code comprehension |
| P1-09 | Navigation/search | Pattern catalog not first-class in global search; old copy | Add pattern search results and explicit learning links; preserve existing routes |
| P1-10 | Accessibility | New UI must work on narrow screens and keyboard | Semantic labels, focusable controls, live status, no global overflow, Chromium/WebKit checks |
| P1-11 | Reliability | Previous tests cover samples but not every route | Verify all 339 prompt/status records, 330 lesson references, all 12 module routes, major feature routes, mock persistence, review and filters |
| P2-01 | Technical editorial review | Phrase-ranked code may be incorrect or incomplete; 9 related-only editions | Pending: manually review and compile each exact template, add missing bespoke solutions and correctness proofs. Do not claim all 330 verified |
| P2-02 | Execution | External compiler availability and language/runtime differences | Existing integration retained; pending genuine end-to-end third-party execution and sandbox evaluation, input automation |
| P2-03 | Content depth | Some advanced algorithms use text-only or related visualizations | Pending bespoke source-level traces for every pattern and language, real pointer/heap support where possible |
| P2-04 | Quality | Source detector cannot establish complete privacy/accuracy | Pending manual review of every public lesson, provenance and link semantics; add fail-closed review policy for flagged content after manual triage |
| P2-05 | Performance | Large embedded practice/lesson assets cost bandwidth | Pending measurements on slow mobile devices; lazy per-language bundles, caching and offline policy |
| P2-06 | Inclusive learning | Existing large site not independently accessibility-certified | Pending screen-reader, real-device, keyboard-only and contrast audit across every feature |
| P2-07 | Authenticity | Historical source statements may overclaim Google attribution | Pending source-by-source provenance audit; use independent practice labels and no prediction claims now |

## Release validation
Run build, content checks, all existing regressions and new candidate-workspace tests. Check exact prompt extraction, starter detection, no answer in blind mode before reveal, mock timer persistence, local reviews, backup, mobile overflow, and primary navigation. Document failed or pending checks instead of bypassing them.

## Definition of done for future releases
A learner can explain the invariant, implement from scratch, dry-run adversarial cases, state complexity, and adapt to a changed constraint. Reading a page or self-rating a mock does not establish interview readiness or a hiring probability. Every new exercise should have a reviewed statement, explicit source status, independently tested reference implementation per supported language, complexity, edge cases, follow-up, and trace. Maintain the register until remaining manual verification and deeper technical work are complete.

## Follow-up release: integrated study workflow

- The first candidate release failed its browser assertion for the assisted-outcome option; deployment was skipped. The test now requires the independent option to be absent after revealing a hint; the save guard also rejects an independent assisted rating.
- Build logs identified 329/339 explicit starter files and 336/339 extracted statements. Added four separate reference implementations per language (12 files total), without overwriting starter exercises. The release gate compiles/runs each implementation against independent oracles. Remaining starters without curated references: 317/339. This is a first reference tranche, not a complete solution bank.
- Home now shows an actionable next session; pattern detail pages contain recall, prerequisite suggestions, and blind exercise links. Review includes structured mistake categories and recurring gaps. Mock code drafts survive a tab reload via session storage, subject to browser storage availability. Reference/source navigation marks an active attempt assisted.
- Every feature is still subject to the replacement workflow; exhaustive technical review, accessibility and real-device profiling remain open.

## Correctness audit — December 6, 2026

Baseline: a488be1a485fc157e1b7150015756f2acb245710 (successful deployment). Reviewed all 110 authored atlas summaries and worked traces, and examined targeted original source statements and C++ implementations. The earlier tests verified availability and UI, not semantic accuracy.

| Finding | Correction | Evidence |
|---|---|---|
| Bank example [1,-3,5,-2,1], T=1 stated 3 | Answer 2; first-violating prefix maximum tree instead of unjustified signed sliding window | Brute-force simulation; all three language statements updated |
| Lock tolerance wording could imply mixing digits | Specify union of two whole-combination neighborhoods; correct count 242 | Exhaustive enumeration of 1000 combinations; the original examples are consistent with this interpretation |
| Password uniqueness explanation implied consistency suffices | Distinguish guaranteed unique ordering from mere DAG consistency | Topological order invariant |
| Count target-sum C++ used int prefix and answer | 64-bit prefix, map counts and answer | 200,000 zeros yield 20,000,100,000; random brute-force oracle and sanitizer |
| Closest timestamp C++ subtracts signed 32-bit extremes | Widen before subtraction | INT_MIN/INT_MAX tests and ordered-map oracle |
| Gold-chain C++ incorrectly checks only heavier side and moves cut value late | Signed difference on both eligible sides; update partition before querying; 64-bit totals | Random remove-and-cut brute force including zeros and large weights |
| Atlas pattern generalizations | Clarify 15 invariants, prerequisites and boundary rules, including LIS order, prefix insertion, rollback DSU and bottleneck initialization | Review of definitions; focused changes to authored catalog |
| Trace complexities and ambiguous examples | Qualify variant-specific runtime, sorting, string copying, heap and union-find assumptions | Review of 110 authored dry-run records |
| Terminology-matched examples presented too confidently | Explicitly label them unverified; prioritize independently tested references where present | Lesson generator selects curated source first |

### Release-wide verification

The new CI audit reads and hash-checks every published asset, parses standalone Python source, syntax-compiles the timed C++ and Java files, inventories Markdown Python fences and compares extracted statement sections across languages. It generates `content-correctness-report.json` with file-level findings. The new regression gate runs the actual corrected C++ originals under undefined-behavior sanitization and checks the two numerical examples. The existing 12 curated oracle programs are separately compiled/executed.

### Not yet certified

This is an initial correctness review, not a claim that all 831 concept resources or 5,853 source-map rows are mathematically correct. The historical 329 starter-marker count is conservative (some originals have code beside the marker). Compile success does not prove a starter is implemented. The remaining language-specific templates, examples, pattern associations, constraints, complexity claims, historical attributions, and source-level visualizations require manual review and test harnesses. The report records syntax and semantic status separately; known issues found by the inventory are candidates for triage, not silently labeled correct. No tests are bypassed. Release status depends on CI.

## External review follow-up — 6 December 2026

The prior correctness release deployed successfully. Its inventory found 336/339 timed files with passing syntax checks, 3 syntax failures, 3 missing statements (the Next Closest Time editions), and no cross-language section differences. The master-plan redirect was intentional; 99-archive and ZIPs were already excluded from publication. Three language tracks exist, but the reference solution bank is not complete.

- Canonical module pages display the numbered pattern pathway by study priority (56 Must know, 44 Follow-up / extension, 10 CP bonus). Original documents are accessible behind Deep dive / reference. The 28-pattern beginner sequence remains a smaller first pass. Tiers are not empirical question-frequency rankings.
- Added 18 standalone tested concept examples across six topics and three languages: ordered sets, segment tree, Fenwick tree, KMP, reservoir sampling, sweep line. Python standard-library ordered lists have linear insertion/deletion; the guide explicitly distinguishes that trade-off.
- Added a pre-code checklist and a 15-minute Part 2 follow-up after a completed self-assessed base attempt. 32 pattern-level prompts plus a labeled generic transfer fallback; this is not a fully authored problem-specific follow-up bank, nor an online judge. The timer is session-view only.
- Added six behavioral rehearsal templates with real-experience prompts and follow-up questions. No private story drafts are persisted. System design and AI features are excluded at the user's request.
- Next Closest Time: standardized all three statements, and corrected the only-valid-time case by considering offsets 1 through 1440. Added executable tests. The other 3 baseline syntax findings will be printed by the new audit and need triage; they may overlap with this problem.
- Preserved the old tree on an archive branch, removed 38 tracked backup/archive blobs from main without rewriting history. This lowers active checkout/export size but does not erase historic Git objects.
- Added pinned esbuild production asset packing, preserving original classic-script initialization order and original diagnostic files. Build report records uncompressed JS/CSS subresource sizes; no unmeasured mobile speed claims. The embedded offline practice payload remains.
- Raw problem dumps are reference-only rather than runtime regex-generated question indexes. The versioned structured index is schema-checked; existing Markdown extraction still uses explicit headings and tables. Added relative Markdown link inventory and detailed syntax findings. Existing unreviewed resources are not certified, and source provenance still needs manual audit.
- Existing correctness tests remain release gates. New concept code and browser checks are added to the same gate. Actual deployment status is determined by CI, not this document.
