"use client";

import { useId, useState, type FormEvent } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Betragsfeld } from "@/components/ui/Betragsfeld";
import { useEbbe } from "@/context/EbbeContext";
import { erzeugeId } from "@/lib/id";
import { ladeLetzteKategorie, speichereLetzteKategorie } from "@/lib/letzteKategorie";
import type { Transaktion, TransaktionsTyp } from "@/lib/types";

function heuteAlsDatumInput(): string {
  const heute = new Date();
  const jahr = heute.getFullYear();
  const monat = String(heute.getMonth() + 1).padStart(2, "0");
  const tag = String(heute.getDate()).padStart(2, "0");
  return `${jahr}-${monat}-${tag}`;
}

interface TransaktionsDialogProps {
  open: boolean;
  onClose: () => void;
  transaktion?: Transaktion;
}

/**
 * Äußere Hülle bleibt gemountet (das <dialog>-Element lebt dauerhaft im DOM,
 * siehe components/ui/Dialog). Das Formular selbst wird über den `key` bei
 * jedem Öffnen frisch gemountet — dadurch initialisiert sich der Zustand aus
 * den Props direkt in useState(), ganz ohne Reset-Effekt.
 */
export function TransaktionsDialog({ open, onClose, transaktion }: TransaktionsDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} titel={transaktion ? "Buchung bearbeiten" : "Buchung anlegen"}>
      <TransaktionsFormular
        key={`${open}-${transaktion?.id ?? "neu"}`}
        transaktion={transaktion}
        onClose={onClose}
      />
    </Dialog>
  );
}

interface TransaktionsFormularProps {
  transaktion?: Transaktion;
  onClose: () => void;
}

function TransaktionsFormular({ transaktion, onClose }: TransaktionsFormularProps) {
  const { zustand, dispatch } = useEbbe();
  const bearbeitenModus = transaktion !== undefined;
  const formularId = useId();

  const [typ, setTyp] = useState<TransaktionsTyp>(transaktion?.typ ?? "ausgabe");
  const [betragCents, setBetragCents] = useState<number | null>(transaktion?.betrag ?? null);
  const [kategorieId, setKategorieId] = useState<string>(() => {
    const startTyp = transaktion?.typ ?? "ausgabe";
    const kandidat = transaktion?.kategorieId ?? ladeLetzteKategorie();
    const gueltig = zustand.kategorien.some((k) => k.id === kandidat && k.typ === startTyp);
    return gueltig
      ? (kandidat as string)
      : (zustand.kategorien.find((k) => k.typ === startTyp)?.id ?? "");
  });
  const [datum, setDatum] = useState(
    transaktion ? transaktion.datum.slice(0, 10) : heuteAlsDatumInput(),
  );
  const [beschreibung, setBeschreibung] = useState(transaktion?.beschreibung ?? "");
  const [notiz, setNotiz] = useState(transaktion?.notiz ?? "");
  const [fehler, setFehler] = useState<string | null>(null);

  const passendeKategorien = zustand.kategorien.filter((k) => k.typ === typ);

  function typWechseln(neuerTyp: TransaktionsTyp) {
    setTyp(neuerTyp);
    if (!zustand.kategorien.some((k) => k.id === kategorieId && k.typ === neuerTyp)) {
      setKategorieId(zustand.kategorien.find((k) => k.typ === neuerTyp)?.id ?? "");
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (betragCents === null || betragCents <= 0) {
      setFehler("Bitte einen gültigen Betrag angeben.");
      return;
    }
    if (!kategorieId) {
      setFehler("Bitte eine Kategorie wählen.");
      return;
    }
    if (beschreibung.trim() === "") {
      setFehler("Bitte eine Beschreibung angeben.");
      return;
    }

    const neueTransaktion: Transaktion = {
      id: transaktion?.id ?? erzeugeId(),
      datum: `${datum}T12:00:00`,
      betrag: betragCents,
      typ,
      kategorieId,
      beschreibung: beschreibung.trim(),
      notiz: notiz.trim() === "" ? undefined : notiz.trim(),
    };

    dispatch({
      type: bearbeitenModus ? "TRANSAKTION_AKTUALISIEREN" : "TRANSAKTION_HINZUFUEGEN",
      payload: neueTransaktion,
    });
    speichereLetzteKategorie(kategorieId);
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <fieldset className="rounded-pill border border-petrol/20 p-1">
        <legend className="sr-only">Typ</legend>
        <div className="flex">
          {(["ausgabe", "einnahme"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={typ === option}
              onClick={() => typWechseln(option)}
              className={`flex-1 rounded-pill px-3 py-1.5 text-sm font-medium transition-colors motion-reduce:transition-none ${
                typ === option ? "bg-petrol text-white" : "text-slate hover:text-petrol"
              }`}
            >
              {option === "ausgabe" ? "Ausgabe" : "Einnahme"}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${formularId}-betrag`} className="mb-1 block text-sm font-medium text-slate">
          Betrag
        </label>
        <Betragsfeld
          id={`${formularId}-betrag`}
          wertCents={betragCents}
          onWertChange={setBetragCents}
          autoFocus
          required
        />
      </div>

      <div>
        <label htmlFor={`${formularId}-kategorie`} className="mb-1 block text-sm font-medium text-slate">
          Kategorie
        </label>
        <select
          id={`${formularId}-kategorie`}
          value={kategorieId}
          onChange={(event) => setKategorieId(event.target.value)}
          className="w-full rounded-control border border-petrol/20 bg-card px-3 py-2 text-petrol"
        >
          {passendeKategorien.map((kategorie) => (
            <option key={kategorie.id} value={kategorie.id}>
              {kategorie.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${formularId}-datum`} className="mb-1 block text-sm font-medium text-slate">
          Datum
        </label>
        <input
          id={`${formularId}-datum`}
          type="date"
          value={datum}
          onChange={(event) => setDatum(event.target.value)}
          className="w-full rounded-control border border-petrol/20 bg-card px-3 py-2 font-mono tabular-nums text-petrol"
        />
      </div>

      <div>
        <label htmlFor={`${formularId}-beschreibung`} className="mb-1 block text-sm font-medium text-slate">
          Beschreibung
        </label>
        <input
          id={`${formularId}-beschreibung`}
          type="text"
          value={beschreibung}
          onChange={(event) => setBeschreibung(event.target.value)}
          className="w-full rounded-control border border-petrol/20 bg-card px-3 py-2 text-petrol"
        />
      </div>

      <div>
        <label htmlFor={`${formularId}-notiz`} className="mb-1 block text-sm font-medium text-slate">
          Notiz (optional)
        </label>
        <textarea
          id={`${formularId}-notiz`}
          value={notiz}
          onChange={(event) => setNotiz(event.target.value)}
          rows={2}
          className="w-full rounded-control border border-petrol/20 bg-card px-3 py-2 text-petrol"
        />
      </div>

      {fehler && (
        <p role="alert" className="text-sm text-rust">
          {fehler}
        </p>
      )}

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variante="ghost" onClick={onClose}>
          Abbrechen
        </Button>
        <Button type="submit" variante="primary">
          Speichern
        </Button>
      </div>
    </form>
  );
}
