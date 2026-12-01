import qrcode from "qrcode-generator";
import type { AudioEngine } from "../audio/engine";
import type { Dictionary } from "../i18n/types";
import { ACTIONS } from "../data/actions";
import { byId, escapeHtml as e } from "./dom";

const COUNT_KEY = "funnel.pledges"; // how many people signed on this screen (this browser only)

/** A name as the machine holds it: eight bits per letter, the way the people in the Voices scene are drawn. */
const bits = (name: string) => [...new TextEncoder().encode(name)].map((byte) => byte.toString(2).padStart(8, "0")).join(" ");

function qr(url: string): string {
  const code = qrcode(0, "M");
  code.addData(url);
  code.make();
  return code.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}

/**
 * The last screen: after the account of the visit, the viewer is asked to do something with it.
 * A promise they sign on the spot (kept on this screen only: nothing is sent anywhere and no name
 * is stored, only how many signed), and real places to go from here, each with a code to scan.
 */
export class Act {
  private root = byId("act");
  private dict!: Dictionary;
  private signedAs: string | null = null;
  private onDone: () => void = () => {};
  private timer = 0;

  /** Kiosk mode: close by itself after this many seconds. null = wait for the viewer. */
  autoSeconds: number | null = null;

  constructor(private audio: AudioEngine) {
    this.root.addEventListener("submit", (ev) => { ev.preventDefault(); this.sign(); });
    this.root.addEventListener("click", (ev) => { if ((ev.target as HTMLElement).closest(".c-act__done")) this.finish(); });
  }

  get active() { return !this.root.hidden; }

  setContent(dict: Dictionary) {
    this.dict = dict;
    if (this.active) this.render();
  }

  start(onDone: () => void) {
    this.onDone = onDone;
    this.signedAs = null;
    this.root.hidden = false;
    this.audio.setBed("opening", 0.45);
    this.render();
    if (this.autoSeconds != null) this.timer = window.setTimeout(() => this.finish(), this.autoSeconds * 1000);
  }

  private get count() { return Number(localStorage.getItem(COUNT_KEY)) || 0; }

  private sign() {
    const name = this.root.querySelector<HTMLInputElement>(".c-act__name")?.value.trim();
    if (!name || this.signedAs) return;
    this.signedAs = name;
    localStorage.setItem(COUNT_KEY, String(this.count + 1));
    this.audio.impact(0.9);
    this.render();
  }

  private finish() {
    clearTimeout(this.timer);
    this.root.hidden = true;
    this.onDone();
  }

  private render() {
    const t = this.dict.act, lang = this.dict.lang;
    this.root.innerHTML = `
      <div class="c-act__pledge">
        <h2 class="c-act__title">${e(t.title)}</h2>
        <ol class="c-act__promises">${t.promises.map((p) => `<li>${e(p)}</li>`).join("")}</ol>
        ${this.signedAs
          ? `<p class="c-act__bits" dir="ltr">${e(bits(this.signedAs))}</p>
             <p class="c-act__signed">${e(t.signed(this.signedAs))}</p>`
          : `<form class="c-act__form">
               <input class="c-act__name" name="name" maxlength="40" autocomplete="off" placeholder="${e(t.name)}" aria-label="${e(t.name)}" dir="auto" />
               <button class="c-button c-button--primary c-button--large" dir="auto">${e(t.sign)}</button>
             </form>`}
        <p class="c-act__note">${e(t.note)}${this.count ? ` · ${e(t.count(this.count))}` : ""}</p>
      </div>
      <div class="c-act__actions">
        <h3 class="c-act__heading">${e(t.actionsTitle)}</h3>
        <ul class="c-act__list">${ACTIONS.map((a) => `
          <li class="c-act__item">
            <a class="c-act__code" href="${e(a.url)}" target="_blank" rel="noopener" aria-label="${e(a[lang].title)}">${qr(a.url)}</a>
            <div>
              <p class="c-act__item-title">${e(a[lang].title)}</p>
              <p class="c-act__item-text">${e(a[lang].text)}</p>
              <p class="c-act__item-link" dir="ltr">${e(a.phone ? `${a.phone} · ` : "")}${e(a.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</p>
            </div>
          </li>`).join("")}
        </ul>
      </div>
      <button class="c-button c-button--large c-act__done" dir="auto">${e(t.done)}</button>`;
    if (!this.signedAs) this.root.querySelector<HTMLInputElement>(".c-act__name")?.focus({ preventScroll: true });
  }
}
