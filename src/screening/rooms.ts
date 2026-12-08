// One screening = one room. The room owns the state and the film clock; clients only render.
// Nothing here is written to disk: seats are anonymous numbers held in memory, gone when the room closes.

import { DECISIONS, type Choice, type ClientMessage, type DecisionDef, type Phase, type Role, type RoomState } from "./protocol.ts";

export interface Client {
  role: Role;
  /** phones: the seat token the tab keeps, so a reconnect is the same seat */
  token: string | null;
  send: (text: string) => void;
}

interface Seat {
  number: number;
  entered: boolean;
  votes: (Choice | null)[];
}

const blank = (): (Choice | null)[] => DECISIONS.map(() => null);

export class Room {
  phase: Phase = "join";
  n: number | null = null;
  deadline: number | null = null;
  results: (Choice | null)[] = blank();
  private clock = { running: false, baseMs: 0, at: Date.now() };
  private seats = new Map<string, Seat>();
  private clients = new Set<Client>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  readonly createdAt = Date.now();
  /** where the projector says the main film is */
  private pos = 0;
  private tallies: ([number, number] | null)[] = DECISIONS.map(() => null);
  private jump: { id: number; n: number } | null = null;
  private outroAt: number | null = null;
  private defs: DecisionDef[];

  /** loadDefs reads graph.json again, so an edit to the file counts from the next start or reset */
  constructor(readonly code: string, private readonly joinUrl: () => string, private readonly loadDefs: () => DecisionDef[] = () => DECISIONS, private readonly appUrl = "", private readonly testimoniesUrl: () => string = () => "") {
    this.defs = loadDefs();
  }

  // ---- connections

  join(client: Client) {
    if (client.role === "phone" && client.token && !this.seats.has(client.token)) {
      const top = Math.max(0, ...[...this.seats.values()].map((seat) => seat.number));
      this.seats.set(client.token, { number: top + 1, entered: false, votes: blank() });
    }
    this.clients.add(client);
    if (client.role === "screen") {
      const open = [...this.clients].filter((c) => c.role === "screen").length;
      if (open > 1) console.warn(`[screening] WARNING: ${open} projector pages are open. Only the first plays sound and drives the room; close the others.`);
    }
    this.broadcast();
  }

  leave(client: Client) {
    this.clients.delete(client);
    this.broadcast();
  }

  // ---- messages

  handle(client: Client, msg: ClientMessage) {
    if (msg.t === "enter" && client.role === "phone") {
      const seat = this.seatOf(client);
      if (seat) seat.entered = true;
    } else if (msg.t === "vote" && client.role === "phone") {
      const seat = this.seatOf(client);
      if (!seat || this.phase !== "decision" || msg.n !== this.n || (msg.choice !== 0 && msg.choice !== 1)) return;
      seat.entered = true;
      seat.votes[msg.n - 1] = msg.choice;
    } else if (msg.t === "cmd" && client.role !== "phone") {
      this.command(msg);
    } else return;
    this.broadcast();
  }

  private command(msg: Extract<ClientMessage, { t: "cmd" }>) {
    switch (msg.cmd) {
      case "start":
        if (this.phase === "join") { this.defs = this.loadDefs(); this.phase = "waiting"; }
        this.run(true);
        break;
      case "pause": this.run(false); break;
      case "resume": this.run(true); break;
      case "open": this.open(msg.n ?? this.next()); break;
      case "close": case "skip": this.close(); break;
      // the presenter chooses for the room (keys 1 / 2 on the projector page)
      // With a number and no open vote it corrects a result: the projector does this when it had to
      // decide alone while the network was down.
      case "decide": {
        const choice: Choice = msg.choice === 1 ? 1 : 0;
        if (this.phase === "decision" && (msg.n === undefined || msg.n === this.n)) this.close(choice);
        else if (msg.n !== undefined && this.defs[msg.n - 1] && this.phase !== "join" && this.phase !== "decision") this.results[msg.n - 1] = choice;
        break;
      }
      case "at":
        if (typeof msg.pos === "number" && msg.pos >= 0 && msg.pos < 36000 && this.phase !== "join") this.pos = msg.pos;
        break;
      // back to just before decision N: its result and every later one are forgotten and voted again
      case "restart": {
        const n = msg.n ?? 0;
        if (!this.defs[n - 1] || this.phase === "join") break;
        this.stopTimer();
        this.phase = "waiting"; this.n = null; this.deadline = null; this.outroAt = null;
        for (let i = n - 1; i < this.defs.length; i++) {
          this.results[i] = null; this.tallies[i] = null;
          for (const seat of this.seats.values()) seat.votes[i] = null;
        }
        this.jump = { id: (this.jump?.id ?? 0) + 1, n };
        this.run(true);
        break;
      }
      case "summary": this.close(); this.run(false); if (this.phase !== "summary") this.outroAt = Date.now(); this.phase = "summary"; break;
      case "voices": this.close(); this.run(false); this.phase = "voices"; break;
      case "reset":
        this.stopTimer();
        this.phase = "join"; this.n = null; this.deadline = null; this.results = blank();
        this.clock = { running: false, baseMs: 0, at: Date.now() };
        this.pos = 0; this.tallies = blank().map(() => null); this.jump = null; this.outroAt = null;
        this.defs = this.loadDefs();
        // phones that have left are forgotten, so the next class counts from 1 again
        {
          const live = new Set([...this.clients].map((c) => c.token).filter(Boolean));
          for (const token of [...this.seats.keys()]) if (!live.has(token)) this.seats.delete(token);
        }
        for (const seat of this.seats.values()) seat.votes = blank();
        break;
    }
  }

  /** the first decision that has no result yet */
  private next(): number {
    const i = this.results.findIndex((r) => r === null);
    return i < 0 ? this.defs.length : i + 1;
  }

  private open(n: number) {
    const def = this.defs[n - 1];
    if (!def || this.phase === "join") return;
    this.close();
    this.results[n - 1] = null;
    this.tallies[n - 1] = null;
    for (const seat of this.seats.values()) seat.votes[n - 1] = null;
    this.phase = "decision";
    this.n = n;
    this.deadline = Date.now() + def.timeoutSec * 1000;
    this.run(false); // the film stops while the room decides
    this.timer = setTimeout(() => { this.close(); this.broadcast(); }, def.timeoutSec * 1000);
  }

  /** Close the open vote. Majority wins; a tie, or nobody voting, gives the default. */
  private close(forced?: Choice) {
    this.stopTimer();
    if (this.phase !== "decision" || this.n === null) return;
    const [a, b] = this.tally();
    this.tallies[this.n - 1] = [a, b];
    this.results[this.n - 1] = forced ?? (b > a ? 1 : a > b ? 0 : this.defs[this.n - 1]?.def ?? 0);
    this.phase = "waiting";
    this.n = null;
    this.deadline = null;
    this.run(true);
  }

  private stopTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private run(running: boolean) {
    const now = Date.now();
    if (this.clock.running) this.clock.baseMs += now - this.clock.at;
    this.clock.at = now;
    this.clock.running = running;
  }

  // ---- state out

  private seatOf(client: Client): Seat | undefined {
    return client.token ? this.seats.get(client.token) : undefined;
  }

  /** Votes on the open decision. Only phones that chose are counted, so idle phones cannot outvote the room. */
  private tally(): [number, number] {
    const out: [number, number] = [0, 0];
    if (this.n === null) return out;
    for (const seat of this.seats.values()) {
      const v = seat.votes[this.n - 1];
      if (v === 1) out[1]++;
      else if (v === 0) out[0]++;
    }
    return out;
  }

  private broadcast() {
    const live = new Set<string>();
    for (const c of this.clients) if (c.role === "phone" && c.token) live.add(c.token);
    // the projector page that connected first is the only one with sound; if it leaves, the next takes over
    const screens = [...this.clients].filter((c) => c.role === "screen");
    const base: RoomState = {
      t: "state",
      room: this.code,
      now: Date.now(),
      phase: this.phase,
      n: this.n,
      deadline: this.deadline,
      clock: { ...this.clock },
      results: [...this.results],
      decisions: this.defs,
      pos: this.pos,
      tallies: this.tallies.map((t) => (t ? [...t] as [number, number] : null)),
      jump: this.jump,
      outroAt: this.outroAt,
      ...(this.appUrl ? { appUrl: this.appUrl } : {}),
      ...(this.testimoniesUrl() ? { testimoniesUrl: this.testimoniesUrl() } : {}),
      tally: this.tally(),
      connected: live.size,
      entered: [...this.seats].filter(([token, seat]) => seat.entered && live.has(token)).length,
      screens: screens.length,
    };
    for (const c of this.clients) {
      const seat = this.seatOf(c);
      const state: RoomState =
        c.role === "phone"
          ? { ...base, ...(seat ? { you: { seat: seat.number, entered: seat.entered, votes: [...seat.votes] } } : {}) }
          : { ...base, joinUrl: this.joinUrl(), ...(c.role === "screen" ? { sound: c === screens[0] } : {}) };
      try { c.send(JSON.stringify(state)); } catch { /* a dead socket is removed by its close event */ }
    }
  }

  /** Close the room: stop the timer and forget every seat. */
  destroy() {
    this.stopTimer();
    this.seats.clear();
    this.clients.clear();
  }
}
