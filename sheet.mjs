// Contact sheets: many frames in one picture, so a whole film is checked by looking at 2-4 images.
//   node scripts/sheet.mjs scenes     the middle of every scene
//   node scripts/sheet.mjs days       just before and just after every day change
//   node scripts/sheet.mjs captions   the middle of every caption
//   node scripts/sheet.mjs 120,300    chosen frames
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const mode = process.argv[2] ?? "scenes";
const data = JSON.parse(readFileSync(path.join(root, "src/data.json"), "utf8"));
const mid = (x) => Math.floor((x.start + x.end) / 2);
const frames = (
  mode === "scenes"
    ? data.scenes.map(mid)
    : mode === "captions"
      ? data.captions.map(mid)
      : mode === "days"
        ? data.days.slice(1).flatMap((d) => [d.start - 1, d.start + 12])
        : mode.split(",").map(Number)
).map((f) => Math.max(0, Math.min(data.duration - 1, f)));

const pw = "/opt/pw-browsers";
const dir =
  existsSync(pw) &&
  readdirSync(pw).find((d) => d.startsWith("chromium_headless_shell-"));
const browserExecutable = dir
  ? `${pw}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`
  : null;

const tmp = path.join(root, "out/sheet");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({
  serveUrl,
  id: "Film",
  puppeteerInstance: browser,
  browserExecutable,
});
const queue = frames.map((frame, i) => ({ frame, i }));
await Promise.all(
  [0, 1, 2, 3].map(async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      await renderStill({
        composition,
        serveUrl,
        frame: job.frame,
        scale: 0.25,
        imageFormat: "jpeg",
        puppeteerInstance: browser,
        browserExecutable,
        output: path.join(tmp, `${String(job.i).padStart(4, "0")}.jpg`),
      });
    }
  }),
);
await browser.close({ silent: true });

const per = 24; // 4 x 6 per sheet, numbered left to right, top to bottom
for (let n = 0; n * per < frames.length; n++) {
  const count = Math.min(per, frames.length - n * per);
  const out = path.join(
    root,
    `out/sheet-${/^\d/.test(mode) ? "frames" : mode}-${n + 1}.jpg`,
  );
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-start_number",
    String(n * per),
    "-i",
    path.join(tmp, "%04d.jpg"),
    "-frames:v",
    "1",
    "-vf",
    `tile=4x${Math.ceil(count / 4)}:nb_frames=${count}:padding=6`,
    out,
  ]);
  console.log(
    out,
    `frames ${frames.slice(n * per, n * per + count).join(" ")}`,
  );
}
rmSync(tmp, { recursive: true, force: true });
