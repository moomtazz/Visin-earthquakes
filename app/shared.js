// What every chart shares: the colours of the Assignment 2 dashboard, the parameters, and the rule that says which earthquakes are chosen.
(function () {
  window.COLOR = { s: "#F1948A", i: "#C0392B", d: "#5B140B", red: "#C0392B", grey: "#BDC3C7", off: "#A9B4C0",
    ink: "#141A22", muted: "#5F6B7A", sea: "#F0F4F8", select: "#1D4ED8" };       // blue only ever means "selected by the reader"

  // The part of the map in view: its west edge, north edge and width in degrees. The map and the cross-section share it.
  const [LON0, LON1, LAT0, LAT1] = DATA.box;
  window.FULL = { lon0: LON0, lat1: LAT1, span: LON1 - LON0 };
  window.VIEW = { ...FULL };
  window.RATIO = (LAT1 - LAT0) / (LON1 - LON0);

  // { year: 2018, ... } -> Vega-Lite parameters.
  window.params = (values) => Object.entries(values).map(([name, value]) => ({ name, value }));

  // Vega-Lite expressions. `place` is 1 when the reader chose a point (cLon, cLat); then only earthquakes
  // within 100 km of it count (great-circle distance), and only those between `from` and `to` (unix seconds).
  const km = "12742 * asin(sqrt(pow(sin((datum.lat - cLat) * PI / 360), 2)"
    + " + cos(cLat * PI / 180) * cos(datum.lat * PI / 180) * pow(sin((datum.lon - cLon) * PI / 360), 2)))";
  window.NEAR = `(place === 0 || (datum.time >= from && datum.time <= to && ${km} <= ${DATA.nearKm}))`;
  window.CHOSEN = `((year === 0 || datum.year === year) && (region === '' || datum.region === region) && ${NEAR})`;

  // The same distance for the sentence and for clicks.
  window.distance = (a, b) => {
    const r = Math.PI / 360;
    return 12742 * Math.asin(Math.sqrt(Math.sin((b.lat - a.lat) * r) ** 2
      + Math.cos(a.lat * 2 * r) * Math.cos(b.lat * 2 * r) * Math.sin((b.lon - a.lon) * r) ** 2));
  };
})();
