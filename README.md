# 404: אדם לא נמצא · 404: Human Not Found

A data art installation on human trafficking, built for a school exhibition.

**Live:** https://altmandania-ui.github.io/funnel-of-disappearance-data/ (`?lang=en` for English) · Contains loud sound and flicker.

**[עברית ↓](#he)**

## Concept

An estimated 50 million people are in modern slavery; a small fraction are ever identified, and fewer
see a conviction. The piece treats this as a funnel in which people disappear at every stage.

Following Ryoji Ikeda, figures are encoded as image and sound rather than charts. Exact values,
sources and caveats sit behind an **Explanation** panel beside each scene.

## Structure

| Part | Content |
|---|---|
| Opening | Three sourced statements. Children: one 0/1 flower per 10,000 children in forced labour |
| 01 Estimate vs. identified | 50 million as noise; a scan line removes everyone never identified |
| 02 Countries × years | Detections per country and year; non-reporting countries marked |
| 03 Origins | Citizenship → country of exploitation; 36% were exploited in their own country |
| 04 Profit | Forced-labour profit, one pixel per dollar, in real time |
| 05 Everything together | All figures on one scale inside the global estimate |
| 06 Voices | Survivors who spoke publicly under their own name; their words read aloud on request |
| Closing | The viewer's own visit in numbers, then a pledge and four verified actions |

## Storyboard

One frame from each step of a visit, in order (Hebrew version; frames from the live build).

<table>
<tr><td width="33%"><img src="docs/storyboard/00-entrance.jpg" alt="Entrance"><br><sub>Entrance</sub></td><td width="33%"><img src="docs/storyboard/01-opening-estimate.jpg" alt="Opening 1 · 50 million"><br><sub>Opening 1 · 50 million</sub></td><td width="33%"><img src="docs/storyboard/02-opening-children.jpg" alt="Opening 2 · children, 0/1 flowers"><br><sub>Opening 2 · children, 0/1 flowers</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/03-opening-identified.jpg" alt="Opening 3 · how many were identified"><br><sub>Opening 3 · how many were identified</sub></td><td width="33%"><img src="docs/storyboard/04-scene-estimate.jpg" alt="01 · Estimate vs. identified"><br><sub>01 · Estimate vs. identified</sub></td><td width="33%"><img src="docs/storyboard/05-scene-countries.jpg" alt="02 · Countries × years"><br><sub>02 · Countries × years</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/06-scene-origins.jpg" alt="03 · Origins"><br><sub>03 · Origins</sub></td><td width="33%"><img src="docs/storyboard/07-scene-profit.jpg" alt="04 · Profit"><br><sub>04 · Profit</sub></td><td width="33%"><img src="docs/storyboard/08-scene-together.jpg" alt="05 · Everything together"><br><sub>05 · Everything together</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/09-scene-voices.jpg" alt="06 · Voices (one selected)"><br><sub>06 · Voices (one selected)</sub></td><td width="33%"><img src="docs/storyboard/10-closing.jpg" alt="Closing"><br><sub>Closing</sub></td><td width="33%"><img src="docs/storyboard/11-act.jpg" alt="Pledge and actions"><br><sub>Pledge and actions</sub></td></tr>
</table>

## Process

Developed iteratively over a week, each version tested and revised:

- **Form:** a chart-based first version was replaced by generative scenes, then restructured as a
  multi-file app with a design system and Hebrew/English support.
- **Pacing:** scenes wait for the viewer instead of a countdown; the piece was later cut from
  eleven opening screens and ten scenes to three and six after feedback that it was too long.
- **Sound:** moved from synthesis to field recordings (radio static, a schoolyard), removing
  elements that read as clichéd or irritating.
- **Content:** added historical testimony (1789–1853), country-of-origin data, a summary scene and
  a closing call to action.
- **Identity:** title changed to *404: Human Not Found*; accent changed from red to sodium orange.

Full history: [commits](https://github.com/altmandania-ui/funnel-of-disappearance-data/commits/master).

## Principles

- No unsourced figures; derived numbers and editorial lines are labelled as such.
- Survivors appear only if they spoke publicly under their own name and were approved manually.
- Each scene states what its data cannot show (e.g. detections reflect enforcement, not prevalence).
- No personal data is stored or sent.

## Sources

ILO, Walk Free & IOM, *Global Estimates of Modern Slavery* (2022) · ILO, *Profits and Poverty* (2024) ·
UNODC via UN SDG indicator 16.2.2 · CTDC Global Synthetic Dataset v2026 · published survivor testimony
([`data/survivors.json`](data/survivors.json)) · sound: Pixabay ([credits](web/public/sounds/CREDITS.md)).

## Built with

TypeScript, Vite, Canvas, Web Audio API, Hono. Code written with Claude (Anthropic) in Claude Code;
concept, art direction and content decisions by Dania Altman.

---

<a name="he"></a>
<div dir="rtl">

# 404: אדם לא נמצא

מיצב אמנות נתונים על סחר בבני אדם, שנבנה לתערוכה בבית הספר.

**לצפייה:** https://altmandania-ui.github.io/funnel-of-disappearance-data/ · כולל צליל חזק והבהובים.

## הרעיון

לפי ההערכות, כ־50 מיליון בני אדם חיים היום בעבדות מודרנית; רק חלק קטן מהם מזוהים, ומעטים עוד יותר
מגיעים להרשעה. היצירה מציגה זאת כמשפך שבכל שלב שלו בני אדם נעלמים.

בהשראת Ryoji Ikeda, הנתונים מוצגים כתמונה וכצליל ולא כגרפים. הערכים המדויקים, המקורות וההסתייגויות
נמצאים בחלונית **הסבר** שליד כל סצנה.

## מבנה

| חלק | תוכן |
|---|---|
| פתיחה | שלוש עובדות עם מקור. ילדים: פרח של 0 ו־1 לכל 10,000 ילדים בעבודת כפייה |
| 01 האומדן מול מי שזוהו | 50 מיליון כרעש; קו סריקה מוחק את כל מי שלא זוהה מעולם |
| 02 מדינות ושנים | זיהויים לפי מדינה ושנה; מדינות שלא דיווחו מסומנות |
| 03 מאיפה הם באים | אזרחות ← מדינת הניצול; 36% נוצלו בארצם |
| 04 הרווח | הרווח מעבודת כפייה, פיקסל לכל דולר, בזמן אמת |
| 05 הכול יחד | כל הנתונים באותו קנה מידה, בתוך האומדן העולמי |
| 06 קולות | שורדות ושורדים שדיברו בפומבי בשמם; דבריהם מוקראים לפי בקשה |
| סיום | הביקור של הצופה במספרים, ואחריו הבטחה לחתימה וארבע פעולות מאומתות |

## סטוריבורד

פריים אחד מכל שלב בביקור, לפי הסדר.

<table>
<tr><td width="33%"><img src="docs/storyboard/00-entrance.jpg" alt="כניסה"><br><sub>כניסה</sub></td><td width="33%"><img src="docs/storyboard/01-opening-estimate.jpg" alt="פתיחה 1 · 50 מיליון"><br><sub>פתיחה 1 · 50 מיליון</sub></td><td width="33%"><img src="docs/storyboard/02-opening-children.jpg" alt="פתיחה 2 · ילדים, פרחים של 0 ו־1"><br><sub>פתיחה 2 · ילדים, פרחים של 0 ו־1</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/03-opening-identified.jpg" alt="פתיחה 3 · כמה זוהו"><br><sub>פתיחה 3 · כמה זוהו</sub></td><td width="33%"><img src="docs/storyboard/04-scene-estimate.jpg" alt="01 · האומדן מול מי שזוהו"><br><sub>01 · האומדן מול מי שזוהו</sub></td><td width="33%"><img src="docs/storyboard/05-scene-countries.jpg" alt="02 · מדינות ושנים"><br><sub>02 · מדינות ושנים</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/06-scene-origins.jpg" alt="03 · מאיפה הם באים"><br><sub>03 · מאיפה הם באים</sub></td><td width="33%"><img src="docs/storyboard/07-scene-profit.jpg" alt="04 · הרווח"><br><sub>04 · הרווח</sub></td><td width="33%"><img src="docs/storyboard/08-scene-together.jpg" alt="05 · הכול יחד"><br><sub>05 · הכול יחד</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/09-scene-voices.jpg" alt="06 · קולות (אחד נבחר)"><br><sub>06 · קולות (אחד נבחר)</sub></td><td width="33%"><img src="docs/storyboard/10-closing.jpg" alt="סיום"><br><sub>סיום</sub></td><td width="33%"><img src="docs/storyboard/11-act.jpg" alt="הבטחה ופעולות"><br><sub>הבטחה ופעולות</sub></td></tr>
</table>

## תהליך העבודה

היצירה פותחה בסבבים במשך שבוע; כל גרסה נבדקה ותוקנה:

- **צורה:** גרסה ראשונה מבוססת גרפים הוחלפה בסצנות גנרטיביות, ואז נבנתה מחדש כאתר מלא עם מערכת עיצוב ותמיכה בעברית ובאנגלית.
- **קצב:** כל סצנה מחכה לצופה במקום ספירה לאחור; בעקבות משוב שהיצירה ארוכה מדי, היא קוצרה מאחד־עשר מסכי פתיחה ועשר סצנות לשלושה ושש.
- **צליל:** מעבר מצליל מסונתז להקלטות אמיתיות (רעש רדיו, חצר בית ספר), והסרת רכיבים שנשמעו קלישאתיים או מעצבנים.
- **תוכן:** נוספו עדויות היסטוריות (1789–1853), נתוני מדינות מוצא, סצנת סיכום וקריאה לפעולה בסוף.
- **זהות:** השם שונה ל־*404: אדם לא נמצא*; צבע ההדגשה שונה מאדום לכתום של פנסי רחוב.

ההיסטוריה המלאה: [commits](https://github.com/altmandania-ui/funnel-of-disappearance-data/commits/master).

## עקרונות

- אין מספר בלי מקור; חישובים ומשפטים שלנו מסומנים ככאלה.
- שורדים מופיעים רק אם דיברו בפומבי בשמם ואושרו ידנית.
- כל סצנה מציינת מה הנתונים שלה אינם יכולים להראות (למשל: זיהויים משקפים אכיפה, לא את היקף התופעה).
- שום מידע אישי אינו נשמר או נשלח.

## מקורות

ILO, Walk Free ו־IOM, *Global Estimates of Modern Slavery* ‏(2022) · ILO, *Profits and Poverty* ‏(2024) ·
UNODC דרך מדד SDG 16.2.2 של האו״ם · CTDC Global Synthetic Dataset v2026 · עדויות שורדים שפורסמו
([`data/survivors.json`](data/survivors.json)) · צליל: Pixabay ([קרדיטים](web/public/sounds/CREDITS.md)).

## כלים

TypeScript, ‏Vite, ‏Canvas, ‏Web Audio API, ‏Hono. הקוד נכתב בעזרת Claude ‏(Anthropic) ב־Claude Code;
הרעיון, הכיוון האמנותי וההחלטות על התוכן — של דניה אלטמן.

</div>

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

## Live screening mode (in progress)

A film on the projector, with every viewer's phone following along. The server owns one room per
screening; phones join by QR and only draw what the room tells them. Seats are anonymous numbers
held in memory: no names, nothing stored.

```
npm run exhibit                    # build, then start the server on :3000
```

The terminal prints two addresses: the presenter's page (`/control?key=…`, keep it on the laptop)
and the address phones join at. Phones must be able to reach the laptop:

- **Tunnel (recommended).** `cloudflared tunnel --url http://localhost:3000`, then start the server
  with `PUBLIC_URL=https://<the address it prints> npm run exhibit`. It gives an https address, which
  phones need to keep their screen on and to keep the testimonies readable offline.
- **Phone hotspot.** Connect the laptop and the phones to one hotspot; the QR then carries the
  laptop's address on that network. School Wi-Fi often blocks phones from reaching a laptop, and
  over plain http viewers must switch off auto-lock themselves.

The terminal also prints the projector's page (`/film?key=…`). Click it once so the film may play
with sound, then:

| Key | Does |
|---|---|
| Enter | starts the film |
| `1` / `2` | choose for the room while a vote is open |
| Space | pauses and resumes the film |
| `S` | closes the vote now (majority wins; a tie or no votes gives the default) |

If the page loses its line to the server, the keys still close a vote and move the film on, and the
page tells the server what it chose when the line is back. The film itself comes from the same
server, so if the server has stopped altogether there is nothing to play: restart it and reload.

### The film

The film is **one file** that plays straight through (`web/public/film/404-main.mp4`, Hebrew
subtitles are part of the picture). `web/src/film/graph.json` says where it stops and what each
answer does:

```json
{ "n": 1, "key": "רדיו", "atSec": 39.375, "timeoutSec": 10, "default": "switch",
  "options": [
    { "id": "switch", "label": "להעביר תחנה", "action": "continue" },
    { "id": "listen", "label": "להמשיך להקשיב", "action": "branch",
      "branch": "film/branches/d1_b_listen.mp4", "resumeAtSec": 45.875 } ] }
```

At `atSec` the film freezes on that frame and the room votes. `"continue"` lets the film go on;
`"branch"` plays the short clip on top of it (its subtitles are part of its picture too) and then returns to the main film at `resumeAtSec`. Every path ends in the same place.

- **Files** live in `web/public/film/` (the alternative clips in `branches/`). The video and sound files are not in git and are removed from the GitHub Pages
  build: the main film is larger than GitHub accepts.
- **To change a time or a label**, edit the graph. No rebuild: the server reads it when a screening
  starts or is reset, and reports mistakes in plain words, in the terminal and on the projector.
- **After the film** the song (`outro.audio`) starts in the same instant and the closing cards run:
  the room's votes, the room next to real figures, lines from the film next to the figure they
  quote, Israel, and the code to `/testimonies`. `outro.cardSec` is how long a card stays;
  `outro.fadeAtSec` / `fadeSec` is where the song fades. No figure is typed into the cards: they are
  read from the data server, `web/src/data/facts.ts` and `web/public/data/israel.json`.
- **The code at the end** points to this laptop's `/testimonies` page. Once that page is on the
  public site, start the server with `TESTIMONIES_URL=<its address>` so the code keeps working
  after the screening.
- **The presenter's page** (`/control?key=…`) shows the time in the film, the next decision and the
  live count, and can force either answer, skip a vote, and restart from any decision.
- The question text and the English wording are in `src/screening/protocol.ts` and
  `web/src/screening/en.ts`.

### Languages

The first card on the phone asks: עברית or English. The choice is kept in that browser tab only and covers
the cards, the four decisions and HelpHub. English is our translation, kept as one list of phrases in
`web/src/screening/en.ts`; a Hebrew text with no entry there stays in Hebrew. The projector is in Hebrew.

### Rehearsal: a class without the class

```
npm run rehearsal -- --key <key> --phones 40 --base https://<tunnel address>
```

Pretend phones join, the film is driven from the script, and every phone votes at the four stops:
a clear majority, an exact tie, nobody voting, and phones that change their mind. It checks that
every phone is told about each vote, that the server's count equals the votes sent, that the result
is the majority (or the default), that a phone that drops comes back with its seat, and that the
app's address answers. Without `--base` it tests this laptop; with the tunnel address it goes the
way real phones do. It resets the room, so do not run it during a screening.

### The app viewers keep

When the film ends, the phone offers one button: open the app. The app is a static page
(`web/app/index.html`, code in `web/src/app/`) that is part of the public GitHub Pages copy, so it
keeps working after the laptop is closed, can be added to the home screen, and works offline after
one visit (`web/public/app/sw.js`).

It opens as **HelpHub**, with nothing to say it is not a real delivery app: a welcome screen that
asks for the language, then home, search, categories, profiles, basket, orders and account. The
viewer can browse for up to three minutes. On the way, real figures slide in as notifications
(`NUDGES` in `web/src/helphub/data.ts`, each with its source). Then the app stops, with a jolt:
when the viewer presses "pay", when the three minutes are up, or when they press the small `404`
tab at the edge. The paper card takes over and shows:

- **What they did**: their time inside, how many people they opened, whether they filled a basket.
  Counted on the phone, sent nowhere.
- **What is real**: five published figures with their sources (ILO, Walk Free, the US State
  Department), read from `web/src/data/facts.ts` and `data/us_funnel.json`.
- **Testimonies**: six real people, each next to the line of the film their story stands behind.
  They come from `data/survivors.json` at build time, through the same consent rule as the API
  (`needs_review: false` and `verified_public: true`), and `review_notes` never reach the browser.
  The Hebrew quotes are our translation and are labelled so.
- **Your choices**: the viewer's four answers and the room's. The phone hands them over in the part
  of the address after `#`, which is not sent to any server; they are kept on that phone only and
  can be erased there.

After that first visit the app opens on the paper card; HelpHub can be opened again from it.
`?limit=20` on the address shortens the three minutes, for rehearsals.

The button points at `APP_URL` (default: the app on this project's GitHub Pages site). For a local
test: `APP_URL=http://localhost:3000/story/app/ npm run exhibit`. The app reaches the public only
when `web/dist-pages` is built and pushed to `gh-pages`; HelpHub's photos go with it.

Built so far: the room, the presenter's page, the phone's join, waiting and decision cards, the
projector's decision card with live tally marks, HelpHub (`web/src/helphub/`, the delivery app the
phone turns into at decision 2; `/p/helphub` opens it alone), the film player, and the app viewers
keep. Still to come: the projector's summary screen.

HelpHub's photos (`web/public/helphub/img/`) and the Ploni Round font (`web/public/fonts/`,
`PloniRoundAAA-{Regular,Medium,DemiBold,Bold,UltraBold}.woff2`) are licensed and not committed. The
screening itself needs the server, so the GitHub Pages copy has only the app above.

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
