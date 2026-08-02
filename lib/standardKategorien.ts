import type { Kategorie } from "./types";
import { DEFAULT_KATEGORIE_FARBEN } from "./farben";

/**
 * Feste, stabile IDs (nicht zufällig) — Voraussetzung für einen deterministischen
 * Erstzustand und damit hydration-sicheres Rendering (Server- und Client-HTML
 * müssen beim ersten Render byte-identisch sein).
 */
export const STANDARD_KATEGORIEN: Kategorie[] = [
  { id: "kat-wohnen", name: "Wohnen", farbe: DEFAULT_KATEGORIE_FARBEN[0], typ: "ausgabe", istStandard: true },
  { id: "kat-lebensmittel", name: "Lebensmittel", farbe: DEFAULT_KATEGORIE_FARBEN[1], typ: "ausgabe", istStandard: true },
  { id: "kat-mobilitaet", name: "Mobilität", farbe: DEFAULT_KATEGORIE_FARBEN[2], typ: "ausgabe", istStandard: true },
  { id: "kat-gesundheit", name: "Gesundheit", farbe: DEFAULT_KATEGORIE_FARBEN[3], typ: "ausgabe", istStandard: true },
  { id: "kat-freizeit", name: "Freizeit", farbe: DEFAULT_KATEGORIE_FARBEN[4], typ: "ausgabe", istStandard: true },
  { id: "kat-abos", name: "Abos", farbe: DEFAULT_KATEGORIE_FARBEN[5], typ: "ausgabe", istStandard: true },
  { id: "kat-kleidung", name: "Kleidung", farbe: DEFAULT_KATEGORIE_FARBEN[6], typ: "ausgabe", istStandard: true },
  { id: "kat-sonstiges", name: "Sonstiges", farbe: DEFAULT_KATEGORIE_FARBEN[7], typ: "ausgabe", istStandard: true },
  { id: "kat-gehalt", name: "Gehalt", farbe: "#2E7D5B", typ: "einnahme", istStandard: true },
  { id: "kat-nebeneinkuenfte", name: "Nebeneinkünfte", farbe: "#2E7D5B", typ: "einnahme", istStandard: true },
  { id: "kat-erstattungen", name: "Erstattungen", farbe: "#2E7D5B", typ: "einnahme", istStandard: true },
];
