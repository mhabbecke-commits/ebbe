"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useAktiverMonat } from "@/lib/useAktiverMonat";

interface NavEintrag {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_EINTRAEGE: NavEintrag[] = [
  { href: "/", label: "Übersicht", icon: LayoutDashboard },
  { href: "/transaktionen", label: "Transaktionen", icon: ArrowLeftRight },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
  { href: "/auswertung", label: "Auswertung", icon: BarChart3 },
  { href: "/einstellungen", label: "Einstellungen", icon: Settings },
];

/** Nur diese Routen teilen sich den aktiven Monat über ?monat=YYYY-MM. */
const MONATS_BEWUSSTE_ROUTEN = new Set(["/", "/budgets", "/auswertung"]);

interface NavListeProps {
  pathname: string;
  hrefFuer: (route: string) => string;
}

function NavListe({ pathname, hrefFuer }: NavListeProps) {
  return (
    <>
      <header className="hidden border-b border-petrol/10 bg-card md:block">
        <div className="mx-auto flex max-w-5xl items-center gap-8 px-4 py-4">
          <span className="font-display text-xl font-semibold text-petrol">Ebbe</span>
          <nav aria-label="Hauptnavigation">
            <ul className="flex gap-1">
              {NAV_EINTRAEGE.map(({ href, label, icon: Icon }) => {
                const aktiv = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={hrefFuer(href)}
                      aria-current={aktiv ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-control px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none ${
                        aktiv
                          ? "bg-amber text-petrol"
                          : "text-slate hover:bg-offwhite hover:text-petrol"
                      }`}
                    >
                      <Icon size={18} aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <nav
        aria-label="Hauptnavigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-petrol/10 bg-card md:hidden"
      >
        <ul className="flex justify-between">
          {NAV_EINTRAEGE.map(({ href, label, icon: Icon }) => {
            const aktiv = pathname === href;
            return (
              <li key={href} className="min-w-0 flex-auto">
                <Link
                  href={hrefFuer(href)}
                  aria-current={aktiv ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 border-t-2 py-2 text-xs font-medium ${
                    aktiv ? "border-amber text-petrol" : "border-transparent text-slate"
                  }`}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="w-full break-words px-0.5 text-center text-[10px] leading-tight min-[360px]:text-[11px]">
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

function HauptNavigationMitMonat() {
  const pathname = usePathname();
  const { href } = useAktiverMonat();

  function hrefFuer(route: string) {
    return MONATS_BEWUSSTE_ROUTEN.has(route) ? href(route) : route;
  }

  return <NavListe pathname={pathname} hrefFuer={hrefFuer} />;
}

/**
 * Verlinkt auf den monatsbewussten Routen (/, /budgets, /auswertung) immer mit
 * dem aktuell gewählten ?monat=YYYY-MM, damit der Monatswechsel beim
 * Seitenwechsel über die Navigation erhalten bleibt. useAktiverMonat nutzt
 * useSearchParams(), daher der Suspense-Rand (Pflicht bei statischem Export);
 * der Fallback zeigt dieselbe Navigation ohne Monatsparameter, damit sie nie
 * unsichtbar wird.
 */
export function HauptNavigation() {
  const pathname = usePathname();
  return (
    <Suspense fallback={<NavListe pathname={pathname} hrefFuer={(route) => route} />}>
      <HauptNavigationMitMonat />
    </Suspense>
  );
}
