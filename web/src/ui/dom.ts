export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} is missing from index.html`);
  return el as T;
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** All data text goes through this before it is put into markup. */
export const escapeHtml = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]!);
