"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useEbbe } from "@/context/EbbeContext";
import { Button } from "@/components/ui/Button";
import { TransaktionsListe } from "@/components/transaktionen/TransaktionsListe";
import {
  TransaktionsFilter,
  LEERER_TRANSAKTIONS_FILTER,
  type TransaktionsFilterWert,
} from "@/components/transaktionen/TransaktionsFilter";
import { TransaktionsDialog } from "@/components/transaktionen/TransaktionsDialog";
import type { Transaktion } from "@/lib/types";

export default function TransaktionenSeite() {
  const { zustand, dispatch, hydriert } = useEbbe();
  const [filter, setFilter] = useState<TransaktionsFilterWert>(LEERER_TRANSAKTIONS_FILTER);
  const [dialogOffen, setDialogOffen] = useState(false);
  const [bearbeiteteTransaktion, setBearbeiteteTransaktion] = useState<Transaktion | undefined>(
    undefined,
  );

  const gefiltert = useMemo(() => {
    const sucheKlein = filter.suche.trim().toLowerCase();
    return zustand.transaktionen
      .filter((t) => (filter.von ? t.datum.slice(0, 10) >= filter.von : true))
      .filter((t) => (filter.bis ? t.datum.slice(0, 10) <= filter.bis : true))
      .filter((t) => (filter.kategorieId ? t.kategorieId === filter.kategorieId : true))
      .filter((t) => (filter.typ === "alle" ? true : t.typ === filter.typ))
      .filter((t) => (sucheKlein === "" ? true : t.beschreibung.toLowerCase().includes(sucheKlein)))
      .sort((a, b) => b.datum.localeCompare(a.datum));
  }, [zustand.transaktionen, filter]);

  function neueBuchungOeffnen() {
    setBearbeiteteTransaktion(undefined);
    setDialogOffen(true);
  }

  function bearbeitenOeffnen(transaktion: Transaktion) {
    setBearbeiteteTransaktion(transaktion);
    setDialogOffen(true);
  }

  function loeschen(transaktion: Transaktion) {
    dispatch({ type: "TRANSAKTION_LOESCHEN", payload: { id: transaktion.id } });
  }

  if (!hydriert) {
    return (
      <div
        className="h-64 animate-pulse rounded-card bg-card motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold text-petrol">Transaktionen</h1>
        <Button variante="primary" onClick={neueBuchungOeffnen}>
          <Plus size={16} aria-hidden="true" />
          Buchung anlegen
        </Button>
      </div>

      <div className="mt-6 rounded-card bg-card p-4">
        <TransaktionsFilter wert={filter} onChange={setFilter} kategorien={zustand.kategorien} />
      </div>

      <div className="mt-4 rounded-card bg-card px-4">
        <TransaktionsListe
          transaktionen={gefiltert}
          kategorien={zustand.kategorien}
          onBearbeiten={bearbeitenOeffnen}
          onLoeschen={loeschen}
        />
      </div>

      <TransaktionsDialog
        open={dialogOffen}
        onClose={() => setDialogOffen(false)}
        transaktion={bearbeiteteTransaktion}
      />
    </div>
  );
}
