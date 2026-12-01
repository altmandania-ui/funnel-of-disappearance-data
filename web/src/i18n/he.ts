import { PURPOSES } from "../data/derive";
import { ILO_2022 as ILO } from "../data/facts";
import type { Dictionary, PrologueSlide } from "./types";

const n = (v: number | null) => (v == null ? "—" : new Intl.NumberFormat("he-IL").format(v));
const PURPOSE = { forcedLabour: "עבודת כפייה, שעבוד ועבדות", sexualExploitation: "ניצול מיני", otherPurposes: "מטרות אחרות", organRemoval: "הוצאת איברים" };

const US_STAGE: Record<string, string> = { estimated: "אומדן", reported: "דווחו", investigated: "נחקרו", prosecuted: "הועמדו לדין", convicted: "הורשעו" };
const CASE_STAGE: Record<string, string> = { charged: "כתב אישום", pleaded: "הודאה", convicted: "הרשעה", sentenced: "גזר דין" };

/** One flower on the screens about children stands for this many children. */
const PER_FLOWER = 10000;
const NAME_HE: Record<string, string> = { "olaudah-equiano": "אולאודה אקוויאנו", "frederick-douglass": "פרדריק דאגלס", "solomon-northup": "סולומון נורת'אפ" };
export const he: Dictionary = {
  lang: "he",
  accent: "כתום",
  dir: "rtl",
  ui: {
    title: "404: אדם לא נמצא",
    subtitle: "מיצב נתונים חי על סחר בבני אדם",
    enter: "כניסה · עם צליל",
    warning: "היצירה כוללת צליל חזק, בסים נמוכים והבהובים",
    explain: "הסבר",
    start: "קראתי — הראו לי",
    prompt: "לחצו כדי לראות",
    pause: "עצירה",
    resume: "המשך",
    back: "10 שניות אחורה",
    prologueNext: "הלאה",
    prologueBegin: "הראו לי את הנתונים",
    now: "עכשיו",
    meter: "הורווח מעבודת כפייה מאז שנכנסתם:",
    again: "מההתחלה",
    prologueSkip: "דלגו",
    sound: "צליל",
    source: "מקור",
  },
  prologue: (d) => {
    const ilo = `ILO / Walk Free / IOM, 2022`;
    const today = new Date();
    const perDay = Math.round(ILO.increaseSince2016 / (5 * 365.25) / 100) * 100;
    const unseen = d.detected ? Math.round(d.estimated / d.detected) - 1 : 0;
    const flowers = Math.round(ILO.childrenInForcedLabour / PER_FLOWER);
    const countingDays = d.estimated / 86400, years = Math.floor(countingDays / 365.25), months = Math.round((countingDays - years * 365.25) / 30.44);
    const oldest = d.survivors.find((s) => s.trafficking_type === "slavery" && s.source_date);
    const oldestYear = oldest ? Number(oldest.source_date!.slice(0, 4)) : null;
    const slides: (PrologueSlide | null)[] = [
      { text: "מה שתראו כאן אינו סיפור ואינו היסטוריה.", after: "זה קורה לבני אדם אמיתיים, עכשיו, בזמן שאתם קוראים את המילים האלה. אי אפשר לדלג." },
      { lead: `היום, ${today.toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" })}. לא פעם, לא בספרי ההיסטוריה`, figure: n(d.estimated), text: "בני אדם שייכים למישהו אחר.", after: "הם עובדים, נמכרים ומושאים בכפייה. הם לא יכולים ללכת.", source: ilo },
      { lead: "וזה לא הולך ופוחת", figure: `+${n(ILO.increaseSince2016)}`, text: "נוספו בתוך חמש שנים בלבד.", after: `בממוצע, עוד כ־${n(perDay)} בני אדם בכל יום. גם היום.`, source: `${ilo} · הממוצע היומי מחושב: 10 מיליון חלקי חמש שנים` },
      { lead: "עכשיו תחשבו על ילד שאתם מכירים", figure: n(ILO.childrenInForcedLabour), text: "ילדות וילדים נמצאים בעבודת כפייה.", after: "יותר ממחציתם נמכרים למין.", source: `${ilo} · כל פרח הוא ${n(PER_FLOWER)} ילדים`, field: flowers, fieldOf: flowers, children: "near" },
      d.detected ? { lead: `ומכל אלה, ב־${d.year}`, figure: n(d.detected), text: "זוהו על ידי רשויות.", after: `על כל אדם שנמצא — ${n(unseen)} שאיש לא ראה. עכשיו תראו אותם נעלמים.`, source: "UN SDG 16.2.2 (UNODC) · היחס משווה אומדן עולמי לזיהויים במדינות שדיווחו: סדר גודל, לא שיעור" } : null,
    ];
    return slides.filter((s): s is PrologueSlide => s !== null);
  },
  epilogue: (d, v) => {
    const minutes = Math.max(1, Math.round(v.seconds / 60));
    const slides: (PrologueSlide | null)[] = [
      { lead: "הייתם כאן", figure: `${n(minutes)}′`, text: minutes === 1 ? "דקה אחת." : "דקות.", after: "בזמן הזה שום דבר לא נעצר." },
      { lead: "בזמן שהייתם כאן", figure: `$${n(Math.round(v.dollars))}`, text: "הורווחו מעבודת כפייה.", after: "זה ממשיך גם כשתצאו.", source: "ILO — Profits and Poverty, 2024 · קצב מחושב מהאומדן השנתי" },
      v.voices ? { lead: "מתוך האנשים שחיכו שתקשיבו", figure: `${n(v.heard)} / ${n(v.voices)}`, text: v.heard === 0 ? "לא שמעתם אף אחד." : v.heard >= v.voices ? "שמעתם את כולם." : "שמעתם רק חלק.", after: v.heard >= v.voices ? "ואלה רק מי שהצליחו לצאת ולספר." : `${n(v.voices - v.heard)} נשארו בלי שאיש יקשיב. ואלה רק מי שהצליחו לצאת ולספר.` } : null,
      { lead: "ובחוץ", figure: n(d.estimated), text: "עדיין שם.", after: "עכשיו אתם יודעים." },
      { text: "אתם יכולים לצאת מהחדר הזה.", after: "הם לא." },
    ];
    return slides.filter((s): s is PrologueSlide => s !== null);
  },
  gate: { title: (left) => left === 1 ? "אדם אחד עוד מחכה שתקשיבו לו." : `${n(left)} בני אדם עוד מחכים שתקשיבו להם.`, text: "הם יצאו מזה בחיים ובחרו לספר, בשמם. אם תמשיכו עכשיו, הם ייעלמו בלי שמישהו שמע.", stay: "להישאר ולהקשיב", leave: "לעזוב אותם" },
  act: {
    enter: "ומה עכשיו?",
    title: "עכשיו אתם יודעים. מה תעשו עם זה?",
    promises: ["לא אגיד ״אצלנו זה לא קורה״.", "אספר לאדם אחד לפחות מה ראיתי כאן היום.", "אם אראה משהו שנראה לא בסדר, לא אסתכל הצידה. אדווח."],
    name: "השם שלכם",
    sign: "אני חותם · חותמת",
    signed: (name) => `${name}. עכשיו זה על שמך.`,
    note: "זו לא עצומה. זו הבטחה שלכם. השם לא נשמר ולא נשלח לשום מקום",
    count: (c) => c === 1 ? "אדם אחד כבר חתם על המסך הזה" : `${n(c)} כבר חתמו על המסך הזה`,
    actionsTitle: "ועכשיו משהו אמיתי. סרקו בטלפון.",
    done: "סיימתי",
  },
  voice: { hint: "לחצו על דמות כדי לשמוע אותה. מי שלא שומעים — נעלם.", typeSex: "סחר למטרות ניצול מיני", typeLabor: "סחר לעבודת כפייה", typeSlavery: "עבדות", machine: "קול מכונה מקריא את דבריה או דבריו, מילה במילה", replay: "השמיעו שוב" },
  sceneName: {
    static: "האומדן מול מי שזוהו",
    matrix: "מדינות ושנים",
    signal: "מטרות הניצול",
    zoom: "ארצות הברית: מאומדן להרשעה",
    justice: "תיקים פדרליים בארצות הברית",
    press: "חדשות · 24 השעות האחרונות",
    profit: "הרווח, בזמן אמת",
    voices: "קולות",
    origin: "מאיפה הם באים",
    sum: "הכול יחד",
  },
  sum: {
    field: (e) => `כל השדה: ${n(e)} בני אדם בעבדות מודרנית (אומדן)`,
    item: (id, count, less) => `${({ children: "ילדים בעבודת כפייה", records: "כל מי שמתועד במאגר CTDC, ב־23 שנים", detected: "קורבנות שזוהו בשנה אחת", cases: "תיקים פדרליים בארה״ב", articles: "כתבות ביממה האחרונה", voices: "האנשים שמדברים כאן" })[id]} · ${n(count)}${less ? " · פחות מריבוע אחד" : ""}`,
  },
  usStage: US_STAGE,
  hud: {
    status: ({ stale, time }) => `${stale ? "נתונים שמורים · חלקיים" : "נתונים חיים"}\nנקראו ב־${time}`,
    static: ({ pixelUnit, field, left }) => `פיקסל אחד = ${n(pixelUnit)} בני אדם\nבשדה: ${n(field)} פיקסלים` + (left == null ? "" : `\nנותרו: ${n(left)}`),
    matrix: ({ rows, cols, year, silent }) => `${n(rows)} מדינות · ${n(cols)} שנים` + (silent == null ? "" : `\nשותקות ב־${year}: ${n(silent)}`),
    signal: (p) => PURPOSES.map((id) => `${PURPOSE[id]}: ${n(p[id])}`).join("\n"),
    zoom: ({ zoom, stages }) => `הגדלה ×${zoom.toFixed(1)}\n` + stages.map((s) => `${US_STAGE[s.stage] ?? s.stage}: ${n(s.value)}`).join("\n"),
    justice: ({ count, total, date, stage }) => `הודעות: ${n(count)} מתוך ${n(total)}\n${date}` + (stage ? ` · ${CASE_STAGE[stage] ?? stage}` : ""),
    press: ({ articles, headline, caption }) => `כתבות: ${n(articles)}\nעם הנושא בכותרת: ${n(headline)}\n${caption}`,
    profit: ({ dollarsPerPixel, dollars, share }) => `פיקסל אחד = ${n(dollarsPerPixel)} דולר\n${n(dollars)} דולר\nהמסך מלא ב־${(share * 100).toFixed(1)}%`,
    origin: ({ unit, moving }) => `נקודה אחת = ${n(unit)} בני אדם\nבדרך: ${n(moving)}`,
    sum: ({ unit, cells }) => `ריבוע אחד = ${n(unit)} בני אדם\n${n(cells)} ריבועים`,
  },
  scenes: {
    static: (d, { pixelUnit }) => ({
      title: "50 מיליון בני אדם. כמה מהם נראים?",
      body: [
        `כל פיקסל ברעש הוא ${n(pixelUnit)} בני אדם שחיים בעבדות מודרנית — ${n(d.estimated)} בסך הכול (אומדן עולמי, ${d.estimatedYear}).`,
        `קו הסריקה מוחק את כל מי שלא נראה. מה שנשאר דולק בכתום הם ${n(d.detected)} בני האדם שרשויות זיהו כקורבנות סחר ב־${d.year}. ואז — שקט.`,
      ],
      legend: [{ color: "signal", label: "עבודת כפייה" }, { color: "cold", label: "נישואי כפייה" }, { color: "alert", label: "זוהו" }],
      figures: [
        { value: n(d.estimated), label: "בעבדות מודרנית (אומדן)" },
        { value: n(d.labour), label: "בעבודת כפייה" },
        { value: n(d.marriage), label: "בנישואי כפייה" },
        { value: n(d.detected), label: `זוהו על ידי רשויות, ${d.year}` },
        { value: `1 : ${n(Math.round(d.estimated / Math.max(1, d.detected)))}`, label: "יחס" },
      ],
      caveat: `האומדן כולל נישואי כפייה, והזיהויים הם סכום של ${n(d.reporting)} מדינות שדיווחו. זו לא אותה אוכלוסייה — זה סדר גודל של מה שנראה, לא שיעור.`,
      source: "ILO / Walk Free / IOM (2022); UN SDG 16.2.2 (UNODC)",
    }),
    matrix: (d) => ({
      title: "השתיקה",
      body: [
        `כל שורה היא מדינה (${n(d.countries.length)}), כל עמודה שנה (${d.firstYear}–${d.lastYear}). כל ברקוד הוא מספר הקורבנות שהמדינה זיהתה באותה שנה: יותר קווים, יותר זיהויים. שחור — לא דווח דבר.`,
        `בכתום: ${n(d.silent)} מדינות וטריטוריות שאין להן אף מספר ל־${d.year}. שתיקה בנתונים אינה היעדר קורבנות.`,
      ],
      legend: [{ color: "signal", label: "קורבנות שזוהו" }, { color: "alert", label: `שתיקה ב־${d.year}` }],
      figures: [{ value: n(d.countries.length), label: "מדינות וטריטוריות" }, { value: n(d.silent), label: `ללא נתון ל־${d.year}` }],
      caveat: "מספר גבוה מעיד בעיקר על מדינה שמחפשת ומדווחת — לא בהכרח על יותר סחר. נתונים ממקורות מסוגים שונים אינם ברי השוואה.",
      source: "UN SDG API, indicator 16.2.2 (UNODC)",
    }),
    signal: (d) => ({
      title: `למה סחרו בהם (${d.year})`,
      body: [
        "ארבעה אותות, מלמעלה למטה — אחד לכל מטרת ניצול. גובה הגל והתדר שלו יחסיים למספר הקורבנות שזוהו. הקו התחתון, שכמעט אינו זז, הוא הוצאת איברים.",
        "כל קו קטן בבסיס האות מייצג 100 קורבנות.",
      ],
      legend: [{ color: "alert", label: PURPOSE.forcedLabour }, { color: "signal", label: "שאר המטרות" }],
      figures: PURPOSES.map((id) => ({ value: n(d.purposes[id]), label: PURPOSE[id] })),
      caveat: "רק מדינות שמסרו פירוט לפי מטרה; חלק מהמדינות מדווחות סך בלבד.",
      source: "UN SDG API, indicator 16.2.2 (UNODC)",
    }),
    zoom: (d) => ({
      title: "ארצות הברית: מאומדן להרשעה",
      body: [
        "נפילה דרך ריבועים מקוננים. השטח של כל ריבוע יחסי למספר. הריבוע החיצוני הוא כל מי שחי בעבדות בארצות הברית; הריבוע הכתום שבסוף ממלא את המסך הוא הסוחרים שהורשעו.",
        d.peoplePerConviction ? `על כל ${n(d.peoplePerConviction)} בני אדם בעבדות — סוחר אחד שהורשע.` : "",
      ],
      legend: [{ color: "signal", label: "שלבים" }, { color: "alert", label: "הורשעו" }],
      figures: d.us.map((s) => ({ value: n(s.value), label: `${s.label_he} (${s.period})` })),
      caveat: "השלבים לקוחים משנים שונות (2021, 2024, שנת כספים 2025) ומיחידות שונות. סדר גודל, לא שיעור המרה.",
      source: "Walk Free GSI 2023; National Human Trafficking Hotline; US State Dept. TIP Report 2026",
    }),
    justice: (d) => ({
      title: "צדק, קו אחר קו",
      body: [
        `כל קו הוא הודעה של משרד המשפטים האמריקאי על תיק סחר פדרלי — ${n(d.cases.length)} הודעות, מ־${d.cases[0]?.date ?? ""} עד ${d.cases.at(-1)?.date ?? ""}. הזמן נע משמאל לימין.`,
        "גובה קו כתום הוא אורך עונש המאסר (40 שנה ומעלה ומאסר עולם מגיעים עד למעלה), והמכה שנשמעת חזקה יותר ככל שהעונש ארוך. סימן קטן מתחת לקו הבסיס: ההודעה מזכירה קטינים.",
      ],
      legend: [{ color: "alert", label: "נגזר דינו" }, { color: "signal", label: "הורשע" }, { color: "muted", label: "כתב אישום / הודה" }],
      figures: [{ value: n(d.cases.length), label: "הודעות" }, { value: n(d.sentencedYears), label: "שנות מאסר שנגזרו" }, { value: n(d.lifeSentences), label: "מאסרי עולם" }],
      caveat: "הודעות לעיתונות פדרליות בלבד; העונשים חולצו אוטומטית ועלולים לטעות. כתב אישום אינו הרשעה — חזקת החפות חלה.",
      source: "US Department of Justice — press releases API",
    }),
    press: (d) => ({
      title: "מה העולם רואה",
      body: [
        `רצועות מתוך התמונות שכלי התקשורת בחרו ל־${n(d.articles.length)} כתבות מ־24 השעות האחרונות שהזכירו סחר בבני אדם או עבודת כפייה.`,
        `רק ב־${n(d.headlineArticles)} מהן הנושא הופיע בכותרת — הן נצבעות בכתום. רוב התמונות הן לוגואים, פוליטיקאים ותמונות סטוק; כמעט אף פעם לא האנשים עצמם.`,
      ],
      legend: [{ color: "alert", label: "הנושא בכותרת" }, { color: "signal", label: "מוזכר בגוף הכתבה" }],
      figures: [{ value: n(d.articles.length), label: "כתבות ב־24 שעות" }, { value: n(d.headlineArticles), label: "עם הנושא בכותרת" }],
      caveat: "נתוני GDELT, מתעדכנים כל 15 דקות. התמונות מקושרות מכלי התקשורת ואינן נשמרות.",
      source: "GDELT DOC 2.0 API",
    }),
    profit: (d, { dollarsPerPixel, perSecond, secondsToFill }) => ({
      title: "מישהו מרוויח",
      body: [
        `כל פיקסל לבן הוא ${n(dollarsPerPixel)} דולר של רווח לא חוקי מעבודת כפייה, בקצב האמיתי: ${n(d.profitPerYear)} דולר בשנה, כ־${n(perSecond)} דולר בכל שנייה.`,
        `בקצב הזה המסך כולו מתמלא בתוך כ־${n(secondsToFill)} שניות. הצליל עולה יחד איתו.`,
      ],
      legend: [{ color: "signal", label: `${n(dollarsPerPixel)}$ לפיקסל` }],
      figures: [{ value: n(d.profitPerYear), label: "דולר בשנה" }, { value: n(perSecond), label: "דולר בשנייה" }],
      caveat: "קצב שחושב מהאומדן השנתי, לא מדידה בזמן אמת.",
      source: "ILO — Profits and Poverty: The Economics of Forced Labour (2024)",
    }),
    voices: (d) => ({
      title: "בקולם",
      body: ["אחרי הרעש — שקט. כל דמות היא אדם ששרד סחר בבני אדם ובחר לספר על כך בפומבי, בשמו המלא. הדמויות בנויות מ־0 ו־1: אלה הסיביות של השם שלהם, כל מה שמאגר נתונים שומר על אדם.", "כאן שום דבר לא קורה מעצמו. לחצו על דמות: קול מכונה יקריא את דבריה מילה במילה, ויופיעו סיפורה, סוג הסחר שעברה, ותצלום — אם המקור פרסם אחד."],
      legend: [{ color: "signal", label: "כבר שמעתם" }, { color: "alert", label: "מדברת עכשיו" }],
      
      figures: [{ value: n(d.survivors.length), label: "שורדות ושורדים שמדברים בשמם" }],
      caveat: "מוצגות רק רשומות שאושרו ידנית.",
      source: `${n(new Set(d.survivors.map((s) => s.source_publisher)).size)} כלי תקשורת וארגונים; הקישור לכל מקור שמור ב־data/survivors.json`,
    }),
    origin: (d, { unit }) => {
      const o = d.origins!, pct = (x: number) => `${Math.round((x / o.withBoth) * 100)}%`;
      return {
        title: "מאיפה הם באים, ולאן",
        body: [
          `משמאל: המדינות שהקורבנות שזוהו הם אזרחיהן. מימין: המדינות שבהן נוצלו. כל נקודה שנעה היא ${n(unit)} בני אדם בדרך מכאן לשם, והזרם לא נעצר.`,
          `נקודות לבנות חצו גבול. נקודות כתומות לא יצאו מעולם מארצן: ${pct(o.home)} מהאנשים במאגר נוצלו במדינה שלהם. זה לא קורה רק ״שם״.`,
        ],
        legend: [{ color: "signal", label: "נוצלו במדינה אחרת" }, { color: "alert", label: "נוצלו בארצם" }],
        figures: [{ value: n(o.records), label: `רשומות במאגר, ${o.years[0]}–${o.years[1]}` }, { value: pct(o.abroad), label: "נוצלו מחוץ לארצם" }, { value: pct(o.home), label: "נוצלו בארצם" }],
        caveat: `המאגר מתעד רק את מי שזוהה וקיבל סיוע מארגון שותף, ולכן מדינה מופיעה הרבה כשארגון פועל בה (IOM באוקראינה ובמולדובה, הקו החם של Polaris בארה״ב). הרשומות סינתטיות: הן שומרות על הסטטיסטיקה אבל אף שורה אינה אדם אמיתי. המדינות מוסתרות ברוב הרשומות; האחוזים מחושבים מ־${n(o.withBoth)} רשומות שבהן שתיהן ידועות.`,
        source: "CTDC — Global Synthetic Dataset v2026 (IOM, Polaris, A21, RecollectiV, OTSH)",
      };
    },
    sum: (d) => ({
      title: "הכול יחד, באותו קנה מידה",
      body: [
        `כל השדה האפור הוא האומדן העולמי: ${n(d.estimated)} בני אדם. כל ריבוע הוא אותו מספר אנשים.`,
        "בתוכו נדלק, בזה אחר זה ובאותו קנה מידה, כל מה שראיתם: הילדים, כל מי שמתועד במאגר כלשהו, מי שזוהו בשנה אחת, התיקים, הכתבות של היום, והאנשים שמדברים כאן.",
        "מה שנשאר אפור הוא כל מי שאף אחד לא ספר.",
      ],
      legend: [{ color: "muted", label: "האומדן העולמי" }, { color: "signal", label: "ילדים בעבודת כפייה" }, { color: "alert", label: `זוהו ב־${d.year}` }],
      figures: [{ value: n(d.estimated), label: "האומדן" }, { value: n(d.detected), label: `זוהו ב־${d.year}` }, { value: n(d.survivors.length), label: "מדברים כאן" }],
      caveat: "המספרים באים ממקורות ומשנים שונים ואינם מצטברים זה לזה: הילדים הם חלק מהאומדן, תיקים וכתבות אינם בני אדם. הם מוצגים יחד רק כדי להשוות גודל.",
      source: "ILO / Walk Free / IOM (2022); UN SDG 16.2.2 (UNODC); CTDC; US DOJ; GDELT",
    }),
  },
};
