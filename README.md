# Ekipa – gry imprezowe

Cztery gry towarzyskie na jednym telefonie: **Tabu**, **Impostor**, **Tajniacy** i **Czółko**. Ponad 1900 haseł po polsku, własne talie, działa offline (PWA).

**Zagraj:** https://fabianadrianw.github.io/Gra_imprezowa/

- Na telefonie: otwórz link i dodaj do ekranu głównego (Safari: Udostępnij → Do ekranu początkowego; Chrome: ⋮ → Zainstaluj aplikację).
- Na komputerze gra wyświetla się w ramce telefonu, obok jest kod QR do zeskanowania.

## Struktura
- `index.html`, `app.css`, `app.js` – aplikacja (vanilla JS, bez budowania)
- `data/*.js` – bazy haseł (Tabu, Czółko, Tajniacy, Impostor)
- `sw.js`, `manifest.webmanifest` – tryb offline i instalacja
