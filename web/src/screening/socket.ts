import type { ClientMessage, Role, RoomState } from "../../../src/screening/protocol";

export interface Link {
  send: (msg: ClientMessage) => void;
  /** the server's clock, corrected from the last state it sent */
  now: () => number;
  online: () => boolean;
}

interface Options {
  role: Role;
  params: Record<string, string>;
  onState: (state: RoomState) => void;
  /** "room": no such room. "key": the presenter key is wrong. "offline": trying to reconnect. */
  onProblem: (problem: "room" | "key" | "offline") => void;
}

/**
 * The page's line to the room. The server sends the whole state on every change and on every
 * connect, so a phone that locked and woke up simply reconnects and is up to date.
 */
export function connect({ role, params, onState, onProblem }: Options): Link {
  let ws: WebSocket | null = null;
  let offset = 0;
  let wait = 500;
  let refused = false;

  const open = () => {
    const query = new URLSearchParams({ role, ...params });
    ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws?${query}`);
    ws.onmessage = (event) => {
      const msg = JSON.parse(String(event.data)) as RoomState | { t: "error"; error: "room" | "key" };
      if (msg.t === "error") {
        refused = true;
        onProblem(msg.error);
        return;
      }
      wait = 500;
      offset = msg.now - Date.now();
      onState(msg);
    };
    ws.onclose = () => {
      if (refused) return;
      onProblem("offline");
      setTimeout(open, wait);
      wait = Math.min(wait * 2, 4000);
    };
  };
  open();
  // a phone coming back from sleep should not wait for the retry timer
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !refused && ws && ws.readyState === WebSocket.CLOSED) open();
  });

  return {
    send: (msg) => { if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg)); },
    now: () => Date.now() + offset,
    online: () => ws?.readyState === WebSocket.OPEN,
  };
}

/** The film clock as m:ss, from the state's base and the time since it was last started. */
export function clockText(state: RoomState, now: number): string {
  const ms = state.clock.baseMs + (state.clock.running ? Math.max(0, now - state.clock.at) : 0);
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
