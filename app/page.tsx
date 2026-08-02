"use client";

import { Suspense, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useEbbe } from "@/context/EbbeContext";
import { useAktiverMonat } from "@/lib/useAktiverMonat";
import { MonatsSwitcher } from "@/components/monat/MonatsSwitcher";
import { Tidenband } from "@/components/tidenband/Tidenband";
import { TransaktionsZeile } from "@/components/transaktionen/TransaktionsZeile";
import { TransaktionsDialog } from "@/components/transaktionen/TransaktionsDialog";
import { Button } from "@/components/ui/Button";
import { formatiereCents, summiereCents } from "@/lib/geld";
import { istInMonat } from "@/lib/monat";

function LadeSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-card bg-card motion-reduce:animate-none" aria-hidden="true" />
  );
}

function UebersichtInhalt() {
  const { zustand, hydriert } = useEbbe();
  const { jahr, monat } = useAktiverMonat();
  const [dialogOffen, setDialogOffen] = useState(false);

  const monatsTransaktionen = useMemo(
    () => zustand.transaktionen.filter((t) => istInMonat(t.datum, jahr, monat)),
    [zustand.transaktionen, jahr, monat],
  );

  const einnahmenCents = summiereCents(
    monatsTransaktionen.filter((t) => t.typ === "einnahme").map((t) => t.betrag),
  );
  const ausgabenCents = summiereCents(
    monatsTransaktionen.filter((t) => t.typ === "ausgabe").map((t) => t.betrag),
  );
  const saldoCents = einnahmenCents - ausgabenCents;
  const gesamtBudgetCents = summiereCents(zustand.budgets.map((b) => b.monatsbetrag));

  const kategorieNachId = new Map(zustand.kategorien.map((k) => [k.id, k]));

  const verbrauchNachKategorie = new Map<string, number>();
  for (const t of monatsTransaktionen) {
    if (t.typ !== "ausgabe") continue;
    verbrauchNachKategorie.set(t.kategorieId, (verbrauchNachKategorie.get(t.kategorieId) ?? 0) + t.betrag);
  }
  const topKategorien = Array.from(verbrauchNachKategorie.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const letzteTransaktionen = [...monatsTransaktionen]
    .sort((a, b) => b.datum.localeCompare(a.datum))
    .slice(0, 5);

  if (!hydriert) {
    return <LadeSkeleton />;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold text-petrol">Übersicht</h1>
        <MonatsSwitcher />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-card bg-card p-5">
          <p className="text-sm text-slate">Einnahmen</p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-green">
            + {formatiereCents(einnahmenCents)}
          </p>
        </div>
        <div className="rounded-card bg-card p-5">
          <p className="text-sm text-slate">Ausgaben</p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-rust">
            − {formatiereCents(ausgabenCents)}
          </p>
        </div>
        <div className="rounded-card bg-card p-5">
          <p className="text-sm text-slate">Saldo</p>
          <p className={`mt-1 font-mono text-2xl tabular-nums ${saldoCents >= 0 ? "text-green" : "text-rust"}`}>
            {saldoCents >= 0 ? "+" : "−"} {formatiereCents(Math.abs(saldoCents))}
          </p>
        </div>
      </div>

      {gesamtBudgetCents > 0 && (
        <div className="mt-4 overflow-hidden rounded-card bg-card p-5">
          <p className="mb-2 text-sm text-slate">Gesamtbudget</p>
          <Tidenband budgetCents={gesamtBudgetCents} verbrauchtCents={ausgabenCents} jahr={jahr} monat={monat} />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-card bg-card p-5">
          <h2 className="font-display text-lg font-semibold text-petrol">Höchster Verbrauch</h2>
          {topKategorien.length === 0 ? (
            <p className="mt-3 text-sm text-slate">
              Noch keine Ausgaben in diesem Monat. Erste Buchung anlegen.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-petrol/10">
              {topKategorien.map(([kategorieId, betrag]) => {
                const kategorie = kategorieNachId.get(kategorieId);
                return (
                  <li key={kategorieId} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: kategorie?.farbe ?? "#5C6B6A" }}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium text-petrol">
                        {kategorie?.name ?? "Unbekannt"}
                      </span>
                    </div>
                    <span className="font-mono text-sm tabular-nums text-rust">
                      {formatiereCents(betrag)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-card bg-card p-5">
          <h2 className="font-display text-lg font-semibold text-petrol">Letzte Buchungen</h2>
          {letzteTransaktionen.length === 0 ? (
            <p className="mt-3 text-sm text-slate">
              Noch keine Buchungen in diesem Monat. Erste Buchung anlegen.
            </p>
          ) : (
            <div className="mt-1 divide-y divide-petrol/5">
              {letzteTransaktionen.map((t) => (
                <TransaktionsZeile
                  key={t.id}
                  transaktion={t}
                  kategorie={kategorieNachId.get(t.kategorieId)}
                  kompakt
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Button
        variante="primary"
        onClick={() => setDialogOffen(true)}
        className="fixed bottom-20 right-4 z-30 shadow-lg md:bottom-8 md:right-8"
      >
        <Plus size={16} aria-hidden="true" />
        Buchung anlegen
      </Button>

      <TransaktionsDialog open={dialogOffen} onClose={() => setDialogOffen(false)} />
    </div>
  );
}

export default function UebersichtSeite() {
  return (
    <Suspense fallback={<LadeSkeleton />}>
      <UebersichtInhalt />
    </Suspense>
  );
}
