# Ekipa — gry imprezowe

4 gry imprezowe na jeden telefon: **Tabu, Impostor, Tajniacy i Czółko**. Po polsku (ok. 1970 haseł) i po angielsku (ok. 2090), działa offline (PWA). Język zmienia przełącznik PL/EN na ekranie głównym albo w ustawieniach. W Impostorze każdy gracz wybiera dodatkowo język swojego hasła, więc można grać w mieszanym towarzystwie (tłumaczenia: `data/impostor-i18n.js`).

**Zagraj:** https://fabianadrianw.github.io/Gra_imprezowa/ (na telefonie: „Dodaj do ekranu głównego”)

> *EN: Four party games on one phone — Taboo-, Impostor-, Codenames- and Heads Up-style — as an offline-first PWA. Bilingual (PL/EN toggle) with ~1,970 Polish and ~2,090 English prompts, no backend, no build step: vanilla ES modules, a service worker for offline play, Web Audio for sound, vibration and Wake Lock so the screen stays on, and device-orientation sensors for the tilt-to-answer mode.*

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
- `data/` — polskie talie haseł, `data/en/` — angielskie (ten sam format, nie zmieniać)
- `js/copy.js` / `js/copy.en.js` — teksty interfejsu PL / EN, `js/language.js` — przełączanie języka

## Wdrożenie

GitHub Pages z gałęzi `main` (katalog główny). Wszystkie ścieżki są względne (`./`). Po zmianie plików podbij wersję `CACHE` w `sw.js`.

Skróty: `#tabu`, `#impostor`, `#tajniacy`, `#czolko` otwierają od razu ustawienia gry.
