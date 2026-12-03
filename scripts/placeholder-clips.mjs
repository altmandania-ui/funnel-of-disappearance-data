// Makes a stand-in video for every clip in web/src/film/graph.json that has no file yet in clips/.
// Each one is a dark title card with the clip's id and note, a bar that fills as it plays, and a
// short tone at the start. Real footage with the same file name is never overwritten.
//   npm run clips            make the missing ones
//   npm run clips -- --all   remake every placeholder (files that are not placeholders are kept)
// Needs ffmpeg (brew install ffmpeg) and macOS (Quick Look draws the card).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const clips = join(root, "clips");
const graph = JSON.parse(readFileSync(join(root, "web/src/film/graph.json"), "utf8"));
const all = process.argv.includes("--all");
const SECONDS = Number(process.env.CLIP_SECONDS ?? 6);
const MARK = "placeholder-404"; // written into the file, so a placeholder can be told from footage

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const isPlaceholder = (file) => {
  try { return execFileSync("ffprobe", ["-v", "quiet", "-show_entries", "format_tags=comment", "-of", "csv=p=0", file]).toString().includes(MARK); }
  catch { return false; }
};

mkdirSync(clips, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "clips-"));
let made = 0;
for (const node of graph.nodes) {
  const out = join(clips, node.src);
  if (existsSync(out) && !(all && isPlaceholder(out))) continue;
  const stops = node.decision ? `כאן הסרט נעצר · החלטה ${node.decision.n}` : node.next ? "" : "כאן הסרט נגמר";
  // Quick Look renders a square, so the 16:9 card sits in the middle band and ffmpeg crops to it
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280" viewBox="0 0 1280 1280">
<rect width="1280" height="1280" fill="#161615"/>
<text x="640" y="470" font-family="Arial Hebrew, Arial" font-size="30" fill="#77756E" text-anchor="middle">קליפ זמני</text>
<text x="640" y="610" font-family="Menlo, Courier" font-size="92" fill="#E8E6DF" text-anchor="middle">${esc(node.id)}</text>
<text x="640" y="710" font-family="Arial Hebrew, Arial" font-size="46" fill="#A3A198" text-anchor="middle">${esc(node.note ?? "")}</text>
<text x="640" y="800" font-family="Arial Hebrew, Arial" font-size="30" fill="#FF6A13" text-anchor="middle">${esc(stops)}</text>
</svg>`;
  const svgFile = join(work, `${node.id}.svg`);
  writeFileSync(svgFile, svg);
  execFileSync("qlmanage", ["-t", "-s", "1280", "-o", work, svgFile], { stdio: "ignore" });
  const bar = `color=c=0xE8E6DF:s=1280x6:d=${SECONDS}[bar];[0:v]crop=1280:720:0:280[bg];[bg][bar]overlay=x='-W+W*t/${SECONDS}':y=H-6,format=yuv420p[v]`;
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-loop", "1", "-framerate", "25", "-t", String(SECONDS), "-i", `${svgFile}.png`,
    "-f", "lavfi", "-t", String(SECONDS), "-i", `sine=frequency=440:sample_rate=44100,volume='if(lt(t,0.25),0.2,0)':eval=frame`,
    "-filter_complex", bar, "-map", "[v]", "-map", "1:a",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "30", "-g", "25", "-c:a", "aac", "-b:a", "64k",
    "-movflags", "+faststart", "-metadata", `comment=${MARK}`, "-t", String(SECONDS), out,
  ]);
  console.log(`made clips/${node.src}`);
  made++;
}
rmSync(work, { recursive: true, force: true });
console.log(made ? `${made} placeholder clip(s) written to clips/` : "Nothing to make: every clip in the graph already has a file.");
