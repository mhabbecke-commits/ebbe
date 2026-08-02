"use client";

import type { Kategorie, TransaktionsTyp } from "@/lib/types";

export interface TransaktionsFilterWert {
  von: string;
  bis: string;
  kategorieId: string;
  typ: TransaktionsTyp | "alle";
  suche: string;
}

export const LEERER_TRANSAKTIONS_FILTER: TransaktionsFilterWert = {
  von: "",
  bis: "",
  kategorieId: "",
  typ: "alle",
  suche: "",
};

interface TransaktionsFilterProps {
  wert: TransaktionsFilterWert;
  onChange: (wert: TransaktionsFilterWert) => void;
  kategorien: Kategorie[];
}

export function TransaktionsFilter({ wert, onChange, kategorien }: TransaktionsFilterProps) {
  function aktualisieren<K extends keyof TransaktionsFilterWert>(
    feld: K,
    wertNeu: TransaktionsFilterWert[K],
  ) {
    onChange({ ...wert, [feld]: wertNeu });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
      <div>
        <label htmlFor="filter-von" className="mb-1 block text-xs font-medium text-slate">
          Von
        </label>
        <input
          id="filter-von"
          type="date"
          value={wert.von}
          onChange={(event) => aktualisieren("von", event.target.value)}
          className="w-full rounded-control border border-petrol/20 bg-card px-2 py-1.5 text-sm text-petrol"
        />
      </div>
      <div>
        <label htmlFor="filter-bis" className="mb-1 block text-xs font-medium text-slate">
          Bis
        </label>
        <input
          id="filter-bis"
          type="date"
          value={wert.bis}
          onChange={(event) => aktualisieren("bis", event.target.value)}
          className="w-full rounded-control border border-petrol/20 bg-card px-2 py-1.5 text-sm text-petrol"
        />
      </div>
      <div>
        <label htmlFor="filter-kategorie" className="mb-1 block text-xs font-medium text-slate">
          Kategorie
        </label>
        <select
          id="filter-kategorie"
          value={wert.kategorieId}
          onChange={(event) => aktualisieren("kategorieId", event.target.value)}
          className="w-full rounded-control border border-petrol/20 bg-card px-2 py-1.5 text-sm text-petrol"
        >
          <option value="">Alle</option>
          {kategorien.map((kategorie) => (
            <option key={kategorie.id} value={kategorie.id}>
              {kategorie.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filter-typ" className="mb-1 block text-xs font-medium text-slate">
          Typ
        </label>
        <select
          id="filter-typ"
          value={wert.typ}
          onChange={(event) =>
            aktualisieren("typ", event.target.value as TransaktionsFilterWert["typ"])
          }
          className="w-full rounded-control border border-petrol/20 bg-card px-2 py-1.5 text-sm text-petrol"
        >
          <option value="alle">Alle</option>
          <option value="einnahme">Einnahme</option>
          <option value="ausgabe">Ausgabe</option>
        </select>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <label htmlFor="filter-suche" className="mb-1 block text-xs font-medium text-slate">
          Suche
        </label>
        <input
          id="filter-suche"
          type="search"
          value={wert.suche}
          onChange={(event) => aktualisieren("suche", event.target.value)}
          placeholder="Beschreibung…"
          className="w-full rounded-control border border-petrol/20 bg-card px-2 py-1.5 text-sm text-petrol"
        />
      </div>
    </div>
  );
}
