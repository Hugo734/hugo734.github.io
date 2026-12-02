# hugo734.github.io: personal website

Personal site of **Hugo Daniel Castillo Ovando**, Industrial Automation Engineer with an
emphasis on AI / computer vision. Live at https://hugo734.github.io (GitHub Pages, `main`
branch, root folder). Every push to `main` goes live in ~1 minute, so this repo is public:
don't commit anything private.

> Private context (target job, positioning, gap analysis, full brief) lives in
> `CLAUDE.local.md`, which is gitignored. Read it before changing content.

## Audience and tone

- Hiring teams at Guatemalan industrial companies (sugar mills, bioenergy, chemical and
  manufacturing plants).
- **Spanish first**, with an English version of every visible string.
- Technical, concrete and modest. Problem → solution → result. No buzzwords, no inflated claims.

## Tech and structure

Plain static site with no framework, build step or external fonts/CDNs. Keep it that way
unless Hugo decides otherwise.

| File | Purpose |
|---|---|
| `index.html` | Home: who Hugo is, projects (professional + academic), experience, skills, contact |
| `mayacontrol.html` | MayaControl deep dive: system layers, narrated video + chapters, method and remote I/O diagram |
| `styles.css` | Design tokens in `:root`, then layout per section |
| `main.js` | Language toggle, mobile menu, footer year, system-layer tabs, video chapter player, scroll progress, reveal-on-scroll, active nav link, count-up stats, card spotlight, hero trend canvas |
| `media/` | Real MayaControl screen recordings (authorized by the company) used by `#video`; `00-*` is the narrated tour with `.es.vtt`/`.en.vtt` subtitles |
| `favicon.svg` | "HC" icon |
| `cv/Hugo-Castillo-CV.pdf` | Downloadable CV (the buttons link here; replace the file to update it) |
| `.nojekyll` | Stops GitHub Pages from running Jekyll. Don't delete it |

Sections in `index.html`, in order: hero, `#sobre-mi` (bio, interests, education), `#proyectos`
(PROFESIONALES cards, then ACADÉMICOS cards; each card can hold a `<video class="card-media">` and
`.card-links` buttons to GitHub), `#experiencia`, `#habilidades`, `#contacto` (`01`–`05`).
`mayacontrol.html` has `#sistema`, `#video`, `#metodo` (`01`–`03`). Each `<h2>` has a mono number, so
renumber when adding or removing a section. Each page sets its tab title with `data-title-es/en` on `<html>`.
The interactive demo and the PLC vs. DCS tech note were removed on purpose (2026-12-01).

Since 2026-12-02 the home page presents Hugo's whole profile (robotics, embedded, vision, automation),
not only MayaControl: Hugo wants it to work for roles beyond plant automation. MayaControl stays the
featured professional project, with its own page. Project videos are added as Hugo sends them.
Keep it **general**: don't name a specific target employer, and don't use industry-specific wording
(e.g. "zafra", "ingenio"). The site should sell Hugo to any plant: beverage packaging, sugar mills,
chemical, manufacturing.

Interactivity is vanilla JS with no libraries, and it respects `prefers-reduced-motion`. Reveal
classes are added by JS, so the page is fully visible without it.

### Bilingual convention (important)

Every user-visible string exists twice, marked with `data-l`:

```html
<span data-l="es">Texto en español</span><span data-l="en">English text</span>
<p data-l="es">…</p><p data-l="en">…</p>
<!-- inside SVG -->
<text …><tspan data-l="es">…</tspan><tspan data-l="en">…</tspan></text>
```

CSS hides the language that isn't active (`html[data-lang]`). When you add or edit text,
**always update both languages**. `?lang=en` forces English, and the choice is saved in
`localStorage`. The page `<title>` per language is set in `main.js`.

### Design

Light, friendly look (Hugo doesn't want dark/amber): white panels on `--bg #f5f7fa`, blue `--accent #1f5fbf`
(same blue as the real MayaControl) and green `--ok`. Mono font for labels, dates and tags.

Project cards use a **status tag** that must match the project's real stage:
`tag-ok` = En producción · `tag-pilot` = Piloto / en diseño · `tag-prop` = Propuesta ·
`tag-res` = Investigación · `tag-acad` = Académico · plain `tag` = neutral.
Wide cards (`card-wide`) use the `<dl class="psr">` problem/solution/result layout.

Diagrams are inline SVG in `#arquitectura` (viewBox 800×300, classes `.box`, `.wire`, `.t`,
marker `#arr`). They must stay **generic**: no real plant drawings, data or screenshots.

## Content rules (always apply)

1. Never claim DCS experience. Use "PLC + SCADA/HMI" and "arquitectura de E/S distribuida".
2. MayaControl is **SCADA/HMI** (the supervisory layer); the PLCs do the control.
3. Proposals and ideas (62-tank auto-fill) are labelled *Propuesta*. The vision inspection cell is *En diseño* (`tag-pilot`) since 2026-12-02.
4. IO-Link / remote I/O for the 24-tank line is **design stage**, not installed.
5. HMI setpoint writes are shown as *en desarrollo* until Hugo confirms they are live.
6. No confidential plant data beyond what's approved. The company approved publishing the MayaControl
   screen recordings in `media/`. Anything else (new screenshots, production figures, plant drawings)
   still needs approval. Equipment models are fine.
9. MayaControl facts (from `Documents/MayaControl`, v2.4.0, 2026-12-01): reads **13 controllers** (2 TM221 +
   11 LOGO!) over Modbus TCP and S7; covers 2 production machines (of the plant's 5) and 2 packers; logs every
   second to daily CSV (plus a SQLite copy since v2.4.0; pages still read the CSVs), Excel export, daily report.
   Read-only by design. MB10 dipping line (10 tanks, LOGO! 0BA8 over S7) is live since v2.4.0.
   The narrated tour `media/00-mayacontrol-2-4.mp4` is built by `video/narracion.py` + `video/subtitulos.py`
   (gitignored folder; voice es-GT-AndresNeural via edge-tts).
   The gas burner is **measurement only** today (valve operated by hand); the temperature PID is the next step.
   Latex line: tanks 1–3 controlled by the TM221 with NC (fail-safe) capacitives, 4–24 read from LOGO!s.
   Hugo leads 2 electricians and 1 draftsman and coordinates with IT. Re-read that folder before updating
   MayaControl content: it moves fast.
7. Dates must match the CV exactly:
   - Productos Mayalatex: Sep 2026 – presente
   - John Deere (intern): Feb – Jun 2026
   - JRL CNRS–AIST, Tsukuba: Aug 2025 – Jan 2026
   - Montacargas autónomo: Mar – Jun 2026 · Tractor autónomo a escala: Aug – Dec 2024
   - Tec de Monterrey: Aug 2022 – Jun 2026 · Siemens TIA Portal course: Aug 2026
8. The CV LaTeX source (kept outside this repo) is the source of truth for wording.

## Working with Hugo

- He wants to iterate a lot on content. Discuss wording and structure before large rewrites,
  then make the change in both languages.
- Commit and push only when he asks (a push publishes the site).
- To preview locally, open `index.html` in a browser. For a layout check, headless Edge works:
  `msedge --headless=new --window-size=1280,5200 --screenshot=out.png file:///…/index.html`
  (headless has a ~500px minimum width, so test mobile inside a 390px `<iframe>`).
