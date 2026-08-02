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
  const statusText = istUeberschritten
    ? `${prozentText} % des Budgets verbraucht, ${Math.round((verbrauchRatio - 1) * 100)} % über Budget`
    : `${prozentText} % des Budgets verbraucht, im Plan`;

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
        <div
          className="absolute inset-y-0 w-px bg-slate/60"
          style={{ left: `${markerPercent}%` }}
          aria-hidden="true"
        />
      </div>
      <span className="sr-only">{statusText}</span>
    </div>
  );
}
