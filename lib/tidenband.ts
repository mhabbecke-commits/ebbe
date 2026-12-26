export function tageImMonat(jahr: number, monat: number): number {
  return new Date(jahr, monat, 0).getDate();
}

export interface TidenbandEingabe {
  budgetCents: number;
  verbrauchtCents: number;
  jahr: number;
  monat: number;
  heute: Date;
}

export interface TidenbandErgebnis {
  wasserstandPercent: number;
  ueberschussPercent: number;
  markerPercent: number;
  verbrauchRatio: number;
  istUeberschritten: boolean;
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

/** Anteil des betrachteten Monats, der zu `heute` bereits verstrichen ist (0..1). */
export function berechneElapsedRatio(jahr: number, monat: number, heute: Date): number {
  const heuteJahrMonat = heute.getFullYear() * 12 + heute.getMonth();
  const betrachtetJahrMonat = jahr * 12 + (monat - 1);

  if (betrachtetJahrMonat < heuteJahrMonat) return 1;
  if (betrachtetJahrMonat > heuteJahrMonat) return 0;
  return heute.getDate() / tageImMonat(jahr, monat);
}

export function berechneTidenband({
  budgetCents,
  verbrauchtCents,
  jahr,
  monat,
  heute,
}: TidenbandEingabe): TidenbandErgebnis {
  const verbrauchRatio = budgetCents > 0 ? verbrauchtCents / budgetCents : 0;
  const istUeberschritten = verbrauchRatio > 1;

  const wasserstandPercent = clamp01(1 - verbrauchRatio) * 100;
  const ueberschussPercent = istUeberschritten ? clamp01(verbrauchRatio - 1) * 100 : 0;
  // Der Wasserstand zeigt den Rest, also markiert auch die Planlinie den Rest, der bei
  // gleichmäßigem Verbrauch heute noch übrig wäre.
  const markerPercent = clamp01(1 - berechneElapsedRatio(jahr, monat, heute)) * 100;

  return { wasserstandPercent, ueberschussPercent, markerPercent, verbrauchRatio, istUeberschritten };
}
