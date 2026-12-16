# Front Office — BasketballSim franchise edition

A dependency-free browser-based successor to the original Windows WPF prototype. The original C# application is preserved unchanged.

## Play

Open `franchise/index.html` in a modern browser after cloning this branch. Alternatively, from the repository root run `python -m http.server 8000` and visit `http://localhost:8000/franchise/`. No account, packages, server-side logic or paid services are required.

Select a franchise and seed. Manage strategy, trades, roster, draft and contracts; advance through regular seasons, playoffs and offseasons. Save locally or export a JSON save file. Browser local storage behavior for file URLs varies; export/import works independently.

## Implemented

- 30 fictionalized franchises, 450 players, seeded generation, eight management screens.
- 82 games per club, 41 home and 41 away, no duplicate team appearances per day.
- Ratings, shooting, defense, pace and strategy affect results. Player points exactly reconcile with team scores; rebounds and assists are synthetic estimates.
- 16-team, four-round, best-of-seven playoff bracket with championship history.
- Age and potential-driven progression, retirement, expiring contracts, cap-aware free agency, one user rookie selection per offseason, CPU roster replenishment.
- Simplified $160M cap, one-for-one CPU trades and midseason trade deadline.
- JSON save/import/export; deterministic random state persisted in saves.

## Tests

Run `node franchise/engine.test.js` with Node.js. The regression suite covers nine simulated seasons, deterministic generation, schedule balance, box-score conservation, records, playoff progression, JSON round-trip and unique player IDs. The engine and test code were executed in a JavaScript isolate during development; the browser script was syntax checked. Interactive browser rendering and real Node CLI execution were not verified in that environment.

## Deliberate scope limits

This is a playable MVP, not an NBA rules emulator. Initial rosters are generated rather than selected via the legacy fantasy draft. The offseason user draft is a single priority selection, not a realistic lottery or full two-round draft. CPU roster filling is basic; trades are single-player exchanges; salaries and statistics are simplified; no injuries, staff, awards, detailed rotations, possession-level simulation, multi-team trades or WPF-save migration. Imported saves should come from this application; validation is structural rather than comprehensive. No automatic deployment has been configured.

The existing WPF version remains in `BasketballSim/`; its build and runtime were not changed or tested.
