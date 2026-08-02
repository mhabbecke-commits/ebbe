import type { Einstellungen } from "./types";

/** Formatiert Integer-Cent als lokalisierten Währungsbetrag. Rechnung erfolgt ausschließlich in Cent, diese Funktion ist die einzige Stelle, an der auf Fließkomma-Euro gewechselt wird. */
export function formatiereCents(
  cents: number,
  waehrung: Einstellungen["waehrung"] = "EUR",
): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: waehrung,
  }).format(cents / 100);
}

/** Parst eine de-DE-Zahleneingabe ("12,50", "1.234,56", "12") zu Integer-Cent. Gibt bei ungültiger Eingabe null zurück. */
export function parseEingabeZuCents(eingabe: string): number | null {
  const bereinigt = eingabe.trim();
  if (bereinigt === "") return null;

  const normalisiert = bereinigt.replace(/\./g, "").replace(",", ".");
  if (!/^-?\d+(\.\d{1,2})?$/.test(normalisiert)) return null;

  const zahl = Number(normalisiert);
  if (!Number.isFinite(zahl)) return null;

  return Math.round(zahl * 100);
}

export function summiereCents(betraege: number[]): number {
  return betraege.reduce((summe, wert) => summe + wert, 0);
}

/** Anteil `teil` an `ganzes` (nicht in Prozent, nicht gekappt); 0 wenn `ganzes` 0 ist. */
export function centsAnteil(teil: number, ganzes: number): number {
  if (ganzes === 0) return 0;
  return teil / ganzes;
}
