// Shared by the server and the browser pages of the screening mode. No imports: both sides read it.
// The labels, default and time below are the built-in values; web/src/film/graph.json replaces them
// when the server starts a screening, and every page reads the result from the room's state.

/** One of the four moments the film stops. */
export interface DecisionDef {
  n: number;
  key: string;
  question: string;
  options: [string, string];
  /** the option that wins a tie, or a vote nobody answered */
  def: Choice;
  timeoutSec: number;
  /** decision 2 is taken inside the HelpHub app instead of on a card */
  app?: "helphub";
}

export const DECISIONS: DecisionDef[] = [
  { n: 1, key: "רדיו", question: "ברדיו מדברים על סחר בבני אדם. מה היא עושה?", options: ["להעביר תחנה", "להמשיך להקשיב"], def: 0, timeoutSec: 10 },
  { n: 2, key: "HelpHub", question: "גללו. בחרו. הזמינו, או סגרו.", options: ["להזמין", "לסגור את האפליקציה"], def: 0, timeoutSec: 45, app: "helphub" },
  { n: 3, key: "סופר", question: "״היא התלוננה שאין לה דרכון.״ מה היא עונה?", options: ["לבטל", "רגע, זה לא בסדר"], def: 0, timeoutSec: 10 },
  { n: 4, key: "דרכון", question: "העובדת החדשה בדלת. תיק אחד. מה היא עושה?", options: ["לקחת את הדרכון", "לתת לה להיכנס"], def: 0, timeoutSec: 10 },
];

export type Phase = "join" | "waiting" | "decision" | "summary" | "voices";
export type Role = "phone" | "screen" | "control";
export type Choice = 0 | 1;

/** The whole room, sent to every client on every change. Clients only render it. */
export interface RoomState {
  t: "state";
  room: string;
  /** server time when this was sent; clients use it to correct their own clock */
  now: number;
  phase: Phase;
  /** the open decision (1-4) while phase is "decision" */
  n: number | null;
  /** server time the open vote closes */
  deadline: number | null;
  /** film clock: baseMs, plus the time since `at` while running */
  clock: { running: boolean; baseMs: number; at: number };
  /** the room's result per decision, null until it is closed */
  results: (Choice | null)[];
  /** the four decisions as this screening plays them (labels, default and time come from graph.json) */
  decisions: DecisionDef[];
  /** where the main film is, in seconds, as the projector last reported it */
  pos: number;
  /** the final count of each closed vote, for the cards after the film */
  tallies: ([number, number] | null)[];
  /** "restart from decision N": the projector jumps there when the id changes */
  jump: { id: number; n: number } | null;
  /** server time the film ended and the song began */
  outroAt: number | null;
  /** the testimonies and data page: the code at the end of the film, and where phones go */
  testimoniesUrl?: string;
  /** live votes on the open decision */
  tally: [number, number];
  /** phones with an open connection / phones that pressed "I'm in" */
  connected: number;
  entered: number;
  /** how many projector pages are open; more than one is a mistake */
  screens: number;
  /** projector pages only: false on every one but the first, which is the only one that plays sound and drives the room */
  sound?: boolean;
  /** phones only: this viewer's seat */
  you?: { seat: number; entered: boolean; votes: (Choice | null)[] };
  /** where the app viewers keep after the film lives (the public site) */
  appUrl?: string;
  /** screen and control only: the address the QR code carries */
  joinUrl?: string;
}

export type Command = "start" | "pause" | "resume" | "open" | "close" | "decide" | "skip" | "summary" | "voices" | "reset" | "at" | "restart";

export type ClientMessage =
  | { t: "enter" }
  | { t: "vote"; n: number; choice: Choice }
  | { t: "cmd"; cmd: Command; n?: number; choice?: Choice; pos?: number };
