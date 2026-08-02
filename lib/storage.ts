import type { EbbeState } from "./types";
import { STANDARD_KATEGORIEN } from "./standardKategorien";

export const STORAGE_KEY = "ebbe.v1";
export const AKTUELLE_SCHEMA_VERSION = 1;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Migration = (alt: any) => any;

/** Keyed nach der Version, VON der aus migriert wird. Bisher keine Migrationen nötig. */
const MIGRATIONEN: Record<number, Migration> = {};

export const ERSTZUSTAND: EbbeState = {
  transaktionen: [],
  kategorien: STANDARD_KATEGORIEN,
  budgets: [],
  einstellungen: { waehrung: "EUR", wochenstart: 1, schemaVersion: AKTUELLE_SCHEMA_VERSION },
};

export function validiereZustand(x: unknown): x is EbbeState {
  if (typeof x !== "object" || x === null) return false;
  const kandidat = x as Record<string, unknown>;
  return (
    Array.isArray(kandidat.transaktionen) &&
    Array.isArray(kandidat.kategorien) &&
    Array.isArray(kandidat.budgets) &&
    typeof kandidat.einstellungen === "object" &&
    kandidat.einstellungen !== null
  );
}

/** Liest, migriert und validiert den gespeicherten Zustand. Läuft nur im Browser. */
export function ladeZustand(): EbbeState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let geparst: any = JSON.parse(raw);
    let version: number = geparst?.einstellungen?.schemaVersion ?? 0;
    while (version < AKTUELLE_SCHEMA_VERSION && MIGRATIONEN[version]) {
      geparst = MIGRATIONEN[version](geparst);
      version += 1;
    }

    return validiereZustand(geparst) ? geparst : null;
  } catch {
    return null;
  }
}

export function speichereZustand(zustand: EbbeState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(zustand));
}
