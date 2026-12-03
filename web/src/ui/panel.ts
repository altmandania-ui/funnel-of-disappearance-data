import type { Palette } from "../engine/palette";
import type { Explanation } from "../i18n/types";
import { byId, escapeHtml as e } from "./dom";

/**
 * The explanation beside the artwork: what the picture encodes, the real figures, the caveat and
 * the source. It is shown alone first, with a button to start the scene, then stays while it plays.
 * The list of figures and the caveat are folded under one line, so the panel opens short.
 */
export class ExplainPanel {
  private root = byId("panel");
  private start: HTMLElement | null = null;

  constructor(private palette: Palette, private onStart: () => void) {
    this.root.addEventListener("click", (ev) => { if ((ev.target as HTMLElement).closest(".c-panel__start")) this.onStart(); });
  }

  render(kicker: string, x: Explanation, labels: { source: string; start: string; more: string }, waiting: boolean) {
    this.root.scrollTop = 0;
    this.root.innerHTML = `
      <h3 class="c-panel__kicker">${e(kicker)}</h3>
      <h2 class="c-panel__title">${e(x.title)}</h2>
      ${x.body.filter(Boolean).map((p) => `<p class="c-panel__text">${e(p)}</p>`).join("")}
      ${x.legend.length ? `<div class="c-panel__key">${x.legend.map((k) => `<span><i class="c-panel__swatch" style="background:${this.palette.css(k.color)}"></i>${e(k.label)}</span>`).join("")}</div>` : ""}
      <details class="c-panel__more"><summary>${e(labels.more)}</summary>
        ${x.figures.length ? `<div class="c-panel__figures">${x.figures.map((f) => `<b class="c-panel__figure">${e(f.value)}</b><span class="c-panel__label">${e(f.label)}</span>`).join("")}</div>` : ""}
        <p class="c-panel__caveat">${e(x.caveat)}</p>
      </details>
      <p class="c-panel__source">${e(labels.source)}: <bdi>${e(x.source)}</bdi></p>
      <button class="c-button c-button--primary c-button--large c-panel__start" dir="auto">${e(labels.start)}</button>`;
    this.start = this.root.querySelector(".c-panel__start");
    this.setWaiting(waiting);
  }

  /** The start button is only there while the scene is waiting for the viewer. */
  setWaiting(waiting: boolean) { if (this.start) this.start.hidden = !waiting; }
}
