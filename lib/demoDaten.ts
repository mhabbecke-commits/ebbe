import type { Budget, EbbeState, Transaktion } from "./types";
import { STANDARD_KATEGORIEN } from "./standardKategorien";
import { erzeugeId } from "./id";
import { AKTUELLE_SCHEMA_VERSION } from "./storage";

/** Deterministischer PRNG, damit Demo-Daten reproduzierbar sind (manuelle QA, evtl. Tests). */
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tageImMonat(jahr: number, monat: number): number {
  return new Date(jahr, monat, 0).getDate();
}

function isoDatum(jahr: number, monat: number, tag: number): string {
  const mm = String(monat).padStart(2, "0");
  const dd = String(Math.min(Math.max(tag, 1), tageImMonat(jahr, monat))).padStart(2, "0");
  return `${jahr}-${mm}-${dd}T12:00:00`;
}

function letzteMonate(anzahl: number): { jahr: number; monat: number }[] {
  const heute = new Date();
  const ergebnis: { jahr: number; monat: number }[] = [];
  for (let i = anzahl - 1; i >= 0; i--) {
    const datum = new Date(heute.getFullYear(), heute.getMonth() - i, 1);
    ergebnis.push({ jahr: datum.getFullYear(), monat: datum.getMonth() + 1 });
  }
  return ergebnis;
}

interface KategorieProfil {
  id: string;
  minAnzahl: number;
  maxAnzahl: number;
  minBetrag: number;
  maxBetrag: number;
  fixerTag?: number;
  beschreibungen: string[];
}

const AUSGABEN_PROFILE: KategorieProfil[] = [
  { id: "kat-wohnen", minAnzahl: 1, maxAnzahl: 1, minBetrag: 85000, maxBetrag: 95000, fixerTag: 3, beschreibungen: ["Miete"] },
  { id: "kat-lebensmittel", minAnzahl: 8, maxAnzahl: 12, minBetrag: 800, maxBetrag: 6500, beschreibungen: ["Wocheneinkauf", "Supermarkt", "Bäckerei", "Getränkemarkt", "Markt"] },
  { id: "kat-mobilitaet", minAnzahl: 2, maxAnzahl: 4, minBetrag: 1200, maxBetrag: 9000, beschreibungen: ["Tanken", "Monatsticket", "Werkstatt"] },
  { id: "kat-gesundheit", minAnzahl: 0, maxAnzahl: 2, minBetrag: 900, maxBetrag: 12000, beschreibungen: ["Apotheke", "Arztpraxis"] },
  { id: "kat-freizeit", minAnzahl: 1, maxAnzahl: 5, minBetrag: 500, maxBetrag: 8000, beschreibungen: ["Kino", "Restaurant", "Konzert", "Café"] },
  { id: "kat-abos", minAnzahl: 2, maxAnzahl: 3, minBetrag: 699, maxBetrag: 1999, fixerTag: 15, beschreibungen: ["Streaming-Abo", "Fitnessstudio", "Zeitschrift"] },
  { id: "kat-kleidung", minAnzahl: 0, maxAnzahl: 2, minBetrag: 1500, maxBetrag: 12000, beschreibungen: ["Kleidung"] },
  { id: "kat-sonstiges", minAnzahl: 0, maxAnzahl: 3, minBetrag: 300, maxBetrag: 5000, beschreibungen: ["Sonstige Ausgabe", "Drogerie"] },
];

const BUDGET_ZIELE: Record<string, number> = {
  "kat-wohnen": 95000,
  "kat-lebensmittel": 45000,
  "kat-mobilitaet": 20000,
  "kat-gesundheit": 8000,
  "kat-freizeit": 15000,
  "kat-abos": 4500,
  "kat-kleidung": 6000,
  "kat-sonstiges": 5000,
};

/** Kategorien, die im jüngsten (aktuellen) Monat absichtlich über Budget gedrückt werden. */
const UEBERSCHREITUNGS_KATEGORIEN = new Set(["kat-lebensmittel", "kat-freizeit"]);

export function erzeugeDemoDaten(optionen?: { monate?: number; seed?: number }): EbbeState {
  const monate = optionen?.monate ?? 6;
  const zufall = mulberry32(optionen?.seed ?? 1337);
  const zufallZwischen = (min: number, max: number) => Math.round(min + zufall() * (max - min));
  const zufallAus = <T,>(liste: T[]): T => liste[Math.floor(zufall() * liste.length)];

  const transaktionen: Transaktion[] = [];
  const monatsListe = letzteMonate(monate);

  monatsListe.forEach(({ jahr, monat }, index) => {
    const istJuengsterMonat = index === monatsListe.length - 1;

    transaktionen.push({
      id: erzeugeId(),
      datum: isoDatum(jahr, monat, 27),
      betrag: zufallZwischen(280000, 340000),
      typ: "einnahme",
      kategorieId: "kat-gehalt",
      beschreibung: "Gehalt",
    });

    if (zufall() < 0.25) {
      transaktionen.push({
        id: erzeugeId(),
        datum: isoDatum(jahr, monat, zufallZwischen(5, 20)),
        betrag: zufallZwischen(5000, 40000),
        typ: "einnahme",
        kategorieId: "kat-nebeneinkuenfte",
        beschreibung: "Nebeneinkünfte",
      });
    }

    if (zufall() < 0.15) {
      transaktionen.push({
        id: erzeugeId(),
        datum: isoDatum(jahr, monat, zufallZwischen(1, 28)),
        betrag: zufallZwischen(2000, 15000),
        typ: "einnahme",
        kategorieId: "kat-erstattungen",
        beschreibung: "Erstattung",
      });
    }

    AUSGABEN_PROFILE.forEach((profil) => {
      const anzahl = zufallZwischen(profil.minAnzahl, profil.maxAnzahl);
      const ueberschreitungsFaktor =
        istJuengsterMonat && UEBERSCHREITUNGS_KATEGORIEN.has(profil.id) ? 1.35 : 1;

      for (let i = 0; i < anzahl; i++) {
        const tag = profil.fixerTag ?? zufallZwischen(1, tageImMonat(jahr, monat));
        const betrag = Math.round(zufallZwischen(profil.minBetrag, profil.maxBetrag) * ueberschreitungsFaktor);
        transaktionen.push({
          id: erzeugeId(),
          datum: isoDatum(jahr, monat, tag),
          betrag,
          typ: "ausgabe",
          kategorieId: profil.id,
          beschreibung: zufallAus(profil.beschreibungen),
        });
      }
    });
  });

  transaktionen.sort((a, b) => a.datum.localeCompare(b.datum));

  const budgets: Budget[] = Object.entries(BUDGET_ZIELE).map(([kategorieId, monatsbetrag]) => ({
    kategorieId,
    monatsbetrag,
  }));

  return {
    transaktionen,
    kategorien: STANDARD_KATEGORIEN,
    budgets,
    einstellungen: { waehrung: "EUR", wochenstart: 1, schemaVersion: AKTUELLE_SCHEMA_VERSION },
  };
}
