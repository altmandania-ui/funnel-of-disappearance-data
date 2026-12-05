import { CTDC_2026, ILO_2022 } from "../data/facts";

/**
 * Everything HelpHub says, copied from the Figma frames (page "HelpHub", frames 01-06).
 * HelpHub is not real. It is a delivery app that sells people, written in the cheerful voice of
 * a real one, so the viewer catches themselves scrolling it like any other.
 */

/** Real figures the app quotes. Each one has a source and is shown with it. */
export const FACTS = {
  people: { figure: "50 מיליון", text: "זמינים ברחבי העולם", source: "ILO, Walk Free ו־IOM 2022" },
  profit: { figure: "236 מיליארד $", text: "שוק שצומח כל שנה", source: "ILO 2024" },
  // data/us_funnel.json: federal prosecutions, fiscal year 2025, as reported in the State Department's 2026 TIP report
  prosecutions: { figure: "163", text: "תיקי אישום בשנה. סיכון נמוך.", source: "מחלקת המדינה של ארה״ב, דוח TIP 2026 (שנת 2025)" },
};

/**
 * INVENTED numbers: how many are "available", ratings, review counts, prices, "94% of customers".
 * They are fiction, kept in one place so they can be replaced by figures derived from data, or labelled.
 */
export const FICTION = {
  fictional: true,
  available: { clean: "12,431", elder: "8,902", baby: "5,377", build: "21,664", farm: "17,208", fish: "3,915", factory: "30,112" } as Record<string, string>,
  documentsShare: "94%",
  agentRating: "5.0",
} as const;

export interface Category { key: string; name: string; unit: string; tint: string }
export const CATEGORIES: Category[] = [
  { key: "clean", name: "ניקיון ומשק בית", unit: "זמינים עכשיו", tint: "#FFE8D6" },
  { key: "elder", name: "טיפול בקשישים", unit: "זמינים עכשיו", tint: "#E1EFFF" },
  { key: "baby", name: "בייביסיטר", unit: "זמינים עכשיו", tint: "#E3F6E8" },
  { key: "build", name: "בנייה ושיפוצים", unit: "זמינים עכשיו", tint: "#FFF3C4" },
  { key: "farm", name: "חקלאות", unit: "זמינים עכשיו", tint: "#E0F4F4" },
  { key: "fish", name: "דיג", unit: "זמינים עכשיו", tint: "#F1E7FF" },
  { key: "factory", name: "מפעלים ותעשייה", unit: "זמינים עכשיו", tint: "#EDEAE4" },
  // the small line under this one could not be read from the Figma frame: left empty until it is supplied
  { key: "rings", name: "שידוכים", unit: "", tint: "#FFE1E6" },
];

export interface Worker {
  id: string; name: string; age: number; from: string; line: string;
  /** fiction, see FICTION */
  rating: string; reviews: string; price: number;
  tags: string[]; badge?: string; skills?: string;
}
export const WORKERS: Worker[] = [
  { id: "maria", name: "מריה", age: 34, from: "הפיליפינים", line: "6 שנות ניסיון", rating: "4.9", reviews: "1,203", price: 2900, tags: ["24/7", "שקטה", "מסמכים באחסון"], badge: "הכי נמכר", skills: "ניקיון, בישול, טיפול בילדים" },
  { id: "olena", name: "אולנה", age: 27, from: "אוקראינה", line: "זמינה מיידית", rating: "4.8", reviews: "877", price: 2400, tags: ["לא דוברת אנגלית", "24/7"] },
  { id: "blessing", name: "בלסינג", age: 22, from: "ניגריה", line: "דרך לוב", rating: "4.8", reviews: "412", price: 1650, tags: ["מחיר מוזל", "חוב גיוס פתוח"], badge: "מבצע" },
  { id: "thuy", name: "ת'וי", age: 19, from: "וייטנאם", line: "נחתה היום", rating: "4.7", reviews: "58", price: 2100, tags: ["לא מכירה אף אחד", "24/7"], badge: "חדש" },
  { id: "jose", name: "חוסה", age: 41, from: "מקסיקו", line: "בנייה וניקיון", rating: "4.6", reviews: "2,310", price: 1900, tags: ["שעות נוספות כלולות"] },
];

export const ARRIVED = [
  { id: "thuy", name: "ת'וי, 19", line: "נחתה הבוקר · וייטנאם", img: "thuy" },
  { id: "jose", name: "איון, 30", line: "נחת אתמול בלילה · מולדובה", img: "ion" },
];

export const INCLUDED = [
  { icon: "id", title: "אחסון דרכון מאובטח", text: "אנחנו שומרים על המסמכים. בשבילה." },
  { icon: "bed", title: "מזרן אישי", text: "לא כולל חדר." },
  { icon: "plane", title: "טיסה מקוזזת מהשכר", text: "בלי עלות מראש." },
  { icon: "refresh", title: "החלפה תוך 7 ימים", text: "אם היא מתלוננת." },
];

export const REVIEWS = [
  { stars: 5, text: "שקטה, לא מבקשת כלום. ממליצה.", by: "מיכל, מנהטן" },
  { stars: 4, text: "מעולה, רק בכתה בהתחלה. עבר אחרי שבוע.", by: "דפנה, ברוקלין" },
  { stars: 1, text: "ביקשה יום חופש. החזרתי.", by: "אורית, קווינס" },
];

export const TRACK = [
  { title: "גויסה", text: "״עבודה כמטפלת בניו יורק. 3,000$ לחודש. חדר פרטי.״" },
  { title: "המסמכים נאספו", text: "הדרכון שמור אצל הסוכן." },
  { title: "בדרך", text: "טיסת המשך דרך דובאי." },
  { title: "נמסרה", text: "" },
];

/**
 * FICTION, written for the app so it reads like a real one: each worker's reviews (with "helpful"
 * counts and the app's own cheerful replies) and the questions buyers ask. Every line is invented;
 * none is a quote. Each review can be turned over (backs.ts) to a real court case.
 */
export interface Review { stars: number; text: string; by: string; helpful: number; reply: string | null }
export const WORKER_REVIEWS: Record<string, Review[]> = {
  maria: [
    { stars: 5, text: "שקטה, לא מבקשת כלום. ממליצה.", by: "מיכל, מנהטן", helpful: 48, reply: null },
    { stars: 5, text: "הילדים כבר קוראים לה ״מריה של הבית״. מושלמת.", by: "רונית, ברוקלין", helpful: 31, reply: "תודה רונית! שמחים שהיא חלק מהמשפחה 💛" },
    { stars: 4, text: "מצוינת, רק מתקשרת הביתה יותר מדי. ביקשנו מהסוכן לטפל.", by: "אורית, קווינס", helpful: 22, reply: null },
    { stars: 3, text: "ביקשה את הדרכון ״רק לרגע״. לא הבנתי למה.", by: "נועה, הובוקן", helpful: 9, reply: "אנחנו שומרים על המסמכים בשבילך. אין צורך לדאוג." },
  ],
  olena: [
    { stars: 5, text: "לא מדברת אנגלית, אז אין ויכוחים.", by: "דפנה, ברוקלין", helpful: 57, reply: null },
    { stars: 4, text: "מעולה, רק בכתה בהתחלה. עבר אחרי שבוע.", by: "שני, מנהטן", helpful: 40, reply: null },
    { stars: 5, text: "הגיעה מהר מהצפוי. יש מלאי.", by: "טל, ניו ג׳רזי", helpful: 18, reply: "בגלל המצב, יש לנו הרבה זמינות כרגע!" },
    { stars: 2, text: "שאלה מתי תקבל משכורת. לא נעים.", by: "עדי, סטטן איילנד", helpful: 6, reply: null },
  ],
  blessing: [
    { stars: 5, text: "מחיר מעולה. החוב שלה מכסה את רוב העלות.", by: "יעל, ניוארק", helpful: 44, reply: null },
    { stars: 4, text: "עובדת קשה, אבל עייפה בבוקר.", by: "מירב, ברונקס", helpful: 15, reply: null },
    { stars: 1, text: "ביקשה יום חופש. החזרתי.", by: "אורית, קווינס", helpful: 61, reply: "מצטערים! החלפנו לך תוך 7 ימים, כמו שהבטחנו." },
    { stars: 5, text: "הסוכן רוני זמין תמיד. שירות מעולה.", by: "שירן, מנהטן", helpful: 12, reply: "רוני מודה לך! ⭐" },
  ],
  thuy: [
    { stars: 5, text: "צעירה ולומדת מהר.", by: "הדס, קווינס", helpful: 27, reply: null },
    { stars: 5, text: "לא מכירה אף אחד בעיר, אז תמיד בבית.", by: "ליאת, ברוקלין", helpful: 33, reply: null },
    { stars: 4, text: "חמודה. שאלה אם אפשר להתקשר לאמא.", by: "ענבל, מנהטן", helpful: 11, reply: "אפשר להגדיר זמני שיחה באפליקציה 🙂" },
    { stars: 5, text: "חדשה בפלטפורמה ועדיין במחיר השקה.", by: "גלית, ג׳רזי סיטי", helpful: 8, reply: null },
  ],
  jose: [
    { stars: 5, text: "עשה שיפוץ שלם בשבועיים. בלי הפסקות.", by: "אבי, ברוקלין", helpful: 39, reply: null },
    { stars: 4, text: "שעות נוספות כלולות באמת. לא האמנתי.", by: "יוסי, לונג איילנד", helpful: 25, reply: null },
    { stars: 3, text: "נפצע ביד וביקש רופא. זה עיכב את העבודה.", by: "רמי, קווינס", helpful: 7, reply: "אנחנו שולחים מחליף תוך 24 שעות." },
    { stars: 5, text: "ישן במחסן, לא מפריע לאף אחד.", by: "דני, ניו ג׳רזי", helpful: 20, reply: null },
  ],
};
export const WORKER_QA: Record<string, { q: string; a: string }[]> = {
  maria: [{ q: "אפשר שתעבוד גם בשבת?", a: "כן. כל הימים כלולים במחיר." }, { q: "יש לה טלפון?", a: "לא כלול. אפשר להוסיף בתשלום." }],
  olena: [{ q: "היא מבינה עברית?", a: "לא. זה חלק מהיתרון." }, { q: "אפשר לבחור את החדר שלה?", a: "מזרן אישי כלול. חדר לא." }],
  blessing: [{ q: "מתי החוב שלה ייסגר?", a: "המערכת מעדכנת אוטומטית. בדרך כלל בעוד כמה שנים." }, { q: "היא יכולה לצאת מהבית?", a: "לא מומלץ. לטובתה." }],
  thuy: [{ q: "היא יודעת לבשל?", a: "לומדת. אפשר להוסיף קורס בתשלום." }, { q: "אפשר להחליף אם לא מתאים?", a: "כן, תוך 7 ימים." }],
  jose: [{ q: "יש לו ביטוח?", a: "ביטוח בריאות זמין כתוספת." }, { q: "כמה שעות ביום?", a: "כמה שצריך." }],
};
/** the share of each star rating on a profile (fiction, like the ratings themselves) */
export const STAR_SHARES = [86, 9, 3, 1, 1];

export const RATE_CHIPS = ["שקטה", "יעילה", "לא מתלוננת", "התלוננה", "בכתה", "ביקשה את הדרכון"];

export const EXPRESS = 450;
export const RECRUIT_REFUND = 1200;
export const INSURANCE = 180;

/** Searches the app suggests (fiction, like the rest of its copy). */
export const POPULAR = ["שקטה", "24/7", "לא דוברת אנגלית", "מסמכים באחסון", "מחיר מוזל"];

/**
 * REAL figures that interrupt the app when it runs on its own after the film: a notification slides
 * in the first time the viewer reaches each place. Every line is a published figure with its source.
 * The CTDC shares are out of the 105,512 identified victims for whom the way they were controlled
 * was recorded (see CTDC_2026 in web/src/data/facts.ts), and the text says so.
 */
export interface Nudge { at: "cat" | "worker" | "cart" | "search" | "account"; text: string; source: string }
export const NUDGES: Nudge[] = [
  { at: "cat", text: "50 מיליון בני אדם חיים היום בעבדות מודרנית.", source: FACTS.people.source },
  { at: "worker", text: `${CTDC_2026.documentsTakenPct}% מהקורבנות שזוהו: לקחו להם את המסמכים.`, source: "CTDC 2026 · מתוך 105,512 קורבנות שנרשם איך הוחזקו" },
  { at: "cart", text: `${CTDC_2026.debtPct}% מהקורבנות שזוהו הוחזקו בחוב שנוכה מהשכר.`, source: "CTDC 2026 · מתוך 105,512 קורבנות שנרשם איך הוחזקו" },
  { at: "search", text: `${(ILO_2022.childrenInForcedLabour / 1e6).toFixed(1)} מיליון ילדים נמצאים בעבודת כפייה.`, source: FACTS.people.source },
  { at: "account", text: `${ILO_2022.forcedLabourInRicherCountriesPct}% מעבודת הכפייה מתרחשת במדינות עשירות.`, source: FACTS.people.source },
];
