// Holds the selection, passes it to every chart as Vega-Lite parameters, and writes the sentence that states it.
(async function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const state = { lang: new URLSearchParams(location.search).get("lang") === "en" ? "en" : "id", year: 0, region: "mal" };
  const views = [];

  // One object per earthquake.
  const quakes = DATA.quakes.map(([lon, lat, depth, mag, time, region, place]) =>
    ({ lon, lat, depth, mag, time, place, region: DATA.regions[region], year: new Date(time * 1000).getUTCFullYear() }));
  const count = (f) => quakes.filter(f).length;
  const years = [...new Set(quakes.map((q) => q.year))];
  const regions = DATA.regions.map((key) => ({ key, n: count((q) => q.region === key) })).sort((a, b) => b.n - a.n);

  let T;
  const num = (v) => v.toLocaleString(state.lang === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: 1 });

  function describe() {
    const { year, region } = state;
    $("year").value = year; $("region").value = region;
    $("yearsSub").textContent = T.yearsSub(T.regions[region]);
    $("regionsTitle").textContent = T.regionsTitle(year); $("regionsSub").textContent = T.regionsSub(year);
    if (!year) { $("answer").textContent = T.answerAll(T.regions[region], num(regions.find((r) => r.key === region).n)); return; }
    const top = regions.map((r) => ({ ...r, v: count((q) => q.region === r.key && q.year === year), mean: r.n / years.length }))
      .reduce((a, b) => (b.v - b.mean > a.v - a.mean ? b : a));
    $("answer").textContent = T.answerYear(year, num(count((q) => q.year === year)), T.regions[top.key], top.v, num(top.mean));
  }
  function set(change) {
    Object.assign(state, change);
    describe();
    for (const v of views) v.signal("year", state.year).signal("region", state.region).runAsync();
  }

  async function draw(id, spec, onClick) {
    spec.config = { font: "Plus Jakarta Sans", view: { stroke: null }, axis: { labelFontSize: 14 }, text: { fontSize: 14 } };
    spec.data.values = quakes.map((q) => ({ ...q, regionName: T.regions[q.region] }));
    const { view } = await vegaEmbed("#" + id, spec, { actions: false, renderer: "svg",
      formatLocale: { decimal: T.decimal, thousands: T.thousands, grouping: [3], currency: ["", ""] } });
    view.addEventListener("click", (event, item) => { if (item && item.datum) onClick(item.datum); });
    views.push(view);
  }
  async function build() {
    T = TEXT[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T[e.dataset.t]; });
    $("year").innerHTML = `<option value="0">${T.allYears}</option>` + years.map((y) => `<option>${y}</option>`).join("");
    $("region").innerHTML = regions.map((r) => `<option value="${r.key}">${T.regions[r.key]}</option>`).join("");
    describe();
    views.splice(0).forEach((v) => v.finalize());
    await draw("years", yearsSpec(T, state), (d) => { if (d.year) set({ year: d.year === state.year ? 0 : d.year }); });
    await draw("regions", regionsSpec(T, state, regions.map((r) => r.key)), (d) => { if (d.region) set({ region: d.region }); });
  }

  $("year").onchange = (ev) => set({ year: +ev.target.value });
  $("region").onchange = (ev) => set({ region: ev.target.value });
  $("lang").onclick = () => { state.lang = state.lang === "id" ? "en" : "id"; build(); };

  await document.fonts.load('14px "Plus Jakarta Sans"');       // Vega measures text, so the font has to be there first
  await build();
})();
