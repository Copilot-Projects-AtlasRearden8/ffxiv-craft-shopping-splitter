# Project status

## Built

Craft Gather is a dependency-free, offline-first web app for combining ingredient lists from multiple recipes into zone-grouped gathering checklists. It supports checked-item progress, recipe JSON input, loading saved JSON, and downloading a versioned checklist JSON. Includes input validation, a sample recipe set, a responsive interface, README, and MIT license.

## Run

Open `index.html` in a modern browser. Alternatively, run `python3 -m http.server 8000` and visit `http://localhost:8000`. Tests require Node.js 18 or newer: `npm test`.

## Verification

- `npm test`: passed, 5 tests.
- `node --check core.js` and `node --check app.js`: passed.
- Google Chrome headless opened `index.html` via `file://` and rendered the initial checklist UI.
- Confirmed application files contain no external URLs or secret-like strings; verified the required LICENSE copyright line.

## Known gaps

- Recipes must be entered as JSON; the app does not import game data or fetch recipes.
- Working recipes and checked state remain in page memory until explicitly saved as JSON; there is no automatic browser storage.
- Recipes cannot be edited individually; clear the list and add the desired recipes again.
