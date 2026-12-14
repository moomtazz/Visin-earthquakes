// "Where": one Vega-Lite spec, one dot per earthquake. Parameters: `year` (0 = all), `region` ("" = all),
// `hover` and `quake` (the id of one earthquake, -1 = none). Colours and sizes are those of the Assignment 2 dashboard.
(function () {
  const COLOR = { s: "#F1948A", i: "#C0392B", d: "#5B140B" }, INK = "#141A22", MUTED = "#5F6B7A", SELECT = "#1D4ED8";
  const [LON0, LON1, LAT0, LAT1] = DATA.box;

  // A plain degree grid: one degree is equally long both ways, so a pixel converts back to a place with one division.
  window.MAP = {
    ratio: (LAT1 - LAT0) / (LON1 - LON0),
    toPixel: (q, width) => [(q.lon - LON0) * width / (LON1 - LON0), (LAT1 - q.lat) * width / (LON1 - LON0)],
    // The drawn radius in pixels, the ring of an M7+ included; the same rule as `area` below.
    radius: (q, width) => (1.8 + (q.mag - 5) * 1.4) * Math.min(1.2, Math.max(.65, width / 980)) + (q.mag >= 7 ? 4 : 0),
    color: COLOR,
  };
  const shape = (ring) => ({ type: "Feature", geometry: { type: "Polygon", coordinates: [[...ring, ring[0]]] } });
  const ellipse = (lon, lat, rx, ry) => Array.from({ length: 48 }, (_, i) => [lon + rx * Math.cos(i * Math.PI / 24), lat + ry * Math.sin(i * Math.PI / 24)]);

  const CHOSEN = "(year === 0 || datum.year === year) && (region === '' || datum.region === region)";
  const at = { longitude: { field: "lon", type: "quantitative" }, latitude: { field: "lat", type: "quantitative" } };
  const area = (extra) => `PI * pow((1.8 + (datum.mag - 5) * 1.4) * clamp(width / 980, 0.65, 1.2) + ${extra}, 2)`;
  const depthColor = { field: "cls", type: "nominal", legend: null, scale: { domain: ["s", "i", "d"], range: [COLOR.s, COLOR.i, COLOR.d] } };

  window.mapSpec = (T, state, width) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container", height: width * MAP.ratio, autosize: { type: "fit-x", contains: "padding" },
    padding: { left: 0, right: 0, top: 0, bottom: 24 },
    data: { name: "quakes" },
    params: [{ name: "year", value: state.year }, { name: "region", value: state.region }, { name: "hover", value: -1 }, { name: "quake", value: state.quake }],
    projection: { type: "identity", reflectY: true, scale: { expr: `width / ${LON1 - LON0}` },
      translate: { expr: `[${-LON0} * width / ${LON1 - LON0}, ${LAT1} * width / ${LON1 - LON0}]` } },
    view: { fill: "#F0F4F8" },
    layer: [
      { data: { values: DATA.land.map(shape) }, mark: { type: "geoshape", fill: "#C5D0DC", stroke: "#9FB0C2", strokeWidth: .5, clip: true } },
      // Not chosen: pale grey, underneath.
      { transform: [{ filter: `!(${CHOSEN})` }, { calculate: area(0), as: "area" }],
        mark: { type: "circle", color: "#A9B4C0", opacity: .45, clip: true },
        encoding: { ...at, size: { field: "area", type: "quantitative", scale: null } } },
      { transform: [{ filter: CHOSEN }, { calculate: area(0), as: "area" }],
        mark: { type: "circle", opacity: 1, stroke: "white", strokeWidth: .35, clip: true },
        encoding: { ...at, color: depthColor, size: { field: "area", type: "quantitative", scale: null } } },
      { transform: [{ filter: `datum.mag >= 7 && ${CHOSEN}` }, { calculate: area(4), as: "area" }],
        mark: { type: "point", filled: false, opacity: 1, strokeWidth: 1.5, clip: true },
        encoding: { ...at, color: depthColor, size: { field: "area", type: "quantitative", scale: null } } },
      // Names of the islands and the note of the densest place, as in Assignment 2; left out where they would cover a phone-sized map.
      { data: { values: T.islands.map(([name, lon, lat]) => ({ name, lon, lat })) },
        mark: { type: "text", fontWeight: 600, color: MUTED }, encoding: { ...at, text: { field: "name" }, opacity: { condition: { test: "width < 560", value: 0 }, value: 1 } } },
      { transform: [{ filter: "width >= 560 && year === 0 && region === ''" }], data: { values: [shape(ellipse(124.05, .62, 3.2, 1.5))] },
        mark: { type: "geoshape", filled: false, stroke: "#B9770E", strokeWidth: 1.5, strokeDash: [5, 4] } },
      { transform: [{ filter: "width >= 560 && year === 0 && region === ''" }], data: { values: [{ lon: 120.6, lat: 3.2 }] },
        mark: { type: "text", align: "right", fontWeight: 600, color: "#B9770E", text: T.densest }, encoding: at },
      { data: { values: [100, 110, 120, 130].map((lon) => ({ lon, lat: LAT0, label: T.east(lon) })) },
        mark: { type: "text", dy: 14, color: MUTED, clip: false }, encoding: { ...at, text: { field: "label" } } },
      { data: { values: [5, 0, -5, -10].map((lat) => ({ lon: LON0, lat, label: T.north(lat) })) },
        mark: { type: "text", align: "left", dx: 4, color: MUTED }, encoding: { ...at, text: { field: "label" }, opacity: { condition: { test: "width < 560", value: 0 }, value: 1 } } },
      // The earthquake under the pointer, or the selected one: a blue ring on a white one.
      ...[["white", 5], [SELECT, 3]].map(([color, strokeWidth]) => ({
        transform: [{ filter: "datum.id === (hover >= 0 ? hover : quake)" }, { calculate: area(5), as: "area" }],
        mark: { type: "point", filled: false, opacity: 1, color, strokeWidth },
        encoding: { ...at, size: { field: "area", type: "quantitative", scale: null } },
      })),
    ],
  });
})();
