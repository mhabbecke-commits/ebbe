"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

export interface AktiverMonat {
  jahr: number;
  monat: number;
  istAktuellerMonat: boolean;
  vorherigerMonat: () => void;
  naechsterMonat: () => void;
  href: (pfad: string) => string;
}

function parseMonatParam(param: string | null): { jahr: number; monat: number } | null {
  if (!param) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(param);
  if (!match) return null;
  const jahr = Number(match[1]);
  const monat = Number(match[2]);
  if (monat < 1 || monat > 12) return null;
  return { jahr, monat };
}

function formatMonatParam(jahr: number, monat: number): string {
  return `${jahr}-${String(monat).padStart(2, "0")}`;
}

/**
 * Monats-Navigation über den URL-Suchparameter `?monat=YYYY-MM` statt reinem
 * Context-State — überlebt Reload/Direktnavigation und bleibt so auf /, /budgets
 * und /auswertung konsistent. Erfordert wegen useSearchParams() einen
 * <Suspense>-Rand auf jeder Seite, die diesen Hook nutzt (statischer Export).
 */
export function useAktiverMonat(): AktiverMonat {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const heute = new Date();
  const aktuellerJahr = heute.getFullYear();
  const aktuellerMonat = heute.getMonth() + 1;

  const geparst = parseMonatParam(searchParams.get("monat"));
  const jahr = geparst?.jahr ?? aktuellerJahr;
  const monat = geparst?.monat ?? aktuellerMonat;

  const href = useCallback(
    (pfad: string) => `${pfad}?monat=${formatMonatParam(jahr, monat)}`,
    [jahr, monat],
  );

  const navigiereZu = useCallback(
    (neuesJahr: number, neuerMonat: number) => {
      router.replace(`${pathname}?monat=${formatMonatParam(neuesJahr, neuerMonat)}`, { scroll: false });
    },
    [router, pathname],
  );

  const vorherigerMonat = useCallback(() => {
    if (monat === 1) {
      navigiereZu(jahr - 1, 12);
    } else {
      navigiereZu(jahr, monat - 1);
    }
  }, [jahr, monat, navigiereZu]);

  const naechsterMonat = useCallback(() => {
    if (monat === 12) {
      navigiereZu(jahr + 1, 1);
    } else {
      navigiereZu(jahr, monat + 1);
    }
  }, [jahr, monat, navigiereZu]);

  return useMemo(
    () => ({
      jahr,
      monat,
      istAktuellerMonat: jahr === aktuellerJahr && monat === aktuellerMonat,
      vorherigerMonat,
      naechsterMonat,
      href,
    }),
    [jahr, monat, aktuellerJahr, aktuellerMonat, vorherigerMonat, naechsterMonat, href],
  );
}
