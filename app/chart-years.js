// "When": two Vega-Lite specs that share the parameters `year` (0 = all years) and `region`.
// Both read the raw rows, one per earthquake; every count and average is a Vega-Lite transform.
(function () {
  const HIT = { type: "bar", color: "transparent", cursor: "pointer", tooltip: true };   // invisible, so a short bar is as easy to click as a tall one
  const perYear = { aggregate: [{ op: "max", field: "total", as: "total" }, { op: "sum", field: "red", as: "red" }], groupby: ["year"] };

  // Earthquakes per year, the chosen region as the red foot on the shared baseline. With a city chosen (`place`), only those near it, all red.
  // `top` is the height of the scale and `average` the dashed line.
  window.yearsSpec = (T, values) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container", height: 230, autosize: { type: "fit-x", contains: "padding" },
    data: { name: "quakes" },
    params: params(values),
    transform: [
      { calculate: `${BAND_OK} && ${NEAR} ? 1 : 0`, as: "hit" },
      { calculate: "place === 1 || datum.region === region ? 0 : 1", as: "rest" },
      { aggregate: [{ op: "sum", field: "hit", as: "n" }], groupby: ["year", "rest"] },
      { calculate: "datum.rest ? 0 : datum.n", as: "red" },
      { joinaggregate: [{ op: "sum", field: "n", as: "total" }], groupby: ["year"] },
    ],
    encoding: {
      x: { field: "year", type: "ordinal", title: null, scale: { paddingInner: .25, paddingOuter: .1 },
        axis: { labelAngle: 0, labelExpr: "width < 420 ? '’' + slice(datum.label, 2) : datum.label", ticks: false, domain: false, labelPadding: 8,
          labelFontWeight: { condition: { test: "datum.value === year", value: 700 }, value: 400 },
          labelColor: { condition: { test: "datum.value === year", value: COLOR.ink }, value: COLOR.muted } } },
    },
    layer: [
      { mark: { type: "bar" },
        encoding: {
          y: { field: "n", type: "quantitative", stack: "zero", axis: null, scale: { domain: [0, { expr: "top" }], nice: false } },
          color: { condition: { test: "datum.rest === 0", value: COLOR.red }, value: COLOR.grey },
          opacity: { condition: { test: "year === 0 || datum.year === year", value: 1 }, value: .35 },
          order: { field: "rest" },
        } },
      { data: { values: [{}] }, mark: { type: "rule", strokeDash: [3, 3], color: COLOR.ink }, encoding: { x: null, y: { datum: { expr: "average" }, type: "quantitative" } } },
      { transform: [perYear], mark: { type: "text", dy: -9, stroke: "white", strokeWidth: 4, strokeOpacity: .9 },
        encoding: { y: { field: "total", type: "quantitative" }, text: { field: "total" } } },
      { transform: [perYear], mark: { type: "text", dy: -9 },
        encoding: { y: { field: "total", type: "quantitative" }, text: { field: "total" },
          color: { condition: { test: "datum.year === year || (year === 0 && datum.total > average)", value: COLOR.ink }, value: COLOR.muted } } },
      { transform: [perYear], mark: HIT,
        encoding: { y: { value: 0 }, y2: { value: "height" },
          tooltip: [{ field: "year", title: T.year }, { field: "total", title: T.count }, { field: "red", title: T.redPart }] } },
    ],
  });

  // Earthquakes per region: ten years together, or one year against that region's own average.
  window.regionsSpec = (T, values, order) => ({
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container", height: 180, autosize: { type: "fit-x", contains: "padding" },
    data: { name: "quakes" },
    params: params(values),
    transform: [
      { calculate: `${BAND_OK} ? 1 : 0`, as: "included" },
      { calculate: "year === 0 || datum.year === year ? datum.included : 0", as: "hit" },
      { aggregate: [{ op: "sum", field: "hit", as: "n" }, { op: "sum", field: "included", as: "all" }], groupby: ["region", "regionName"] },
      { calculate: "datum.all / yearCount", as: "mean" },
      { calculate: "datum.n - datum.mean", as: "diff" },
      { calculate: "year === 0 ? datum.n : max(datum.n, datum.mean)", as: "end" },
      { calculate: "year === 0 ? format(datum.n, ',') : datum.n + ' (' + format(datum.diff, '+.1~f') + ')'", as: "label" },
    ],
    encoding: { y: { field: "regionName", type: "nominal", sort: order.map((k) => T.regions[k]), title: null, scale: { paddingInner: .4 },
      axis: { ticks: false, domain: false, labelPadding: 10, labelLimit: 200, labelColor: COLOR.ink } } },
    layer: [
      { mark: { type: "bar", cornerRadiusEnd: 3 },
        encoding: {
          x: { field: "n", type: "quantitative", axis: null, scale: { domain: [0, { expr: "top" }], nice: false, range: [0, { expr: "max(1, width - (year ? 90 : 36))" }] } },
          color: { condition: { test: "datum.region === region", value: COLOR.red }, value: COLOR.grey },
        } },
      { mark: { type: "tick", thickness: 2, size: 24, color: COLOR.ink },
        encoding: { x: { field: "mean", type: "quantitative" }, opacity: { condition: { test: "year === 0", value: 0 }, value: 1 } } },
      { mark: { type: "text", align: "left", dx: 8, fontWeight: 600, color: COLOR.ink },
        encoding: { x: { field: "end", type: "quantitative" }, text: { field: "label" } } },
      { mark: HIT,
        encoding: { x: { value: 0 }, x2: { value: "width" },
          tooltip: [{ field: "regionName", title: T.region }, { field: "n", title: T.count }, { field: "mean", title: T.average, format: ".1~f" }] } },
    ],
  });
})();
