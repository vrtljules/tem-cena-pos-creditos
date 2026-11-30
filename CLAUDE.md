# Tem cena pós-créditos?

Free public website (PT-BR + EN) that shows whether movies in Brazilian theaters have a scene during or after the credits. Owner: Júlia (GitHub: vrtljules). Keep it simple: the site does only this.

Live URL: https://vrtljules.github.io/tem-cena-pos-creditos/

## How it works
- `scripts/update.mjs` (Node 22, no dependencies) calls the TMDB API: `now_playing` and `upcoming` with `region=BR`, then `/movie/{id}?append_to_response=keywords,translations` for each movie. It writes `data/filmes.json`. "Em cartaz" keeps only movies released in the last 90 days (TMDB's now_playing includes old re-releases); "Em breve" keeps only future dates. Sorted by TMDB popularity; keeps the top 60 now / top 30 soon.
- Post-credit data comes from TMDB keywords: `aftercreditsstinger` (179430) and `duringcreditsstinger` (179431), matched by id or name.
- Júlia confirms the biggest releases by hand in `data/confirmacoes.json` (`{"<tmdb id>": {"filme": "...", "durante": bool, "depois": bool}}`). Her confirmations override TMDB keywords, are marked `confirmed: true`, and confirmed movies are always kept in the list. Invalid file = the run fails with a Portuguese error message. How-to is in README.
- `.github/workflows/update.yml` runs 3x a day (~8h, ~14h, ~20h Brasília time), on every push to main and on manual run. It updates the data, commits it, and deploys the site with GitHub Pages (source: GitHub Actions).
- The site is static: `index.html`, `styles.css`, `app.js`. It only reads `data/filmes.json`. No backend, no database, no build step.

## Key decisions (do not change without asking Júlia)
- Badge states: during+after, after only, during only, **"Ainda não sabemos / We don't know yet"**, and **"Não tem cena extra"** ONLY for movies Júlia confirmed by hand. TMDB has no keyword for "no scene", so a missing TMDB tag means unknown, never "no".
- Layout: the first screen is a grid of ALL movies in the selected tab (like MediaStinger), each poster already showing its label. Search bar stays at the top. Visual design: Direction B "Canhoto" (each movie is a cinema ticket; unknown = dashed empty stub). Spec in `DESIGN.md` — follow it for any visual change.
- Each card links to the movie's TMDB page ("Ver ou corrigir no TMDB") so people can add missing tags there. This replaces a custom error-report form.
- Languages: PT (default for pt browsers) and EN toggle. Same Brazilian movie list in both; EN only changes texts and titles.

## TMDB API terms (rules, read before adding features)
- Free license = non-commercial only. No ads, donations, affiliate links or paid features without a written TMDB agreement.
- **Never use TMDB data with any AI/ML/LLM feature** (terms 1.C and 2 forbid it). Writing code with AI is fine; the app itself must not use AI.
- Don't make derivatives of TMDB content: show their data as is. Júlia's confirmations are her own facts; she also adds them to TMDB when she can.
- Cache max 6 months (we refresh daily). Keep request volume low (script waits 250 ms between calls).
- Required attribution on every page: TMDB logo (official file, less prominent than our name) at `assets/tmdb-logo.svg` + the exact notice: "This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB."
- Terms last checked: version dated October 20, 2023.

## Security
- Fonts (Archivo, IBM Plex Mono, SIL OFL) are self-hosted in `assets/fonts`: no Google Fonts, so visitor IPs only go to GitHub Pages and TMDB's image CDN.
- Workflow actions are pinned to exact commit SHAs (version in a comment). To update one, replace the SHA with the new tag's commit.
- The token lives ONLY in the GitHub secret `TMDB_TOKEN` (TMDB "API Read Access Token"). Never write it in any file, log or commit. The browser never sees it.

## Ideas for later (not in v1)
- Show when the scene appears (mid-credits vs. very end) — only if TMDB has it.
- Custom domain.
