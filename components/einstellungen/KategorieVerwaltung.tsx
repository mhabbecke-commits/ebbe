"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useEbbe } from "@/context/EbbeContext";
import { Button } from "@/components/ui/Button";
import { BestaetigungsDialog } from "@/components/ui/BestaetigungsDialog";
import { erzeugeId } from "@/lib/id";
import { DEFAULT_KATEGORIE_FARBEN } from "@/lib/farben";
import type { Kategorie, TransaktionsTyp } from "@/lib/types";

interface KategorieZeileProps {
  kategorie: Kategorie;
  onUmbenennen: (name: string) => void;
  onFarbeAendern: (farbe: string) => void;
  onLoeschenAnfragen: () => void;
}

function KategorieZeile({ kategorie, onUmbenennen, onFarbeAendern, onLoeschenAnfragen }: KategorieZeileProps) {
  const [name, setName] = useState(kategorie.name);

  function handleBlur() {
    const bereinigt = name.trim();
    if (bereinigt && bereinigt !== kategorie.name) {
      onUmbenennen(bereinigt);
    } else {
      setName(kategorie.name);
    }
  }

  return (
    <div className="flex items-center gap-3 py-2">
      <label className="sr-only" htmlFor={`farbe-${kategorie.id}`}>
        Farbe für {kategorie.name}
      </label>
      <input
        id={`farbe-${kategorie.id}`}
        type="color"
        value={kategorie.farbe}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onFarbeAendern(event.target.value)}
        className="h-8 w-8 shrink-0 cursor-pointer rounded-control border border-petrol/20 bg-transparent p-0.5"
      />
      <input
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        onBlur={handleBlur}
        aria-label={`Name der Kategorie ${kategorie.name}`}
        className="flex-1 rounded-control border border-petrol/20 bg-card px-3 py-1.5 text-sm text-petrol"
      />
      <button
        type="button"
        onClick={onLoeschenAnfragen}
        aria-label={`Kategorie ${kategorie.name} löschen`}
        className="rounded-control p-1.5 text-slate hover:bg-rust/10 hover:text-rust"
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function KategorieVerwaltung() {
  const { zustand, dispatch } = useEbbe();
  const [neuerName, setNeuerName] = useState("");
  const [neuerTyp, setNeuerTyp] = useState<TransaktionsTyp>("ausgabe");
  const [loeschKandidat, setLoeschKandidat] = useState<Kategorie | null>(null);

  const anzahlProKategorie = new Map<string, number>();
  for (const t of zustand.transaktionen) {
    anzahlProKategorie.set(t.kategorieId, (anzahlProKategorie.get(t.kategorieId) ?? 0) + 1);
  }

  const ausgabenKategorien = zustand.kategorien.filter((k) => k.typ === "ausgabe");
  const einnahmenKategorien = zustand.kategorien.filter((k) => k.typ === "einnahme");

  function hinzufuegen(event: FormEvent) {
    event.preventDefault();
    const name = neuerName.trim();
    if (!name) return;
    const farbe = DEFAULT_KATEGORIE_FARBEN[zustand.kategorien.length % DEFAULT_KATEGORIE_FARBEN.length];
    dispatch({
      type: "KATEGORIE_HINZUFUEGEN",
      payload: { id: erzeugeId(), name, farbe, typ: neuerTyp, istStandard: false },
    });
    setNeuerName("");
  }

  function liste(kategorien: Kategorie[]) {
    if (kategorien.length === 0) {
      return <p className="py-2 text-sm text-slate">Keine Kategorien.</p>;
    }
    return (
      <div className="divide-y divide-petrol/5">
        {kategorien.map((kategorie) => (
          <KategorieZeile
            key={kategorie.id}
            kategorie={kategorie}
            onUmbenennen={(name) =>
              dispatch({ type: "KATEGORIE_AKTUALISIEREN", payload: { ...kategorie, name } })
            }
            onFarbeAendern={(farbe) =>
              dispatch({ type: "KATEGORIE_AKTUALISIEREN", payload: { ...kategorie, farbe } })
            }
            onLoeschenAnfragen={() => setLoeschKandidat(kategorie)}
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div>
        <h3 className="text-sm font-semibold text-slate">Ausgabenkategorien</h3>
        {liste(ausgabenKategorien)}
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-slate">Einnahmenkategorien</h3>
        {liste(einnahmenKategorien)}
      </div>

      <form onSubmit={hinzufuegen} className="mt-6 flex flex-wrap items-end gap-2">
        <div className="min-w-[10rem] flex-1">
          <label htmlFor="neue-kategorie-name" className="mb-1 block text-xs font-medium text-slate">
            Neue Kategorie
          </label>
          <input
            id="neue-kategorie-name"
            type="text"
            value={neuerName}
            onChange={(event) => setNeuerName(event.target.value)}
            placeholder="Name"
            className="w-full rounded-control border border-petrol/20 bg-card px-3 py-2 text-sm text-petrol"
          />
        </div>
        <select
          value={neuerTyp}
          onChange={(event) => setNeuerTyp(event.target.value as TransaktionsTyp)}
          aria-label="Typ der neuen Kategorie"
          className="rounded-control border border-petrol/20 bg-card px-3 py-2 text-sm text-petrol"
        >
          <option value="ausgabe">Ausgabe</option>
          <option value="einnahme">Einnahme</option>
        </select>
        <Button type="submit" variante="secondary">
          <Plus size={16} aria-hidden="true" />
          Hinzufügen
        </Button>
      </form>

      <BestaetigungsDialog
        open={loeschKandidat !== null}
        onClose={() => setLoeschKandidat(null)}
        onBestaetigen={() => {
          if (loeschKandidat) {
            dispatch({ type: "KATEGORIE_LOESCHEN", payload: { id: loeschKandidat.id } });
          }
        }}
        titel={`Kategorie „${loeschKandidat?.name ?? ""}" löschen`}
        beschreibung={
          loeschKandidat
            ? `${anzahlProKategorie.get(loeschKandidat.id) ?? 0} Transaktion(en) sind dieser Kategorie zugeordnet und werden mitgelöscht. Dies kann nicht rückgängig gemacht werden.`
            : ""
        }
        bestaetigenLabel="Löschen"
        gefahr
      />
    </div>
  );
}
