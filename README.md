# Indonesia's strong earthquakes, 2016-2025

Interactive dashboard for the EA234506 Final Project, Track D, by Kay's Family (Group 05). It adds interactions to our view-only dashboard of Assignment 2.

## Run it

Open `index.html` in a browser. Nothing to install, no server needed. To serve it instead:

```bash
python -m http.server 8123
```

and open <http://localhost:8123/>. Add `?lang=en` for English. The read-aloud button uses the browser's own voices. Chrome and Microsoft Edge have an Indonesian one when online; those voices are made by Google and Microsoft servers, which receive the sentence that is read.

## Where things are

| Path | What |
|---|---|
| `index.html`, `app/` | the interactive dashboard (HTML, CSS, JavaScript and Vega-Lite) |
| `dashboard-2d/` | the view-only dashboard of Assignment 2, the starting point |
| `immersive/` | the A-Frame scene of Assignment 2 |
| `vendor/` | Vega, Vega-Lite and Vega-Embed, stored here so the page works offline |
| `data/` | the data and its sources |

## What you can do

- **Find a city:** the map zooms to a 100 km circle and counts the earthquakes inside it.
- **Choose a year or a region**, in the menus or on the bars: every chart follows.
- **Choose an M7+ earthquake:** see what followed within 100 km in 30 days.
- **Point at or click a dot** on the map or in the cross-section: date, strength, place and depth.
- **Without a pointer:** every choice has a menu or a button that works with the keyboard, the list shows the selection as text, and the answer can be read aloud.

## Rebuild the data

```bash
pip install pandas openpyxl shapely
python tools/build_data.py    # app/data.js
```

Font: Plus Jakarta Sans, SIL Open Font License (`app/fonts/OFL.txt`).
