"use client";

import { Suspense } from "react";
import { useEbbe } from "@/context/EbbeContext";
import { useAktiverMonat } from "@/lib/useAktiverMonat";
import { MonatsSwitcher } from "@/components/monat/MonatsSwitcher";
import { BudgetKarte } from "@/components/budgets/BudgetKarte";

function LadeSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-card bg-card motion-reduce:animate-none" aria-hidden="true" />
  );
}

function BudgetsInhalt() {
  const { zustand, hydriert } = useEbbe();
  const { jahr, monat } = useAktiverMonat();

  if (!hydriert) {
    return <LadeSkeleton />;
  }

  const ausgabenKategorien = zustand.kategorien.filter((k) => k.typ === "ausgabe");
  const budgetNachKategorie = new Map(zustand.budgets.map((b) => [b.kategorieId, b.monatsbetrag]));

  const mitBudget = ausgabenKategorien.filter((k) => budgetNachKategorie.has(k.id));
  const ohneBudget = ausgabenKategorien.filter((k) => !budgetNachKategorie.has(k.id));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold text-petrol">Budgets</h1>
        <MonatsSwitcher />
      </div>

      {mitBudget.length === 0 && ohneBudget.length === 0 ? (
        <p className="mt-8 text-center text-slate">
          Noch keine Ausgabenkategorien vorhanden. In den Einstellungen anlegen.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mitBudget.map((kategorie) => (
            <BudgetKarte
              key={`${kategorie.id}-${jahr}-${monat}`}
              kategorie={kategorie}
              jahr={jahr}
              monat={monat}
              monatsbetrag={budgetNachKategorie.get(kategorie.id) ?? null}
            />
          ))}
        </div>
      )}

      {ohneBudget.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-xl font-semibold text-petrol">Ohne Budget</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ohneBudget.map((kategorie) => (
              <BudgetKarte
                key={`${kategorie.id}-${jahr}-${monat}`}
                kategorie={kategorie}
                jahr={jahr}
                monat={monat}
                monatsbetrag={null}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BudgetsSeite() {
  return (
    <Suspense fallback={<LadeSkeleton />}>
      <BudgetsInhalt />
    </Suspense>
  );
}
