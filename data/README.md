# Data sources

| File | Source | What we did to it |
|---|---|---|
| `earthquakes_indonesia_2016_2025_original.xlsx` | U.S. Geological Survey (2026), ANSS Comprehensive Earthquake Catalog (ComCat), accessed 6 October 2026. [Query](https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2016-01-01&endtime=2026-01-01&minmagnitude=5&minlatitude=-11&maxlatitude=6&minlongitude=95&maxlongitude=141) | Nothing. 2,000 rows, one per earthquake, M5+, 11°S–6°N, 95–141°E. Times are UTC. |
| `ne_50m_land.geojson` | Natural Earth 1:50m land, public domain, <https://www.naturalearthdata.com> | Nothing. |
| `cities_indonesia.csv` | Natural Earth 1:10m populated places (simple), public domain, accessed 14 December 2026. [File](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_populated_places_simple.geojson) | Kept the rows with `adm0name` = Indonesia (105) and the name, coordinates and `pop_max`. Merged a duplicate Bandar Lampung (104 left). Modern spelling for Banjarmasin, Pekalongan, Prabumulih and Palangka Raya. |

No file holds data about a person.

The box is a rectangle, not a border: it also holds earthquakes of the southern Philippines and Timor-Leste.
