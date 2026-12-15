// "How deep": the ground cut open from west to east, one dot per earthquake. It has the width and the longitude scale of the map,
// so an earthquake hangs straight under its dot on the map, zoomed in or not.
(function () {
  const HEIGHT = 330, BOTTOM = 700, TOP_PAD = 8, LOW_PAD = 12;
  window.DEPTH = {
    height: () => HEIGHT,
    toPixel: (q, width) => [(q.lon - VIEW.lon0) * width / VIEW.span, TOP_PAD + q.depth / BOTTOM * (HEIGHT - TOP_PAD - LOW_PAD)],
    radius: (q, width) => Math.min(2.6, Math.max(1.6, 2.2 * width / 980)) * Math.min(2, Math.sqrt(FULL.span / VIEW.span)),
  };
  const size = (extra) => ({ expr: `PI * pow(clamp(2.2 * width / 980, 1.6, 2.6) * min(2, sqrt(${FULL.span} / span)) + ${extra}, 2)` });
  const x = { field: "lon", type: "quantitative", axis: null, scale: { domain: [{ expr: "lon0" }, { expr: "lon0 + span" }], nice: false, zero: false } };
  const y = { field: "depth", type: "quantitative", axis: null, scale: { domain: [0, BOTTOM], nice: false, range: [TOP_PAD, HEIGHT - LOW_PAD] } };

  window.depthSpec = (T, values, width, deep) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width, height: HEIGHT, autosize: "none", padding: 0,
    data: { name: "quakes" },
    params: params(values),
    view: { fill: COLOR.sea },
    layer: [
      // Where the earthquakes deeper than 300 km are, as in Assignment 2.
      { data: { values: [{ lon: deep[0], to: deep[1], depth: 300, low: BOTTOM }] }, mark: { type: "rect", color: COLOR.d, opacity: .07, clip: true },
        encoding: { x, x2: { field: "to" }, y, y2: { field: "low" } } },
      { data: { values: [70, 300, 700].map((depth) => ({ depth })) }, mark: { type: "rule", color: "#CBD4DE" }, encoding: { y } },
      { transform: [{ filter: "!" + CHOSEN }], mark: { type: "circle", color: COLOR.off, opacity: .45, size: size(0), clip: true }, encoding: { x, y } },
      { transform: [{ filter: CHOSEN }], mark: { type: "circle", opacity: 1, size: size(0), clip: true },
        encoding: { x, y, color: { field: "cls", type: "nominal", legend: null, scale: { domain: ["s", "i", "d"], range: [COLOR.s, COLOR.i, COLOR.d] } } } },
      // The deepest chosen earthquake carries its depth as words: in Round 1 all five participants read the depth off
      // the 300 km line instead of the number in the sentence (task V3). The label sits on the side with more room.
      ...[["left", "<="], ["right", ">"]].flatMap(([align, side]) => [{ stroke: COLOR.sea, strokeWidth: 5, color: COLOR.sea }, { color: COLOR.ink }].map((style) => ({
        transform: [{ filter: CHOSEN }, { window: [{ op: "row_number", as: "rank" }], sort: [{ field: "depth", order: "descending" }] },
          { filter: `datum.rank === 1 && datum.lon ${side} lon0 + span * 0.6` },
          { calculate: `'${T.deepest} ' + format(datum.depth, '.0f') + ' km'`, as: "label" }],
        mark: { type: "text", align, dx: align === "left" ? 10 : -10, fontSize: 15, fontWeight: 700, clip: true, ...style },
        encoding: { x, y, text: { field: "label" } } }))),
      // Depth labels sit under their line at the right edge; a thick copy in the sea colour keeps them readable over dots.
      ...[{ stroke: COLOR.sea, strokeWidth: 5, color: COLOR.sea }, { color: COLOR.muted }].map((style) => ({
        data: { values: [70, 300, 700].map((depth) => ({ depth, label: depth + " km" })) },
        mark: { type: "text", align: "right", dx: -6, dy: { expr: "datum.depth === 700 ? -9 : 11" }, ...style },
        encoding: { x: { value: "width" }, y, text: { field: "label" } } })),
      ...[["white", 5], [COLOR.select, 3]].map(([color, strokeWidth]) => ({
        transform: [{ filter: "datum.id === (hover >= 0 ? hover : quake)" }],
        mark: { type: "point", filled: false, opacity: 1, color, strokeWidth, size: size(5), clip: true }, encoding: { x, y } })),
    ],
  });
})();
