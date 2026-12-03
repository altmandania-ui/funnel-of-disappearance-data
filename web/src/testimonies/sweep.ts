/**
 * A crowd the viewer pushes with their hand. A thousand brushed people stand on the paper; whoever
 * the hand reaches walks off it, and the figure counts who is still there. A few cannot move: they
 * are the ones the figure is about. Nothing here is a button: the people are the handles.
 */
import { INK_FILTERS, person } from "./ink";

const VARIANTS = 24, BOX = { x: -6, y: -4, w: 52, h: 102 }; // a person is drawn in 40 x 94; the margin is for the ink's wander

/** The brushed people as small pictures, so a thousand of them can move every frame. */
function sprites(color: string): HTMLImageElement[] {
  return Array.from({ length: VARIANTS }, (_, i) => {
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${BOX.w * 2}" height="${BOX.h * 2}" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}">${INK_FILTERS}<path d="${person(7100 + i)}" fill="${color}" filter="url(#ink)"/></svg>`)}`;
    return img;
  });
}

interface One { x: number; y: number; hx: number; hy: number; vx: number; vy: number; v: number; stuck: boolean; free: boolean; gone: boolean; shake: number; step: number }

export function sweep(root: HTMLElement, num: (n: number) => string) {
  const canvas = root.querySelector("canvas")!, ctx = canvas.getContext("2d")!, out = root.querySelector<HTMLElement>("[data-n]")!;
  const total = Number(root.dataset.total), lit = Number(root.dataset.lit), figure = root.dataset.figure!;
  const pics = sprites(getComputedStyle(root).color);
  const all: One[] = [], stamps: HTMLCanvasElement[] = [];
  let W = 0, H = 0, tall = 0, reach = 0, dpr = 1, left = total, state: "play" | "done" | "back" = "play", frame = 0, quiet = 0;
  const hand = { x: 0, y: 0, vx: 0, vy: 0, on: false };

  let seed = 3800;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  /** where everyone stands when the paper is full */
  function place() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const pad = 10, w = W - pad * 2, h = H - pad * 2, cols = Math.max(8, Math.round(Math.sqrt((total * 2.15 * w) / h))), rows = Math.ceil(total / cols), cw = w / cols, ch = h / rows;
    tall = ch * 0.98; reach = Math.max(46, Math.min(W, H) * 0.13);
    seed = 3800;
    const fresh = !all.length;
    for (let i = 0; i < total; i++) {
      const c = i % cols, r = Math.floor(i / cols), hx = pad + (c + 0.5 + (rnd() - 0.5) * 0.5) * cw, hy = pad + (r + 1) * ch - rnd() * ch * 0.12, v = Math.floor(rnd() * VARIANTS);
      if (fresh) all.push({ x: hx, y: hy, hx, hy, vx: 0, vy: 0, v, stuck: false, free: false, gone: false, shake: 0, step: rnd() * 6 });
      else { const p = all[i]!; p.hx = hx; p.hy = hy; if (!p.free) { p.x = hx; p.y = hy; } }
    }
    if (fresh) {
      // the ones who cannot leave: spread over the paper, away from its edges, and looking like everyone else
      const picked: One[] = [];
      for (let tries = 0; picked.length < lit && tries < 4000; tries++) {
        const p = all[Math.floor(rnd() * total)]!, inside = p.hx > W * 0.14 && p.hx < W * 0.86 && p.hy > H * 0.22 && p.hy < H * 0.9;
        if (inside && !p.stuck && picked.every((q) => Math.hypot(q.hx - p.hx, q.hy - p.hy) > Math.min(W, H) * 0.3)) { p.stuck = true; picked.push(p); }
      }
    }
  }

  /** each picture stamped once at the size it is drawn, so a frame is a thousand cheap copies */
  function stamp() {
    const h = Math.ceil(((tall * BOX.h) / 94) * dpr), w = Math.ceil((h * BOX.w) / BOX.h);
    pics.forEach((img, i) => {
      if (!img.complete || !img.naturalWidth) return;
      const c = (stamps[i] ??= document.createElement("canvas"));
      c.width = w; c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
    });
  }

  function show() {
    out.textContent = state === "done" ? figure : num(left);
    root.classList.toggle("t-play--done", state === "done");
    root.classList.toggle("t-play--full", left === total);
  }

  function clear() { for (const p of all) if (!p.stuck && !p.gone) { p.free = true; if (!p.vx && !p.vy) { const a = Math.atan2(p.y - H / 2, p.x - W / 2); p.vx = Math.cos(a) * 2; p.vy = Math.sin(a) * 2; } } wake(); }

  /** everyone walks back onto the paper */
  function back() {
    state = "back";
    for (const p of all) if (!p.stuck) {
      const a = Math.atan2(p.hy - H / 2, p.hx - W / 2), far = Math.max(W, H) * (0.7 + rnd() * 0.5);
      p.x = W / 2 + Math.cos(a) * far; p.y = H / 2 + Math.sin(a) * far; p.vx = p.vy = 0; p.gone = false; p.free = false;
    }
    wake();
  }

  function tick() {
    let moving = false, here = 0;
    for (const p of all) {
      if (p.gone) continue;
      if (p.shake > 0.01) { p.shake *= 0.9; moving = true; } else p.shake = 0;
      if (state === "back") {
        if (!p.stuck) { const dx = p.hx - p.x, dy = p.hy - p.y; p.vx = dx * 0.07; p.vy = dy * 0.07; p.x += p.vx; p.y += p.vy; p.step += 0.4; if (Math.abs(dx) + Math.abs(dy) > 0.6) moving = true; else { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; } }
        if (p.x > 0 && p.x < W && p.y > 0 && p.y < H + tall * 0.5) here++;
        continue;
      }
      if (hand.on) {
        const dx = p.x - hand.x, dy = p.y - tall * 0.5 - hand.y, d = Math.hypot(dx, dy) || 1;
        if (d < reach) {
          const f = 1 - d / reach;
          if (p.stuck) p.shake = Math.max(p.shake, 0.5 + f * 0.5);
          else { p.vx += (dx / d) * f * 2.4 + hand.vx * f * 0.12; p.vy += (dy / d) * f * 2.4 + hand.vy * f * 0.12; p.free = true; }
        }
      }
      if (p.stuck) { here++; continue; }
      if (p.free) {
        // once pushed, a person runs the way they were sent until they are off the paper
        const s = Math.hypot(p.vx, p.vy) || 1, want = Math.max(3, Math.min(20, s * 1.07));
        p.vx = (p.vx / s) * want; p.vy = (p.vy / s) * want;
        p.x += p.vx; p.y += p.vy; p.step += 0.5; moving = true;
        if (p.x < -tall || p.x > W + tall || p.y < -tall * 0.3 || p.y > H + tall * 1.3) p.gone = true;
        continue;
      }
      here++; // still standing where they stood
    }
    hand.vx *= 0.7; hand.vy *= 0.7;
    if (state === "back" && !moving) { state = "play"; here = total; }
    if (state === "play" && here <= lit && !moving) state = "done";
    if (here !== left || state === "done") { left = Math.max(lit, here); show(); }
    return moving;
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const h = (tall * BOX.h) / 94, w = (h * BOX.w) / BOX.h;
    for (const p of all) {
      if (p.gone) continue;
      const img = stamps[p.v];
      if (!img) continue;
      const tilt = Math.max(-0.4, Math.min(0.4, p.vx * 0.05)) + Math.sin(frame * 0.9 + p.hx) * p.shake * 0.16, bob = p.free || state === "back" ? Math.sin(p.step) * tall * 0.035 : 0;
      const c = Math.cos(tilt) * dpr, s = Math.sin(tilt) * dpr;
      ctx.setTransform(c, s, -s, c, p.x * dpr, (p.y + bob) * dpr);
      ctx.globalAlpha = p.stuck && state === "done" ? 1 : 0.82;
      ctx.drawImage(img, -w / 2, -h * 0.97, w, h);
    }
  }

  let running = false;
  function loop() {
    frame++;
    const moving = tick();
    draw();
    quiet = moving || hand.on ? 0 : quiet + 1;
    if (quiet < 40) requestAnimationFrame(loop); else running = false;
  }
  function wake() { quiet = 0; if (!running) { running = true; requestAnimationFrame(loop); } }

  const at = (event: PointerEvent) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top] as const; };
  const move = (event: PointerEvent) => {
    const [x, y] = at(event);
    if (hand.on) { hand.vx = x - hand.x; hand.vy = y - hand.y; }
    hand.x = x; hand.y = y; hand.on = true;
    root.classList.add("t-play--touched");
    wake();
  };
  canvas.addEventListener("pointerdown", (event) => {
    if (state === "done") { back(); return; }
    if (event.pointerType !== "mouse") canvas.setPointerCapture(event.pointerId);
    hand.on = false; move(event);
  });
  canvas.addEventListener("pointermove", (event) => { if (state === "play" && (event.pointerType === "mouse" || event.pressure > 0)) move(event); });
  for (const end of ["pointerup", "pointerleave", "pointercancel"]) canvas.addEventListener(end, () => { hand.on = false; });
  root.querySelector(".t-play__skip")?.addEventListener("click", () => { if (state === "done") back(); else if (state === "play") clear(); });

  new ResizeObserver(() => { place(); stamp(); wake(); }).observe(canvas);
  place(); show();
  Promise.all(pics.map((img) => img.decode().catch(() => undefined))).then(() => { stamp(); wake(); });
}
