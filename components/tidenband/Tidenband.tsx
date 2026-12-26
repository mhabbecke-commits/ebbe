import { berechneTidenband } from "@/lib/tidenband";

interface TidenbandProps {
  budgetCents: number;
  verbrauchtCents: number;
  jahr: number;
  monat: number;
}

export function Tidenband({ budgetCents, verbrauchtCents, jahr, monat }: TidenbandProps) {
  const { wasserstandPercent, ueberschussPercent, markerPercent, verbrauchRatio, istUeberschritten } =
    berechneTidenband({ budgetCents, verbrauchtCents, jahr, monat, heute: new Date() });

  const prozentText = Math.round(verbrauchRatio * 100);
  // markerPercent ist der planmäßige Rest, also ist 100 - markerPercent der planmäßige Verbrauch.
  const planAbweichung = prozentText - Math.round(100 - markerPercent);
  const planText =
    planAbweichung === 0
      ? "im Plan"
      : `${Math.abs(planAbweichung)} ${Math.abs(planAbweichung) === 1 ? "Prozentpunkt" : "Prozentpunkte"} ${planAbweichung > 0 ? "über" : "unter"} Plan`;
  const statusText = istUeberschritten
    ? `${prozentText} % des Budgets verbraucht, ${Math.round((verbrauchRatio - 1) * 100)} % über Budget`
    : `${prozentText} % des Budgets verbraucht, ${planText}`;

  return (
    <div className="w-full">
      <div className="relative h-2.5 w-full rounded-pill bg-offwhite">
        <div
          className={`absolute inset-y-0 left-0 rounded-pill transition-[width] motion-reduce:transition-none ${
            istUeberschritten ? "bg-rust" : "bg-petrol"
          }`}
          style={{ width: `${wasserstandPercent}%` }}
        />
        {ueberschussPercent > 0 && (
          <div
            className="absolute inset-y-0 rounded-r-pill bg-rust"
            style={{ left: "100%", width: `${ueberschussPercent}%` }}
            aria-hidden="true"
          />
        )}
        {/* Bernstein hebt sich vom Wasser ab, der Petrolrand vom hellen Grund. */}
        <div
          className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-pill bg-amber ring-1 ring-petrol"
          style={{ left: `${markerPercent}%` }}
          aria-hidden="true"
        />
      </div>
      <span className="sr-only">{statusText}</span>
    </div>
  );
}
