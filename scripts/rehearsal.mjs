// A whole class, without the class: N pretend phones join the screening, the film is driven from
// here, and every phone votes at each of the four stops. Checks that every phone hears about each
// vote, that the count on the server equals the votes sent, and that the result is the majority
// (or the default on a tie). Nothing is shown on a screen; the report is printed here.
//
//   npm run rehearsal -- --key <the key from the terminal>                 30 phones, this laptop
//   npm run rehearsal -- --key <key> --phones 40 --base https://<tunnel>   through the address the class will use
//
// Run it with the server started and no real screening in progress: it resets the room first.

import WebSocket from "ws";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const base = arg("base", "http://localhost:3000").replace(/\/+$/, "");
const key = arg("key", process.env.CONTROL_KEY ?? "");
const count = Number(arg("phones", 30));
if (!key) { console.error("Give the presenter key: npm run rehearsal -- --key <key>  (it is in the address the server prints)"); process.exit(1); }

const wsBase = base.replace(/^http/, "ws");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lines = [];
let failed = 0;
const check = (ok, text) => { lines.push(`${ok ? "  ok  " : " FAIL "} ${text}`); if (!ok) failed++; console.log(lines.at(-1)); };

function open(query) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${wsBase}/ws?${new URLSearchParams(query)}`);
    const client = { ws, state: null, got: 0, waiters: [] };
    ws.on("message", (data) => {
      const msg = JSON.parse(String(data));
      if (msg.t === "error") return reject(new Error(`the server refused: ${msg.error}`));
      client.state = msg;
      client.got = Date.now();
      client.waiters = client.waiters.filter((w) => !(w.test(msg) && (w.done(msg), true)));
      resolve(client);
    });
    ws.on("error", reject);
    setTimeout(() => reject(new Error("no answer from the server in 10 s")), 10_000);
  });
}
const until = (client, test, ms = 8000) => new Promise((resolve) => {
  if (client.state && test(client.state)) return resolve(true);
  const w = { test, done: () => resolve(true) };
  client.waiters.push(w);
  setTimeout(() => { client.waiters = client.waiters.filter((x) => x !== w); resolve(false); }, ms);
});
const send = (client, msg) => client.ws.send(JSON.stringify(msg));

console.log(`Rehearsal: ${count} phones against ${base}\n`);
let control;
try { control = await open({ role: "control", key }); }
catch (error) { console.error(`Could not reach the screening: ${error.message}`); process.exit(1); }
send(control, { t: "cmd", cmd: "reset" });
await until(control, (s) => s.phase === "join");
const room = control.state.room;

// ---- everyone joins
const started = Date.now();
const joined = await Promise.allSettled(Array.from({ length: count }, (_, i) => open({ role: "phone", room, seat: `rehearsal-${process.pid}-${i}` })));
const phones = joined.filter((j) => j.status === "fulfilled").map((j) => j.value);
check(phones.length === count, `${phones.length} of ${count} phones connected (${Date.now() - started} ms)`);
for (const p of phones) send(p, { t: "enter" });
await until(control, (s) => s.entered >= phones.length);
check(control.state.connected === phones.length && control.state.entered === phones.length, `the server counts ${control.state.connected} connected, ${control.state.entered} entered`);
const seats = new Set(phones.map((p) => p.state.you?.seat));
check(seats.size === phones.length, `every phone has its own seat number (${seats.size} different)`);

// ---- the film: four stops
send(control, { t: "cmd", cmd: "start" });
await until(control, (s) => s.phase === "waiting");
const decisions = control.state.decisions;
// what each stop tries: a clear majority, a tie, nobody voting, and a phone that changes its mind
const plans = ["majority for the second option", "an exact tie", "nobody votes", "everyone votes, some change their mind"];
for (const d of decisions) {
  const plan = plans[d.n - 1] ?? plans[0];
  const t0 = Date.now();
  send(control, { t: "cmd", cmd: "open", n: d.n });
  const heard = await Promise.all(phones.map((p) => until(p, (s) => s.phase === "decision" && s.n === d.n).then((ok) => (ok ? p.got - t0 : null))));
  const times = heard.filter((x) => x !== null);
  check(times.length === phones.length, `stop ${d.n} (${d.key}): ${times.length} of ${phones.length} phones were told, slowest after ${Math.max(0, ...times)} ms`);

  let want = [0, 0];
  const votes = phones.map((_, i) => {
    if (d.n === 1) return i % 4 === 0 ? 0 : 1;
    if (d.n === 2) return i < Math.floor(phones.length / 2) * 2 ? i % 2 : null; // equal halves; an odd phone out stays silent
    if (d.n === 3) return null;
    return i % 3 === 0 ? 1 : 0;
  });
  await Promise.all(phones.map(async (p, i) => {
    const v = votes[i];
    if (v === null) return;
    await sleep(Math.random() * 1500);
    if (d.n === 4 && i % 5 === 0) { send(p, { t: "vote", n: d.n, choice: 1 - v }); await sleep(200); } // first the other one, then the real one
    send(p, { t: "vote", n: d.n, choice: v });
    want[v]++;
  }));
  const counted = await until(control, (s) => s.phase === "decision" && s.tally[0] === want[0] && s.tally[1] === want[1], 5000);
  check(counted, `stop ${d.n}: ${plan}. Sent ${want[0]} / ${want[1]}, the server counted ${control.state.tally[0]} / ${control.state.tally[1]}`);

  send(control, { t: "cmd", cmd: "close" });
  await until(control, (s) => s.phase !== "decision" && s.results[d.n - 1] !== null);
  const expected = want[1] > want[0] ? 1 : want[0] > want[1] ? 0 : d.def;
  const result = control.state.results[d.n - 1];
  check(result === expected, `stop ${d.n}: result "${d.options[result]}"${want[0] === want[1] ? " (the default)" : ""}`);
  const back = await Promise.all(phones.map((p) => until(p, (s) => s.phase === "waiting" && s.results[d.n - 1] === result)));
  check(back.every(Boolean), `stop ${d.n}: every phone went back to the film with that result`);
}

// ---- a phone that drops and returns keeps its seat and its votes
const one = phones[0];
const seatBefore = one.state.you.seat;
one.ws.close();
await sleep(300);
const again = await open({ role: "phone", room, seat: `rehearsal-${process.pid}-0` });
check(again.state.you.seat === seatBefore && again.state.you.votes[0] !== null, `a phone that lost its connection came back as seat ${again.state.you.seat} with its votes`);
phones[0] = again;

// ---- the end
send(control, { t: "cmd", cmd: "summary" });
const ended = await Promise.all(phones.map((p) => until(p, (s) => s.phase === "summary")));
check(ended.every(Boolean), "every phone was told the film is over");
check(Boolean(phones[0].state.appUrl), `the phones were given the app's address: ${phones[0].state.appUrl}`);
if (phones[0].state.appUrl) {
  try {
    const res = await fetch(phones[0].state.appUrl, { redirect: "follow" });
    check(res.ok, `that address answers (${res.status})`);
  } catch (error) { check(false, `that address does not answer: ${error.message}`); }
}

send(control, { t: "cmd", cmd: "reset" });
await sleep(300);
for (const p of phones) p.ws.close();
control.ws.close();
console.log(failed ? `\n${failed} check(s) failed.` : `\nAll ${lines.length} checks passed. The room is reset and ready.`);
process.exit(failed ? 1 : 0);
