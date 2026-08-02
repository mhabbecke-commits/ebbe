"use client";

import { Suspense } from "react";
import { useEbbe } from "@/context/EbbeContext";
import { useAktiverMonat } from "@/lib/useAktiverMonat";
import { MonatsSwitcher } from "@/components/monat/MonatsSwitcher";
import { KategorieDonut } from "@/components/auswertung/KategorieDonut";
import { EinnahmenAusgabenBalken } from "@/components/auswertung/EinnahmenAusgabenBalken";
import { KategorieVerlauf } from "@/components/auswertung/KategorieVerlauf";
import { VergleichsTabelle } from "@/components/auswertung/VergleichsTabelle";

function LadeSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-card bg-card motion-reduce:animate-none" aria-hidden="true" />
  );
}

function AuswertungInhalt() {
  const { zustand, hydriert } = useEbbe();
  const { jahr, monat } = useAktiverMonat();

  if (!hydriert) {
    return <LadeSkeleton />;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold text-petrol">Auswertung</h1>
        <MonatsSwitcher />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-card bg-card p-5">
          <h2 className="font-display text-lg font-semibold text-petrol">Ausgaben nach Kategorie</h2>
          <div className="mt-3">
            <KategorieDonut
              transaktionen={zustand.transaktionen}
              kategorien={zustand.kategorien}
              jahr={jahr}
              monat={monat}
            />
          </div>
        </div>
        <div className="rounded-card bg-card p-5">
          <h2 className="font-display text-lg font-semibold text-petrol">
            Einnahmen &amp; Ausgaben, letzte 12 Monate
          </h2>
          <div className="mt-3">
            <EinnahmenAusgabenBalken transaktionen={zustand.transaktionen} jahr={jahr} monat={monat} />
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-card bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-petrol">Kategorieverlauf, letzte 12 Monate</h2>
        <div className="mt-3">
          <KategorieVerlauf
            transaktionen={zustand.transaktionen}
            kategorien={zustand.kategorien}
            jahr={jahr}
            monat={monat}
          />
        </div>
      </div>

      <div className="mt-4 rounded-card bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-petrol">Vormonat vs. aktueller Monat</h2>
        <div className="mt-3">
          <VergleichsTabelle
            transaktionen={zustand.transaktionen}
            kategorien={zustand.kategorien}
            jahr={jahr}
            monat={monat}
          />
        </div>
      </div>
    </div>
  );
}

export default function AuswertungSeite() {
  return (
    <Suspense fallback={<LadeSkeleton />}>
      <AuswertungInhalt />
    </Suspense>
  );
}
