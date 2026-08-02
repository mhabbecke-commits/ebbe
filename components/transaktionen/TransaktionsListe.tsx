"use client";

import { gruppiereNachTag } from "@/lib/monat";
import { TransaktionsZeile } from "./TransaktionsZeile";
import type { Kategorie, Transaktion } from "@/lib/types";

interface TransaktionsListeProps {
  transaktionen: Transaktion[];
  kategorien: Kategorie[];
  onBearbeiten: (transaktion: Transaktion) => void;
  onLoeschen: (transaktion: Transaktion) => void;
}

const TAG_FORMAT = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "2-digit",
  month: "long",
});

export function TransaktionsListe({
  transaktionen,
  kategorien,
  onBearbeiten,
  onLoeschen,
}: TransaktionsListeProps) {
  const kategorieNachId = new Map(kategorien.map((k) => [k.id, k]));
  const gruppen = gruppiereNachTag(transaktionen);

  if (gruppen.length === 0) {
    return (
      <p className="py-12 text-center text-slate">
        Noch keine Buchungen in diesem Zeitraum. Erste Buchung anlegen.
      </p>
    );
  }

  return (
    <div className="divide-y divide-petrol/10">
      {gruppen.map(({ tag, transaktionen: tagesTransaktionen }) => (
        <div key={tag} className="py-2">
          <h3 className="py-2 text-xs font-semibold uppercase tracking-wide text-slate">
            {TAG_FORMAT.format(new Date(`${tag}T12:00:00`))}
          </h3>
          <div className="divide-y divide-petrol/5">
            {tagesTransaktionen.map((transaktion) => (
              <TransaktionsZeile
                key={transaktion.id}
                transaktion={transaktion}
                kategorie={kategorieNachId.get(transaktion.kategorieId)}
                onBearbeiten={onBearbeiten}
                onLoeschen={onLoeschen}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
