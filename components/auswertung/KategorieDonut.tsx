"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatiereCents, summiereCents } from "@/lib/geld";
import { istInMonat } from "@/lib/monat";
import type { Kategorie, Transaktion } from "@/lib/types";

interface KategorieDonutProps {
  transaktionen: Transaktion[];
  kategorien: Kategorie[];
  jahr: number;
  monat: number;
}

export function KategorieDonut({ transaktionen, kategorien, jahr, monat }: KategorieDonutProps) {
  const daten = kategorien
    .filter((k) => k.typ === "ausgabe")
    .map((kategorie) => ({
      name: kategorie.name,
      farbe: kategorie.farbe,
      wert: summiereCents(
        transaktionen
          .filter(
            (t) => t.kategorieId === kategorie.id && t.typ === "ausgabe" && istInMonat(t.datum, jahr, monat),
          )
          .map((t) => t.betrag),
      ),
    }))
    .filter((eintrag) => eintrag.wert > 0);

  if (daten.length === 0) {
    return <p className="py-12 text-center text-slate">Noch keine Ausgaben in diesem Monat.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={daten}
          dataKey="wert"
          nameKey="name"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          stroke="#FFFFFF"
          strokeWidth={2}
        >
          {daten.map((eintrag) => (
            <Cell key={eintrag.name} fill={eintrag.farbe} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => formatiereCents(Number(value ?? 0))} />
        <Legend wrapperStyle={{ fontSize: 13, color: "#5C6B6A" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
