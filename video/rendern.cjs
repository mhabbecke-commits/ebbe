/* eslint-disable @typescript-eslint/no-require-imports -- eigenständiges Node-Skript, global installiertes Playwright */
// Rendert clip.html Bild für Bild zu ebbe-clip.mp4, mit --hoch zu ebbe-clip-hoch.mp4.
// Aufruf: node video/rendern.cjs [--hoch]   (ganzer Clip)
//         node video/rendern.cjs 3 8.2 14   (nur Standbilder, nach $STANDBILDER oder ./standbilder)
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const FPS = 30;
const PARALLEL = Math.max(1, Math.min(4, os.cpus().length));
const HOCH = process.argv.includes("--hoch");
const zeiten = process.argv.slice(2).filter((a) => a !== "--hoch").map(Number);

(async () => {
  const ziel = zeiten.length
    ? path.resolve(process.env.STANDBILDER ?? path.join(__dirname, "standbilder"))
    : fs.mkdtempSync(path.join(os.tmpdir(), "ebbe-clip-"));
  fs.mkdirSync(ziel, { recursive: true });
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  async function neueSeite() {
    const page = await browser.newPage({ viewport: HOCH ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
    page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
    await page.goto(`file://${path.join(__dirname, "clip.html")}${HOCH ? "?format=hoch" : ""}`);
    await page.evaluate(() => window.bereit.then(() => {}));
    return page;
  }
  const erste = await neueSeite();
  const dauer = await erste.evaluate(() => window.DAUER);
  const liste = zeiten.length
    ? zeiten.map((t) => ({ t, name: `t${t}.jpg` }))
    : Array.from({ length: dauer * FPS }, (_, i) => ({ t: i / FPS, name: `${String(i).padStart(5, "0")}.jpg` }));
  const seiten = [erste, ...(await Promise.all(Array.from({ length: Math.min(PARALLEL, liste.length) - 1 }, neueSeite)))];
  let next = 0;
  await Promise.all(seiten.map(async (page) => {
    while (next < liste.length) {
      const { t, name } = liste[next++];
      await page.evaluate((zeit) => window.zeige(zeit), t);
      await page.screenshot({ path: path.join(ziel, name), type: "jpeg", quality: 97 });
    }
  }));
  await browser.close();
  if (zeiten.length) return console.log(ziel);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(ziel, "%05d.jpg"),
    "-vf", "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-preset", "medium",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart",
    path.join(__dirname, HOCH ? "ebbe-clip-hoch.mp4" : "ebbe-clip.mp4")], { stdio: "inherit" });
  fs.rmSync(ziel, { recursive: true });
})().catch((e) => { console.error(e); process.exit(1); });
