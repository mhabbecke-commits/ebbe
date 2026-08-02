export type TransaktionsTyp = "einnahme" | "ausgabe";

/** Beträge sind immer positive Integer-Cent-Werte; das Vorzeichen ergibt sich aus `typ`. */
export interface Transaktion {
  id: string;
  datum: string;
  betrag: number;
  typ: TransaktionsTyp;
  kategorieId: string;
  beschreibung: string;
  notiz?: string;
}

export interface Kategorie {
  id: string;
  name: string;
  farbe: string;
  typ: TransaktionsTyp;
  istStandard: boolean;
}

export interface Budget {
  kategorieId: string;
  monatsbetrag: number;
}

export interface Einstellungen {
  waehrung: "EUR";
  wochenstart: number;
  schemaVersion: number;
}

export interface EbbeState {
  transaktionen: Transaktion[];
  kategorien: Kategorie[];
  budgets: Budget[];
  einstellungen: Einstellungen;
}
