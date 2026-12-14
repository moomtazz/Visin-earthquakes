// "How deep": the ground cut open from west to east, one dot per earthquake. It has the width and the longitude scale of the map,
// so an earthquake hangs straight under its dot on the map. Same parameters as the map: `year`, `region`, `hover`, `quake`.
(function () {
  const MUTED = "#5F6B7A", SELECT = "#1D4ED8", HEIGHT = 170, BOTTOM = 700, TOP_PAD = 6, LOW_PAD = 10;
  const [LON0, LON1] = DATA.box;
  const radius = (width) => Math.min(2.6, Math.max(1.6, 2.2 * width / 980));

  window.DEPTH = {
    height: () => HEIGHT,
    toPixel: (q, width) => [(q.lon - LON0) * width / (LON1 - LON0), TOP_PAD + q.depth / BOTTOM * (HEIGHT - TOP_PAD - LOW_PAD)],
    radius: (q, width) => radius(width),
  };

  const CHOSEN = "(year === 0 || datum.year === year) && (region === '' || datum.region === region)";
  const size = (extra) => ({ expr: `PI * pow(clamp(2.2 * width / 980, 1.6, 2.6) + ${extra}, 2)` });
  const x = { field: "lon", type: "quantitative", axis: null, scale: { domain: [LON0, LON1], nice: false, zero: false } };
  const y = { field: "depth", type: "quantitative", axis: null, scale: { domain: [0, BOTTOM], nice: false, range: [TOP_PAD, HEIGHT - LOW_PAD] } };

  window.depthSpec = (T, state, width, deep) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width, height: HEIGHT, autosize: "none", padding: 0,
    data: { name: "quakes" },
    params: [{ name: "year", value: state.year }, { name: "region", value: state.region }, { name: "hover", value: -1 }, { name: "quake", value: state.quake }],
    view: { fill: "#F0F4F8" },
    layer: [
      // Where the earthquakes deeper than 300 km are, as in Assignment 2.
      { data: { values: [{ lon: deep[0], to: deep[1], depth: 300, low: BOTTOM }] }, mark: { type: "rect", color: MAP.color.s, opacity: .1 },
        encoding: { x, x2: { field: "to" }, y, y2: { field: "low" } } },
      { data: { values: [70, 300, 700].map((depth) => ({ depth })) }, mark: { type: "rule", color: "#CBD4DE" }, encoding: { y } },
      { transform: [{ filter: `!(${CHOSEN})` }], mark: { type: "circle", color: "#A9B4C0", opacity: .45, size: size(0), clip: true }, encoding: { x, y } },
      { transform: [{ filter: CHOSEN }], mark: { type: "circle", opacity: 1, size: size(0), clip: true },
        encoding: { x, y, color: { field: "cls", type: "nominal", legend: null, scale: { domain: ["s", "i", "d"], range: [MAP.color.s, MAP.color.i, MAP.color.d] } } } },
      // Depth labels sit under their line at the right edge; a white copy underneath keeps them readable over dots.
      ...[{ stroke: "#F0F4F8", strokeWidth: 5, color: "#F0F4F8" }, { color: MUTED }].map((style) => ({
        data: { values: [70, 300, 700].map((depth) => ({ lon: LON1, depth, label: depth + " km" })) },
        mark: { type: "text", align: "right", dx: -6, dy: { expr: "datum.depth === 700 ? -9 : 11" }, ...style },
        encoding: { x, y, text: { field: "label" } } })),
      ...[["white", 5], [SELECT, 3]].map(([color, strokeWidth]) => ({
        transform: [{ filter: "datum.id === (hover >= 0 ? hover : quake)" }],
        mark: { type: "point", filled: false, opacity: 1, color, strokeWidth, size: size(5) }, encoding: { x, y } })),
    ],
  });
})();
