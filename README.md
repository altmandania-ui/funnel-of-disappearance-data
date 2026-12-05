# 404: אדם לא נמצא · 404: Human Not Found

A film, a live screening, an app, a website and a data artwork about human trafficking and modern
slavery, made by **Dania Altman** for a school exhibition.

**Live:** https://altmandania-ui.github.io/funnel-of-disappearance-data/ (`?lang=en` for English) · Contains loud sound and flicker.

**[עברית ↓](#he)** · **[The making of ↓](#making-of)** · **[Technical documentation ↓](#technical-documentation)**

## The idea

An estimated 50 million people live in modern slavery. A small fraction of them are ever
identified, fewer see a case opened, and fewer still a conviction. The work treats this as a funnel
in which people disappear at every stage, and asks the viewer to stay with the ones who disappear.

Two rules run through every part: **no number without a source**, and **no person's words unless
they chose to speak publicly under their own name.**

## The parts

| Part | What it is | Where |
|---|---|---|
| **The film** | A short film in Hebrew that stops four times. Each time, the viewer decides what the main character does. | [`watch.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/watch.html) alone; in class, on the projector with the room voting from their phones |
| **The live screening** | The class watches together. Phones join by QR code, vote at each stop, and the film plays the room's choice. At the end, the room's votes are set beside the real figures. | runs from a laptop (`npm run exhibit`) |
| **HelpHub** | At the second stop the phones turn into a delivery app for home help. It looks real. It is not what it seems. | [`app/`](https://altmandania-ui.github.io/funnel-of-disappearance-data/app/) |
| **Testimonies and data** | The real people behind the lines of the film, in their own words, and the numbers with their sources, with a section on Israel. | [`testimonies.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/testimonies.html) |
| **The data piece** | An installation in the spirit of Ryoji Ikeda: the figures become picture and sound. | [`art.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/art.html) |
| **The crowd** | The last screen after the film: nine drawn views of people, each showing other data, each answering the mouse in its own way. | [`sea.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/sea.html) |
| **The guide** | The front page: a hand-drawn map of the parts, in the recommended order. | [home page](https://altmandania-ui.github.io/funnel-of-disappearance-data/) |

<table>
<tr><td width="50%"><img src="docs/process/01-guide.jpg" alt="The guide"><br><sub>The guide: the front page of the site</sub></td><td width="50%"><img src="docs/process/02-film-start.jpg" alt="The film"><br><sub>The film: four stops, four decisions</sub></td></tr>
<tr><td width="50%"><img src="docs/process/04-testimonies-crowd.jpg" alt="Testimonies and data"><br><sub>Testimonies and data: Israel, 1,000 residents to push away</sub></td><td width="50%"><img src="docs/process/21-israel.jpg" alt="The crowd: Israel"><br><sub>The crowd: Israel as a full stadium in the dark</sub></td></tr>
</table>

## The data piece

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

### Storyboard

One frame from each step of a visit to the data piece, in order (Hebrew version; frames from the live build).

<table>
<tr><td width="33%"><img src="docs/storyboard/00-entrance.jpg" alt="Entrance"><br><sub>Entrance</sub></td><td width="33%"><img src="docs/storyboard/01-opening-estimate.jpg" alt="Opening 1 · 50 million"><br><sub>Opening 1 · 50 million</sub></td><td width="33%"><img src="docs/storyboard/02-opening-children.jpg" alt="Opening 2 · children, 0/1 flowers"><br><sub>Opening 2 · children, 0/1 flowers</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/03-opening-identified.jpg" alt="Opening 3 · how many were identified"><br><sub>Opening 3 · how many were identified</sub></td><td width="33%"><img src="docs/storyboard/04-scene-estimate.jpg" alt="01 · Estimate vs. identified"><br><sub>01 · Estimate vs. identified</sub></td><td width="33%"><img src="docs/storyboard/05-scene-countries.jpg" alt="02 · Countries × years"><br><sub>02 · Countries × years</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/06-scene-origins.jpg" alt="03 · Origins"><br><sub>03 · Origins</sub></td><td width="33%"><img src="docs/storyboard/07-scene-profit.jpg" alt="04 · Profit"><br><sub>04 · Profit</sub></td><td width="33%"><img src="docs/storyboard/08-scene-together.jpg" alt="05 · Everything together"><br><sub>05 · Everything together</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/09-scene-voices.jpg" alt="06 · Voices (one selected)"><br><sub>06 · Voices (one selected)</sub></td><td width="33%"><img src="docs/storyboard/10-closing.jpg" alt="Closing"><br><sub>Closing</sub></td><td width="33%"><img src="docs/storyboard/11-act.jpg" alt="Pledge and actions"><br><sub>Pledge and actions</sub></td></tr>
</table>

<a name="making-of"></a>
## The making of

The whole work was made in about two weeks, in rounds: build a version, look at it, say what is
wrong, change it. Most versions were thrown away. This is the path, in order, with what was kept and
what was not, and why.

### 1. The data first (24 November)

Before anything was drawn, a small server was built to collect the numbers and keep them up to date:
detected victims per country from the UN (SDG indicator 16.2.2), US federal cases from the
Department of Justice, and news about trafficking from GDELT, refreshed every few minutes. From the
start the idea was a funnel: how many people there are, how many are found, how many cases reach a
court. Every figure the server hands out carries its source, its year and what it cannot show.

### 2. The data piece (30 November – 1 December)

- **Charts were not enough.** The first version was a scrolling page of headline numbers and bar
  charts. It was rejected as "nothing like art from data". The reference became Ryoji Ikeda:
  black and white, pixel noise, barcodes, scan lines, with the numbers hidden behind a button and
  the picture and sound carrying the feeling. A single-file page was then rebuilt as a real website,
  with a design system and Hebrew and English.
- **Sound.** The piece is meant to be hard to sit through, felt in the body: sub-bass, noise,
  impacts. The first sounds were shrill and simply annoying, so they were replaced with depth and
  dissonance. A heartbeat was removed as a cliché. Synthesized sound gave way to recordings: radio
  static under the scenes, and children playing in a schoolyard under the screens about children.
- **Colour and name.** Blood red was rejected as too typical; the accent became sodium orange, the
  colour of street lights. The working title was dropped for *404: Human Not Found*, a dark joke
  aimed at the trade, never at the victims.
- **Length.** The feedback was that it was too long. The opening went from eleven screens to three, the
  scenes from ten to six. A countdown between scenes made people feel rushed, so every scene now
  waits for the viewer.
- **Honesty.** Figures that could not be sourced were cut, even good ones (an average age, "mostly
  from poor countries"). Lines that are ours, not a source's, are labelled as ours on screen.

### 3. The film and the live screening (3 December)

The film became the centre. It plays as one file on the projector and stops four times. At each
stop the whole room votes from their phones, and the film plays what the room chose:

| Stop | The question | The choices |
|---|---|---|
| 1 · Radio | The radio is talking about human trafficking. What does she do? | Change the station · Keep listening |
| 2 · HelpHub | Scroll. Choose. Order, or close. | Order · Close the app |
| 3 · Supermarket | "She complained she has no passport." What does she answer? | Cancel · Wait, this is not right |
| 4 · Passport | The new worker is at the door, with one bag. What does she do? | Take the passport · Let her in |

Whatever the room chooses, every path ends in the same place. At the second stop the phones turn
into **HelpHub**, a delivery app for home help that looks completely real, until it stops. After the
film a song plays and closing cards run: the room's votes beside the real figures, lines from the
film beside the real figure they quote, Israel, and a QR code to the testimonies. One card says it
plainly: every line in the film was fiction; every one of them has also been said in reality.

The screening was rehearsed without a class: a script makes forty pretend phones join and vote,
including ties, nobody voting and phones that change their mind, and checks every count.

### 4. Testimonies and data (3 – 4 December)

The page the film ends on holds the real people: survivors who told their story publicly, under
their own name, each beside the line of the film their story stands behind. Nobody appears without
a public source and a manual approval.

Its section on Israel went through many rounds. Text was "just text, no fun". A guessing game, dot
grids and stick figures were called lame: Dania is a painter and wanted drawing with real
infographic sense. Generated images were tried and dropped: the drawing had to be made, not
generated. Interaction through questions and sliders was rejected: the viewer should touch the
drawing itself. Pictures that only appeared on a tap were "a drawing next to text, not data". What
stayed is a crowd of a thousand painted people that the hand pushes off the paper, where the few
who cannot leave are the figure.

### 5. The public website (4 December)

So the work can be seen outside the classroom: a front page drawn as a hand-made map of the parts in
the recommended order, a solo version of the film where one viewer makes all four choices, the
data piece opening as picture and sound with the explanation one button away, and everything fitted
to a phone.

### 6. The last screen (3 – 5 December)

The screen that opens after the film took the most rounds of all. Each version was built, shown,
and judged.

<table>
<tr><td width="33%"><img src="docs/process/10-sea.jpg" alt="The Sea"><br><sub><b>The Sea.</b> An engraved school of fish on paper. Some cannot flee the mouse.</sub></td><td width="33%"><img src="docs/process/11-city.jpg" alt="The City"><br><sub><b>The City.</b> A night street; each building a country, 1,000 windows each. Judged ugly, unreadable, boring and the wrong idea.</sub></td><td width="33%"><img src="docs/process/12-city-window.jpg" alt="Inside a window"><br><sub>Inside a cold window: a survivor's words.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/13-sheets.jpg" alt="Four sheets"><br><sub><b>Four sheets.</b> Dania's idea: the world, then Israel, then those in slavery, then those found, until nobody is left. Too hard to read.</sub></td><td width="33%"><img src="docs/process/14-stadium-light.jpg" alt="Teddy Stadium"><br><sub><b>For scale.</b> Israel's 32,831 as a full Teddy Stadium. The layout looked like a template.</sub></td><td width="33%"><img src="docs/process/15-room-263.jpg" alt="A room of 263"><br><sub>A room of 263 residents of Israel: one is in modern slavery.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/16-animals-birds.jpg" alt="Animals"><br><sub><b>Animals.</b> The fish came back on a dark ground, with birds and ants. But what do animals have to do with trafficking?</sub></td><td width="33%"><img src="docs/process/17-people-same.jpg" alt="People, same motion"><br><sub><b>People, same motion.</b> The same three pictures with people. "The same thing, with people."</sub></td><td width="33%"><img src="docs/process/22-debt.jpg" alt="Debt"><br><sub><b>Each view its own creation.</b> Debt: people held by strings that pull them back.</sub></td></tr>
</table>

The turning point was the last row: each button had to be **a different creation**, with its own
picture and its own way of answering the hand, fitting what it shows. After that came the numbers
written on the drawing itself, each with a line to what it counts; Hebrew wording that sounds like
Hebrew and not like a translation; a full Hebrew version and a full English version, never mixed;
and more data, more fun: every view answers a click, and soft sounds can be turned on.

The nine views now on the last screen:

<table>
<tr><td width="33%"><img src="docs/process/20-world.jpg" alt="The world"><br><sub><b>The world.</b> A crowd that flows and scatters; the coloured ones cannot get away: their documents were taken.</sub></td><td width="33%"><img src="docs/process/21-israel.jpg" alt="Israel"><br><sub><b>Israel.</b> A full stadium in the dark, one mark per person. The mouse is a lamp. The 66 identified are lit.</sub></td><td width="33%"><img src="docs/process/22-debt.jpg" alt="Debt"><br><sub><b>Debt.</b> A hundred people; 39 held by strings.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/23-money.jpg" alt="Money"><br><sub><b>Money.</b> Coins falling at the rate forced labour earns: $7,478 a second.</sub></td><td width="33%"><img src="docs/process/24-routes.jpg" alt="Routes"><br><sub><b>Routes.</b> People walking from where they came from to where they were exploited.</sub></td><td width="33%"><img src="docs/process/25-children.jpg" alt="Children"><br><sub><b>Children.</b> A line of people under sacks; one in eight is a child, with the same sack.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/26-goods.jpg" alt="Goods"><br><sub><b>Goods.</b> The things in every home, sized by what the largest economies pay for them.</sub></td><td width="33%"><img src="docs/process/27-control.jpg" alt="Control"><br><sub><b>Control.</b> Seven bars, each as thick as the share of victims held that way.</sub></td><td width="33%"><img src="docs/process/28-countries.jpg" alt="Countries"><br><sub><b>Countries.</b> A field, one stalk per country.</sub></td></tr>
</table>

*Children* was redrawn with a new, fully drawn figure. *Control* and *Countries* are still to be
redrawn the same way.

### What the process taught

- **The picture has to explain itself.** Whenever the meaning lived in small captions, the result was
  "just a drawing". The numbers belong on the artwork, attached to what they count.
- **Sizes people know beat ratios.** "3.8 per 1,000" is forgotten; a full football stadium is not.
- **Different data needs a different picture.** The same mechanic with a new skin does not count.
- **The hand has to change something.** Uncovering a picture is not interaction; the data itself has
  to answer the hand, at once, without waiting.
- **Every number keeps its source.** It can be small, but it is always there, and nothing is ever
  filled in when the data is missing: a missing figure says "no data".
- **One language at a time.** A page is either Hebrew or English, with a switch.

Full history: [commits](https://github.com/altmandania-ui/funnel-of-disappearance-data/commits/master).

## Principles

- No unsourced figures; derived numbers and editorial lines are labelled as such.
- Survivors appear only if they spoke publicly under their own name and were approved manually.
- Each view states what its data cannot show (for example: detections reflect enforcement, not how
  many people there are).
- No personal data is stored or sent. The screening counts votes in memory and keeps no names.

## Sources

ILO, Walk Free & IOM, *Global Estimates of Modern Slavery* (2022) · ILO, *Profits and Poverty* (2024) ·
Global Slavery Index 2023 Dataset, Minderoo Foundation, available from: www.globalslaveryindex.org ·
UNODC via UN SDG indicator 16.2.2 · CTDC Global Synthetic Dataset v2026 · US Department of State,
*Trafficking in Persons Report* · US Department of Justice press releases · GDELT · published survivor
testimony ([`data/survivors.json`](data/survivors.json)) · sound: Pixabay ([credits](web/public/sounds/CREDITS.md)).

## Built with

TypeScript, Vite, Canvas, Web Audio API, Hono. Code written with Claude (Anthropic) in Claude Code;
concept, art direction and every content decision by Dania Altman.

---

<a name="he"></a>
<div dir="rtl">

# 404: אדם לא נמצא

סרט, הקרנה חיה, אפליקציה, אתר ויצירת אמנות נתונים על סחר בבני אדם ועבדות מודרנית. עבודה של **דניה אלטמן** לתערוכה בבית הספר.

**לצפייה:** https://altmandania-ui.github.io/funnel-of-disappearance-data/ · כולל צליל חזק והבהובים.

## הרעיון

לפי ההערכות, כ־50 מיליון בני אדם חיים היום בעבדות מודרנית. רק חלק קטן מהם מזוהים אי פעם, על מעטים
עוד יותר נפתח תיק, ומעטים מאוד מגיעים להרשעה. העבודה מציגה את זה כמשפך שבכל שלב שלו בני אדם נעלמים,
ומבקשת מהצופים להישאר עם מי שנעלמו.

שני כללים עוברים בכל החלקים: **אין מספר בלי מקור**, ו**אין מילים של אדם אמיתי אלא אם בחר לספר את
סיפורו בפומבי ובשמו.**

## החלקים

| חלק | מה זה | איפה |
|---|---|---|
| **הסרט** | סרט קצר בעברית שנעצר ארבע פעמים. בכל עצירה הצופים מחליטים מה הדמות הראשית עושה. | [`watch.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/watch.html) לצפייה לבד; בכיתה, על המקרן, כשכל החדר מצביע מהטלפון |
| **ההקרנה החיה** | הכיתה צופה יחד. הטלפונים מצטרפים בקוד QR, מצביעים בכל עצירה, והסרט ממשיך לפי מה שהחדר בחר. בסוף, ההצבעות של החדר מוצגות ליד הנתונים האמיתיים. | רצה ממחשב נייד |
| **HelpHub** | בעצירה השנייה הטלפונים הופכים לאפליקציית משלוחים של עזרה לבית. היא נראית אמיתית לגמרי. היא לא מה שהיא נראית. | [`app/`](https://altmandania-ui.github.io/funnel-of-disappearance-data/app/) |
| **העדויות והנתונים** | האנשים האמיתיים שמאחורי המשפטים בסרט, במילים שלהם, והמספרים עם המקורות, כולל פרק על ישראל. | [`testimonies.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/testimonies.html) |
| **היצירה** | מיצב ברוח Ryoji Ikeda: המספרים הופכים לתמונה ולצליל. | [`art.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/art.html) |
| **הקהל** | המסך האחרון אחרי הסרט: תשעה ציורים של בני אדם, כל אחד מראה נתונים אחרים ומגיב לעכבר בדרך משלו. | [`sea.html`](https://altmandania-ui.github.io/funnel-of-disappearance-data/sea.html) |
| **המדריך** | עמוד הבית: מפה מצוירת ביד של החלקים, לפי הסדר המומלץ. | [עמוד הבית](https://altmandania-ui.github.io/funnel-of-disappearance-data/) |

## היצירה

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

### סטוריבורד

פריים אחד מכל שלב בביקור ביצירה, לפי הסדר.

<table>
<tr><td width="33%"><img src="docs/storyboard/00-entrance.jpg" alt="כניסה"><br><sub>כניסה</sub></td><td width="33%"><img src="docs/storyboard/01-opening-estimate.jpg" alt="פתיחה 1 · 50 מיליון"><br><sub>פתיחה 1 · 50 מיליון</sub></td><td width="33%"><img src="docs/storyboard/02-opening-children.jpg" alt="פתיחה 2 · ילדים, פרחים של 0 ו־1"><br><sub>פתיחה 2 · ילדים, פרחים של 0 ו־1</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/03-opening-identified.jpg" alt="פתיחה 3 · כמה זוהו"><br><sub>פתיחה 3 · כמה זוהו</sub></td><td width="33%"><img src="docs/storyboard/04-scene-estimate.jpg" alt="01 · האומדן מול מי שזוהו"><br><sub>01 · האומדן מול מי שזוהו</sub></td><td width="33%"><img src="docs/storyboard/05-scene-countries.jpg" alt="02 · מדינות ושנים"><br><sub>02 · מדינות ושנים</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/06-scene-origins.jpg" alt="03 · מאיפה הם באים"><br><sub>03 · מאיפה הם באים</sub></td><td width="33%"><img src="docs/storyboard/07-scene-profit.jpg" alt="04 · הרווח"><br><sub>04 · הרווח</sub></td><td width="33%"><img src="docs/storyboard/08-scene-together.jpg" alt="05 · הכול יחד"><br><sub>05 · הכול יחד</sub></td></tr>
<tr><td width="33%"><img src="docs/storyboard/09-scene-voices.jpg" alt="06 · קולות (אחד נבחר)"><br><sub>06 · קולות (אחד נבחר)</sub></td><td width="33%"><img src="docs/storyboard/10-closing.jpg" alt="סיום"><br><sub>סיום</sub></td><td width="33%"><img src="docs/storyboard/11-act.jpg" alt="הבטחה ופעולות"><br><sub>הבטחה ופעולות</sub></td></tr>
</table>

## איך זה נעשה

כל העבודה נעשתה בערך בשבועיים, בסבבים: לבנות גרסה, להסתכל עליה, להגיד מה לא עובד, לשנות. רוב
הגרסאות נזרקו. זו הדרך, לפי הסדר: מה נשאר, מה לא, ולמה.

### 1. קודם הנתונים (24 בנובמבר)

עוד לפני שצויר משהו, נבנה שרת קטן שאוסף את המספרים ומעדכן אותם: קורבנות שזוהו בכל מדינה, מהאו״ם
(מדד SDG 16.2.2); תיקים פדרליים בארצות הברית, ממשרד המשפטים האמריקאי; וחדשות על סחר בבני אדם,
מ־GDELT, שמתעדכנות כל כמה דקות. מההתחלה הרעיון היה משפך: כמה בני אדם יש, כמה מהם נמצאים, כמה
תיקים מגיעים לבית משפט. כל מספר שהשרת מוסר מגיע עם המקור שלו, השנה שלו, ומה הוא לא יכול להראות.

### 2. היצירה (30 בנובמבר – 1 בדצמבר)

- **גרפים לא הספיקו.** הגרסה הראשונה הייתה עמוד גלילה עם מספרים גדולים וגרפי עמודות, והיא נפסלה:
  זה לא נראה כמו אמנות מנתונים. ההשראה הפכה להיות Ryoji Ikeda: שחור ולבן, רעש של פיקסלים, ברקודים,
  קווי סריקה. המספרים עצמם עברו מאחורי כפתור, והתמונה והצליל נושאים את התחושה. עמוד של קובץ אחד
  נבנה מחדש כאתר אמיתי, עם מערכת עיצוב, בעברית ובאנגלית.
- **צליל.** היצירה אמורה להיות קשה לצפייה, להרגיש אותה בגוף: בס עמוק, רעש, חבטות. הצלילים הראשונים
  היו צורמים ופשוט מעצבנים, ולכן הוחלפו בעומק ובדיסוננס. דופק לב הוסר כי היה קלישאה. הצליל המסונתז
  פינה מקום להקלטות: רעש של רדיו מתחת לסצנות, וילדים משחקים בחצר בית ספר מתחת למסכים על ילדים.
- **צבע ושם.** אדום של דם נפסל, כי הוא צפוי מדי; צבע ההדגשה הפך לכתום של פנסי רחוב. שם העבודה
  הוחלף ל־*404: אדם לא נמצא*, הומור שחור שמכוון אל התעשייה, אף פעם לא אל הקורבנות.
- **אורך.** היה משוב שזה ארוך מדי. הפתיחה ירדה מאחד־עשר מסכים לשלושה, והסצנות מעשר לשש. ספירה
  לאחור בין הסצנות גרמה לאנשים להרגיש לחץ, ולכן עכשיו כל סצנה מחכה לצופה.
- **יושר.** מספרים שלא היה להם מקור נמחקו, גם כשהיו טובים (גיל ממוצע, ״רובם ממדינות עניות״).
  משפטים שהם שלנו ולא של מקור מסומנים על המסך כשלנו.

### 3. הסרט וההקרנה החיה (3 בדצמבר)

הסרט הפך למרכז. הוא מוקרן כקובץ אחד ונעצר ארבע פעמים. בכל עצירה כל החדר מצביע מהטלפון, והסרט
ממשיך לפי מה שהחדר בחר:

| עצירה | השאלה | הבחירות |
|---|---|---|
| 1 · רדיו | ברדיו מדברים על סחר בבני אדם. מה היא עושה? | להעביר תחנה · להמשיך להקשיב |
| 2 · HelpHub | גללו. בחרו. הזמינו, או סגרו. | להזמין · לסגור את האפליקציה |
| 3 · סופר | ״היא התלוננה שאין לה דרכון.״ מה היא עונה? | לבטל · רגע, זה לא בסדר |
| 4 · דרכון | העובדת החדשה בדלת. תיק אחד. מה היא עושה? | לקחת את הדרכון · לתת לה להיכנס |

לא משנה מה החדר בוחר, כל הדרכים נגמרות באותו מקום. בעצירה השנייה הטלפונים הופכים ל־**HelpHub**,
אפליקציית משלוחים של עזרה לבית שנראית אמיתית לגמרי, עד שהיא נעצרת. אחרי הסרט מתנגן שיר וכרטיסי
הסיום עוברים: ההצבעות של החדר ליד הנתונים האמיתיים, משפטים מהסרט ליד המספר האמיתי שהם מצטטים,
ישראל, וקוד QR לעדויות. אחד הכרטיסים אומר את זה בפשטות: כל משפט בסרט היה בדיה. כל אחד מהם נאמר גם
במציאות.

ההקרנה עברה חזרה גנרלית בלי כיתה: סקריפט מצרף ארבעים טלפונים מדומים שמצביעים, כולל תיקו, אף אחד
שלא מצביע וטלפונים שמשנים את דעתם, ובודק כל ספירה.

### 4. העדויות והנתונים (3 – 4 בדצמבר)

בעמוד שהסרט נגמר בו נמצאים האנשים האמיתיים: שורדות ושורדים שסיפרו את סיפורם בפומבי ובשמם, כל אחד
ליד המשפט מהסרט שהסיפור שלו עומד מאחוריו. אף אחד לא מופיע בלי מקור פומבי ובלי אישור ידני.

הפרק על ישראל עבר הרבה סבבים. טקסט היה ״רק טקסט, אין בזה כיף״. משחק ניחושים, נקודות ודמויות מקלות
נפסלו כחלשים: דניה ציירת, ורצתה ציור עם חוש אמיתי לאינפוגרפיקה. ניסינו תמונות שנוצרו במחשב והן
ירדו: הציור צריך להיות מצויר, לא מחולל. אינטראקציה דרך שאלות וסליידרים נפסלה: הצופה צריך לגעת
בציור עצמו. ציורים שרק נחשפים בלחיצה היו ״ציור ליד טקסט, לא נתונים״. מה שנשאר הוא קהל של אלף
דמויות מצוירות שהיד דוחפת מהדף, ומעטים שלא יכולים ללכת הם המספר.

### 5. האתר הציבורי (4 בדצמבר)

כדי שאפשר יהיה לראות את העבודה גם מחוץ לכיתה: עמוד בית שמצויר כמפה של החלקים לפי הסדר המומלץ,
גרסה של הסרט לצופה אחד שמחליט לבד בכל ארבע העצירות, היצירה שנפתחת כתמונה וצליל וההסבר במרחק
כפתור אחד, והכול מותאם לטלפון.

### 6. המסך האחרון (3 – 5 בדצמבר)

המסך שנפתח אחרי הסרט עבר יותר סבבים מכל חלק אחר. כל גרסה נבנתה, הוצגה ונשפטה.

<table>
<tr><td width="33%"><img src="docs/process/10-sea.jpg" alt="הים"><br><sub><b>הים.</b> להקת דגים חרוטה על נייר. חלק מהדגים לא מצליחים לברוח מהעכבר.</sub></td><td width="33%"><img src="docs/process/11-city.jpg" alt="העיר"><br><sub><b>העיר.</b> רחוב בלילה; כל בניין הוא מדינה, 1,000 חלונות בכל אחד. נפסלה: מכוערת, לא קריאה, משעממת, והרעיון לא נכון.</sub></td><td width="33%"><img src="docs/process/12-city-window.jpg" alt="בתוך חלון"><br><sub>בתוך חלון קר: המילים של שורדת.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/13-sheets.jpg" alt="ארבעה דפים"><br><sub><b>ארבעה דפים.</b> הרעיון של דניה: העולם, אחר כך ישראל, אחר כך מי שבעבדות, אחר כך מי שנמצאו, עד שלא נשאר אף אחד. קשה מדי להבין.</sub></td><td width="33%"><img src="docs/process/14-stadium-light.jpg" alt="אצטדיון טדי"><br><sub><b>קנה מידה.</b> 32,831 בני האדם בישראל כאצטדיון טדי מלא. העימוד נראה כמו תבנית.</sub></td><td width="33%"><img src="docs/process/15-room-263.jpg" alt="חדר של 263"><br><sub>בחדר של 263 תושבי ישראל, אחד חי בעבדות מודרנית.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/16-animals-birds.jpg" alt="חיות"><br><sub><b>חיות.</b> הדגים חזרו על רקע כהה, עם ציפורים ונמלים. אבל מה הקשר בין חיות לסחר בבני אדם?</sub></td><td width="33%"><img src="docs/process/17-people-same.jpg" alt="אנשים, אותה תנועה"><br><sub><b>אנשים, אותה תנועה.</b> אותם שלושה ציורים עם בני אדם. ״אותו דבר, רק עם אנשים.״</sub></td><td width="33%"><img src="docs/process/22-debt.jpg" alt="חוב"><br><sub><b>כל תצוגה יצירה משלה.</b> חוב: בני אדם קשורים בחוטים שמושכים אותם חזרה.</sub></td></tr>
</table>

נקודת המפנה הייתה השורה האחרונה: כל כפתור צריך להיות **יצירה אחרת**, עם ציור משלו ודרך משלו להגיב
ליד, שמתאימים למה שהוא מראה. אחרי זה באו המספרים שנכתבים על הציור עצמו, כל אחד עם קו אל מה שהוא
סופר; ניסוחים בעברית שנשמעים כמו עברית ולא כמו תרגום; גרסה מלאה בעברית וגרסה מלאה באנגלית, אף
פעם לא מעורבבות; ועוד נתונים ועוד כיף: כל תצוגה מגיבה ללחיצה, ואפשר להפעיל צלילים שקטים.

תשע התצוגות שעל המסך האחרון עכשיו:

<table>
<tr><td width="33%"><img src="docs/process/20-world.jpg" alt="העולם"><br><sub><b>העולם.</b> קהל שזורם ומתפזר; הצבועים לא מצליחים לברוח: לקחו להם את המסמכים.</sub></td><td width="33%"><img src="docs/process/21-israel.jpg" alt="ישראל"><br><sub><b>ישראל.</b> אצטדיון מלא בחושך, סימן אחד לכל אדם. העכבר הוא פנס. 66 שזוהו מוארים.</sub></td><td width="33%"><img src="docs/process/22-debt.jpg" alt="חוב"><br><sub><b>חוב.</b> מאה בני אדם; 39 קשורים בחוטים.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/23-money.jpg" alt="כסף"><br><sub><b>כסף.</b> מטבעות שנופלים בקצב שעבודת כפייה מרוויחה: 7,478 דולר בכל שנייה.</sub></td><td width="33%"><img src="docs/process/24-routes.jpg" alt="מסלולים"><br><sub><b>מסלולים.</b> בני אדם הולכים מהמקום שבאו ממנו אל המקום שבו נוצלו.</sub></td><td width="33%"><img src="docs/process/25-children.jpg" alt="ילדים"><br><sub><b>ילדים.</b> שורה של אנשים מתחת לשקים; אחד מכל שמונה הוא ילד, עם אותו שק.</sub></td></tr>
<tr><td width="33%"><img src="docs/process/26-goods.jpg" alt="סחורות"><br><sub><b>סחורות.</b> דברים שיש בכל בית, בגודל של מה שהכלכלות הגדולות משלמות עליהם.</sub></td><td width="33%"><img src="docs/process/27-control.jpg" alt="שליטה"><br><sub><b>שליטה.</b> שבעה סורגים, כל אחד בעובי של חלק הקורבנות שהוחזקו כך.</sub></td><td width="33%"><img src="docs/process/28-countries.jpg" alt="מדינות"><br><sub><b>מדינות.</b> שדה, גבעול אחד לכל מדינה.</sub></td></tr>
</table>

*ילדים* צויר מחדש עם דמות חדשה, מצוירת עד הסוף. *שליטה* ו*מדינות* עוד יצוירו מחדש באותה דרך.

### מה התהליך לימד

- **הציור צריך להסביר את עצמו.** בכל פעם שהמשמעות ישבה בכיתוביות קטנות, התוצאה הייתה ״סתם ציור״.
  המספרים שייכים לציור, מחוברים למה שהם סופרים.
- **גדלים שמכירים עדיפים על יחסים.** ״3.8 מכל 1,000״ נשכח; אצטדיון כדורגל מלא לא נשכח.
- **נתונים אחרים צריכים ציור אחר.** אותה תנועה עם תחפושת חדשה לא נחשבת.
- **היד צריכה לשנות משהו.** לחשוף תמונה זה לא אינטראקציה; הנתונים עצמם צריכים לענות ליד, מיד, בלי
  לחכות.
- **כל מספר שומר על המקור שלו.** הוא יכול להיות קטן, אבל הוא תמיד שם, ושום דבר לא ממולא כשאין נתון:
  מספר חסר כתוב ״אין נתון״.
- **שפה אחת בכל פעם.** עמוד הוא או בעברית או באנגלית, עם כפתור להחלפה.

ההיסטוריה המלאה: [commits](https://github.com/altmandania-ui/funnel-of-disappearance-data/commits/master).

## עקרונות

- אין מספר בלי מקור; חישובים ומשפטים שלנו מסומנים ככאלה.
- שורדים מופיעים רק אם דיברו בפומבי בשמם ואושרו ידנית.
- כל תצוגה אומרת מה הנתונים שלה לא יכולים להראות (למשל: זיהויים משקפים אכיפה, לא כמה אנשים יש).
- שום מידע אישי לא נשמר ולא נשלח. ההקרנה סופרת קולות בזיכרון בלבד ולא שומרת שמות.

## מקורות

ILO, Walk Free ו־IOM, *Global Estimates of Modern Slavery* ‏(2022) · ILO, *Profits and Poverty* ‏(2024) ·
Global Slavery Index 2023 Dataset, Minderoo Foundation, available from: www.globalslaveryindex.org ·
UNODC דרך מדד SDG 16.2.2 של האו״ם · CTDC Global Synthetic Dataset v2026 · משרד החוץ האמריקאי,
*Trafficking in Persons Report* · הודעות משרד המשפטים האמריקאי · GDELT · עדויות שורדים שפורסמו
([`data/survivors.json`](data/survivors.json)) · צליל: Pixabay ([קרדיטים](web/public/sounds/CREDITS.md)).

## כלים

TypeScript, ‏Vite, ‏Canvas, ‏Web Audio API, ‏Hono. הקוד נכתב בעזרת Claude ‏(Anthropic) ב־Claude Code;
הרעיון, הכיוון האמנותי וכל ההחלטות על התוכן — של דניה אלטמן.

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

### The last screen — `web/src/sea/` → `/story/sea.html`

After the code card, a click (or `C`) on the projector opens the last screen over it; `Shift+Escape`
returns to the code. It is also its own page, `sea.html`, on the public site (as "4 · the crowd").
Nine views share one plate; each is a file: `school.ts` (the world), `stadium.ts` + `plan.ts`
(Israel), `strings.ts` (debt), `money.ts`, `routes.ts`, `children.ts` (with the drawn figure in
`figure.ts`), `goods.ts`, `cage.ts` (control) and `field.ts` (countries). `main.ts` reads every
figure from the data files and the API, writes them on the drawing, and prints in the console which
field drives what. `?lang=en` gives the English version, `?animal=<view>` opens a view directly,
`?debug` shows the frame time. Sounds (`sound.ts`) are made in the browser and can be turned off.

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
