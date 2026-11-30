# Tem cena pós-créditos? — Design handoff (Direction B · "Canhoto")

Source of truth: Design canvas https://claude.ai/artifact/LjgToZds5YB83gBJmFiJhD
(artboards **B · Canhoto — celular**, **— desktop**, **— estados**). The starter code in this folder implements this spec.

## 1. Product in one line
Shows whether movies in Brazilian theaters have a scene during/after the credits. Static site (GitHub Pages), free, no login, no ads, no AI, no ticket links. PT (default) / EN.

**Design principle:** the answer must be readable in 2–3 s on a phone, in a dark room. Dark UI, big targets, status visible on every card without tapping.

## 2. Concept
Every movie is a **cinema ticket**: poster on top, a cream **stub** below, joined by a dashed perforation with two half-circle notches. The stub carries the title and the status. A movie nobody has tagged yet gets an **empty, dashed-outline stub** ("no ticket printed yet").

## 3. Tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0A0A0A` | page background, notch fill |
| `--surface` | `#161514` | search field |
| `--line` | `#3A3833` | outlines, dashed dividers |
| `--line-soft` | `#2E2C29` | search border |
| `--stub` | `#F1EBDD` | ticket stub, active tab, legend card |
| `--stub-ink` | `#1A1714` | text on stub |
| `--stub-rule` | `#D6CDBA` | divider inside stub |
| `--ink` | `#F1EBDD` | main text on dark |
| `--ink-strong` | `#FFFFFF` | H1 |
| `--mute` | `#B8B2A7` | secondary text on dark (≥ 8:1) |
| `--mute-2` | `#9A958C` | placeholder, icons (≥ 6:1) |
| `--accent` | `#EF5A2F` | active filter chip, "Confirmado" stamp, focus ring |
| `--on-accent` | `#140601` | text on accent (white on #EF5A2F fails AA — never use it) |

Status ink (on cream stub, all ≥ 4.5:1):

| Status | Code | Ink |
|---|---|---|
| post | `PÓS-CRÉDITOS` | `#15803D` |
| during | `DURANTE` | `#92400E` |
| both | `DURANTE + PÓS` | `#1A1714` |
| none | `SEM CENA` | `#B91C1C` |
| unknown | `NÃO SABEMOS` | `#B8B2A7` on dark (stub is transparent) |

**Type**
- Display: **Archivo** 900 italic, tracking −0.035em, line-height 0.9–0.92. H1 50 px mobile → `clamp(44px, 6vw, 80px)` desktop.
- UI/body: Archivo 700–800 (titles on stubs 14 px mobile / 16.5 px desktop, line-height 1.16/1.14).
- Labels/meta: **IBM Plex Mono** 600–700, uppercase, tracking 0.02–0.14em. Status code 10.5 px mobile / 12.5 px desktop (auto-shrinks to stay on one line).
- Inputs: 16 px minimum (prevents iOS zoom).

**Shape:** stub/poster radius 12 px (mobile) / 14 px (desktop); pills 999 px; chips 8 px. Notches 13–15 px circles in `--bg`, centered on the perforation line.

## 4. Layout

**Mobile (≤ 600 px)** — single column, padding 14 px, sections gap 18 px.
1. Row: mono kicker "SESSÃO EXTRA?" · PT|EN segmented toggle (right).
2. H1 "Tem cena / pós‑créditos?" (2 lines).
3. Search (pill, 52 px tall).
4. List tabs (secondary): EM CARTAZ / EM BREVE as small mono text tabs (12 px, 40 px hit area); active = ink text + 2 px accent underline.
5. Scene filter (primary): one full-width segmented control, 3 equal segments (60 px tall): big count in display italic + short mono label — TODOS · COM CENA · NÃO SABEMOS. Active segment = accent fill.
6. One-line note: "Canhoto tracejado = ninguém marcou ainda (não quer dizer "sem cena"). Legenda ↓"
7. Grid: **3 columns**, gap 18 × 9 px.
8. Footer: legend card (cream) → updated + data note (mono) → TMDB logo + notice.

**Desktop** — container `max-width: 1240px`, centered, side padding `clamp(14px, 4vw, 40px)`.
- Title row: kicker + H1 left, PT|EN right.
- Controls row between two dashed rules: small list tabs · scene segmented control (max 460 px) · search (search grows, wraps under on narrow).
- Grid: `repeat(auto-fill, minmax(min(160px, calc((100% - 18px)/3)), 1fr))` → 6 per row at full width, 3 on phones. Gap 30 × 22 px.
- Legend becomes a wide ticket with label columns (`auto-fit, minmax(190px,1fr)`).

## 5. The ticket card (most important component)
- Whole card is one `<a href="https://www.themoviedb.org/movie/{id}" target="_blank" rel="noopener">`.
- `aria-label`: "{Título}. {Status completo}. [Confirmado por nós.] Abre no TMDB."
- Poster: 2:3, `object-fit: cover`, `loading="lazy"`, `alt=""` (the link label carries the meaning).
- **No poster:** diagonal-stripe placeholder (`#1A1918`/`#141312`), mono "SEM PÔSTER" + title in display italic.
- **Confirmed:** orange stamp top-right of poster, rotated −7°, mono "✓ CONFIRMADO".
- Stub: title, divider, status row = timeline icon + mono code. **Every stub has the same height**: the title area is always 4 lines tall; a title that needs more than 4 lines gets a smaller font for that card only (`fitTitles()` in app.js, min 8 px). Words are never split mid-word: a word too wide for the card also shrinks the title. Never cut the title. The status code stays on one line; phones ≤ 370 px use 2 columns so it fits.
- **Unknown:** stub background transparent, 1.5 px dashed `#6E6A62` border, light text. Must never look like "Sem cena".
- Desktop hover: `translateY(-4px) rotate(-0.6deg)`; focus-visible: 3 px accent outline. Respect `prefers-reduced-motion`.

## 6. Status system (not colour alone)
Each status = **icon shape + word + colour**. The icon is a tiny "credits timeline" (24×12): a line = the credits, a dot = where the scene is.

| Key | Short (card) | Full (PT) | Full (EN) | Icon |
|---|---|---|---|---|
| `post` | PÓS-CRÉDITOS | Tem cena pós-créditos | Post-credits scene | line, dot after the end |
| `during` | DURANTE | Tem cena durante os créditos | Scene during the credits | dot on the line |
| `both` | DURANTE + PÓS | Durante e depois dos créditos | During and after the credits | dot on line + dot after |
| `none` | SEM CENA | Não tem cena extra | No extra scene | line ending in × |
| `unknown` | NÃO SABEMOS | Ainda não sabemos | We don't know yet | dashed line, no dot |

Rules: `none` is shown **only** for hand-confirmed movies. Anything without data = `unknown`.
Filter "Com cena extra" = post + during + both.

## 7. States (see "B · Canhoto — estados")
| State | Copy (PT) | Notes |
|---|---|---|
| Loading | "Imprimindo ingressos…" + 9 skeleton tickets | `role="status"`, pulse animation off under reduced motion |
| Empty search | "Nada com "{q}"" / "Confira a grafia ou tente o título em inglês." + [Limpar busca] | Shown as a tilted cream ticket |
| No data yet | "A lista ainda não saiu" / "Atualizamos uma vez por dia." + [Ver em cartaz] | Dashed outline ticket |
| Error | kicker "PROJETOR QUEBROU" / "Não conseguimos carregar os filmes" / "Sinal fraco no cinema? Tente de novo em instantes." + [Tentar de novo] | `role="alert"` |
| No poster | stripe placeholder + title | |
| Long title | wraps, never clipped | |

## 8. Required footer content
- "Atualizado em {dd/mm/aaaa · hh:mm}" (from data file, shown in America/Sao_Paulo).
- Data note: "Filmes, pôsteres e marcações de cena vêm do TMDB (palavras‑chave da comunidade). Gratuito, sem anúncios, sem login."
- **TMDB logo** (official file from https://www.themoviedb.org/about/logos-attribution), visually smaller than our H1.
- Exact notice (always English, `lang="en"`): **This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.**

## 9. Accessibility checklist
- WCAG AA contrast (values above are pre-checked; don't lighten `--mute`).
- All targets ≥ 44 px (chips 38 px tall are inside a ≥44 px row hit area via padding — keep ≥ 40 px).
- Real `<button>`s with `aria-pressed` for tabs, filters and language; `<label>` for search (visually hidden).
- Result count announced in an `aria-live="polite"` region.
- Works at 200 % zoom: the stub's title area is sized from the title font, and `fitTitles()` re-runs on resize.
- `html[lang]` switches between `pt-BR` and `en`.

## 10. Data contract
The site reads `data/filmes.json`, generated by `scripts/update.mjs` (see CLAUDE.md):
`{ "updatedAt": "...", "movies": [{ "id", "section": "now"|"soon", "titlePt", "titleEn", "poster", "during", "after", "confirmed" }] }`.
`app.js` maps it to statuses: during+after → `both`, after → `post`, during → `during`, confirmed with neither → `none`, otherwise `unknown`.
Manual confirmations live in `data/confirmacoes.json` (format in README).

## 11. Out of scope (by design)
Accounts, comments, ratings, ads, donations, affiliate/ticket links, AI features, any backend.
