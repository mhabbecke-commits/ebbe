"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BestaetigungsDialog } from "@/components/ui/BestaetigungsDialog";
import { useEbbe } from "@/context/EbbeContext";
import { erzeugeDemoDaten } from "@/lib/demoDaten";

export function GefahrenZone() {
  const { dispatch } = useEbbe();
  const [demoOffen, setDemoOffen] = useState(false);
  const [loeschenOffen, setLoeschenOffen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-petrol/10 p-4">
        <div>
          <p className="text-sm font-medium text-petrol">Demo-Daten laden</p>
          <p className="text-sm text-slate">
            Ersetzt den aktuellen Datenbestand durch Beispieldaten über mehrere Monate.
          </p>
        </div>
        <Button type="button" variante="secondary" onClick={() => setDemoOffen(true)}>
          Demo-Daten laden
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-rust/20 p-4">
        <div>
          <p className="text-sm font-medium text-petrol">Alle Daten löschen</p>
          <p className="text-sm text-slate">
            Entfernt alle Transaktionen, Kategorien, Budgets und Einstellungen unwiderruflich.
          </p>
        </div>
        <Button type="button" variante="gefahr" onClick={() => setLoeschenOffen(true)}>
          Alle Daten löschen
        </Button>
      </div>

      <BestaetigungsDialog
        open={demoOffen}
        onClose={() => setDemoOffen(false)}
        onBestaetigen={() => dispatch({ type: "DEMO_DATEN_LADEN", payload: erzeugeDemoDaten() })}
        titel="Demo-Daten laden"
        beschreibung="Der aktuelle Datenbestand wird durch Beispieldaten ersetzt. Bestehende Buchungen, Kategorien und Budgets gehen verloren."
        bestaetigenLabel="Demo-Daten laden"
        gefahr
      />

      <BestaetigungsDialog
        open={loeschenOffen}
        onClose={() => setLoeschenOffen(false)}
        onBestaetigen={() => dispatch({ type: "ALLE_DATEN_LOESCHEN" })}
        titel="Alle Daten löschen"
        beschreibung="Alle Transaktionen, Kategorien und Budgets werden unwiderruflich gelöscht."
        bestaetigenLabel="Endgültig löschen"
        gefahr
      />
    </div>
  );
}
