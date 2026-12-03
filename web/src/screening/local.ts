// The solo version (watch.html on the public site): one viewer, no server. The same Room that the
// server runs for a screening runs here inside the page, with this page as its projector and the
// viewer as its only phone, so the film, the votes and the closing cards behave exactly the same.

import { decisionsFrom, type Graph } from "../../../src/screening/graph";
import { DECISIONS, type Choice, type RoomState } from "../../../src/screening/protocol";
import { Room, type Client } from "../../../src/screening/rooms";
import type { Link } from "./socket";

let graph: Graph | null = null;
/** the decisions' labels and times come from the graph, as on the server */
export const setLocalGraph = (g: Graph | null) => { graph = g; };

export interface LocalLink extends Link {
  /** the viewer's own choice: one vote, and the vote closes */
  choose: (n: number, choice: Choice, closeAfterMs?: number) => void;
}

export function connectLocal({ onState }: { onState: (state: RoomState) => void }): LocalLink {
  const base = new URL(import.meta.env.BASE_URL, location.href).href;
  const room = new Room("SOLO", () => "", () => decisionsFrom(graph, DECISIONS), `${base}app/`, () => `${base}testimonies.html`);
  // states arrive a moment later, as they would over a network, never in the middle of the call that caused them
  const screen: Client = { role: "screen", token: null, send: (text) => { setTimeout(() => onState(JSON.parse(text) as RoomState), 0); } };
  const viewer: Client = { role: "phone", token: "solo", send: () => {} };
  setTimeout(() => { room.join(viewer); room.handle(viewer, { t: "enter" }); room.join(screen); }, 0);
  return {
    send: (msg) => { setTimeout(() => room.handle(screen, msg), 0); },
    now: () => Date.now(),
    online: () => true,
    choose: (n, choice, closeAfterMs = 0) => {
      room.handle(viewer, { t: "vote", n, choice });
      setTimeout(() => { if (room.phase === "decision" && room.n === n) room.handle(screen, { t: "cmd", cmd: "close" }); }, closeAfterMs);
    },
  };
}
