import type { Transaktion } from "./types";

export function istInMonat(iso: string, jahr: number, monat: number): boolean {
  const datum = new Date(iso);
  return datum.getFullYear() === jahr && datum.getMonth() + 1 === monat;
}

export interface TagesGruppe {
  tag: string;
  transaktionen: Transaktion[];
}

/** Gruppiert nach Kalendertag, absteigend sortiert (neuester Tag zuerst). */
export function gruppiereNachTag(transaktionen: Transaktion[]): TagesGruppe[] {
  const gruppen = new Map<string, Transaktion[]>();

  for (const transaktion of transaktionen) {
    const tag = transaktion.datum.slice(0, 10);
    const gruppe = gruppen.get(tag);
    if (gruppe) {
      gruppe.push(transaktion);
    } else {
      gruppen.set(tag, [transaktion]);
    }
  }

  return Array.from(gruppen.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([tag, tagesTransaktionen]) => ({ tag, transaktionen: tagesTransaktionen }));
}
