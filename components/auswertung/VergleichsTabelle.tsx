"use client";

import { formatiereCents, summiereCents } from "@/lib/geld";
import { istInMonat } from "@/lib/monat";
import type { Kategorie, Transaktion } from "@/lib/types";

interface VergleichsTabelleProps {
  transaktionen: Transaktion[];
  kategorien: Kategorie[];
  jahr: number;
  monat: number;
}

function vormonat(jahr: number, monat: number): { jahr: number; monat: number } {
  return monat === 1 ? { jahr: jahr - 1, monat: 12 } : { jahr, monat: monat - 1 };
}

export function VergleichsTabelle({ transaktionen, kategorien, jahr, monat }: VergleichsTabelleProps) {
  const vor = vormonat(jahr, monat);

  const zeilen = kategorien
    .map((kategorie) => {
      const aktuellCents = summiereCents(
        transaktionen
          .filter((t) => t.kategorieId === kategorie.id && istInMonat(t.datum, jahr, monat))
          .map((t) => t.betrag),
      );
      const vorherCents = summiereCents(
        transaktionen
          .filter((t) => t.kategorieId === kategorie.id && istInMonat(t.datum, vor.jahr, vor.monat))
          .map((t) => t.betrag),
      );
      const differenzCents = aktuellCents - vorherCents;
      const differenzProzent = vorherCents === 0 ? null : (differenzCents / vorherCents) * 100;
      return { kategorie, aktuellCents, vorherCents, differenzCents, differenzProzent };
    })
    .filter((zeile) => zeile.aktuellCents !== 0 || zeile.vorherCents !== 0)
    .sort((a, b) => b.aktuellCents - a.aktuellCents);

  if (zeilen.length === 0) {
    return <p className="py-8 text-center text-slate">Noch keine Daten für einen Vergleich.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-petrol/10 text-left text-xs uppercase tracking-wide text-slate">
            <th scope="col" className="py-2 pr-4 font-medium">
              Kategorie
            </th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">
              Vormonat
            </th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">
              Aktueller Monat
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Veränderung
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-petrol/5">
          {zeilen.map(({ kategorie, aktuellCents, vorherCents, differenzCents, differenzProzent }) => {
            const positivFuerKategorie =
              kategorie.typ === "einnahme" ? differenzCents >= 0 : differenzCents <= 0;
            const farbklasse =
              differenzCents === 0 ? "text-slate" : positivFuerKategorie ? "text-green" : "text-rust";

            return (
              <tr key={kategorie.id}>
                <td className="py-2 pr-4">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: kategorie.farbe }}
                      aria-hidden="true"
                    />
                    {kategorie.name}
                  </span>
                </td>
                <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate">
                  {formatiereCents(vorherCents)}
                </td>
                <td className="py-2 pr-4 text-right font-mono tabular-nums text-petrol">
                  {formatiereCents(aktuellCents)}
                </td>
                <td className={`py-2 text-right font-mono tabular-nums ${farbklasse}`}>
                  {differenzCents >= 0 ? "+" : "−"} {formatiereCents(Math.abs(differenzCents))}
                  {differenzProzent !== null && (
                    <span className="ml-1 text-xs">
                      ({differenzProzent >= 0 ? "+" : "−"}
                      {Math.abs(Math.round(differenzProzent))} %)
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
