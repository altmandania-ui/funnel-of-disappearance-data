import type { Derived } from "../data/derive";
import type { Dictionary } from "../i18n/types";
import { byId } from "./dom";

/** The three corner readouts. Text only changes when it differs, to keep layout work off the render loop. */
export class Hud {
  private scene = byId("hud-scene");
  private status = byId("hud-status");
  private read = byId("hud-readout");

  /** `headline`: one line saying what the scene is, shown while the explanation panel is closed */
  setScene(label: string, headline = "") {
    this.scene.textContent = label;
    if (headline) this.scene.append(Object.assign(document.createElement("b"), { className: "c-hud__headline", textContent: headline }));
  }
  readout = (text: string) => { if (this.read.textContent !== text) this.read.textContent = text; };
  setStatus(data: Derived, dict: Dictionary) {
    const time = data.readAt.toLocaleTimeString(dict.lang === "he" ? "he-IL" : "en-GB", { hour: "2-digit", minute: "2-digit" });
    this.status.textContent = dict.hud.status({ stale: data.stale, time });
  }
}
