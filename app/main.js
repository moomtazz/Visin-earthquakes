// Holds the selection, passes it to every chart as Vega-Lite parameters, and writes the sentence that states it.
(async function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const state = { lang: new URLSearchParams(location.search).get("lang") === "en" ? "en" : "id", year: 0, region: "", quake: -1 };
  const views = {};

  // One object per earthquake, the deep ones last so that they are drawn on top.
  const quakes = DATA.quakes.map(([lon, lat, depth, mag, time, region, place], id) =>
    ({ id, lon, lat, depth, mag, time, place, region: DATA.regions[region], year: new Date(time * 1000).getUTCFullYear(),
      cls: depth <= 70 ? "s" : depth <= 300 ? "i" : "d" }))
    .sort((a, b) => "sid".indexOf(a.cls) - "sid".indexOf(b.cls));
  const byId = new Map(quakes.map((q) => [q.id, q]));
  const count = (f) => quakes.filter(f).length;
  const years = [...new Set(quakes.map((q) => q.year))].sort();
  const regions = DATA.regions.map((key) => ({ key, n: count((q) => q.region === key) })).sort((a, b) => b.n - a.n);
  const chosen = (q) => (!state.year || q.year === state.year) && (!state.region || q.region === state.region);
  const redRegion = () => state.region || regions[0].key;      // with no region chosen, the year chart marks the busiest one

  // ---------------------------------------------------------------- words
  let T;
  const locale = () => (state.lang === "id" ? "id-ID" : "en-GB");
  const num = (v, digits) => v.toLocaleString(locale(), { minimumFractionDigits: digits || 0, maximumFractionDigits: digits === undefined ? 1 : digits });
  const wib = (q, options) => new Date((q.time + 7 * 3600) * 1000).toLocaleString(locale(), { timeZone: "UTC", ...options });
  const day = (q) => wib(q, { day: "numeric", month: "long", year: "numeric" });
  const clock = (q) => wib(q, { hour: "2-digit", minute: "2-digit" }) + " " + T.zone;

  function sentence() {
    const { year, region } = state, mean = region && regions.find((r) => r.key === region).n / years.length;
    if (region) return T.answerRegion(T.regions[region], year, num(count(chosen)), num(mean));
    if (!year) return T.answerAll;
    const top = regions.map((r) => ({ ...r, v: count((q) => q.region === r.key && q.year === year), mean: r.n / years.length }))
      .reduce((a, b) => (b.v - b.mean > a.v - a.mean ? b : a));
    return T.answerYear(year, num(count(chosen)), T.regions[top.key], top.v, num(top.mean));
  }
  function describe() {
    const { year, region } = state, q = byId.get(state.quake);
    $("year").value = year; $("region").value = region;
    $("yearsSub").textContent = T.yearsSub(T.regions[redRegion()]);
    $("regionsTitle").textContent = T.regionsTitle(year); $("regionsSub").textContent = T.regionsSub(year);
    $("answer").textContent = sentence();
    $("quake").textContent = q ? T.quake(num(q.mag, 1), T.place(q.place), `${day(q)}, ${clock(q)}`, num(q.depth, 0)) : "";
    $("map").setAttribute("aria-label", T.mapLabel(num(count(chosen))));
  }

  // ---------------------------------------------------------------- selection
  async function set(change) {
    Object.assign(state, change);
    const q = byId.get(state.quake);
    if (q && !chosen(q)) state.quake = -1;                     // never keep an earthquake selected that is greyed out
    describe();
    for (const id of ["years", "regions"]) views[id].signal("year", state.year).signal("region", redRegion()).runAsync();
    await views.map.signal("year", state.year).signal("region", state.region).signal("quake", state.quake).signal("hover", -1).runAsync();
    tip();
  }

  // ---------------------------------------------------------------- charts
  async function draw(id, spec, renderer) {
    spec.config = { font: "Plus Jakarta Sans", view: { stroke: null }, axis: { labelFontSize: 14 }, text: { fontSize: 14 } };
    spec.data.values = quakes.map((q) => ({ ...q, regionName: T.regions[q.region] }));
    if (views[id]) views[id].finalize();
    views[id] = (await vegaEmbed("#" + id, spec, { actions: false, renderer,
      formatLocale: { decimal: T.decimal, thousands: T.thousands, grouping: [3], currency: ["", ""] } })).view;
    return views[id];
  }
  async function build() {
    T = TEXT[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T[e.dataset.t]; });
    $("year").innerHTML = `<option value="0">${T.allYears}</option>` + years.map((y) => `<option>${y}</option>`).join("");
    $("region").innerHTML = `<option value="">${T.allRegions}</option>` + regions.map((r) => `<option value="${r.key}">${T.regions[r.key]}</option>`).join("");
    const dot = (size, color, label) => `<li><i style="width:${size}px;height:${size}px;background:${color}"></i>${label}</li>`;
    $("legend").innerHTML = ["s", "i", "d"].map((c) => dot(12, MAP.color[c], T.depths[c])).join("")
      + [5, 6, 7].map((m) => dot(Math.round(3.6 + (m - 5) * 2.8), "#5F6B7A", m === 7 ? T.ringed : "M" + m)).join("");
    describe();
    const red = { ...state, region: redRegion() };
    await draw("map", mapSpec(T, state, $("map").clientWidth), "canvas");
    (await draw("years", yearsSpec(T, red), "svg")).addEventListener("click", (event, item) => {
      const year = item && item.datum && item.datum.year;
      if (year) set({ year: year === state.year ? 0 : year });
    });
    (await draw("regions", regionsSpec(T, red, regions.map((r) => r.key)), "svg")).addEventListener("click", (event, item) => {
      const region = item && item.datum && item.datum.region;
      if (region) set({ region: region === state.region ? "" : region });
    });
    tip();
  }

  // ---------------------------------------------------------------- details on demand
  // The nearest dot answers, because a dot is only a few pixels wide. Distance counts from the edge of the dot or its ring,
  // so a big earthquake is not lost among the small ones that followed it.
  let hover = -1;
  function nearest(event) {
    const box = $("map").getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, width = views.map.width();
    let found = -1, reach = event.pointerType === "touch" ? 20 : 9;
    for (const q of quakes) {
      if (!chosen(q)) continue;
      const [qx, qy] = MAP.toPixel(q, width), d = Math.hypot(qx - x, qy - y) - MAP.radius(q, width);
      if (d < reach) { reach = d; found = q.id; }
    }
    return found;
  }
  function tip() {
    const q = byId.get(hover >= 0 ? hover : state.quake), el = $("tip");
    el.hidden = !q;
    if (!q) return;
    el.textContent = "";
    [["b", "M" + num(q.mag, 1)], ["span", T.place(q.place)], ["span", `${day(q)}, ${clock(q)}`], ["span", T.deep(num(q.depth, 0))]]
      .forEach(([tag, words]) => { const line = document.createElement(tag); line.textContent = words; el.append(line); });
    const width = views.map.width(), [x, y] = MAP.toPixel(q, width), w = el.offsetWidth, h = el.offsetHeight;
    const right = x + 18 + w <= width, left = x - 18 - w >= 0;
    el.style.left = (right ? x + 18 : left ? x - 18 - w : Math.max(0, Math.min(x - w / 2, width - w))) + "px";
    el.style.top = (right || left ? Math.max(0, Math.min(y - h / 2, width * MAP.ratio - h)) : y + 18) + "px";
  }
  function point(id) {
    if (id === hover) return;
    hover = id; $("map").style.cursor = id >= 0 ? "pointer" : "";
    views.map.signal("hover", id).runAsync(); tip();
  }
  $("map").addEventListener("pointermove", (event) => { if (event.pointerType !== "touch") point(nearest(event)); });
  $("map").addEventListener("pointerleave", () => point(-1));
  $("map").addEventListener("click", (event) => { const id = nearest(event); hover = -1; set({ quake: id === state.quake ? -1 : id }); });

  // ---------------------------------------------------------------- controls
  $("year").onchange = (event) => set({ year: +event.target.value });
  $("region").onchange = (event) => set({ region: event.target.value });
  $("lang").onclick = () => { state.lang = state.lang === "id" ? "en" : "id"; build(); };

  await document.fonts.load('14px "Plus Jakarta Sans"');       // Vega measures text, so the font has to be there first
  await build();
  new ResizeObserver(() => { const w = $("map").clientWidth; if (w) views.map.signal("width", w).signal("height", w * MAP.ratio).runAsync().then(tip); }).observe($("map").parentElement);
})();
