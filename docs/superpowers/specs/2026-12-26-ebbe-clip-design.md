# Ebbe-Clip — Design

**Absicht:** Kurzes Video, das Ebbe vorstellt. Ohne Ton verständlich, ca. 25 s, 1920 × 1080, MP4.
Zielgruppe und Einsatzort sind noch nicht festgelegt.

| Zeit | Bild | Text |
|---|---|---|
| 0–5 s | Kleine Beträge erscheinen nacheinander | „40 € pro Woche für Lieferdienste.“ |
| 5–9 s | Beträge fließen zu einer Summe zusammen | „2.080 € im Jahr.“ |
| 9–16 s | Tidenband läuft über den Monat zurück, Planlinie erscheint | „Sehen, wo der Monat steht.“ |
| 16–21 s | Echte App-Ansichten mit Demo-Daten | „Ohne Konto. Alles bleibt auf deinem Gerät.“ |
| 21–25 s | Name und Slogan auf Petrol | „Ebbe. Am Monatsende weißt du, warum.“ |

**Leitplanken:** Farben, Schriften und Ton aus `REQUIREMENTS.md`. Keine Ausrufezeichen, Emojis, Konfetti.

**Nicht im Umfang:** Änderungen an der App, Tonspur. (Die Hochkant-Version kam am 26.12.2026 auf Wunsch dazu.)

**Ansätze:** (1) HTML-Zeitleiste, Bild für Bild mit Playwright gerendert — gewählt: keine neuen
Abhängigkeiten, exakt reproduzierbar, nutzt die Schriften der App. (2) Remotion — komfortabler, aber
schwere Abhängigkeit für einen Clip. (3) Generative KI-Videos — Texte und Oberfläche nicht verlässlich.
