"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatiereCents, summiereCents } from "@/lib/geld";
import { istInMonat, letzteMonate } from "@/lib/monat";
import type { Kategorie, Transaktion } from "@/lib/types";

interface KategorieVerlaufProps {
  transaktionen: Transaktion[];
  kategorien: Kategorie[];
  jahr: number;
  monat: number;
}

const MONATS_LABEL = new Intl.DateTimeFormat("de-DE", { month: "short", year: "2-digit" });

export function KategorieVerlauf({ transaktionen, kategorien, jahr, monat }: KategorieVerlaufProps) {
  const ausgabenKategorien = kategorien.filter((k) => k.typ === "ausgabe");
  const [kategorieId, setKategorieId] = useState(ausgabenKategorien[0]?.id ?? "");
  const kategorie = ausgabenKategorien.find((k) => k.id === kategorieId);

  const daten = letzteMonate(jahr, monat, 12).map(({ jahr: j, monat: m }) => ({
    label: MONATS_LABEL.format(new Date(j, m - 1, 1)),
    wert: summiereCents(
      transaktionen
        .filter(
          (t) => t.kategorieId === kategorieId && t.typ === "ausgabe" && istInMonat(t.datum, j, m),
        )
        .map((t) => t.betrag),
    ),
  }));

  return (
    <div>
      <label htmlFor="kategorie-verlauf-auswahl" className="mb-2 block text-sm font-medium text-slate">
        Kategorie
      </label>
      <select
        id="kategorie-verlauf-auswahl"
        value={kategorieId}
        onChange={(event) => setKategorieId(event.target.value)}
        className="mb-3 w-full max-w-xs rounded-control border border-petrol/20 bg-card px-3 py-2 text-petrol"
      >
        {ausgabenKategorien.map((k) => (
          <option key={k.id} value={k.id}>
            {k.name}
          </option>
        ))}
      </select>

      {ausgabenKategorien.length === 0 ? (
        <p className="py-12 text-center text-slate">Noch keine Ausgabenkategorien vorhanden.</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={daten}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0F3A3D" strokeOpacity={0.08} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5C6B6A" }} axisLine={{ stroke: "#5C6B6A33" }} tickLine={false} />
            <YAxis
              tickFormatter={(v: number) => (v / 100).toLocaleString("de-DE")}
              tick={{ fontSize: 12, fill: "#5C6B6A" }}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              formatter={(value) => formatiereCents(Number(value ?? 0))}
              labelFormatter={() => kategorie?.name ?? ""}
            />
            <Line
              type="monotone"
              dataKey="wert"
              name={kategorie?.name ?? ""}
              stroke={kategorie?.farbe ?? "#0F3A3D"}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
