# Ebbe-Clip

`ebbe-clip.mp4`: 25 s, 1920 × 1080, 30 Bilder/s, ohne Ton.

Neu erzeugen (braucht Playwright mit Chromium und ffmpeg):

```bash
npm run build                # App bauen
node video/aufnehmen.cjs     # App-Ansichten mit Demo-Daten nach material/ aufnehmen
node video/rendern.cjs       # Clip rendern
```

Texte und Zeiten stehen in `clip.html`. Einzelne Standbilder: `node video/rendern.cjs 3 8.2 14`.
