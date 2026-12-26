/* eslint-disable @typescript-eslint/no-require-imports -- eigenständiges Node-Skript, global installiertes Playwright */
// Nimmt echte App-Ansichten mit Demo-Daten auf. Vorher `npm run build` ausführen.
// Aufruf: node video/aufnehmen.cjs
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "out");
const ZIEL = path.join(__dirname, "material");
const TYPEN = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
// Fester Tag, damit die Aufnahmen reproduzierbar sind.
const HEUTE = "2026-11-28T12:00:00";

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const kandidaten = [p, `${p}.html`, path.join(p, "index.html")].map((k) => path.join(OUT, k));
  const datei = kandidaten.find((k) => k.startsWith(OUT) && fs.existsSync(k) && fs.statSync(k).isFile());
  if (!datei) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPEN[path.extname(datei)] ?? "application/octet-stream" });
  fs.createReadStream(datei).pipe(res);
});

// Desktop-Ansicht für das Querformat, Handy-Ansicht für das Hochformat.
const ANSICHTEN = [
  { praefix: "", viewport: { width: 1160, height: 860 }, deviceScaleFactor: 2 },
  { praefix: "handy-", viewport: { width: 414, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
];

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const basis = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--lang=de-DE"], env: { ...process.env, LANG: "de_DE.UTF-8", LANGUAGE: "de" } });
  for (const { praefix, ...geraet } of ANSICHTEN) {
    const context = await browser.newContext({
      ...geraet, locale: "de-DE", timezoneId: "Europe/Berlin", reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(HEUTE));
    const bild = (name) => page.screenshot({ path: path.join(ZIEL, `${praefix}${name}.jpg`), type: "jpeg", quality: 92, caret: "hide" });

    // Demo-Daten über die App selbst laden, danach Buchungen ab dem festen Tag entfernen.
    await page.goto(`${basis}/einstellungen`);
    await page.getByRole("button", { name: "Demo-Daten laden" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Demo-Daten laden" }).click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("ebbe.v1") ?? "{}").transaktionen?.length > 10);
    await page.evaluate((heute) => {
      const z = JSON.parse(localStorage.getItem("ebbe.v1"));
      z.transaktionen = z.transaktionen.filter((t) => t.datum < heute);
      localStorage.setItem("ebbe.v1", JSON.stringify(z));
    }, HEUTE);

    await page.goto(`${basis}/transaktionen`);
    await page.getByRole("button", { name: "Buchung anlegen" }).click();
    const dialog = page.locator("dialog[open]");
    await dialog.getByLabel("Kategorie").selectOption({ label: "Freizeit" });
    let n = 0;
    const schritt = () => bild(`dialog-${String(n++).padStart(2, "0")}`);
    await schritt();
    for (const [feld, text] of [["Betrag", "40,00"], ["Beschreibung", "Lieferdienst"]]) {
      for (let i = 1; i <= text.length; i++) {
        await dialog.getByLabel(feld).fill(text.slice(0, i));
        await schritt();
      }
    }
    await dialog.getByRole("button", { name: "Speichern" }).click();
    await page.mouse.move(5, 5);
    await bild("transaktionen");

    await page.goto(`${basis}/auswertung`);
    await page.waitForSelector(".recharts-pie-sector");
    await page.waitForTimeout(2500); // Einblendung der Diagramme abwarten
    await bild("auswertung");
    await context.close();
    console.log(`${praefix || "desktop"}: ${n} Dialogbilder`);
  }

  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
