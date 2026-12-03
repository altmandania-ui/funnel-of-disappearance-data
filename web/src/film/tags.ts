import "../styles/fonts.css";
import "../styles/tokens.css";
import "./tags.css";

import qrcode from "qrcode-generator";
import { byId, escapeHtml as e } from "../ui/dom";

/**
 * Price tags to print, cut out and tie to real objects for the table (film.html?table=1). Each tag
 * carries the code the camera looks for ("404:1" .. "404:7"); the number is also printed, because
 * pressing that key on the laptop does the same thing if the camera cannot read the tag.
 */
const he = new URLSearchParams(location.search).get("lang") !== "en";
document.documentElement.lang = he ? "he" : "en";
document.documentElement.dir = he ? "rtl" : "ltr";

const TAGS: { he: [string, string]; en: [string, string] }[] = [
  { he: ["קפה", "שקית קפה או ספל, עם בובה בפנים"], en: ["Coffee", "a coffee bag or a mug, with a doll inside"] },
  { he: ["חולצה", "חולצה על קולב, עם בובות מחוברות בסיכות"], en: ["Shirt", "a shirt on a hanger, with dolls pinned on"] },
  { he: ["ביצים · דג", "תבנית ביצים עם ראשי בובות"], en: ["Eggs · fish", "an egg carton with doll heads"] },
  { he: ["שוקולד", "קופסת שוקולד עם ראשי בובות בתאים"], en: ["Chocolate", "a chocolate box with doll heads in it"] },
  { he: ["תכשיטים", "שרשרת או קופסת תכשיטים עם בובות"], en: ["Jewellery", "a necklace or jewellery box with dolls"] },
  { he: ["טלפון", "טלפון ישן עם בובה מודבקת מאחור"], en: ["Phone", "an old phone with a doll taped to the back"] },
  { he: ["בובה", "ערימת בובות, או בובה אחת לבד"], en: ["Doll", "a pile of dolls, or one doll alone"] },
];

function qr(text: string): string {
  const code = qrcode(0, "H");
  code.addData(text);
  code.make();
  return code.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
}

byId("help").textContent = he
  ? "הדפיסו, גזרו לפי הקו, נקבו חור וקשרו כל תווית לחפץ שלה. בכיתה: פתחו film.html?table=1, והראו תווית למצלמת המחשב (או לחצו על המספר שלה)."
  : "Print, cut along the line, punch the hole and tie each tag to its object. In class: open film.html?table=1 and show a tag to the laptop camera (or press its number).";
byId("sheet").innerHTML = TAGS.map((tag, i) => {
  const [name, object] = he ? tag.he : tag.en;
  return `
    <article class="t-tag">
      <span class="t-tag__hole"></span>
      <p class="t-tag__number" dir="ltr">${i + 1}</p>
      <h2 class="t-tag__name">${e(name)}</h2>
      <p class="t-tag__made">${he ? "נעשה על ידי:" : "made by:"} <span dir="ltr">404</span></p>
      <div class="t-tag__code">${qr(`404:${i + 1}`)}</div>
      <p class="t-tag__object">${e(object)}</p>
    </article>`;
}).join("");
