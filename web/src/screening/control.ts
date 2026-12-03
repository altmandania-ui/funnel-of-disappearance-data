import "../styles/fonts.css";
import "./control.css";

import qrcode from "qrcode-generator";
import { type Command, type RoomState } from "../../../src/screening/protocol";
import { byId, escapeHtml as e } from "../ui/dom";
import { connect } from "./socket";

/**
 * The presenter's page: the code phones scan, who is in the room, and the buttons that drive the
 * screening. The address carries the key the server prints in the terminal; without it this page
 * cannot do anything.
 */
const app = byId("app");
const key = new URLSearchParams(location.search).get("key") ?? "";
let state: RoomState | null = null;
let drawn = "";

const link = connect({
  role: "control",
  params: { key },
  onState: (next) => { state = next; render(); },
  onProblem: (problem) => {
    if (problem === "key") app.innerHTML = `<p class="c-problem">הכתובת חסרה מפתח. פתחו את הקישור שמודפס בטרמינל (‎/control?key=…).</p>`;
  },
});

function qr(text: string): string {
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  return code.createSvgTag({ cellSize: 6, margin: 1, scalable: true });
}

/** seconds on the main film as m:ss */
const time = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

const PHASE = { join: "מחכים לצופים", waiting: "הסרט", decision: "הצבעה פתוחה", summary: "הסרט נגמר: כרטיסי הסיום", voices: "הקוד לעדויות על המסך" };

function render() {
  if (!state) return;
  const s = state;
  const url = s.joinUrl ?? "";
  const secure = url.startsWith("https://");
  const open = s.phase === "decision" ? s.decisions[(s.n ?? 1) - 1] : undefined;
  const next = s.phase === "join" || s.phase === "waiting" ? s.decisions.find((d) => s.results[d.n - 1] === null) : undefined;
  const button = (cmd: Command, label: string, cls = "", n?: number, disabled = false, extra = "") =>
    `<button class="c-button ${cls}" data-cmd="${cmd}"${n ? ` data-n="${n}"` : ""}${extra}${disabled ? " disabled" : ""}>${e(label)}</button>`;
  const html = `
    <aside class="c-join">
      <div class="c-join__qr">${qr(url)}</div>
      <p class="c-join__code">${e(s.room)}</p>
      <p class="c-join__url">${e(url)}</p>
      ${s.screens > 1 ? `<p class="c-warn">${s.screens} עמודי הקרנה פתוחים. רק הראשון משמיע קול ומוביל את הסרט: סגרו את האחרים.</p>` : ""}
      ${secure ? "" : `<p class="c-warn">הכתובת אינה https: המסך בטלפונים לא יישאר דולק לבד, והעדויות לא יישמרו לקריאה בלי רשת. להרצה בכיתה עדיף tunnel (ראו README).</p>`}
    </aside>
    <section class="c-main">
      <div class="c-stats">
        <div class="c-stat"><span class="c-stat__label">מצב</span><span class="c-stat__value" style="font-size:18px">${PHASE[s.phase]}${open ? ` ${open.n}` : ""}</span></div>
        <div class="c-stat"><span class="c-stat__label">הזמן בסרט</span><span class="c-stat__value" id="clock" dir="ltr">${time(s.pos)}</span></div>
        <div class="c-stat"><span class="c-stat__label">ההחלטה הבאה</span><span class="c-stat__value" style="font-size:18px">${next ? `${next.n} · ${e(next.key)}` : "–"}</span></div>
        <div class="c-stat"><span class="c-stat__label">טלפונים מחוברים</span><span class="c-stat__value">${s.connected}</span></div>
        <div class="c-stat"><span class="c-stat__label">לחצו ״אני בפנים״</span><span class="c-stat__value">${s.entered}</span></div>
      </div>
      <div class="c-group"><p class="c-group__title">הסרט</p><div class="c-buttons">
        ${button("start", "התחלה", "c-button--main", undefined, s.phase !== "join")}
        ${s.clock.running ? button("pause", "הפסקה", "", undefined, s.phase !== "waiting") : button("resume", "המשך", "", undefined, s.phase !== "waiting")}
      </div></div>
      <div class="c-group"><p class="c-group__title">החלטות (פתיחת הצבעה עוצרת את השעון)</p><div class="c-buttons">
        ${s.decisions.map((d) => button("open", `${d.n} · ${d.key}${s.results[d.n - 1] !== null ? ` ✓ ${d.options[s.results[d.n - 1]!]}` : ""}`, open?.n === d.n ? "c-button--now" : "", d.n, s.phase === "join")).join("")}
      </div>
      ${open ? `<p class="c-vote">${e(open.options[0])}: ${s.tally[0]} &nbsp;·&nbsp; ${e(open.options[1])}: ${s.tally[1]} &nbsp;·&nbsp; נסגר בעוד <span id="left"></span></p>
        <div class="c-buttons">
          ${button("decide", `לכפות את ברירת המחדל (${open.options[open.def]})`, "", undefined, false, ` data-choice="${open.def}"`)}
          ${button("decide", `לכפות את החלופה (${open.options[open.def === 0 ? 1 : 0]})`, "", undefined, false, ` data-choice="${open.def === 0 ? 1 : 0}"`)}
          ${button("close", "לדלג על ההצבעה (לסגור עכשיו)", "c-button--main")}
        </div>` : ""}
      </div>
      <div class="c-group"><p class="c-group__title">להתחיל מחדש מהחלטה (חוזר לכמה שניות לפניה; ההצבעה הזאת והבאות נמחקות)</p><div class="c-buttons">
        ${s.decisions.map((d) => button("restart", `מהחלטה ${d.n} · ${d.key}`, "", d.n, s.phase === "join")).join("")}
      </div></div>
      <div class="c-group"><p class="c-group__title">סוף</p><div class="c-buttons">
        ${button("summary", "לסיים את הסרט עכשיו (השיר והכרטיסים)", "", undefined, s.phase === "join")}
        ${button("voices", "לשלוח את הטלפונים לעדויות", "", undefined, s.phase === "join")}
        ${button("reset", "איפוס ההקרנה", "c-button--danger")}
      </div></div>
    </section>`;
  const sig = html.replace(/id="clock" dir="ltr">[^<]*</, "");
  if (sig === drawn) return;
  drawn = sig;
  app.innerHTML = html;
}

app.addEventListener("click", (event) => {
  const el = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-cmd]");
  if (!el || el.disabled) return;
  const cmd = el.dataset.cmd as Command;
  if (cmd === "reset" && !confirm("לאפס את ההקרנה? כל ההצבעות יימחקו.")) return;
  if (cmd === "restart" && !confirm(`לחזור להחלטה ${el.dataset.n}? ההצבעה הזאת והבאות אחריה יימחקו.`)) return;
  link.send({
    t: "cmd", cmd,
    ...(el.dataset.n ? { n: Number(el.dataset.n) } : {}),
    ...(el.dataset.choice ? { choice: Number(el.dataset.choice) as 0 | 1 } : {}),
  });
});

setInterval(() => {
  if (!state) return;
  const clock = document.getElementById("clock");
  if (clock) clock.textContent = time(state.pos);
  const left = document.getElementById("left");
  if (left && state.deadline) left.textContent = `${Math.max(0, Math.ceil((state.deadline - link.now()) / 1000))} שניות`;
}, 250);
