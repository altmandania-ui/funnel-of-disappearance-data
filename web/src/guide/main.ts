import "../styles/fonts.css";
import "../screening/card.css";
import "./guide.css";

import { byId } from "../ui/dom";
import { lang, rememberLang, setLang, type Lang } from "../ui/lang";
import { PARTS, partUrl } from "../ui/parts";

/**
 * The front page of the public site: the three parts and the order they are best seen in.
 * The order is a recommendation, and every part is one click away from here and from each other.
 */
rememberLang();
const t = (he: string, en: string) => (lang === "en" ? en : he);

const TEXT: Record<string, { what: [string, string]; facts: [string, string]; go: [string, string] }> = {
  film: {
    what: ["סרט קצר שנעצר ארבע פעמים. בכל פעם אתם מחליטים מה היא עושה.", "A short film that stops four times. Each time, you decide what she does."],
    facts: ["כ־8 דקות · עברית · עם קול", "About 8 minutes · in Hebrew · with sound"],
    go: ["לצפות בסרט", "Watch the film"],
  },
  testimonies: {
    what: ["האנשים האמיתיים שמאחורי המשפטים בסרט, במילים שלהם. והמספרים, עם המקורות.", "The real people behind the lines in the film, in their own words. And the numbers, with their sources."],
    facts: ["קריאה, בקצב שלכם · עברית ואנגלית", "Reading, at your own pace · Hebrew and English"],
    go: ["לקרוא", "Read"],
  },
  art: {
    what: ["מיצב נתונים חי: המספרים הופכים לתמונה ולצליל, סצנה אחרי סצנה.", "A live data installation: the numbers become image and sound, scene after scene."],
    facts: ["קול חזק והבהובים · עברית ואנגלית", "Loud sound and flicker · Hebrew and English"],
    go: ["להיכנס", "Enter"],
  },
};

byId("app").innerHTML = `
  <header class="g-top">
    <p class="g-brand">404</p>
    <p class="g-langs">${(["he", "en"] as Lang[]).map((l) => `<button data-lang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}>${l === "he" ? "עברית" : "English"}</button>`).join("")}</p>
  </header>
  <h1 class="g-title">${t("אדם לא נמצא", "Human Not Found")}</h1>
  <p class="g-lead">${t("עבודה על סחר בבני אדם, בשלושה חלקים.", "A work about human trafficking, in three parts.")}</p>
  <p class="g-how">${t(
    "זה הסדר המומלץ: קודם הסרט, אחריו העדויות, ובסוף היצירה. אבל הבחירה שלכם. אפשר להתחיל בכל חלק, ולעבור ביניהם בכל רגע דרך התפריט שבראש כל עמוד.",
    "This is the recommended order: the film first, then the testimonies, and the data piece last. But the choice is yours. You can start anywhere, and move between the parts at any moment through the menu at the top of every page.",
  )}</p>
  <ol class="g-parts">
    ${PARTS.map((p, i) => `<li class="g-part">
      <a class="g-part__link" href="${partUrl(p.id, lang)}">
        <span class="g-part__n" aria-hidden="true">0${p.n}</span>
        <span class="g-part__body">
          <span class="g-part__label">${i === 0 ? t("מומלץ להתחיל כאן", "Recommended start") : t(`חלק ${p.n}`, `Part ${p.n}`)}</span>
          <span class="g-part__name">${t(p.he, p.en)}</span>
          <span class="g-part__what">${t(...TEXT[p.id]!.what)}</span>
          <span class="g-part__facts">${t(...TEXT[p.id]!.facts)}</span>
        </span>
        <span class="g-part__go">${t(...TEXT[p.id]!.go)} <i aria-hidden="true">${lang === "en" ? "→" : "←"}</i></span>
      </a></li>`).join("")}
  </ol>
  <p class="g-note">${t(
    "העבודה עוסקת בסחר בבני אדם ובעבדות מודרנית. אין בה תמונות קשות.",
    "The work deals with human trafficking and modern slavery. It contains no graphic images.",
  )}</p>`;

for (const el of document.querySelectorAll<HTMLButtonElement>("[data-lang]")) el.addEventListener("click", () => setLang(el.dataset.lang as Lang));
