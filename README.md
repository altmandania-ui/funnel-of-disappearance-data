# 404: אדם לא נמצא · 404: Human Not Found

**A data art installation about human trafficking, made for a school exhibition.**

▶ **See it:** https://altmandania-ui.github.io/funnel-of-disappearance-data/ (add `?lang=en` for English)

> ⚠️ Hard content, loud sound, deep bass and flickering images. It is meant to be hard to sit through.
> Use Chrome, full screen, with speakers, and press "כניסה · עם צליל" to start.

---

## בעברית, בקצרה

**404: אדם לא נמצא** היא יצירת אמנות נתונים על סחר בבני אדם. היא לא מציגה גרפים ומספרים גדולים:
היא הופכת את הנתונים לתמונה ולצליל, כך שהצופה ירגיש את הגודל לפני שיקרא אותו. המספרים עצמם
נמצאים מאחורי כפתור "הסבר", עם המקור של כל אחד מהם.

הביקור: חמישה מסכים של עובדות → שש סצנות של נתונים → קולות של שורדים אמיתיים, שצריך ללחוץ עליהם
כדי לשמוע → חשבון של מה שקרה בזמן שהייתם כאן → הבטחה לחתום עליה, וארבעה דברים אמיתיים שאפשר לעשות.

כל מספר ביצירה מגיע ממקור שמצוין על המסך. משפטים שהם שלנו ולא של המקור מסומנים ככאלה.

---

## What it is

Fifty million people are in modern slavery today. Only a tiny fraction are ever found, and almost
none of those see a conviction. Each step of that funnel loses people. That is the idea of the
piece: a funnel in which people disappear.

It is not a website of charts. Inspired by the Japanese artist **Ryoji Ikeda** (black and white,
pixel noise, barcodes, scan lines), every number is turned into an image and a sound. The viewer
feels the size of a number before reading it. The real figures live only behind the **Explanation**
button, next to their source and a note on what the number cannot tell you.

## A visit, step by step

1. **The entrance.** A title, a warning, one button.
2. **The facts (5 screens).** One sourced fact per screen, which the viewer clicks through at their
   own pace. On the screen about children, a schoolyard is heard while flowers made of 0 and 1 fill
   the screen, one flower for every 10,000 children in forced labour. When the screen is full, the
   sound is cut off and every flower turns grey.
3. **The data (6 scenes).** Each scene shows its explanation first and waits for a click.
   | # | Scene | What you see |
   |---|---|---|
   | 01 | The estimate vs. who was found | 50 million people as white noise; a scan line erases everyone who was never identified |
   | 02 | Countries × years | A barcode for every country and year; the countries that reported nothing glow orange |
   | 03 | Where they come from | Countries of origin on one side, of exploitation on the other, and people moving between them. Orange marks never left their own country |
   | 04 | The profit, in real time | One pixel per dollar earned from forced labour, at the real rate per second |
   | 05 | Everything together | The whole screen is the 50 million; everything shown so far lights up inside it, at the same scale. What stays grey is everyone nobody counted |
   | 06 | Voices | Survivors who chose to speak under their own name, drawn from the bits of their name. Press one and a machine voice reads their words. Those nobody presses fade away |
4. **The account.** How much money was made from forced labour while you were watching, and how
   many of the voices you listened to. Then: *"You can walk out of this room. They cannot."*
5. **Do something.** A promise to sign (nothing is stored or sent), and four real actions, each
   with a QR code: call 100 if someone is in danger, a real open petition, learning the signs,
   and an Israeli organisation fighting trafficking.

## The process

The piece was built over about a week, in many rounds. Each round started from what I saw and felt
when I tried it, and from what friends said.

| Round | What I asked for | What changed |
|---|---|---|
| The data | A server that collects real data about trafficking from four sources and keeps it up to date | A data layer: ILO estimates, UN data on detected victims by country, US federal court cases, and live world news |
| First version | "Use all the data so everyone will be shocked" | A scrolling page with big numbers and charts. **Rejected:** "it looks nothing like art from data" |
| Data art | Take the numbers and make them a drawing, like Ryoji Ikeda; a button that explains the data, but the visual should give the feeling, not the number | Rebuilt from scratch as generative scenes on a canvas, with sound |
| A real site | "It can't all be one HTML file" | Rebuilt as a proper project with a design system: design tokens, components, one file per scene, Hebrew and English |
| Explanation first | Explanation before the show and kept beside it; real Hebrew everywhere; my own fonts | Each scene waits for a click instead of a countdown, so nobody feels rushed. The viewer can pause and go back |
| Facts first | Start with facts that pull people in before they see the data | The opening sequence. Some facts I suggested were **not** used because no reliable source supports them (missing-persons numbers, an average age, "mostly third-world countries") |
| Voices | People made of 0 and 1; press one to hear a robot read their words; their photo and story if there is one; old quotes too | The Voices scene, including published slave narratives from 1789, 1845 and 1853 |
| Harder | "It isn't bad enough, make it worse." It's for school, so hard is the point | Stronger opening, a live profit counter, voices that fade if nobody listens, a choice when leaving them, and a closing account of your own visit |
| Colour | The red was "too typical" | Sodium orange, the colour of street lamps at night |
| Sound | Hard sound you feel in your gut, then "less annoying, more deep" | Many rounds: synthesized sub-bass → white noise → real recordings (a drone, AM radio static). The heartbeat was removed ("dumb"). The looping drone was replaced with a steady generated one. The children recording was replaced with a real schoolyard |
| Children | The kids part wasn't hard enough; the dots couldn't be understood | Flowers made of 0 and 1, one per 10,000 children, with the schoolyard |
| Name | The old title ("The Funnel of Disappearance") was ugly; make it darkly funny | **404: Human Not Found**, the error message of a missing web page, used for missing people |
| Countries | Show where the people come from, and all the data together at the end | Two new scenes: origins (CTDC dataset) and everything together |
| Action | Make people sign something or go do something | The final screen: a promise and four verified actions |
| Length | A friend said it was too long | The opening went from 11 screens to 5 and scenes were cut to 14–22 seconds. Four scenes were taken out of the running order (the US funnel, US court cases, purposes of exploitation, the news); they are still in the code |
| Class | Put it online so I can show it in class | Published on GitHub Pages |

## Rules I kept

- **Never invent a number.** Every figure has a source shown on screen. Where a sentence or a
  calculation is ours (for example, "one flower = 10,000 children"), the screen says so.
- **Only real people who chose to speak.** A survivor appears only if they spoke publicly under
  their own name and I approved the entry by hand. No pseudonyms.
- **Honest about the data.** Every explanation includes what the number *cannot* tell you: detected
  victims are not all victims, a country with more cases may just be searching harder, the origins
  data covers only people who were found and helped.
- **No personal data.** The signature at the end is not saved or sent anywhere; only a count of
  signatures is kept, on that computer.
- **Credit every recording.** All sounds come from Pixabay, with credits in
  [`web/public/sounds/CREDITS.md`](web/public/sounds/CREDITS.md).

## Sources

- **ILO, Walk Free & IOM** — *Global Estimates of Modern Slavery* (2022): the 50 million estimate, children in forced labour
- **ILO** — *Profits and Poverty* (2024): profits from forced labour
- **UNODC, through the UN SDG API** (indicator 16.2.2): victims detected by authorities, by country and year
- **CTDC (IOM, Polaris and others)** — Global Synthetic Dataset v2026: where identified victims come from and where they were exploited
- **US Department of Justice** press releases (federal cases) and **GDELT** (world news), used in scenes that are currently not in the running order
- **Survivor testimonies** from news outlets and organisations, each linked in [`data/survivors.json`](data/survivors.json); historical narratives by Olaudah Equiano, Frederick Douglass and Solomon Northup

## How it was made

Built with TypeScript, Vite and the HTML canvas, with sound from the Web Audio API and a data server
in Hono. The code was written together with **Claude** (an AI by Anthropic), working in Claude Code:
I directed the idea, the look, the sound and every decision about content, and tested each version;
Claude wrote the code, checked the sources and proposed options. The full history of changes is in
the [commits](https://github.com/altmandania-ui/funnel-of-disappearance-data/commits/master).

---

# Technical documentation

Server + JSON API for an awareness piece about human trafficking and people held in
slavery-like conditions. The visualization is a funnel in which fewer and fewer people stay
visible at each stage. This repo holds the data layer (`src/`), a plain debug page, and the installation itself (`web/`).

| Stage | What | Source | Refresh |
|---|---|---|---|
| 1. Estimated | People in modern slavery worldwide | ILO / Walk Free / IOM (hardcoded) | never (constants) |
| 2. Detected | Trafficking victims detected by authorities, per country | UN SDG API, indicator 16.2.2 (UNODC) | every 24 h |
| 3. Prosecuted / convicted | US federal cases | DOJ press releases API | every 6 h |
| 4. Reported | News coverage right now, with the images the press used | GDELT DOC 2.0 API | every 15 min |

## Run

Requires Node 20+.

```sh
npm install
npm run refresh   # fetch every source once, write ./cache/*.json, log counts, exit
npm run dev       # server + in-process scheduler on http://localhost:3000 (PORT=… to change)
```

- `npm run refresh sdg|doj|gdelt` refreshes just one source.
- `npm start` is `dev` without file watching (use this in the exhibition).
- `NO_REFRESH=1 npm start` serves from cache only (offline mode, no outbound requests).
- First full refresh takes about 3 minutes (SDG ≈ 90 s, DOJ ≈ 75 s, GDELT ≈ 45 s).

The browser only ever talks to this server. No source API is called from the frontend.

## The installation — `web/` → `/story/`

A generative audio-visual piece driven by the live API: the numbers are drawn and played, not
printed. Every scene starts with its explanation alone on a dark stage and waits, with no timer,
until the viewer clicks; then the scene plays with the explanation still beside it: what the picture encodes, the real figures, the
caveat and the source. The **Explanation** button hides the panel for a full-screen, art-only run.

It opens with a short sequence of facts, one per screen, that the viewer clicks through before any
data is drawn (`?intro=0` skips it). The figures there come from the live API where we have them
(the estimate, the profit, the detected total, and the share of children among detected victims —
`headlineAge` in `/api/detected`, summed only over countries that reported both age groups). The
rest are published ILO findings kept in `web/src/data/facts.ts` with the sentence they come from and
the date they were checked against the source; they do not update by themselves.

The opening cannot be skipped from the screen (`?intro=0` still skips it for testing). Leaving the
Voices scene while people are still unheard asks the viewer to choose between staying and leaving
them. Three things run across the whole visit to keep the pressure on: a counter at the top showing the
profit made from forced labour since this viewer walked in (the annual ILO figure as a per-second
rate); figures in the Voices scene that fade away the longer nobody presses them; and a closing
account after the last scene (how long the viewer stayed, what was earned meanwhile, how many of the
voices they listened to) before it returns to the entrance for the next viewer.

`data/survivors.json` also holds a few historical authors of published slave narratives
(`trafficking_type: "slavery"`, Equiano 1789, Douglass 1845, Northup 1853). Their quotes were read
in the linked editions; `review_notes` records which edition and what the full sentence is. Voices
are shown oldest first.

Typefaces are Index Mono and Atlas (AlefAlefAlef). The files are licensed, so they are git-ignored:
copy `index-mono-{regular,medium}-aaa.otf` and `atlas-{light,regular,medium,bold}-aaa.otf` into
`web/src/assets/fonts/` before building on another machine.

```sh
npm run exhibit    # build the site and start the server → http://localhost:3000/story/
npm run web:dev    # front-end dev server with hot reload (needs `npm run dev` running for /api)
npm run build      # build web/ into web/dist (served by the server under /story/)
```

- `?lang=he|en` sets the language; `?auto=1` starts without a click (kiosk). Browsers only allow
  sound after a click, so in kiosk mode press **Sound** once, or launch Chrome with
  `--autoplay-policy=no-user-gesture-required`.
- The viewer can pause, jump back 10 seconds, or click anywhere on the progress line to move inside
  a scene. Keys: `←` `→` scenes, `Space` start / pause, `↓` `↑` 10 s back / forward, `i` show / hide
  the explanation, `s` sound.
- `?auto=1` (kiosk) starts each scene by itself after 20 s if nobody clicks.
- It re-reads the API every 5 minutes; a scene with no data is skipped (e.g. *Voices* until a
  survivor entry is approved).
- **Loud, with deep sub-bass and flicker.** Output goes through a limiter; the news scene changes
  at most twice a second. Post a warning at the entrance.

Running order (`web/src/scenes/index.ts`):

| Scene | What is drawn | Data |
|---|---|---|
| 01 Estimated / Detected | White noise, one pixel per N people; a scan line erases all but the detected | `/api/funnel` |
| 02 Countries × Years | Barcode matrix; countries silent in the headline year light up orange | `/api/detected` |
| 03 Where they come from | Citizenship on the left, country of exploitation on the right; every moving mark is 25 identified victims. Orange marks never left their own country | `/api/origins` |
| 04 Profit | One pixel per dollar at the real rate per second | `/api/funnel` |
| 05 Everything together | The whole field is the global estimate; each thing the piece has shown lights up inside it at the same scale | all routes |
| 06 Voices | One figure per survivor, built from the bits of their name. Press one: a machine voice reads their quote, and a card shows their story, the type of trafficking and their photo if the source published one | `/api/survivors` |

Not in the running order, but still in `web/src/scenes/` and ready to put back: Purpose (four
oscilloscope traces, `signal.ts`), USA (a fall through nested squares, `zoom.ts`), Federal cases
(a seismograph of DOJ releases, `justice.ts`), News (strips of the press's own images, `press.ts`).

```
web/src/styles/fonts.css       @font-face for the two typefaces
web/src/styles/tokens.css      design tokens (color, type, space, motion) — the canvas reads the colors too
web/src/styles/components.css  UI components (button, bar, HUD, panel, title), BEM, tokens only
web/src/data/                  API client, response types, derived numbers
web/src/engine/                stage (canvas), timeline, palette, scene contract
web/src/audio/engine.ts        sound: a synthesized drone for the opening, recorded AM radio static under the scenes, a schoolyard recording, synthesized sub-bass and hits
web/public/sounds/             the recordings (git-ignored) and CREDITS.md with where each one comes from
web/src/audio/speech.ts        machine voice (browser speech synthesis) that reads survivors' quotes
web/src/scenes/                one file per scene
web/src/i18n/                  Hebrew and English text, incl. every scene's explanation
web/src/ui/                    opening/closing statements, final action screen, HUD, progress ticks, explanation panel
```

### Public copy on GitHub Pages

```sh
npm run build:pages   # snapshot the API from the local cache and build web/dist-pages
```

GitHub Pages cannot run the data server, so the public copy is a **snapshot**: it reads the API
responses saved at build time (`web/public/data`, git-ignored) and does not update until it is built
and published again. It uses open-licence fonts (Cousine and Heebo, in `web/src/assets/fonts-open`)
instead of the licensed ones, and includes the sound recordings. The built folder is published by
pushing it to the `gh-pages` branch.

## API

Every response includes `sources: [{id, name, url, fetchedAt, stale}]`, `caveats: string[]`
and a top-level `stale` boolean.

| Route | Returns |
|---|---|
| `GET /api/funnel` | The four stages (`stages[]`, `totals`), latest-year info for Detected, caveats, `lastUpdated` per source |
| `GET /api/detected` | Per country: latest value, time series of totals, series by form of exploitation; `byYear` coverage |
| `GET /api/detected?country=ISO3` | All SDG records for one country, including sex / age breakdowns and source / footnotes |
| `GET /api/cases` | DOJ cases, newest first. `?type=sex\|labor` (`both` matches either), `?since=YYYY-MM-DD`, `?confidence=high\|medium\|low`, `?limit=N` |
| `GET /api/news` | GDELT articles, deduplicated, newest first. `?hours=24` (1–168), `?limit=N` |
| `GET /api/news/timeline` | 3-month daily volume curve |
| `GET /api/funnel?country=USA` | Curated static US funnel (`data/us_funnel.json`) with computed ratios and per-stage years |
| `GET /api/survivors` | Public survivor stories (`data/survivors.json`) — only entries approved by hand (`needs_review: false`) |
| `GET /api/origins` | Where identified victims come from and where they were exploited: aggregates of the CTDC Global Synthetic Dataset v2026 (`data/origins.json`, with its method and caveats inside) |
| `GET /api/health` | Last success / last error / stale per source |
| `GET /api/countries` | The M49 → ISO3 → name mapping table |
| `GET /` | Debug page: funnel numbers, 20 latest cases, 30 latest news items with thumbnails, health. Reloads every 60 s |

Countries are ISO3 everywhere. The mapping table lives in `src/countries.ts` (SDG uses M49
numeric codes, GDELT uses country names; unknown names are logged and returned with `iso3: null`).

### Failure behaviour

- Each source is cached to `cache/<name>.json` (atomic write). If a refresh fails, the last good
  cache keeps being served and the source is marked `stale: true`; `/api/health` shows the error.
- A source is `stale` when its latest attempt failed, it has never succeeded, or its last success
  is older than twice its refresh interval.
- With no cache at all, routes still return valid JSON (empty lists / `null` values, `stale: true`).
  The Estimated stage is a constant and is always present. Run `npm run refresh` once before the
  exhibition so there is a cache to fall back on.
- GDELT: requests are queued one at a time, ≥ 15 s apart. HTTP 429 is retried with backoff
  (30 s, 60 s); if it is still throttled the run stops early and tries again on the next tick.
  Nothing crashes.

## Sources and known limitations

### 1. Constants — `src/constants.ts`

- 50,000,000 people in modern slavery (2021): 27,600,000 in forced labour, 22,000,000 in forced
  marriage — <https://www.ilo.org/resource/news/50-million-people-worldwide-modern-slavery-0>
- US$236 billion annual profit from forced labour —
  <https://www.ilo.org/publications/major-publications/profits-and-poverty-economics-forced-labour>
- **Limitation:** the 50M includes forced marriage; Detected counts only detected trafficking
  victims. This is returned as `caveat` in `/api/funnel`. The estimate is from 2021 and is not updated.

### 2. UN SDG API — `src/sources/sdg.ts`

`https://unstats.un.org/sdgapi/v1/sdg/Series/Data`, series `VC_HTF_DETV` (total), `VC_HTF_DETVFL`
(forced labour), `VC_HTF_DETVSX` (sexual exploitation), `VC_HTF_DETVOG` (organ removal),
`VC_HTF_DETVOP` (other). All pages are fetched (≈ 40,700 records, 185 countries).

- `value` is parsed to a number; `"NaN"` (suppressed for confidentiality) becomes
  `value: null, suppressed: true`. Years are integers.
- Totals use `sex: BOTHSEX` + `age: ALLAGE`; all breakdown rows are kept. Age and sex are stored
  as **codes** — the API's own descriptions are returned in `ageLabels` for information only and at
  least one is wrong upstream (`29-49`).
- `source` and `footnotes` are kept on every record.
- **The latest year is very incomplete.** At the time of writing the latest year is 2025 with only
  10 countries reporting. `/api/funnel` therefore uses a *headline year*: the most recent year whose
  coverage is at least 75 % of the best-covered year (currently 2023, 110 countries). Both are
  returned (`latestYear`, `headlineYear`, and `byYear` for every year) so the designer can choose.
- Yearly totals are sums over the countries that reported that year. They are **not** global
  totals, and never the true number of victims.
- Data derived from different source types should not be compared directly (API footnote).

### 3. DOJ press releases API — `src/sources/doj.ts`

`https://www.justice.gov/api/v1/press_releases.json`, title phrases `sex trafficking`,
`human trafficking`, `forced labor`, `labor trafficking`, `involuntary servitude`, `peonage`,
merged by `uuid`. Initial backfill 3 years (rolling); later refreshes re-read the last 30 days.

- A release is kept only if its **body** cites 18 U.S.C. §§ 1581, 1584, 1589, 1590 or 1591, or
  contains "human trafficking", "sex trafficking", "forced labor" or "labor trafficking".
- `confidence`: `high` = statute cited or the body states a trafficking charge / plea / conviction /
  sentence; `medium` = trafficking wording but no explicit charge found; `low` = trafficking is in
  the title but the charges found are something else (CSAM, travel / enticement, drugs, firearms).
  Low-confidence releases are kept, not dropped; `confidenceReasons` says why.
- `stage` (`charged | pleaded | convicted | sentenced`) comes from the title verbs. `null` means the
  release is not a case update (awareness month, appointments, press conferences).
  `/api/funnel` counts only releases with a stage and confidence ≠ low.
- **Everything except title, date, URL and components is regex / heuristic extraction and can be
  wrong or `null`**: defendants, sentence, victims mentioned, minors, type, district.
  From a sample of ~270 releases: defendants found in about 70 %, sentence length in about 97 % of
  sentenced releases.
- Defendants: only people the release describes as charged / pleaded / convicted / sentenced, each
  with their own stage. A person is never given a later stage than the release headline (later-stage
  wording in a body is often a prior, unrelated conviction), so co-defendants can be *under*-stated.
  Names are withheld (`defendantsWithheld: true`) for low-confidence releases and non-case releases.
- `minorVictims: true` means minors are mentioned in the non-boilerplate text, not that every victim
  was a minor. `victimsMentioned` is a count as worded in the release ("two adult women").
- **Victim names are never extracted. Release bodies and teasers are not stored at all.** The
  DOJ-written title is stored verbatim; in rare cases a title could itself contain a victim's name.
- The `image` field is ignored (almost always empty). Nothing is scraped from bodies.
- This is US federal press releases only — not all prosecutions, and not global. One release can
  cover several defendants, and one case can produce several releases (charged, then sentenced).

### 4. GDELT DOC 2.0 API — `src/sources/gdelt.ts`

`https://api.gdeltproject.org/api/v2/doc/doc`, separate queries for `"human trafficking"`,
`"forced labor"`, `"scam compound"`, `"debt bondage"`, `"trafficking victims"`
(`mode=artlist`, `maxrecords=250`, `timespan=24h`, `sort=datedesc`), plus one
`mode=timelinevol&timespan=3m` request for all phrases OR-ed together.

- Articles are merged by URL and kept for 7 days, so `?hours=` up to 168 works once the server has
  been running that long. Each query returns at most 250 articles per 15-minute fetch.
- **Dedupe:** by normalized title (lowercase, punctuation stripped, trailing " - Section" / " | Outlet"
  removed). The earliest copy is kept; `reprints` counts the others, `reprintDomains` lists them.
- **Relevance:** `"title"` if a term from `src/terms.ts` (English + translations) is in the title,
  else `"body-only"`. Body-only articles are kept; many mention the topic only in passing. The term
  list is not exhaustive for every language.
- **Images:** `image` is the outlet's social-share image URL, stored as a URL only — never
  downloaded or rehosted. They are not filtered: mostly logos, officials, stock photos and police
  raids. Hotlinked images can disappear or be blocked by the outlet.
- Timeline values are "volume intensity" (% of all articles GDELT monitored), not article counts.
- GDELT rate-limits aggressively (HTTP 429 when requests are < 5 s apart, and for a while after).
  If the exhibition network shares an IP with other GDELT users, expect occasional stale periods.

## Curated datasets — `data/`

Two hand-entered files sit next to the API caches. They are **not** fetched by the server and never
change unless someone edits them.

### `data/us_funnel.json` → `GET /api/funnel?country=USA`

Static US numbers, one entry per stage: `{ stage, value, unit, year, period, label_he, source_name,
source_url, caveat }`, plus `related` / `breakdown` where a stage has a second figure, and
`checked_against_source`.

| Stage | Value | Period | Source |
|---|---|---|---|
| estimated | 1,091,000 people in modern slavery | 2021 | Walk Free, Global Slavery Index 2023 |
| reported | 21,865 potential victims (11,999 potential cases) | 2024 | National Human Trafficking Hotline via US DOT |
| investigated | 3,171 federal investigations | FY2025 | 2026 Trafficking in Persons Report: United States |
| prosecuted | 163 federal prosecutions (302 defendants charged) | FY2025 | same |
| convicted | 293 traffickers (263 sex, 30 labor) | FY2025 | same |

- The response adds `computed.reported_share` (21,865 / 1,091,000) and
  `computed.convictions_per_estimated` (293 / 1,091,000). Each carries its numerator and denominator
  with their own `year` / `period` and `mixed_years: true`, and `years` maps every stage to its period,
  so the frontend can show that the stages come from 2021, 2024 and FY2025.
- These ratios compare different years, units and populations. They show an order of magnitude, not a rate.
- The hotline figures could not be re-read from transportation.gov (it refuses automated access), so
  that entry has `checked_against_source: false`. The other four were checked against the source pages.

### `data/survivors.json` → `GET /api/survivors`

Public survivor stories from the US.

**Consent rule.** Only people who chose to speak publicly about their own experience under their own
full name. Nobody presented with a pseudonym, initials, first name only, a blurred face or "name
changed"; nobody named only through a raid or a court case. Every entry is created with
`needs_review: true`, and `/api/survivors` returns **only** entries where a person (Dania) has set
`needs_review: false` and `verified_public` is `true`. Until then the route returns an empty list and
a `pendingReview` count.

Where each field comes from:

| Field | Origin |
|---|---|
| `id` | slug of the name |
| `name` | exactly as the source page writes it |
| `trafficking_type` | `sex` or `labor`, from the source's own description; `null` when the source does not say (blocks going live) |
| `one_line_he` | one Hebrew sentence written for this project, using only facts stated on the source page. It is a summary, not a translation of a quote |
| `quote_en` | the survivor's own words, verbatim from the source page, at most 15 words; `null` if the page has no suitable quote. Never paraphrased |
| `source_title`, `source_url`, `source_publisher`, `source_date` | the page the entry was built from; date is the publication date shown by the page |
| `image_url` | only an image the source itself published and identifies as this person (caption, alt text or filename). Otherwise `null`. Never raid, court, stock or "illustration" images; group photos are withheld |
| `image_rights_note` | who owns or is credited for the image. Images are linked or embedded from the source, never downloaded, rehosted or edited |
| `verified_public` | the source shows them speaking publicly under their real name |
| `needs_review` | `true` until approved by hand |
| `review_notes` | internal notes for the reviewer (doubts, replaced sources, withheld images). Stripped from the API response |

Each name, quote and image URL was checked by script as a literal match in the downloaded source page.
The images themselves were not viewed, and source pages can change or disappear, so re-open the link when approving.

## Ethics rules built into the code

- Victim names are never stored or displayed; release bodies are discarded after extraction.
- A named person appears only if a DOJ release states they were charged / pleaded / convicted /
  sentenced, with that exact stage. Charged is not convicted.
- No missing-persons data from any source.
- Caveats travel with the numbers in every response; Detected is never presented as the true number.

## Layout

```
src/constants.ts     stage-1 figures, caveat texts, refresh intervals
src/terms.ts         GDELT queries, DOJ title phrases, translated title terms
src/countries.ts     M49 → ISO3 → name table + name aliases
src/cache.ts         JSON file cache + per-source health
src/http.ts          fetch with timeout / retry / backoff
src/sources/*.ts     one fetcher + normalizer per source
src/runner.ts        refresh with health bookkeeping; in-process scheduler
src/refresh.ts       `npm run refresh`
src/server.ts        Hono server, /api/* routes
src/debug.html       debug page served at /
data/                curated static datasets (us_funnel.json, survivors.json), hand-edited
cache/               generated, git-ignored
```
