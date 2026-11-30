import type { Survivor } from "../data/types";
import type { Dictionary } from "../i18n/types";
import { byId, escapeHtml as e } from "./dom";

const isUrl = (u: string | null | undefined): u is string => !!u && /^https?:\/\//i.test(u);

/**
 * The card under the figures in the Voices scene: who was pressed, what was done to them,
 * their own words, and their photograph when their source published one.
 */
export class VoiceCard {
  private root = byId("voice");

  constructor(private onReplay: () => void) {
    this.root.addEventListener("click", (ev) => { if ((ev.target as HTMLElement).closest(".c-voice__replay")) this.onReplay(); });
  }

  hide() { this.root.hidden = true; }

  /** voice = null shows the invitation to press a figure. */
  render(voice: Survivor | null, dict: Dictionary) {
    const t = dict.voice;
    this.root.hidden = false;
    if (!voice) {
      this.root.innerHTML = `<p class="c-voice__hint">${e(t.hint)}</p>`;
      return;
    }
    const type = voice.trafficking_type === "sex" ? t.typeSex : voice.trafficking_type === "labor" ? t.typeLabor : voice.trafficking_type === "slavery" ? t.typeSlavery : "";
    const year = voice.source_date ? voice.source_date.slice(0, 4) : "";
    this.root.innerHTML = `
      ${isUrl(voice.image_url) ? `<figure class="c-voice__portrait"><img class="c-voice__image" src="${e(voice.image_url)}" alt="${e(voice.name)}" referrerpolicy="no-referrer" onerror="this.closest('figure').remove()">${voice.image_rights_note ? `<figcaption class="c-voice__rights"><bdi>${e(voice.image_rights_note)}</bdi></figcaption>` : ""}</figure>` : ""}
      <div class="c-voice__body">
        <p class="c-voice__type">${e([year, type].filter(Boolean).join(" · "))}</p>
        <h3 class="c-voice__name" dir="auto">${e(voice.name)}</h3>
        <blockquote class="c-voice__quote" dir="ltr" lang="en">“${e(voice.quote_en)}”</blockquote>
        ${dict.lang === "he" && voice.one_line_he ? `<p class="c-voice__story">${e(voice.one_line_he)}</p>` : ""}
        <p class="c-voice__meta">
          <button class="c-button c-voice__replay" dir="auto">${e(t.replay)}</button>
          <span>${e(t.machine)}</span>
          ${isUrl(voice.source_url) ? `<a href="${e(voice.source_url)}" target="_blank" rel="noopener"><bdi>${e(voice.source_publisher)}${year ? ` · ${e(year)}` : ""}</bdi></a>` : `<bdi>${e(voice.source_publisher)}</bdi>`}
        </p>
      </div>`;
  }
}
