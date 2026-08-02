"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatiereCents, summiereCents } from "@/lib/geld";
import { istInMonat, letzteMonate } from "@/lib/monat";
import type { Transaktion } from "@/lib/types";

interface EinnahmenAusgabenBalkenProps {
  transaktionen: Transaktion[];
  jahr: number;
  monat: number;
}

const MONATS_LABEL = new Intl.DateTimeFormat("de-DE", { month: "short", year: "2-digit" });
const LEGENDEN_NAMEN: Record<string, string> = { einnahme: "Einnahmen", ausgabe: "Ausgaben" };

export function EinnahmenAusgabenBalken({ transaktionen, jahr, monat }: EinnahmenAusgabenBalkenProps) {
  const daten = letzteMonate(jahr, monat, 12).map(({ jahr: j, monat: m }) => {
    const monatsTransaktionen = transaktionen.filter((t) => istInMonat(t.datum, j, m));
    return {
      label: MONATS_LABEL.format(new Date(j, m - 1, 1)),
      einnahme: summiereCents(
        monatsTransaktionen.filter((t) => t.typ === "einnahme").map((t) => t.betrag),
      ),
      ausgabe: summiereCents(monatsTransaktionen.filter((t) => t.typ === "ausgabe").map((t) => t.betrag)),
    };
  });

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={daten}>
        <CartesianGrid strokeDasharray="3 3" stroke="#0F3A3D" strokeOpacity={0.08} vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5C6B6A" }} axisLine={{ stroke: "#5C6B6A33" }} tickLine={false} />
        <YAxis
          tickFormatter={(v: number) => (v / 100).toLocaleString("de-DE")}
          tick={{ fontSize: 12, fill: "#5C6B6A" }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip formatter={(value) => formatiereCents(Number(value ?? 0))} />
        <Legend formatter={(value) => LEGENDEN_NAMEN[String(value)] ?? String(value)} />
        <Bar dataKey="einnahme" name="einnahme" fill="#2E7D5B" radius={[3, 3, 0, 0]} />
        <Bar dataKey="ausgabe" name="ausgabe" fill="#C4452F" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
