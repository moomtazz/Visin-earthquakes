// "When": two Vega-Lite specs that share the parameters `year` (0 = all years) and `region`.
// Both read the raw rows, one per earthquake; every count and average is a Vega-Lite transform.
// Colours are those of the Assignment 2 dashboard.
(function () {
  const RED = "#C0392B", GREY = "#BDC3C7", INK = "#141A22", MUTED = "#5F6B7A";
  const HIT = { type: "bar", color: "transparent", cursor: "pointer", tooltip: true };   // invisible, so a short bar is as easy to click as a tall one

  // Earthquakes per year, the chosen region as the red foot on the shared baseline.
  window.yearsSpec = (T, state) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container", height: 230, autosize: { type: "fit-x", contains: "padding" },
    data: { name: "quakes" },
    params: [{ name: "year", value: state.year }, { name: "region", value: state.region }],
    transform: [
      { calculate: "datum.region === region ? 0 : 1", as: "rest" },
      { aggregate: [{ op: "count", as: "n" }], groupby: ["year", "rest"] },
      { calculate: "datum.rest ? 0 : datum.n", as: "inRegion" },
      { joinaggregate: [{ op: "sum", field: "n", as: "total" }, { op: "sum", field: "inRegion", as: "regionN" }], groupby: ["year"] },
    ],
    encoding: {
      x: { field: "year", type: "ordinal", title: null, scale: { paddingInner: .25, paddingOuter: .1 },
        axis: { labelAngle: 0, labelExpr: "width < 420 ? '\u2019' + slice(datum.label, 2) : datum.label", ticks: false, domain: false, labelPadding: 8,
          labelFontWeight: { condition: { test: "datum.value === year", value: 700 }, value: 400 },
          labelColor: { condition: { test: "datum.value === year", value: INK }, value: MUTED } } },
      opacity: { condition: { test: "year === 0 || datum.year === year", value: 1 }, value: .35 },
    },
    layer: [
      { mark: { type: "bar" },
        encoding: {
          y: { field: "n", type: "quantitative", stack: "zero", axis: null, scale: { domain: [0, 320] } },
          color: { condition: { test: "datum.rest === 0", value: RED }, value: GREY },
          order: { field: "rest" },
        } },
      { data: { values: [{}] }, mark: { type: "rule", strokeDash: [3, 3], color: INK },
        encoding: { x: null, opacity: { value: 1 }, y: { datum: 200 } } },
      { transform: [{ filter: "datum.rest === 1" }],
        mark: { type: "text", dy: -9, stroke: "white", strokeWidth: 4, strokeOpacity: .9 },
        encoding: { y: { field: "total", type: "quantitative" }, text: { field: "total" }, opacity: { value: 1 } } },
      { transform: [{ filter: "datum.rest === 1" }],
        mark: { type: "text", dy: -9 },
        encoding: {
          y: { field: "total", type: "quantitative" }, text: { field: "total" }, opacity: { value: 1 },
          color: { condition: { test: "datum.year === year || (year === 0 && datum.total > 220)", value: INK }, value: MUTED },
        } },
      { transform: [{ filter: "datum.rest === 1" }], mark: HIT,
        encoding: {
          y: { value: 0 }, y2: { value: "height" }, opacity: { value: 1 },
          tooltip: [{ field: "year", title: T.year }, { field: "total", title: T.total }, { field: "regionN", title: T.regions[state.region] }],
        } },
    ],
  });

  // Earthquakes per region: ten years together, or one year against that region's own average.
  window.regionsSpec = (T, state, order) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container", height: 180, autosize: { type: "fit-x", contains: "padding" },
    data: { name: "quakes" },
    params: [{ name: "year", value: state.year }, { name: "region", value: state.region }],
    transform: [
      { calculate: "year === 0 || datum.year === year ? 1 : 0", as: "hit" },
      { aggregate: [{ op: "sum", field: "hit", as: "n" }, { op: "count", as: "all" }], groupby: ["region", "regionName"] },
      { calculate: "datum.all / 10", as: "mean" },
      { calculate: "datum.n - datum.mean", as: "diff" },
      { calculate: "year === 0 ? datum.n : max(datum.n, datum.mean)", as: "end" },
      { calculate: "year === 0 ? format(datum.n, ',') : datum.n + ' (' + format(datum.diff, '+.1~f') + ')'", as: "label" },
    ],
    encoding: { y: { field: "regionName", type: "nominal", sort: order.map((k) => T.regions[k]), title: null, scale: { paddingInner: .4 },
      axis: { ticks: false, domain: false, labelPadding: 10, labelLimit: 200, labelColor: INK } } },
    layer: [
      { mark: { type: "bar", cornerRadiusEnd: 3 },
        encoding: {
          x: { field: "n", type: "quantitative", axis: null, scale: { domainMax: { expr: "year === 0 ? 850 : 160" } } },
          color: { condition: { test: "datum.region === region", value: RED }, value: GREY },
        } },
      { mark: { type: "tick", thickness: 2, size: 24, color: INK },
        encoding: { x: { field: "mean", type: "quantitative" }, opacity: { condition: { test: "year === 0", value: 0 }, value: 1 } } },
      { mark: { type: "text", align: "left", dx: 8, fontWeight: 600, color: INK },
        encoding: { x: { field: "end", type: "quantitative" }, text: { field: "label" } } },
      { mark: HIT,
        encoding: {
          x: { value: 0 }, x2: { value: "width" },
          tooltip: [{ field: "regionName", title: T.region }, { field: "n", title: T.count }, { field: "mean", title: T.average, format: ".1~f" }],
        } },
    ],
  });
})();
