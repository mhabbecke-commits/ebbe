"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { useEbbe } from "@/context/EbbeContext";
import { exportiereCSV, exportiereJSON, parseImportJSON } from "@/lib/export";

export function DatenExportImport() {
  const { zustand, dispatch } = useEbbe();
  const dateiInputRef = useRef<HTMLInputElement>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [erfolg, setErfolg] = useState<string | null>(null);

  async function importDatei(event: ChangeEvent<HTMLInputElement>) {
    const datei = event.target.files?.[0];
    event.target.value = "";
    if (!datei) return;

    setFehler(null);
    setErfolg(null);

    const text = await datei.text();
    const geparst = parseImportJSON(text);
    if (!geparst) {
      setFehler("Die Datei konnte nicht gelesen werden. Ist es eine gültige Ebbe-Exportdatei?");
      return;
    }

    dispatch({ type: "DATEN_IMPORTIEREN", payload: geparst });
    setErfolg("Daten erfolgreich importiert.");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variante="secondary" onClick={() => exportiereJSON(zustand)}>
          Als JSON exportieren
        </Button>
        <Button
          type="button"
          variante="secondary"
          onClick={() => exportiereCSV(zustand.transaktionen, zustand.kategorien)}
        >
          Transaktionen als CSV exportieren
        </Button>
        <Button type="button" variante="secondary" onClick={() => dateiInputRef.current?.click()}>
          Aus JSON importieren
        </Button>
        <input
          ref={dateiInputRef}
          type="file"
          accept="application/json"
          onChange={importDatei}
          className="hidden"
        />
      </div>
      {fehler && (
        <p role="alert" className="text-sm text-rust">
          {fehler}
        </p>
      )}
      {erfolg && (
        <p role="status" className="text-sm text-green">
          {erfolg}
        </p>
      )}
    </div>
  );
}
