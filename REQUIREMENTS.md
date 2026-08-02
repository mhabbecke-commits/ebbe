# REQUIREMENTS

## Überblick

**Produkt:** Ebbe **Slogan:** „Am Monatsende weißt du, warum."

Ebbe ist ein Budget-Tracker für Privathaushalte. Zielgruppe sind Menschen zwischen 25 und 55, die ein regelmäßiges Einkommen haben, kein Excel-Bastelwerk pflegen wollen und trotzdem verstehen möchten, wohin ihr Geld verschwindet.

Erstelle eine **mehrseitige Web-App** mit fünf Seiten (Routen). Die App läuft vollständig im Browser, speichert alle Daten lokal auf dem Gerät und wird als statisch gerenderte Next.js-App auf Vercel bereitgestellt — ohne Backend, ohne Datenbank, ohne Login.

## Problem

Die meisten Menschen wissen, was sie verdienen, aber nicht, was sie ausgeben. Banking-Apps zeigen Kontostände, keine Muster. Haushaltsbuch-Tabellen werden im Januar angelegt und im März aufgegeben, weil das Erfassen mehr Arbeit macht als der Erkenntnisgewinn wert ist.

Konkret: Wer 40 € pro Woche für Lieferdienste ausgibt, gibt 2.080 € im Jahr aus — und merkt es nie, weil die einzelne Buchung immer klein aussieht. Ebbe macht die Summe sichtbar, bevor der Kontostand es tut.

Die zentrale Produktannahme: **Eine Transaktion zu erfassen darf nicht länger als zehn Sekunden dauern.** Alles andere ist zweitrangig.

## Funktionen

1. **Schnellerfassung** — Transaktion anlegen mit Betrag, Kategorie und Datum in einem einzigen Formular. Datum ist auf „heute" vorbelegt, die zuletzt genutzte Kategorie wird vorgeschlagen. Einnahmen und Ausgaben werden über einen Umschalter unterschieden.  
2. **Kategorien und Monatsbudgets** — Jede Ausgabenkategorie kann ein Monatsbudget bekommen. Die App zeigt jederzeit den verbrauchten Anteil, den Restbetrag und die Hochrechnung auf das Monatsende.  
3. **Auswertungen** — Ausgaben nach Kategorie (Anteil am Gesamtbudget), Verlauf über die letzten zwölf Monate, Vergleich Vormonat zu aktuellem Monat.  
4. **Daten in eigener Hand** — Alle Daten liegen im `localStorage` des Browsers. Export und Import als JSON-Datei, CSV-Export der Transaktionen, vollständiges Löschen aller Daten in einem Schritt.

## Preisgestaltung

- **Kostenlos und ohne Konto.** Die App speichert lokal, es gibt keine Server-Kosten und damit keinen Bezahlteil.  
- Ein späterer Sync über mehrere Geräte ist ausdrücklich **nicht** Teil dieser Version (siehe *Nicht im Umfang*).  
- Es gibt daher **keine Preisseite** und keine Zahlungsintegration.

## Marke

- **Farben:**  
  - `#0F3A3D` — Tiefes Petrol (Primärfarbe, Navigation, Überschriften)  
  - `#E8A03C` — Bernstein (Akzentfarbe, primäre Buttons, aktive Zustände)  
  - `#F4F6F5` — Kühles Off-White (Seitenhintergrund)  
  - `#FFFFFF` — Weiß (Karten, Flächen)  
  - `#5C6B6A` — Schiefergrau (Sekundärtext, Beschriftungen)  
  - `#2E7D5B` — Grün (Einnahmen, positive Beträge)  
  - `#C4452F` — Rostrot (Ausgaben, Budgetüberschreitung)  
- **Typografie:**  
  - Display / Überschriften: **Bricolage Grotesque** (Google Fonts), sparsam und groß eingesetzt  
  - Fließtext / UI: **Inter** (Google Fonts)  
  - Beträge und Zahlen: **IBM Plex Mono** mit Tabularziffern — Zahlenkolonnen müssen untereinander bündig stehen  
- **Signature-Element: das Tidenband.** Auf jeder Budgetkarte und im Dashboard steht ein horizontaler Balken, der das Monatsbudget als Wasserstand darstellt: Er läuft von links nach rechts zurück, während der Monat verbraucht wird. Eine dünne vertikale Linie markiert, wo der Verbrauch bei gleichmäßiger Verteilung *stehen sollte* — so ist auf einen Blick erkennbar, ob man vor oder hinter dem Plan liegt. Bei Überschreitung schlägt der Balken in Rostrot um und läuft über die Kante hinaus.  
- **Ton & Stimme:** nüchtern, respektvoll, ohne erhobenen Zeigefinger. Die App bewertet niemanden. Sie sagt „1.240 € im Jahr", nicht „Achtung, zu viel\!". Keine Ausrufezeichen, keine Emojis, keine Gamification, keine Glückwunsch-Konfetti. Leere Zustände formulieren eine Handlung statt einer Entschuldigung („Noch keine Ausgaben in diesem Monat. Erste Buchung anlegen." statt „Hier ist leider noch nichts.").

## Seiten

Die App besteht aus folgenden Routen, in dieser Reihenfolge in der Navigation:

1. **`/` — Übersicht** Aktueller Monat im Kopfbereich: Einnahmen, Ausgaben, Saldo als drei große Zahlen. Darunter das Tidenband über das Gesamtbudget. Danach die drei Kategorien mit dem höchsten Verbrauch, die letzten fünf Transaktionen und ein permanent erreichbarer Button „Buchung anlegen". Monatswechsel über Pfeile links/rechts vom Monatsnamen.  
     
2. **`/transaktionen` — Transaktionen** Vollständige Liste, absteigend nach Datum, gruppiert nach Tagen. Filter nach Zeitraum, Kategorie und Typ (Einnahme/Ausgabe), Freitextsuche über die Beschreibung. Jede Zeile ist bearbeitbar und löschbar. Anlegen und Bearbeiten laufen über denselben Dialog.  
     
3. **`/budgets` — Budgets** Eine Karte pro Ausgabenkategorie mit Monatsbudget, verbrauchtem Betrag, Restbetrag, Tidenband und Hochrechnung auf das Monatsende. Budgets sind direkt in der Karte editierbar. Kategorien ohne Budget stehen in einem eigenen Abschnitt „Ohne Budget" am Ende.  
     
4. **`/auswertung` — Auswertung** Drei Diagramme: Ausgaben nach Kategorie im gewählten Monat (Donut), Einnahmen und Ausgaben der letzten zwölf Monate (gruppierte Balken), Verlauf einer einzelnen Kategorie über zwölf Monate (Linie, Kategorie über Dropdown wählbar). Darunter eine Tabelle „Vormonat vs. aktueller Monat" mit absoluter und prozentualer Veränderung je Kategorie.  
     
5. **`/einstellungen` — Einstellungen** Kategorien anlegen, umbenennen, Farbe zuweisen, löschen (mit Hinweis, wie viele Transaktionen betroffen sind). Währung und Startmonat der Woche. Datenexport als JSON und CSV, Datenimport aus JSON, Demo-Daten laden, alle Daten löschen (mit Bestätigungsdialog).

## Datenmodell

Alle Daten liegen unter einem einzigen `localStorage`\-Schlüssel `ebbe.v1` als JSON.

Transaktion   { id, datum (ISO), betrag (Cent, Integer), typ: "einnahme" | "ausgabe",

                kategorieId, beschreibung, notiz? }

Kategorie     { id, name, farbe (Hex), typ: "einnahme" | "ausgabe", istStandard }

Budget        { kategorieId, monatsbetrag (Cent, Integer) }

Einstellungen { waehrung: "EUR", wochenstart: 1, schemaVersion: 1 }

**Wichtig:** Beträge werden durchgängig als Integer in Cent gespeichert und gerechnet, nie als Float. Formatierung erst bei der Ausgabe über `Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" })`.

**Standardkategorien** beim ersten Start: Wohnen, Lebensmittel, Mobilität, Gesundheit, Freizeit, Abos, Kleidung, Sonstiges (Ausgaben) sowie Gehalt, Nebeneinkünfte, Erstattungen (Einnahmen).

## Technischer Rahmen

- **Framework:** Next.js (App Router), TypeScript  
- **Styling:** Tailwind CSS, Designtokens (Farben, Schriftgrößen, Radien) zentral in der Tailwind-Konfiguration  
- **Diagramme:** Recharts  
- **Icons:** lucide-react  
- **State:** React Context mit Reducer, Persistenz über einen `useLocalStorage`\-Hook. Kein Redux, kein externer State-Manager.  
- **Kein Backend**, keine API-Routen, keine Umgebungsvariablen, keine Authentifizierung.  
- **Hydration:** Da `localStorage` erst im Browser verfügbar ist, muss das erste Rendering ohne Daten funktionieren (Skeleton-Zustand), sonst gibt es Hydration-Fehler bei Vercel.  
- **Deployment:** GitHub-Repository, verbunden mit Vercel, automatischer Deploy bei jedem Push auf `main`.

## Qualitätsanforderungen

- Responsiv ab 360 px Breite. Auf dem Smartphone wird die Navigation zu einer festen Leiste am unteren Rand.  
- Tastaturbedienbar: sichtbarer Fokusring auf allen interaktiven Elementen, Dialoge schließen mit `Esc`, Fokus-Falle im offenen Dialog.  
- Kontrastverhältnis mindestens 4,5:1 für Text. Bernstein `#E8A03C` wird nur mit dunkler Schrift verwendet.  
- `prefers-reduced-motion` wird respektiert.  
- Farbe ist nie der alleinige Informationsträger: Einnahmen und Ausgaben tragen zusätzlich ein Vorzeichen.  
- Keine Konsolenfehler im Produktivbuild.

## Definition of Done

- [ ] Alle fünf Routen sind erreichbar und über die Navigation verlinkt.  
- [ ] Eine Transaktion lässt sich anlegen, bearbeiten und löschen; die Änderung ist nach einem Neuladen der Seite noch vorhanden.  
- [ ] Ein Kategoriebudget lässt sich setzen; das Tidenband reagiert korrekt, auch bei Überschreitung.  
- [ ] Der Monatswechsel funktioniert auf Übersicht, Budgets und Auswertung konsistent.  
- [ ] Export erzeugt eine gültige JSON-Datei, Import derselben Datei stellt den Zustand vollständig wieder her.  
- [ ] Demo-Daten erzeugen mindestens drei Monate Historie, damit die Auswertung sinnvoll aussieht.  
- [ ] Die App ist über eine öffentliche Vercel-URL erreichbar.  
- [ ] Lighthouse: Performance und Accessibility jeweils mindestens 90\.

## Nicht im Umfang

- Bankkonten-Anbindung, Kontoimport, PSD2/FinTS  
- Nutzerkonten, Login, Synchronisierung über mehrere Geräte  
- Mehrere Währungen gleichzeitig, Wechselkurse  
- Wiederkehrende Buchungen (Kandidat für Version 2\)  
- Sparziele, Schulden, Vermögensübersicht  
- Mehrbenutzer- oder Haushaltsmodus

## Vorgehen mit Claude Code

Empfohlene Reihenfolge, jeweils ein Commit pro Schritt:

1. Projekt aufsetzen (`create-next-app`, TypeScript, Tailwind, App Router), Designtokens und Schriften einrichten, leeres Layout mit Navigation über alle fünf Routen.  
2. Datenmodell, Context, Reducer und `localStorage`\-Persistenz inklusive Demo-Daten-Generator.  
3. Transaktionen: Liste, Dialog zum Anlegen und Bearbeiten, Filter.  
4. Budgets inklusive Tidenband-Komponente (wird auch auf der Übersicht wiederverwendet).  
5. Übersicht.  
6. Auswertung mit Recharts.  
7. Einstellungen inklusive Export und Import.  
8. Durchgang für Barrierefreiheit und mobile Ansicht, dann Deployment auf Vercel.

Nach jedem Schritt: Build ausführen und die betroffene Route im Browser prüfen, bevor der nächste Schritt beginnt.  
