"use client";

import { Pencil, Trash2 } from "lucide-react";
import { formatiereCents } from "@/lib/geld";
import type { Kategorie, Transaktion } from "@/lib/types";

interface TransaktionsZeileProps {
  transaktion: Transaktion;
  kategorie: Kategorie | undefined;
  kompakt?: boolean;
  onBearbeiten?: (transaktion: Transaktion) => void;
  onLoeschen?: (transaktion: Transaktion) => void;
}

export function TransaktionsZeile({
  transaktion,
  kategorie,
  kompakt = false,
  onBearbeiten,
  onLoeschen,
}: TransaktionsZeileProps) {
  const istEinnahme = transaktion.typ === "einnahme";
  const vorzeichen = istEinnahme ? "+" : "−";

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: kategorie?.farbe ?? "#5C6B6A" }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-petrol">{transaktion.beschreibung}</p>
          <p className="truncate text-xs text-slate">{kategorie?.name ?? "Ohne Kategorie"}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span
          className={`font-mono text-sm tabular-nums ${istEinnahme ? "text-green" : "text-rust"}`}
        >
          {vorzeichen} {formatiereCents(transaktion.betrag)}
        </span>
        {!kompakt && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onBearbeiten?.(transaktion)}
              aria-label={`${transaktion.beschreibung} bearbeiten`}
              className="rounded-control p-1.5 text-slate hover:bg-offwhite hover:text-petrol"
            >
              <Pencil size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onLoeschen?.(transaktion)}
              aria-label={`${transaktion.beschreibung} löschen`}
              className="rounded-control p-1.5 text-slate hover:bg-rust/10 hover:text-rust"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
