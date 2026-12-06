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
