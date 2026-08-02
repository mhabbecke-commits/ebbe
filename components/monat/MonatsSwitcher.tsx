"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAktiverMonat } from "@/lib/useAktiverMonat";

const MONATS_FORMAT = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" });

export function MonatsSwitcher() {
  const { jahr, monat, vorherigerMonat, naechsterMonat } = useAktiverMonat();
  const label = MONATS_FORMAT.format(new Date(jahr, monat - 1, 1));

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={vorherigerMonat}
        aria-label="Vorheriger Monat"
        className="rounded-control p-1.5 text-petrol hover:bg-card"
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <span className="min-w-[11ch] text-center font-display text-lg font-semibold capitalize text-petrol">
        {label}
      </span>
      <button
        type="button"
        onClick={naechsterMonat}
        aria-label="Nächster Monat"
        className="rounded-control p-1.5 text-petrol hover:bg-card"
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
