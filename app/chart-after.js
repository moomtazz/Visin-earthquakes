// "What follows": one bar per earthquake of M7 or more, from shallow to deep, as long as the number of M5+ earthquakes
// within 100 km in the 30 days after it. `main` is the id of the chosen one, -1 = none.
(function () {
  const NAMES = 178;                                           // room for the names; a click on a name counts too
  window.afterSpec = (T, values, rows) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container", height: rows.length * 26, autosize: { type: "fit-x", contains: "padding" },
    data: { values: rows },
    params: params(values),
    encoding: { y: { field: "label", type: "nominal", sort: null, title: null, scale: { paddingInner: .3 },
      axis: { ticks: false, domain: false, labelPadding: 10, labelLimit: NAMES, minExtent: NAMES, maxExtent: NAMES, labelColor: COLOR.ink } } },
    layer: [
      { mark: { type: "bar", cornerRadiusEnd: 3 },
        encoding: {
          x: { field: "n", type: "quantitative", axis: null, scale: { domain: [0, Math.max(...rows.map((r) => r.n)) * 1.2], nice: false } },
          color: { field: "cls", type: "nominal", legend: null, scale: { domain: ["s", "i", "d"], range: [COLOR.s, COLOR.i, COLOR.d] } },
          opacity: { condition: { test: "main === -1 || datum.id === main", value: 1 }, value: .35 },
        } },
      { mark: { type: "text", align: "left", dx: 7, color: COLOR.ink },
        encoding: { x: { field: "n", type: "quantitative" }, text: { field: "n" }, opacity: { condition: { test: "main === -1 || datum.id === main", value: 1 }, value: .6 } } },
      { mark: { type: "bar", color: "transparent", cursor: "pointer", tooltip: true, strokeWidth: 2, cornerRadius: 4,
          stroke: { expr: `datum.id === main ? '${COLOR.select}' : 'transparent'` } },
        encoding: { x: { value: -NAMES }, x2: { value: "width" },
          tooltip: [{ field: "title", title: T.main }, { field: "deep", title: T.depth }, { field: "n", title: T.followers }] } },
    ],
  });
})();
