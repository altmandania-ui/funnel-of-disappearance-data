import type { Scene } from "../engine/scene";
import { byId, escapeHtml } from "./dom";

/** Scene progress: one segment per scene, click to jump. */
export class Ticks {
  private root = byId("ticks");
  private fills: HTMLElement[] = [];

  constructor(private onPick: (index: number, fraction: number) => void) {
    this.root.addEventListener("click", (e) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>(".c-ticks__item");
      if (!item) return;
      const box = item.getBoundingClientRect();
      this.onPick(Number(item.dataset.index), (e.clientX - box.left) / Math.max(1, box.width));
    });
  }

  build(scenes: Scene[], names: Record<string, string>) {
    this.root.innerHTML = scenes.map((s, i) => `<div class="c-ticks__item" data-index="${i}" title="${escapeHtml(names[s.id])}"><i class="c-ticks__fill"></i></div>`).join("");
    this.fills = [...this.root.querySelectorAll<HTMLElement>(".c-ticks__fill")];
  }

  update(index: number, p: number) {
    this.fills.forEach((fill, i) => (fill.style.transform = `scaleX(${i < index ? 1 : i === index ? p : 0})`));
  }
}
