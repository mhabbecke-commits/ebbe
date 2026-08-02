"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import type { Budget, EbbeState, Einstellungen, Kategorie, Transaktion } from "@/lib/types";
import { ERSTZUSTAND, ladeZustand, speichereZustand } from "@/lib/storage";

export type EbbeAction =
  | { type: "TRANSAKTION_HINZUFUEGEN"; payload: Transaktion }
  | { type: "TRANSAKTION_AKTUALISIEREN"; payload: Transaktion }
  | { type: "TRANSAKTION_LOESCHEN"; payload: { id: string } }
  | { type: "KATEGORIE_HINZUFUEGEN"; payload: Kategorie }
  | { type: "KATEGORIE_AKTUALISIEREN"; payload: Kategorie }
  | { type: "KATEGORIE_LOESCHEN"; payload: { id: string } }
  | { type: "BUDGET_SETZEN"; payload: Budget }
  | { type: "BUDGET_ENTFERNEN"; payload: { kategorieId: string } }
  | { type: "EINSTELLUNGEN_AKTUALISIEREN"; payload: Partial<Einstellungen> }
  | { type: "DATEN_IMPORTIEREN"; payload: EbbeState }
  | { type: "DEMO_DATEN_LADEN"; payload: EbbeState }
  | { type: "ALLE_DATEN_LOESCHEN" }
  | { type: "ZUSTAND_GELADEN"; payload: EbbeState };

export function ebbeReducer(zustand: EbbeState, aktion: EbbeAction): EbbeState {
  switch (aktion.type) {
    case "TRANSAKTION_HINZUFUEGEN":
      return { ...zustand, transaktionen: [...zustand.transaktionen, aktion.payload] };

    case "TRANSAKTION_AKTUALISIEREN":
      return {
        ...zustand,
        transaktionen: zustand.transaktionen.map((t) =>
          t.id === aktion.payload.id ? aktion.payload : t,
        ),
      };

    case "TRANSAKTION_LOESCHEN":
      return {
        ...zustand,
        transaktionen: zustand.transaktionen.filter((t) => t.id !== aktion.payload.id),
      };

    case "KATEGORIE_HINZUFUEGEN":
      return { ...zustand, kategorien: [...zustand.kategorien, aktion.payload] };

    case "KATEGORIE_AKTUALISIEREN":
      return {
        ...zustand,
        kategorien: zustand.kategorien.map((k) =>
          k.id === aktion.payload.id ? aktion.payload : k,
        ),
      };

    case "KATEGORIE_LOESCHEN":
      return {
        ...zustand,
        kategorien: zustand.kategorien.filter((k) => k.id !== aktion.payload.id),
        transaktionen: zustand.transaktionen.filter((t) => t.kategorieId !== aktion.payload.id),
        budgets: zustand.budgets.filter((b) => b.kategorieId !== aktion.payload.id),
      };

    case "BUDGET_SETZEN": {
      const vorhanden = zustand.budgets.some((b) => b.kategorieId === aktion.payload.kategorieId);
      return {
        ...zustand,
        budgets: vorhanden
          ? zustand.budgets.map((b) =>
              b.kategorieId === aktion.payload.kategorieId ? aktion.payload : b,
            )
          : [...zustand.budgets, aktion.payload],
      };
    }

    case "BUDGET_ENTFERNEN":
      return {
        ...zustand,
        budgets: zustand.budgets.filter((b) => b.kategorieId !== aktion.payload.kategorieId),
      };

    case "EINSTELLUNGEN_AKTUALISIEREN":
      return { ...zustand, einstellungen: { ...zustand.einstellungen, ...aktion.payload } };

    case "DATEN_IMPORTIEREN":
    case "DEMO_DATEN_LADEN":
    case "ZUSTAND_GELADEN":
      return aktion.payload;

    case "ALLE_DATEN_LOESCHEN":
      return ERSTZUSTAND;

    default:
      return zustand;
  }
}

interface EbbeContextWert {
  zustand: EbbeState;
  dispatch: Dispatch<EbbeAction>;
  /** true, sobald der useEffect beim Mount localStorage gelesen (oder als leer befunden) hat. */
  hydriert: boolean;
}

const EbbeContext = createContext<EbbeContextWert | null>(null);

interface ProviderZustand {
  daten: EbbeState;
  hydriert: boolean;
}

/**
 * Wrapt ebbeReducer und setzt `hydriert` als Teil desselben Zustands-Updates auf true,
 * sobald ZUSTAND_GELADEN dispatched wird — ein einzelner dispatch() pro Mount-Effect
 * statt eines zusätzlichen useState-Setters (vermeidet kaskadierende Renders).
 */
function providerReducer(zustand: ProviderZustand, aktion: EbbeAction): ProviderZustand {
  if (aktion.type === "ZUSTAND_GELADEN") {
    return { daten: aktion.payload, hydriert: true };
  }
  return { daten: ebbeReducer(zustand.daten, aktion), hydriert: zustand.hydriert };
}

export function EbbeProvider({ children }: { children: ReactNode }) {
  const [providerZustand, dispatch] = useReducer(providerReducer, {
    daten: ERSTZUSTAND,
    hydriert: false,
  });

  // Liest localStorage erst nach dem Mount — niemals während des Renders, sonst
  // Hydration-Mismatch zwischen Server- und Client-HTML beim statischen Export.
  useEffect(() => {
    const geladen = ladeZustand();
    dispatch({ type: "ZUSTAND_GELADEN", payload: geladen ?? ERSTZUSTAND });
  }, []);

  // Persistiert erst NACH dem initialen Laden, sonst überschreibt der Ladevorgang
  // selbst sofort wieder den echten Speicherstand mit ERSTZUSTAND.
  useEffect(() => {
    if (!providerZustand.hydriert) return;
    speichereZustand(providerZustand.daten);
  }, [providerZustand]);

  return (
    <EbbeContext.Provider
      value={{ zustand: providerZustand.daten, dispatch, hydriert: providerZustand.hydriert }}
    >
      {children}
    </EbbeContext.Provider>
  );
}

export function useEbbe(): EbbeContextWert {
  const wert = useContext(EbbeContext);
  if (!wert) {
    throw new Error("useEbbe muss innerhalb von <EbbeProvider> verwendet werden");
  }
  return wert;
}
