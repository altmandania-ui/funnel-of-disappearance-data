// The interactive screening: a film on the projector, every viewer's phone following along.
// Routes: /film (projector), /p (phones), /control (presenter), /ws (the room's socket),
// /film/graph.json and /film/media/* (the film's map and its files), /testimonies (the page the film ends on).
// Run from the laptop; see the README for how to give phones an address they can reach.

import { randomBytes, randomInt } from "node:crypto";
import { createReadStream, readFileSync, statSync } from "node:fs";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { networkInterfaces } from "node:os";
import { upgradeWebSocket } from "@hono/node-server";
import type { Context, Hono } from "hono";
import { decisionsFrom, mediaOf, problems, type Graph } from "./graph.ts";
import { DECISIONS, type ClientMessage, type DecisionDef, type Role } from "./protocol.ts";
import { Room, type Client } from "./rooms.ts";

const ROOM_TTL_MS = 6 * 60 * 60 * 1000;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I or O: they read as 1 and 0 on a projector

/** Only the presenter's laptop may run the room. The key is printed in the terminal at start. */
// an empty CONTROL_KEY counts as none: an empty password would let anyone in
const KEY = process.env.CONTROL_KEY?.trim() || randomBytes(4).toString("hex");

const GRAPH_FILE = fileURLToPath(new URL("../../web/src/film/graph.json", import.meta.url));
/** The film, its alternative clips and the song. Not in git: the footage stays on the laptop. */
const MEDIA_DIR = fileURLToPath(new URL("../../web/public/film/", import.meta.url));
const MEDIA_TYPES: Record<string, string> = { mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm", m4a: "audio/mp4", mp3: "audio/mpeg" };

/** Read the story graph from disk. A broken file is reported and the built-in decisions are used. */
function readGraph(): { graph: Graph | null; text: string; wrong: string[] } {
  try {
    const text = readFileSync(GRAPH_FILE, "utf8");
    const raw = JSON.parse(text) as Graph;
    const wrong = problems(raw);
    return { graph: wrong.length ? null : raw, text, wrong };
  } catch (error) {
    return { graph: null, text: "", wrong: [`graph.json cannot be read: ${(error as Error).message}`] };
  }
}

function loadDefs(): DecisionDef[] {
  const { graph, wrong } = readGraph();
  for (const line of wrong) console.error(`[screening] graph.json: ${line}`);
  return decisionsFrom(graph, DECISIONS);
}

/** The app viewers keep after the film. It is static, on the public site, so it outlives the laptop. */
const APP_URL = process.env.APP_URL ?? "https://altmandania-ui.github.io/funnel-of-disappearance-data/app/";

/**
 * The testimonies and data page the code at the end of the film points to. While the laptop is the
 * only place it lives, that is the laptop's own address; set TESTIMONIES_URL to the public site's
 * address once the page is published there, so the code keeps working after the screening.
 */
const testimoniesUrl = (port: number) => process.env.TESTIMONIES_URL ?? `${publicBase(port)}/testimonies`;

const rooms = new Map<string, Room>();
let current: Room | null = null;

function lanAddress(): string | null {
  for (const list of Object.values(networkInterfaces())) {
    for (const a of list ?? []) if (a.family === "IPv4" && !a.internal) return a.address;
  }
  return null;
}

/** The address phones open. PUBLIC_URL (a tunnel) wins; otherwise the laptop's address on the network. */
function publicBase(port: number): string {
  const set = (process.env.PUBLIC_URL ?? process.env.RENDER_EXTERNAL_URL)?.replace(/\/+$/, "");
  if (set) return set;
  return `http://${lanAddress() ?? "localhost"}:${port}`;
}

function currentRoom(port: number): Room {
  if (current && Date.now() - current.createdAt > ROOM_TTL_MS) closeRoom(current);
  if (!current) {
    let code: string;
    do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
    while (rooms.has(code));
    const room = new Room(code, () => `${publicBase(port)}/p?room=${code}`, loadDefs, APP_URL, () => testimoniesUrl(port));
    rooms.set(code, room);
    current = room;
  }
  return current;
}

function closeRoom(room: Room) {
  room.destroy();
  rooms.delete(room.code);
  if (current === room) current = null;
}

export function mountScreening(app: Hono, webDist: string, port: number) {
  const page = (name: string) => (c: Context) => {
    try {
      // never from the browser's memory: a phone must always get the current version of the page
      c.header("Cache-Control", "no-store");
      return c.html(readFileSync(`${webDist}/${name}.html`, "utf8"));
    } catch {
      return c.text("The site has not been built yet. Run: npm run build", 503);
    }
  };
  // the brief's address for the testimonies: they now live in the after-film app
  app.get("/p/voices", (c) => c.redirect("/story/app/"));
  app.get("/p", page("phone"));
  app.get("/p/*", page("phone"));
  app.get("/control", page("control"));
  app.get("/film", page("screen"));
  app.get("/testimonies", page("testimonies"));
  // the last piece on the projector, on its own (the projector page opens it over the closing cards)
  app.get("/animals", page("sea"));

  // the graph is read from disk on every request, so editing it needs no rebuild
  app.get("/film/graph.json", (c) => {
    const { text, wrong } = readGraph();
    c.header("Cache-Control", "no-store");
    return text ? c.body(text, 200, { "Content-Type": "application/json; charset=utf-8" }) : c.json({ error: wrong }, 500);
  });

  // the film's files, with byte ranges so the browser can seek inside a 280 MB file
  app.get("/film/media/*", (c) => {
    const file = decodeURIComponent(c.req.path.replace(/^\/film\/media\//, ""));
    const type = MEDIA_TYPES[file.split(".").pop()?.toLowerCase() ?? ""];
    if (!type || !/^[A-Za-z0-9_][A-Za-z0-9_./-]*$/.test(file) || file.includes("..")) return c.text("Not a film file", 404);
    let size: number;
    try { size = statSync(MEDIA_DIR + file).size; } catch { return c.text(`Missing file: ${file}`, 404); }
    const headers: Record<string, string> = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
    const range = /^bytes=(\d*)-(\d*)$/.exec(c.req.header("range") ?? "");
    if (!range || (!range[1] && !range[2])) {
      return c.body(Readable.toWeb(createReadStream(MEDIA_DIR + file)) as ReadableStream, 200, { ...headers, "Content-Length": String(size) });
    }
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) return c.body(null, 416, { "Content-Range": `bytes */${size}` });
    return c.body(Readable.toWeb(createReadStream(MEDIA_DIR + file, { start, end })) as ReadableStream, 206, {
      ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1),
    });
  });

  app.get(
    "/ws",
    upgradeWebSocket((c) => {
      const role = (c.req.query("role") ?? "phone") as Role;
      const staff = role === "screen" || role === "control";
      const allowed = role === "phone" || (staff && c.req.query("key") === KEY);
      const code = c.req.query("room")?.toUpperCase();
      // the presenter's pages always get the current room; a phone must name a room that exists
      const room = !allowed ? null : staff ? currentRoom(port) : (code ? rooms.get(code) ?? null : null);
      const token = role === "phone" ? (c.req.query("seat") ?? "").slice(0, 64) || null : null;
      let client: Client | null = null;
      return {
        onOpen(_event, ws) {
          if (!room || (role === "phone" && !token)) {
            ws.send(JSON.stringify({ t: "error", error: !allowed ? "key" : "room" }));
            ws.close();
            return;
          }
          client = { role, token, send: (text) => ws.send(text) };
          room.join(client);
        },
        onMessage(event) {
          if (!room || !client || typeof event.data !== "string" || event.data.length > 500) return;
          let msg: ClientMessage;
          try { msg = JSON.parse(event.data) as ClientMessage; } catch { return; }
          room.handle(client, msg);
        },
        onClose() {
          if (room && client) room.leave(client);
        },
      };
    }),
  );

  return {
    announce() {
      console.log(`[screening] presenter: http://localhost:${port}/control?key=${KEY}`);
      console.log(`[screening] projector: http://localhost:${port}/film?key=${KEY}`);
      const { graph, wrong } = readGraph();
      for (const line of wrong) console.error(`[screening] graph.json: ${line}`);
      if (graph) {
        const missing = mediaOf(graph).filter((f) => { try { statSync(MEDIA_DIR + f.replace(/^film\//, "")); return false; } catch { return true; } });
        if (missing.length) console.error(`[screening] ${missing.length} film file(s) missing from web/public/film/: ${missing.join(", ")}`);
      }
      console.log(`[screening] the code at the end of the film points to ${testimoniesUrl(port)}  (set TESTIMONIES_URL to change it)`);
      console.log(`[screening] phones join at ${publicBase(port)}/p  (set PUBLIC_URL to a tunnel address for https)`);
    },
  };
}
