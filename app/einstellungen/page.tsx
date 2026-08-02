"use client";

import { useEbbe } from "@/context/EbbeContext";
import { KategorieVerwaltung } from "@/components/einstellungen/KategorieVerwaltung";
import { DatenExportImport } from "@/components/einstellungen/DatenExportImport";
import { GefahrenZone } from "@/components/einstellungen/GefahrenZone";

const WOCHENTAGE = [
  { wert: 0, label: "Sonntag" },
  { wert: 1, label: "Montag" },
];

export default function EinstellungenSeite() {
  const { zustand, dispatch, hydriert } = useEbbe();

  if (!hydriert) {
    return (
      <div className="h-64 animate-pulse rounded-card bg-card motion-reduce:animate-none" aria-hidden="true" />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-semibold text-petrol">Einstellungen</h1>

      <section className="rounded-card bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-petrol">Kategorien</h2>
        <div className="mt-4">
          <KategorieVerwaltung />
        </div>
      </section>

      <section className="rounded-card bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-petrol">Allgemein</h2>
        <div className="mt-4 flex flex-wrap gap-8">
          <div>
            <p className="mb-1 text-sm font-medium text-slate">Währung</p>
            <p className="font-mono text-sm text-petrol">{zustand.einstellungen.waehrung}</p>
          </div>
          <div>
            <label htmlFor="einstellung-wochenstart" className="mb-1 block text-sm font-medium text-slate">
              Start der Woche
            </label>
            <select
              id="einstellung-wochenstart"
              value={zustand.einstellungen.wochenstart}
              onChange={(event) =>
                dispatch({
                  type: "EINSTELLUNGEN_AKTUALISIEREN",
                  payload: { wochenstart: Number(event.target.value) },
                })
              }
              className="rounded-control border border-petrol/20 bg-card px-3 py-2 text-sm text-petrol"
            >
              {WOCHENTAGE.map((tag) => (
                <option key={tag.wert} value={tag.wert}>
                  {tag.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-card bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-petrol">Daten</h2>
        <div className="mt-4">
          <DatenExportImport />
        </div>
      </section>

      <section className="rounded-card bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-petrol">Gefahrenzone</h2>
        <div className="mt-4">
          <GefahrenZone />
        </div>
      </section>
    </div>
  );
}
