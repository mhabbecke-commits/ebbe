const KEY = "ebbe.letzteKategorie.v1";

/** UI-Komfortfeature (zuletzt genutzte Kategorie vorbelegen) — kein Domänendatum, daher eigener Key statt Teil von ebbe.v1. */
export function ladeLetzteKategorie(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function speichereLetzteKategorie(kategorieId: string): void {
  try {
    window.localStorage.setItem(KEY, kategorieId);
  } catch {
    // UI-Komfortfeature, kein kritischer Pfad
  }
}
