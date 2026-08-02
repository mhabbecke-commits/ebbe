"use client";

import { useState, type ChangeEvent, type InputHTMLAttributes } from "react";
import { parseEingabeZuCents } from "@/lib/geld";

interface BetragsfeldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  wertCents: number | null;
  onWertChange: (cents: number | null) => void;
}

/**
 * Nutzung mit `key={transaktion?.id ?? "neu"}` am Aufrufort, damit das Feld
 * bei einem Wechsel des bearbeiteten Datensatzes sauber neu initialisiert wird.
 */
export function Betragsfeld({ wertCents, onWertChange, ...props }: BetragsfeldProps) {
  const [eingabe, setEingabe] = useState(
    wertCents !== null ? (wertCents / 100).toFixed(2).replace(".", ",") : "",
  );

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const roh = event.target.value;
    setEingabe(roh);
    onWertChange(parseEingabeZuCents(roh));
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      value={eingabe}
      onChange={handleChange}
      placeholder="0,00"
      className="w-full rounded-control border border-petrol/20 bg-card px-3 py-2 text-right font-mono tabular-nums text-petrol"
      {...props}
    />
  );
}
