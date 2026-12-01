/**
 * Real places to go from the last screen. Every entry was opened on the organisation's own site on
 * 2026-12-01 and the wording below follows what that page says. Check them again before a new showing:
 * petitions close and pages move.
 */
export interface Action { url: string; phone?: string; he: { title: string; text: string }; en: { title: string; text: string } }

export const ACTIONS: Action[] = [
  {
    // gov.il: "אם יש צורך דחוף בהגנה, יש לפנות למוקד 100 של משטרת ישראל"
    url: "https://www.gov.il/he/service/victim-of-human-trafficking-recognition-application",
    phone: "100",
    he: { title: "מישהו בסכנה עכשיו? התקשרו 100", text: "משטרת ישראל. בקישור: הבקשה להכרה בקורבן סחר, ביחידת התיאום הממשלתית במשרד המשפטים. בחינם." },
    en: { title: "Someone in danger right now? Call 100", text: "Israel Police. The link: the free application to have a person recognised as a trafficking victim, at the Ministry of Justice coordination unit (in Hebrew)." },
  },
  {
    url: "https://www.freedomunited.org/advocate/fast-food-chains-exploiting-children/",
    he: { title: "חתמו על עצומה אמיתית", text: "Freedom United: דרישה מרשתות מזון מהיר בארה״ב להפסיק לנצל ילדים בעבודה. באנגלית, מבקשת שם ואימייל, מגיל 13." },
    en: { title: "Sign a real petition", text: "Freedom United: tells US fast-food chains to stop exploiting children as workers. Asks for a name and an email; not for under-13s." },
  },
  {
    url: "https://www.antislavery.org/slavery-today/spot-the-signs-of-slavery/",
    he: { title: "למדו לזהות את הסימנים", text: "Anti-Slavery International: איך נראה אדם שמוחזק בעבדות, ומה עושים. חמש דקות, באנגלית." },
    en: { title: "Learn to spot the signs", text: "Anti-Slavery International: what a person held in slavery can look like, and what to do. Five minutes." },
  },
  {
    url: "https://tfht.org/",
    he: { title: "עקבו אחרי מי שנלחמים בזה כאן", text: "המטה למאבק בסחר בנשים ובזנות: עמותה ישראלית. ניוזלטר, עדכונים ותרומה." },
    en: { title: "Follow the people fighting it here", text: "Task Force on Human Trafficking and Prostitution: an Israeli NGO. Newsletter, updates, donations (site in Hebrew)." },
  },
];
