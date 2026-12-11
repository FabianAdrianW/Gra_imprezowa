# Ekipa — gry imprezowe

4 gry imprezowe na jeden telefon: **Tabu, Impostor, Tajniacy i Czółko**. ok. 1700 polskich haseł, działa offline (PWA).

**Zagraj:** https://fabianadrianw.github.io/Gra_imprezowa/ (na telefonie: „Dodaj do ekranu głównego”)

> *EN: Four party games on one phone — Taboo-, Impostor-, Codenames- and Heads Up-style — as an offline-first PWA. ~1,700 hand-curated Polish prompts, no backend, no build step: vanilla ES modules, a service worker for offline play, Web Audio for sound, vibration and Wake Lock so the screen stays on, and device-orientation sensors for the tilt-to-answer mode.*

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
