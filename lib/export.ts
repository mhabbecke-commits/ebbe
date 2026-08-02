import { validiereZustand } from "./storage";
import type { EbbeState, Kategorie, Transaktion } from "./types";

function ladeDatei(inhalt: string, dateiname: string, mimeType: string): void {
  const blob = new Blob([inhalt], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = dateiname;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function heuteAlsDateinamenTeil(): string {
  const heute = new Date();
  return `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}-${String(heute.getDate()).padStart(2, "0")}`;
}

export function exportiereJSON(zustand: EbbeState): void {
  ladeDatei(
    JSON.stringify(zustand, null, 2),
    `ebbe-export-${heuteAlsDateinamenTeil()}.json`,
    "application/json",
  );
}

/**
 * Semikolon-getrennt mit de-DE-Dezimalkomma (statt Komma-getrennt/Punkt-Dezimal) —
 * sonst misinterpretiert Excel in de-DE-Gebietsschema die Datei standardmäßig falsch.
 * BOM-Präfix sorgt dafür, dass Excel Umlaute als UTF-8 statt ANSI liest.
 */
export function exportiereCSV(transaktionen: Transaktion[], kategorien: Kategorie[]): void {
  const kategorieNachId = new Map(kategorien.map((k) => [k.id, k]));
  const kopf = ["Datum", "Typ", "Kategorie", "Beschreibung", "Betrag", "Notiz"];

  const zeilen = transaktionen
    .slice()
    .sort((a, b) => a.datum.localeCompare(b.datum))
    .map((t) => {
      const betragText = (t.betrag / 100).toFixed(2).replace(".", ",");
      const kategorie = kategorieNachId.get(t.kategorieId)?.name ?? "";
      return [
        t.datum.slice(0, 10),
        t.typ === "einnahme" ? "Einnahme" : "Ausgabe",
        kategorie,
        t.beschreibung,
        betragText,
        t.notiz ?? "",
      ]
        .map((feld) => `"${String(feld).replace(/"/g, '""')}"`)
        .join(";");
    });

  const inhalt = [kopf.join(";"), ...zeilen].join("\r\n");
  const BOM = "﻿";
  ladeDatei(`${BOM}${inhalt}`, `ebbe-transaktionen-${heuteAlsDateinamenTeil()}.csv`, "text/csv;charset=utf-8");
}

export function parseImportJSON(text: string): EbbeState | null {
  try {
    const geparst = JSON.parse(text);
    return validiereZustand(geparst) ? geparst : null;
  } catch {
    return null;
  }
}
