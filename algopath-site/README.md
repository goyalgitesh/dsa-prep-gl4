# AlgoPath — GitHub Pages edition

This is a drop-in addition to the existing [dsa-prep-gl4](https://github.com/goyalgitesh/dsa-prep-gl4) repository, not a replacement for its README or course content.

## Publish in four steps

1. In the existing GitHub repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. Save if prompted. No starter workflow is necessary.
2. Extract the deployment ZIP into the root of your local `dsa-prep-gl4` checkout. Keep the `algopath-site/` and `.github/workflows/algopath-pages.yml` paths intact. Do not replace the rest of your repository.
3. Commit and push the two additions from the root of the existing checkout:

   ```bash
   git add algopath-site/ .github/workflows/algopath-pages.yml
   git commit -m "Add AlgoPath study portal with GitHub Pages deployment"
   git push origin main
   ```

4. In **Actions → Deploy AlgoPath to GitHub Pages**, check the build/deployment results. You can also select **Run workflow** on the main branch. After success, open <https://goyalgitesh.github.io/dsa-prep-gl4/> (unless you configured a custom domain). Settings → Pages shows the actual published URL.

If an existing Pages deployment workflow is active, disable or reconcile it first; two competing workflows can overwrite the same site. A public repository on GitHub.com supports Pages, subject to account and organization policy. If required, approve deployment in the `github-pages` environment.

## How it works

The workflow runs automatically on every push to `main` or manual dispatch. It checks out that exact revision, uses Python 3 (standard library only) to create the static site in the runner's temporary directory, verifies all mirrored source bytes with SHA-256, then deploys the output through GitHub's official Pages actions. No `gh-pages` branch, personal token, npm install, server, or manually generated docs folder is required. The build omits only `algopath-site/` and its deployment workflow from the course library; existing tracked source files remain included. Both the original repository and generated binary assets are public. Review committed files for secrets before deploying.

The hosted site automatically reads its relative `content-manifest.json` and `content/` assets. The complete mirrored materials are available without visitor-side GitHub API calls or ZIP import. Browser progress is saved locally and stays on the same origin; moving from the local preview to Pages requires exporting/importing progress if desired. The website uses hash navigation, so a direct lesson URL works under the `/dsa-prep-gl4/` project path without server routing.

## Preview locally

From the root of the existing repository, after staging the added files (the builder reads tracked files):

```bash
python3 algopath-site/build.py . --output ../algopath-dist \
  --exclude algopath-site --exclude .github/workflows/algopath-pages.yml
python3 -m http.server 8000 --directory ../algopath-dist
```

Open <http://localhost:8000/>. Use a fresh output directory for each local build or remove an old generated output first. Generated output must be outside the source checkout. The live workflow always uses a fresh runner. For an archive input, pass a path to the repository ZIP instead of `.`.

## Verify coverage

`coverage-audit.json` in the published artifact reports the source commit, mirrored file totals, language counts, SHA-256 verification and excluded deployment files. `content-manifest.json` lists every included file and its original path. The build intentionally fails if one of the three language tracks is absent or if any file fails integrity checks. Existing binary files and nested archives remain downloadable; an archive is mirrored as a file, not recursively expanded.

## Notes

The original UI, 12 concept modules, supplemental diagrams, practice workspace, language switcher, reading navigation and progress features are preserved. This is a static site; it does not execute/judge submissions or sync progress between devices. External links/images may require internet. GitHub Pages storage and bandwidth limits apply; large source archives can affect deployment. The workflow is prepared for the existing repository's `main` branch and public Pages hosting; the actual live repository and deployment have not been tested from this environment.

Original content licensing remains with the repository. Marked (MIT) is included; see `THIRD-PARTY-LICENSE.txt`.

### Typography

The published site uses self-hosted Geist Sans and Geist Mono from the official `geist@1.9.2` package (SIL OFL 1.1). GitHub Actions installs the variable fonts after the static build. For local builds, run `bash algopath-site/install-fonts.sh /path/to/algopath-dist` after building. System font fallbacks remain available. The syntax-highlighting colors and mobile code sizes are unchanged.

### Pattern sections and practice workspace

Numbered patterns link to matching original Markdown headings, ranked from the selected language's concept files. Unmatched headings are labeled rather than invented. Timed practice source can be edited in place; drafts are session-memory only, resettable, and never modify GitHub. Live execution uses the existing opt-in Python Tutor integration and its snippet limits.
