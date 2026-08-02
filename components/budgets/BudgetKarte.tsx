"use client";

import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Tidenband } from "@/components/tidenband/Tidenband";
import { Betragsfeld } from "@/components/ui/Betragsfeld";
import { useEbbe } from "@/context/EbbeContext";
import { formatiereCents, summiereCents } from "@/lib/geld";
import { istInMonat } from "@/lib/monat";
import { berechneElapsedRatio } from "@/lib/tidenband";
import type { Kategorie } from "@/lib/types";

interface BudgetKarteProps {
  kategorie: Kategorie;
  jahr: number;
  monat: number;
  monatsbetrag: number | null;
}

export function BudgetKarte({ kategorie, jahr, monat, monatsbetrag }: BudgetKarteProps) {
  const { zustand, dispatch } = useEbbe();
  const [bearbeiten, setBearbeiten] = useState(false);
  const [entwurf, setEntwurf] = useState<number | null>(monatsbetrag);

  const verbrauchtCents = summiereCents(
    zustand.transaktionen
      .filter(
        (t) => t.kategorieId === kategorie.id && t.typ === "ausgabe" && istInMonat(t.datum, jahr, monat),
      )
      .map((t) => t.betrag),
  );

  const elapsedRatio = berechneElapsedRatio(jahr, monat, new Date());
  const hochrechnung = elapsedRatio > 0 ? Math.round(verbrauchtCents / elapsedRatio) : verbrauchtCents;
  const budget = monatsbetrag ?? 0;
  const rest = budget - verbrauchtCents;

  function bearbeitenOeffnen() {
    setEntwurf(monatsbetrag);
    setBearbeiten(true);
  }

  function speichern() {
    if (entwurf !== null && entwurf > 0) {
      dispatch({
        type: "BUDGET_SETZEN",
        payload: { kategorieId: kategorie.id, monatsbetrag: entwurf },
      });
    }
    setBearbeiten(false);
  }

  return (
    <div className="overflow-hidden rounded-card bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: kategorie.farbe }}
            aria-hidden="true"
          />
          <h3 className="font-medium text-petrol">{kategorie.name}</h3>
        </div>
        {!bearbeiten && monatsbetrag !== null && (
          <button
            type="button"
            onClick={bearbeitenOeffnen}
            aria-label={`Budget für ${kategorie.name} bearbeiten`}
            className="rounded-control p-1.5 text-slate hover:bg-offwhite hover:text-petrol"
          >
            <Pencil size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="mt-1 font-mono text-sm tabular-nums text-slate">
        Verbraucht: {formatiereCents(verbrauchtCents)}
      </p>

      {bearbeiten ? (
        <div className="mt-3 flex items-center gap-2">
          <Betragsfeld
            wertCents={entwurf}
            onWertChange={setEntwurf}
            aria-label={`Monatsbudget für ${kategorie.name}`}
            autoFocus
          />
          <button
            type="button"
            onClick={speichern}
            aria-label="Budget speichern"
            className="rounded-control p-1.5 text-petrol hover:bg-offwhite"
          >
            <Check size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setBearbeiten(false)}
            aria-label="Bearbeiten abbrechen"
            className="rounded-control p-1.5 text-slate hover:bg-offwhite"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      ) : monatsbetrag === null ? (
        <button
          type="button"
          onClick={bearbeitenOeffnen}
          className="mt-3 text-sm font-medium text-petrol underline decoration-petrol/40 underline-offset-2 hover:decoration-petrol"
        >
          Budget festlegen
        </button>
      ) : (
        <>
          <div className="mt-3">
            <Tidenband budgetCents={budget} verbrauchtCents={verbrauchtCents} jahr={jahr} monat={monat} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="text-xs text-slate">Rest</dt>
              <dd className={rest < 0 ? "text-rust" : "text-petrol"}>{formatiereCents(rest)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate">Hochrechnung</dt>
              <dd className={hochrechnung > budget ? "text-rust" : "text-petrol"}>
                {formatiereCents(hochrechnung)}
              </dd>
            </div>
          </dl>
        </>
      )}
    </div>
  );
}
