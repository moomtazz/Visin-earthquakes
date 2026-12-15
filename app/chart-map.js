// "Where": one Vega-Lite spec, one dot per earthquake. `hover` and `quake` hold the id of one earthquake, -1 = none.
(function () {
  // A plain degree grid: one degree is equally long both ways, so a pixel converts back to a place with one division.
  const zoom = () => Math.min(2, Math.sqrt(FULL.span / VIEW.span));
  window.MAP = {
    densityBins: [
      { min: 1, color: "#527EA5", size: 40 },
      { min: 5, color: "#24548F", size: 150 },
      { min: 15, color: "#10295B", size: 420 },
    ],
    height: (width) => width * RATIO,
    toPixel: (q, width) => [(q.lon - VIEW.lon0) * width / VIEW.span, (VIEW.lat1 - q.lat) * width / VIEW.span],
    fromPixel: (x, y, width) => ({ lon: VIEW.lon0 + x * VIEW.span / width, lat: VIEW.lat1 - y * VIEW.span / width }),
    // The drawn radius in pixels, the ring of an M7+ included; the same rule as `area` below.
    radius: (q, width) => (1.8 + (q.mag - 5) * 1.4) * Math.min(1.2, Math.max(.65, width / 980)) * zoom() + (q.mag >= 7 ? 4 : 0),
  };
  const shape = (ring) => ({ type: "Feature", geometry: { type: "Polygon", coordinates: [[...ring, ring[0]]] } });
  const ellipse = (lon, lat, rx, ry) => Array.from({ length: 48 }, (_, i) => [lon + rx * Math.cos(i * Math.PI / 24), lat + ry * Math.sin(i * Math.PI / 24)]);

  const at = { longitude: { field: "lon", type: "quantitative" }, latitude: { field: "lat", type: "quantitative" } };
  const area = (extra) => ({ as: "area", calculate: `PI * pow((1.8 + (datum.mag - 5) * 1.4) * clamp(width / 980, 0.65, 1.2) * min(2, sqrt(${FULL.span} / span)) + ${extra}, 2)` });
  const size = { field: "area", type: "quantitative", scale: null };
  const depthColor = { field: "cls", type: "nominal", legend: null, scale: { domain: ["s", "i", "d"], range: [COLOR.s, COLOR.i, COLOR.d] } };
  const OVERVIEW = "span > 40 && width >= 560";                // words only where they do not cover a small or zoomed-in map

  // Cities to name on the zoomed-in map: the largest first, leaving out those whose names would collide.
  const named = [];
  for (const [name, lat, lon] of DATA.cities) if (!named.some((c) => Math.abs(c.lon - lon) < 1 && Math.abs(c.lat - lat) < .2)) named.push({ name, lat, lon });

  window.mapSpec = (T, values, width) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width, height: MAP.height(width), autosize: "none", padding: { left: 0, right: 0, top: 0, bottom: 24 },
    data: { name: "quakes" },
    params: params(values),
    projection: { type: "identity", reflectY: true, scale: { expr: "width / span" }, translate: { expr: "[-lon0 * width / span, lat1 * width / span]" } },
    view: { fill: COLOR.sea },
    resolve: { scale: { color: "independent", size: "independent" } },
    layer: [
      { data: { values: DATA.land.map(shape) }, mark: { type: "geoshape", fill: "#D7E0EA", stroke: "#8FA2B8", strokeWidth: .6, clip: true } },
      // Each circle counts the selected earthquakes in one half-degree cell.
      { transform: [
          { filter: "density === 1 && " + CHOSEN },
          { calculate: "floor(datum.lon * 2) / 2 + 0.25", as: "blon" },
          { calculate: "floor(datum.lat * 2) / 2 + 0.25", as: "blat" },
          { aggregate: [{ op: "count", as: "cnt" }], groupby: ["blon", "blat"] },
        ],
        mark: { type: "circle", opacity: 1, stroke: "white", strokeWidth: 0.4, clip: true },
        encoding: {
          longitude: { field: "blon", type: "quantitative" },
          latitude: { field: "blat", type: "quantitative" },
          size: { field: "cnt", type: "quantitative", legend: null, scale: { type: "threshold", domain: MAP.densityBins.slice(1).map(b => b.min), range: MAP.densityBins.map(b => b.size) } },
          color: { field: "cnt", type: "quantitative", legend: null, scale: { type: "threshold", domain: MAP.densityBins.slice(1).map(b => b.min), range: MAP.densityBins.map(b => b.color) } },
        } },
      // Point mode: not chosen = pale grey underneath; chosen = crisp Seismic Thermal palette.
      { transform: [{ filter: "density === 0 && !(" + CHOSEN + ")" }, area(0)], mark: { type: "circle", color: COLOR.off, opacity: .35 }, encoding: { ...at, size } },
      { transform: [{ filter: "density === 0 && " + CHOSEN }, area(0)], mark: { type: "circle", opacity: 1, stroke: "white", strokeWidth: .4 }, encoding: { ...at, color: depthColor, size } },
      { transform: [{ filter: "density === 0 && datum.mag >= 7 && " + CHOSEN }, area(4)], mark: { type: "point", filled: false, opacity: 1, strokeWidth: 1.8 },
        encoding: { ...at, color: depthColor, size } },

      // The 100 km circle round the chosen point.
      { data: { sequence: { start: 0, stop: 73, as: "i" } },
        transform: [{ filter: "place === 1" }, { calculate: `cLon + ${DATA.nearKm / 111.195} / cos(cLat * PI / 180) * cos(datum.i * PI / 36)`, as: "lon" },
          { calculate: `cLat + ${DATA.nearKm / 111.195} * sin(datum.i * PI / 36)`, as: "lat" }],
        mark: { type: "line", color: COLOR.select, strokeWidth: 2, clip: true }, encoding: { ...at, order: { field: "i" } } },
      // Names of cities, only when zoomed in; the chosen city always.
      ...[["square", {}], ["text", {}]].map(([type]) => ({
        data: { values: DATA.cities.map(([name, lat, lon]) => ({ name, lat, lon, big: named.some((c) => c.name === name) })) },
        transform: [{ filter: "datum.name === city || (span < 20 && width >= 560 && datum.big && !(abs(datum.lon - cLon) < 1 && abs(datum.lat - cLat) < 0.2))" }],
        mark: type === "square" ? { type, size: 50, opacity: 1, color: COLOR.ink, stroke: "white" }
          : { type, align: "left", dx: 8, color: COLOR.ink },
        encoding: { ...at, ...(type === "text" && { text: { field: "name" } }) } })),

      // Names of the islands.
      { data: { values: T.islands.map(([name, lon, lat]) => ({ name, lon, lat })) }, transform: [{ filter: OVERVIEW }],
        mark: { type: "text", fontWeight: 600, color: COLOR.muted }, encoding: { ...at, text: { field: "name" } } },

      // Longitudes under the map, latitudes at its west edge; every 10 and 5 degrees, or 2 and 1 when zoomed in.
      { data: { values: Array.from({ length: 23 }, (_, i) => 96 + 2 * i).map((lon) => ({ lon, label: T.east(lon) })) },
        transform: [{ filter: "(span < 20 || datum.lon % 10 === 0) && (datum.lon - lon0) * width / span > 26 && (lon0 + span - datum.lon) * width / span > 26" }, { calculate: `lat1 - span * ${RATIO}`, as: "lat" }],
        mark: { type: "text", dy: 14, color: COLOR.muted, clip: false }, encoding: { ...at, text: { field: "label" } } },
      { data: { values: Array.from({ length: 17 }, (_, i) => i - 10).map((y) => ({ lat: y, label: T.north(y) })) },
        transform: [{ filter: `width >= 560 && (span < 20 || datum.lat % 5 === 0) && datum.lat < lat1 - span * 0.01 && datum.lat > lat1 - span * ${RATIO - .02}` }, { calculate: "lon0", as: "lon" }],
        mark: { type: "text", align: "left", dx: 4, color: COLOR.muted }, encoding: { ...at, text: { field: "label" } } },

      // The earthquake under the pointer, or the selected one: a blue ring on a white one.
      ...[["white", 5], [COLOR.select, 3]].map(([color, strokeWidth]) => ({
        transform: [{ filter: "datum.id === (hover >= 0 ? hover : quake)" }, area(5)],
        mark: { type: "point", filled: false, opacity: 1, color, strokeWidth }, encoding: { ...at, size } })),
    ],
  });
})();
