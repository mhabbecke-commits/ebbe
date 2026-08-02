"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { useEbbe } from "@/context/EbbeContext";
import { useAktiverMonat } from "@/lib/useAktiverMonat";
import { MonatsSwitcher } from "@/components/monat/MonatsSwitcher";
import { VergleichsTabelle } from "@/components/auswertung/VergleichsTabelle";

function LadeSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-card bg-card motion-reduce:animate-none" aria-hidden="true" />
  );
}

// Dynamisch geladen: Recharts ist eine schwere Abhängigkeit, die sonst der
// automatischen Chunk-Optimierung zum Opfer fällt und in einem geteilten Chunk
// landet, den auch Routen ohne Diagramme laden würden. Von mehreren erprobten
// Aufteilungen (ein gemeinsamer Chunk für alle drei Diagramme; Donut+Balken
// zusammen und Verlauf separat) schnitt diese — jede Chart-Komponente einzeln
// dynamisch importiert — im Lighthouse-Vergleich am besten ab.
const KategorieDonut = dynamic(
  () => import("@/components/auswertung/KategorieDonut").then((m) => m.KategorieDonut),
  { ssr: false, loading: () => <LadeSkeleton /> },
);
const EinnahmenAusgabenBalken = dynamic(
  () => import("@/components/auswertung/EinnahmenAusgabenBalken").then((m) => m.EinnahmenAusgabenBalken),
  { ssr: false, loading: () => <LadeSkeleton /> },
);
const KategorieVerlauf = dynamic(
  () => import("@/components/auswertung/KategorieVerlauf").then((m) => m.KategorieVerlauf),
  { ssr: false, loading: () => <LadeSkeleton /> },
);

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
