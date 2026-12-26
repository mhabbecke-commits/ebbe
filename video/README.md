# Ebbe-Clip

Je 25 s, 30 Bilder/s, ohne Ton:

- `ebbe-clip.mp4`: Querformat, 1920 × 1080
- `ebbe-clip-hoch.mp4`: Hochformat für Reels, TikTok und Shorts, 1080 × 1920

Neu erzeugen (braucht Playwright mit Chromium und ffmpeg):

```bash
npm run build                # App bauen
node video/aufnehmen.cjs     # App-Ansichten mit Demo-Daten nach material/ aufnehmen
node video/rendern.cjs       # Querformat rendern
node video/rendern.cjs --hoch  # Hochformat rendern
```

Texte und Zeiten stehen in `clip.html` und gelten für beide Formate. Einzelne Standbilder: `node video/rendern.cjs 3 8.2 14`.
