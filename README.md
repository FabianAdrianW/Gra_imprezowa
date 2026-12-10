# Ekipa — gry imprezowe

4 gry imprezowe na jeden telefon: **Tabu, Impostor, Tajniacy i Czółko**. 1500+ polskich haseł, działa offline (PWA).

Styl: *Late-Night Sticker Pop* — neo-brutalizm z naklejkami, ciemne tło, osobny kolor każdej gry.

## Uruchomienie lokalne

```bash
python3 -m http.server 8080   # albo: npx serve .
```

Otwórz `http://localhost:8080`. Moduły ES nie działają z `file://`.

## Struktura

- `index.html`, `manifest.json`, `sw.js` — powłoka PWA i cache offline
- `css/` — `tokens.css` (design tokens), `base.css`, `components.css`, `screens.css`, `animations.css`
- `js/` — `main.js` (start), `router.js`, `state.js` (localStorage), `data-loader.js`, `audio.js` (dźwięki z Web Audio), `haptics.js`, `wakelock.js`, `sensors.js` (przechył w Czółku), `ui/`, `screens/`, `games/`
- `assets/svg/` — logo, maskotki, karty, ilustracje, konfetti, ikony (SVG sprite)
- `data/` — talie haseł (nie zmieniać formatu)

## Wdrożenie

GitHub Pages z gałęzi `main` (katalog główny). Wszystkie ścieżki są względne (`./`). Po zmianie plików podbij wersję `CACHE` w `sw.js`.

Skróty: `#tabu`, `#impostor`, `#tajniacy`, `#czolko` otwierają od razu ustawienia gry.
