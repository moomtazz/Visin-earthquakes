// Holds the selection, passes it to every chart as Vega-Lite parameters, and writes the sentence that states it.
(async function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const NOTHING = { year: 0, region: "", place: "", city: "", main: -1, quake: -1, depthCls: "", magBand: 0, density: 0, story: -1 };
  const state = { lang: new URLSearchParams(location.search).get("lang") === "en" ? "en" : "id", ...NOTHING };
  let manualZoom = false;

  // Gentle Web Audio seismic chime when selecting an earthquake (pitch = depth, loudness = magnitude)
  let audioCtx = null;
  function chime(q) {
    if (!q) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime, osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      const normD = Math.min(1, Math.max(0, q.depth / 650));
      osc.type = q.mag >= 7 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(560 * Math.pow(0.22, normD), now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(Math.min(0.14, 0.04 + (q.mag - 5) * 0.04), now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.35);
      osc.connect(g); g.connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.38);
    } catch (e) {}
  }
  const views = {};

  // ---------------------------------------------------------------- data
  // One object per earthquake, the deep ones last so that they are drawn on top.
  const quakes = DATA.quakes.map(([lon, lat, depth, mag, time, region, place], id) =>
    ({ id, lon, lat, depth, mag, time, place, region: DATA.regions[region], year: new Date(time * 1000).getUTCFullYear(),
      cls: depth <= 70 ? "s" : depth <= 300 ? "i" : "d" }))
    .sort((a, b) => "sid".indexOf(a.cls) - "sid".indexOf(b.cls));
  const byId = new Map(quakes.map((q) => [q.id, q]));
  const cities = DATA.cities.map(([name, lat, lon]) => ({ name, lat, lon })).sort((a, b) => a.name.localeCompare(b.name));
  const places = TEXT.places.map((p) => ({ p, region: p[2] }));       // islands and seas: choosing one chooses its region
  // Every M7+ from shallow to deep, with the earthquakes that followed within 100 km and 30 days.
  const WINDOW = DATA.windowDays * 86400;
  const mains = quakes.filter((q) => q.mag >= 7).sort((a, b) => a.depth - b.depth)
    .map((q) => ({ q, after: quakes.filter((p) => p.time > q.time && p.time <= q.time + WINDOW && distance(q, p) <= DATA.nearKm) }));
  const afterStats = (cls) => {
    const v = mains.filter((e) => e.q.cls === cls).map((e) => e.after.length).sort((a, b) => a - b), m = v.length >> 1;
    return { n: v.length, median: v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2 };
  };
  const shallow = afterStats("s"), deepMain = afterStats("d");
  const count = (f) => quakes.filter(f).length;
  const most = (list, key) => list.reduce((a, b) => (b[key] > a[key] ? b : a));
  const years = [...new Set(quakes.map((q) => q.year))].sort();
  $("yearsFocus").style.setProperty("--swatch", COLOR.red);
  $("yearsOther").style.setProperty("--swatch", COLOR.grey);
  const regions = DATA.regions.map((key) => ({ key, n: count((q) => q.region === key) })).sort((a, b) => b.n - a.n);

  // ---------------------------------------------------------------- the selection as numbers the charts understand
  // The chosen point and the time window round it: ten years for a city, 30 days for an M7+.
  function focus() {
    const city = cities.find((c) => c.name === state.city), main = byId.get(state.main);
    if (main) return { place: 1, cLon: main.lon, cLat: main.lat, from: main.time, to: main.time + WINDOW };
    return city ? { place: 1, cLon: city.lon, cLat: city.lat, from: 0, to: 1e12 } : { place: 0, cLon: 0, cLat: 0, from: 0, to: 1e12 };
  }
  function near(q, f) {
    return !f.place || (q.time >= f.from && q.time <= f.to && distance({ lat: f.cLat, lon: f.cLon }, q) <= DATA.nearKm);
  }
  function inBands(q) {
    return (!state.depthCls || q.cls === state.depthCls)
      && (!state.magBand || Math.min(7, Math.floor(q.mag)) === state.magBand);
  }
  function chosen() {
    const f = focus();
    return quakes.filter((q) => (!state.year || q.year === state.year)
      && (!state.region || q.region === state.region)
      && inBands(q)
      && near(q, f));
  }
  const redRegion = () => (state.city ? "" : state.region || regions[0].key);      // with nothing chosen, the year chart marks the busiest region
  // Year bars compare all years; region bars compare all regions, including zero counts.
  function summarize() {
    const f = state.city ? focus() : null;
    const annual = new Map(years.map(year => [year, { year, n: 0 }]));
    const regional = new Map(regions.map(({ key }) => [key, { key, n: 0, all: 0 }]));
    let total = 0;
    for (const q of quakes) {
      if (!inBands(q)) continue;
      const r = regional.get(q.region);
      r.all++;
      if (!state.year || q.year === state.year) r.n++;
      if (f && !near(q, f)) continue;
      annual.get(q.year).n++;
      total++;
    }
    let top = 1, rise = null, best = 0;
    for (const r of regional.values()) {
      r.mean = r.all / years.length;
      top = Math.max(top, r.n, r.mean);
      if (r.n - r.mean > best) { rise = r; best = r.n - r.mean; }
    }
    return { average: total / years.length, peak: most([...annual.values()], "n"), regional, top, rise };
  }
  const overview = summarize(), busy = overview.peak;
  let summary = overview;
  function values(id) {
    const { year, region, city, quake, depthCls, magBand, density } = state, f = focus();
    if (id === "map" || id === "depth") return { year, region, depthCls, magBand, density, ...f, city, quake, hover: -1, ...VIEW };
    if (id === "regions") return { year, region: redRegion(), depthCls, magBand, yearCount: years.length, top: summary.top };
    if (id === "after") return { main: state.main };
    if (state.main >= 0) f.place = 0;                          // an M7+ has no years to compare, so the year chart stays whole
    return { year, region: redRegion(), depthCls, magBand, ...f, average: summary.average, top: Math.max(1, summary.peak.n) * 1.08 };
  }

  // ---------------------------------------------------------------- words
  let T;
  const locale = () => (state.lang === "id" ? "id-ID" : "en-GB");
  const num = (v, digits) => v.toLocaleString(locale(), { minimumFractionDigits: digits || 0, maximumFractionDigits: digits === undefined ? 1 : digits });
  const wib = (q, options) => new Date((q.time + 7 * 3600) * 1000).toLocaleString(locale(), { timeZone: "UTC", ...options });
  const day = (q) => wib(q, { day: "numeric", month: "long", year: "numeric" });
  const clock = (q) => wib(q, { hour: "2-digit", minute: "2-digit" }) + " " + T.zone;
  // Date and time together, as in the list, so the blue box answers "when" without a scroll down to the list.
  const when = (q) => day(q) + ", " + clock(q);

  function sentence(list) {
    const { year, region, city, depthCls, magBand } = state, main = mains.find((e) => e.q.id === state.main);
    const extras = [];
    if (depthCls) extras.push(T.depths[depthCls]);
    if (magBand) extras.push(T.mags[magBand]);
    const suffix = T.filterSuffix(extras);
    if (!list.length && !city) return T.none + suffix;
    if (main) {
      const { q } = main, after = extras.length ? main.after.filter(inBands) : main.after;
      return T.answerMain(num(q.mag, 1), T.place(q.place), when(q), after.length, after.length ? num(most(after, "mag").mag, 1) : "") + suffix;
    }
    if (city) {
      const words = [T.answerCity(city, year, num(list.length), num(summary.average))];
      if (list.length) { const q = most(list, "mag"); words.push(T.strongest(num(q.mag, 1), T.place(q.place), when(q))); } else words.push(T.none);
      const { cLat, cLon } = focus(), [x0, x1, y0, y1] = DATA.box, c = { lat: cLat, lon: cLon };
      if ([{ lat: cLat, lon: x0 }, { lat: cLat, lon: x1 }, { lat: y0, lon: cLon }, { lat: y1, lon: cLon }].some((edge) => distance(c, edge) < DATA.nearKm)) words.push(T.edge);
      return words.join(" ") + suffix;
    }
    if (region) {
      const top = most(list, "mag");
      return (state.place ? T.placeIn(state.place, T.regions[region]) + " " : "") + T.answerRegion(T.regions[region], year, num(list.length), num(summary.regional.get(region).mean), num(most(list, "depth").depth, 0))
        + " " + T.strongest(num(top.mag, 1), T.place(top.place), when(top)) + suffix;
    }
    // Display controls and individual detail clicks do not create a filter query.
    if (!year) return extras.length ? T.answerFiltered(num(list.length)) + suffix : T.queryPrompt;
    const { rise, average } = summary;
    return T.answerYear(year, num(list.length), num(average))
      + (rise ? T.largestRise(T.regions[rise.key], num(rise.n), num(rise.mean)) : "") + suffix;
  }
  function describe() {
    const { year, region, city } = state, q = byId.get(state.quake), list = chosen();
    $("year").value = year; $("region").value = region; $("city").value = city || state.place; $("main").value = state.main;
    $("reset").disabled = !Object.keys(NOTHING).some((k) => state[k] !== NOTHING[k]);
    document.querySelectorAll("#legend button[data-depth]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.depth === state.depthCls)));
    document.querySelectorAll("#legend button[data-mag]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.mag === state.magBand)));
    document.querySelectorAll("#storySteps button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === state.story)));
    syncMapUi();
    const { peak, average } = summary;
    $("yearsTitle").textContent = city ? T.yearsCity(city) : T.yearsPeak(peak.year, num(peak.n));
    $("yearsFocus").textContent = city ? T.cityRadius(city, DATA.nearKm) : T.regions[redRegion()];
    $("yearsOther").hidden = !!city;
    $("yearsMean").textContent = T.yearsMean(num(average));
    $("regionsTitle").textContent = T.regionsTitle(year); $("regionsSub").textContent = T.regionsSub(year);
    $("afterSub").textContent = T.afterSub;
    $("answer").textContent = sentence(list);
    $("quake").textContent = q ? T.quake(num(q.mag, 1), T.place(q.place), `${day(q)}, ${clock(q)}`, num(q.depth, 0)) : "";
    $("densityLegend").hidden = !state.density;
    document.querySelector('#legend [data-mag="7"] span').textContent = state.density ? T.mags[7] : T.ringed;
    $("map").setAttribute("aria-label", state.density ? T.densityLabel(num(list.length)) : T.mapLabel(num(list.length)));
    $("depth").setAttribute("aria-label", T.depthLabel(num(list.length)));
    drawList(list);
  }

  // ---------------------------------------------------------------- the list of earthquakes: the same selection as text, and the way to one dot without a pointer
  const ORDERS = [(a, b) => b.mag - a.mag || b.time - a.time, (a, b) => b.depth - a.depth, (a, b) => b.time - a.time];
  let sorted = 0, shown = 10;
  function drawList(list = chosen()) {
    const focused = document.activeElement.dataset.quake;      // the rows are written again, so the focus has to be put back
    $("listTitle").textContent = T.listTitle(num(list.length));
    $("sorts").setAttribute("aria-label", T.sortBy);
    $("sorts").childNodes.forEach((b, i) => { b.textContent = T.sorts[i]; b.setAttribute("aria-pressed", i === sorted); });
    $("cols").innerHTML = T.cols.map((c, i) => `<th scope="col"${i ? ' class="n"' : ""}>${c}</th>`).join("");
    $("rows").innerHTML = [...list].sort(ORDERS[sorted]).slice(0, shown).map((q) =>
      `<tr><td><button type="button" data-quake="${q.id}" aria-pressed="${q.id === state.quake}">${day(q)}, ${clock(q)}</button> <span>${T.place(q.place)}</span>`
      + `${q.id === state.main ? ` <em class="tag">${T.mainTag}</em>` : ""}</td>`
      + `<td class="n">${num(q.mag, 1)}</td><td class="n"><i class="depth-dot" style="background:${COLOR[q.cls]}"></i>${num(q.depth, 0)} km</td></tr>`).join("");
    $("more").hidden = shown >= list.length;
    const again = focused && $("rows").querySelector(`[data-quake="${focused}"]`);
    if (again) again.focus({ preventScroll: true });
  }
  ORDERS.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.onclick = () => { sorted = i; shown = 10; drawList(); };
    $("sorts").append(b);
  });
  $("more").onclick = () => {
    const first = shown;
    shown += 20; drawList();
    $("rows").children[first].querySelector("button").focus({ preventScroll: true });   // go on from the first new row
  };
  $("rows").addEventListener("click", (event) => {
    const b = event.target.closest("[data-quake]");
    if (b) { over = "map"; set({ quake: +b.dataset.quake === state.quake ? -1 : +b.dataset.quake }); }
  });

  // ---------------------------------------------------------------- selection
  // A region, a city and an M7+ each answer "where", so choosing one replaces the others. A year can be added to a region or a city.
  function set(change) {
    const before = { city: state.city, main: state.main };
    if (!("story" in change)) state.story = -1;
    if (change.region) state.city = "";
    if (change.city) state.region = "";
    if (change.region || change.city || change.year) state.main = -1;
    if (("region" in change || "city" in change) && !("place" in change)) state.place = "";
    if (change.main >= 0) Object.assign(state, NOTHING, { story: state.story });
    hush();
    if (!("quake" in change)) shown = 10;
    Object.assign(state, change);
    // Choosing a region also clears a chosen city, so the summary of that city has to go too.
    if ("city" in change || "region" in change || "year" in change || "depthCls" in change || "magBand" in change || change.main >= 0) {
      summary = state.city || state.year || state.depthCls || state.magBand ? summarize() : overview;
    }
    const q = byId.get(state.quake);
    if (q && !chosen().includes(q)) state.quake = -1;          // never keep an earthquake selected that is greyed out
    if ("quake" in change && state.quake >= 0) chime(byId.get(state.quake));
    describe();
    for (const id of Object.keys(views)) update(id, values(id));
    // A region that replaces a city or an M7+ also sends the map back from that zoom.
    const shouldTravel = ("city" in change) || ("main" in change) || (before.city && !state.city) || (before.main >= 0 && state.main < 0)
      || (!Object.keys(NOTHING).some((k) => state[k] !== NOTHING[k]));
    if (shouldTravel) { manualZoom = false; travel(); }
    tips();
  }
  function update(id, changes) {
    for (const [name, value] of Object.entries(changes)) views[id].signal(name, value);
    return views[id].runAsync();
  }

  // Move the map and the cross-section together to the chosen point, or back to the whole map.
  let frame = 0;
  // Map zoom, pan and drag-box highlight (synchronized with depth cross-section)
  function clampView(lon0, lat1, span) {
    const [x0, x1, y0, y1] = DATA.box;
    const s = Math.min(FULL.span, Math.max(2.5, span));
    const tall = s * RATIO;
    return {
      lon0: Math.min(Math.max(lon0, x0), x1 - s),
      lat1: Math.min(Math.max(lat1, y0 + tall), y1),
      span: s,
    };
  }
  function syncMapUi() {
    const zoomed = VIEW.span < FULL.span - 0.15;
    $("zoomReset").disabled = !zoomed;
    $("zoomOut").disabled = !zoomed;
    $("zoomIn").disabled = VIEW.span <= 2.6;
    $("map").classList.toggle("can-pan", zoomed);
    $("densityBtn").setAttribute("aria-pressed", String(state.density === 1));
    $("densityBtn").textContent = state.density === 1 ? T.densityActive : T.densityMode;
  }
  async function applyView(next) {
    cancelAnimationFrame(frame);
    Object.assign(VIEW, clampView(next.lon0, next.lat1, next.span));
    manualZoom = VIEW.span < FULL.span - 0.15;
    syncMapUi();
    await Promise.all(["map", "depth"].map((id) => views[id] && update(id, VIEW)));
    tips();
  }
  function zoomAt(factor, cx = VIEW.lon0 + VIEW.span / 2, cy = VIEW.lat1 - (VIEW.span * RATIO) / 2) {
    const newSpan = Math.min(FULL.span, Math.max(2.5, VIEW.span * factor));
    const rx = (cx - VIEW.lon0) / VIEW.span;
    const ry = (VIEW.lat1 - cy) / (VIEW.span * RATIO);
    applyView({ lon0: cx - rx * newSpan, lat1: cy + ry * newSpan * RATIO, span: newSpan });
  }
  function target() {
    const f = focus(), span = 8;
    if (!f.place) return FULL;
    return clampView(f.cLon - span / 2, f.cLat + (span * RATIO) / 2, span);
  }
  function travel() {
    cancelAnimationFrame(frame);
    const from = { ...VIEW }, to = target(), start = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || Object.keys(to).every((k) => from[k] === to[k]);
    const step = async (now) => {
      const k = still ? 1 : Math.min(1, Math.max(0, (now - start) / 450)), e = 1 - (1 - k) ** 3;
      for (const key of Object.keys(to)) VIEW[key] = k === 1 ? to[key] : from[key] + (to[key] - from[key]) * e;
      await Promise.all(["map", "depth"].map((id) => views[id] && update(id, VIEW)));
      syncMapUi(); tips();
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  // ---------------------------------------------------------------- charts
  async function draw(id, spec, renderer) {
    spec.config = { font: "Plus Jakarta Sans", view: { stroke: null }, axis: { labelFontSize: 14 }, text: { fontSize: 14 } };
    if (!spec.data.values) spec.data.values = quakes.map((q) => ({ ...q, regionName: T.regions[q.region] }));
    if (views[id]) views[id].finalize();
    views[id] = (await vegaEmbed("#" + id, spec, { actions: false, renderer,
      formatLocale: { decimal: T.decimal, thousands: T.thousands, grouping: [3], currency: ["", ""] } })).view;
    return views[id];
  }
  async function build() {
    T = TEXT[state.lang];
    document.documentElement.lang = state.lang;
    document.title = T.title;
    document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T[e.dataset.t]; });
    hush();
    $("city").placeholder = T.cityHint; $("cities").setAttribute("aria-label", T.city);
    $("year").innerHTML = `<option value="0">${T.allYears}</option>` + years.map((y) => `<option>${y}</option>`).join("");
    $("region").innerHTML = `<option value="">${T.allRegions}</option>` + regions.map((r) => `<option value="${r.key}">${T.regions[r.key]} · ${T.regionHas[r.key]}</option>`).join("");
    $("how").innerHTML = T.how.map((words) => `<li>${words}</li>`).join("");
    $("answer").dataset.label = T.answerLabel;
    $("densityBins").innerHTML = MAP.densityBins.map(({ min, color, size }, i, bins) => {
      const next = bins[i + 1], diameter = Math.round(Math.sqrt(size));
      return `<li><i style="width:${diameter}px;height:${diameter}px;background:${color}"></i>${next ? `${min}–${next.min - 1}` : `${min}+`}</li>`;
    }).join("");
    const dotBtn = (size, color, label, attr) => `<button type="button" ${attr} aria-pressed="false"><i style="width:${size}px;height:${size}px;background:${color}"></i><span>${label}</span></button>`;
    $("main").innerHTML = `<option value="-1">${T.noMain}</option>` + mains.map((e) => e.q).sort((a, b) => b.time - a.time)
      .map((q) => `<option value="${q.id}">${wib(q, { day: "numeric", month: "short", year: "numeric" })}, ${T.short(q.place)}, M${num(q.mag, 1)}</option>`).join("");
    $("legend").innerHTML =
      `<li class="leg-group"><span class="leg-title">${T.legDepth}</span>`
        + ["s", "i", "d"].map((c) => dotBtn(11, COLOR[c], T.depths[c], `data-depth="${c}"`)).join("") + `</li>`
      + `<li class="leg-group"><span class="leg-title">${T.legMag}</span>`
        + [5, 6, 7].map((m) => dotBtn(Math.round(5 + (m - 5) * 3), COLOR.muted, T.mags[m], `data-mag="${m}"`)).join("") + `</li>`;
    $("storySteps").innerHTML = T.stories.map((label, i) => `<button type="button" data-story="${i}" aria-pressed="${i === state.story}">${label}</button>`).join("");
    for (const id of ["zoomIn", "zoomOut"]) { $(id).title = T[id]; $(id).setAttribute("aria-label", T[id]); }
    document.querySelector(".map-tools").setAttribute("aria-label", T.mapTools);
    document.querySelector(".story-bar").setAttribute("aria-label", T.storyLabel);
    describe();
    const deep = quakes.filter((q) => q.cls === "d").map((q) => q.lon), west = Math.floor(Math.min(...deep)), east = Math.ceil(Math.max(...deep));
    facts(deep.length);
    await draw("map", mapSpec(T, values("map"), $("map").clientWidth), "canvas");
    await draw("depth", depthSpec(T, values("depth"), $("depth").clientWidth, [west, east]), "canvas");
    (await draw("years", yearsSpec(T, values("years")), "svg")).addEventListener("click", (event, item) => {
      const year = item && item.datum && item.datum.year;
      if (year) set({ year: year === state.year ? 0 : year });
    });
    (await draw("regions", regionsSpec(T, values("regions"), regions.map((r) => r.key)), "svg")).addEventListener("click", (event, item) => {
      const region = item && item.datum && item.datum.region;
      if (region) set({ region: region === state.region ? "" : region });
    });
    const rows = mains.map(({ q, after }) => ({ id: q.id, cls: q.cls, n: after.length, depth: q.depth, deep: num(q.depth, 0) + " km", title: `M${num(q.mag, 1)}, ${day(q)}`,
      label: `${T.short(q.place)} \u2019${String(q.year).slice(2)} · ${num(q.depth, 0)} km` }))
      .sort((a, b) => b.n - a.n || a.depth - b.depth);
    (await draw("after", afterSpec(T, values("after"), rows), "svg")).addEventListener("click", (event, item) => {
      const main = item && item.datum && item.datum.id;
      if (main === undefined) return;
      set({ main: main === state.main ? -1 : main });
      if (state.main >= 0) showMap();
    });
    tips();
  }
  // The four headline numbers of the Assignment 2 dashboard. They describe all the data, so they do not follow the selection.
  function facts(deep) {
    const percent = (v) => num(100 * v, 0) + "%", [first] = regions, mean = quakes.length / years.length;
    $("facts").setAttribute("aria-label", T.facts);
    $("facts").innerHTML = [
      [percent(first.n / quakes.length), T.fact1(T.regions[first.key])],
      [percent(deep / quakes.length), T.fact2],
      ["+" + percent(busy.n / mean - 1), T.fact3(busy.year)],
      [num(shallow.median / deepMain.median) + "×", `${T.fact4}<small>${T.sample(shallow.n, deepMain.n)}</small>`],
    ].map(([big, what]) => `<li><b>${big}</b><span>${what}</span></li>`).join("");
  }
  // The bars of the M7+ can sit far below the map, so bring the sentence and the map back into view.
  function showMap() {
    const { top, bottom } = $("map").getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) document.querySelector(".controls").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  // ---------------------------------------------------------------- details on demand, the same on the map and on the cross-section
  // The nearest dot answers, because a dot is only a few pixels wide. Distance counts from the edge of the dot or its ring,
  // so a big earthquake is not lost among the small ones that followed it.
  const PLOTS = { map: MAP, depth: DEPTH };
  let hover = -1, over = "map";                                // `over`: the plot that shows the details, the last one used
  function nearest(id, event) {
    if (id === "map" && state.density) return -1;
    const box = $(id).getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, width = views[id].width();
    let found = -1, reach = event.pointerType === "touch" ? 20 : 9;
    for (const q of chosen()) {
      const [qx, qy] = PLOTS[id].toPixel(q, width), d = Math.hypot(qx - x, qy - y) - PLOTS[id].radius(q, width);
      if (d < reach && qx >= 0 && qx <= width) { reach = d; found = q.id; }
    }
    return found;
  }
  function tips() {
    const q = byId.get(hover >= 0 ? hover : state.quake);
    for (const id of Object.keys(PLOTS)) {
      const el = $(id).parentElement.querySelector(".tip");
      el.hidden = !q || id !== over || (id === "map" && state.density);
      if (el.hidden) continue;
      el.textContent = "";
      [["b", "M" + num(q.mag, 1)], ["span", T.place(q.place)], ["span", `${day(q)}, ${clock(q)}`], ["span", T.deep(num(q.depth, 0))]]
        .forEach(([tag, words]) => { const line = document.createElement(tag); line.textContent = words; el.append(line); });
      const width = views[id].width(), [x, y] = PLOTS[id].toPixel(q, width), w = el.offsetWidth, h = el.offsetHeight;
      const right = x + 18 + w <= width, left = x - 18 - w >= 0;
      el.style.left = (right ? x + 18 : left ? x - 18 - w : Math.max(0, Math.min(x - w / 2, width - w))) + "px";
      el.style.top = (right || left ? Math.max(0, Math.min(y - h / 2, PLOTS[id].height(width) - h)) : y + 18) + "px";
    }
  }
  function point(id, quake) {
    if (quake === hover) return;
    hover = quake;
    if (quake >= 0) over = id;
    $(id).style.cursor = quake >= 0 ? "pointer" : "";
    for (const plot of Object.keys(PLOTS)) update(plot, { hover });
    tips();
  }
  // Drag-to-pan (when zoomed) + Double-click zoom on #map
  let drag = null, suppressClick = false;
  $("map").addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !views.map || VIEW.span >= FULL.span - 0.15) return;
    const box = $("map").getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    drag = { x0: x, y0: y, startView: { ...VIEW }, moved: false };
    $("map").setPointerCapture(event.pointerId);
    $("map").classList.add("panning");
  });
  $("map").addEventListener("pointermove", (event) => {
    if (!drag) return;
    const box = $("map").getBoundingClientRect();
    const x = event.clientX - box.left, y = event.clientY - box.top;
    if (Math.hypot(x - drag.x0, y - drag.y0) > 4) drag.moved = true;
    if (drag.moved) {
      const w = views.map.width();
      const dLon = (drag.x0 - x) * drag.startView.span / w;
      const dLat = (y - drag.y0) * drag.startView.span / w;
      applyView({ lon0: drag.startView.lon0 + dLon, lat1: drag.startView.lat1 + dLat, span: drag.startView.span });
    }
  });
  $("map").addEventListener("pointerup", () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    $("map").classList.remove("panning");
    if (moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); }
  });
  $("map").addEventListener("dblclick", (event) => {
    if (!views.map) return;
    const box = $("map").getBoundingClientRect(), p = MAP.fromPixel(event.clientX - box.left, event.clientY - box.top, views.map.width());
    zoomAt(0.55, p.lon, p.lat);
  });

  for (const id of Object.keys(PLOTS)) {
    $(id).addEventListener("pointermove", (event) => { if (!drag && event.pointerType !== "touch") point(id, nearest(id, event)); });
    $(id).addEventListener("pointerleave", () => { if (!drag) point(id, -1); });
    $(id).addEventListener("click", (event) => {
      if (suppressClick || (id === "map" && state.density)) return;
      const quake = nearest(id, event);
      hover = -1; over = id;
      set({ quake: quake === state.quake ? -1 : quake });
    });
  }

  // ---------------------------------------------------------------- city search: a text box with a list, usable with the keyboard alone
  const input = $("city"), list = $("cities");
  let options = [], active = 0;
  function open(event) {                                       // typing filters the list; opening it any other way shows every city
    const typed = event && event.type === "input" ? input.value.trim().toLowerCase() : "";
    const all = cities.concat(places), hit = (o, test) => (o.name ? [o.name] : o.p.slice(0, 2)).some((w) => test(w.toLowerCase()));
    const starts = all.filter((o) => hit(o, (w) => w.startsWith(typed)));
    options = starts.concat(all.filter((o) => !starts.includes(o) && hit(o, (w) => w.includes(typed))));
    active = 0; show();
  }
  function show() {
    list.innerHTML = options.map((c, i) => `<li id="city${i}" role="option" aria-selected="${i === active}">${c.name || T.placeName(c.p)}`
      + `<small>${c.name ? T.kindCity : T.kindPlace(T.regions[c.region])}</small></li>`).join("") || `<li class="muted">${T.cityNone}</li>`;
    list.hidden = false; input.setAttribute("aria-expanded", "true");
    if (!options.length) { input.removeAttribute("aria-activedescendant"); return; }
    input.setAttribute("aria-activedescendant", "city" + active);
    const li = list.children[active];                          // scroll inside the list only, never the page
    if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
  }
  function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }
  function choose(c) { close(); set(c.name ? { city: c.name } : { region: c.region, place: T.placeName(c.p) }); }
  input.addEventListener("focus", () => input.select());
  input.addEventListener("input", open);
  input.addEventListener("click", open);
  input.addEventListener("blur", () => { close(); input.value = state.city || state.place; });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (list.hidden) open();
      else if (options.length) { active = (active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length; show(); }
    } else if (event.key === "Enter") {
      if (list.hidden) open(); else if (options.length) choose(options[active]);
    } else if (event.key === "Escape") { close(); input.value = state.city || state.place; }
  });
  list.addEventListener("mousedown", (event) => event.preventDefault());          // keep the focus in the text box
  list.addEventListener("click", (event) => { const li = event.target.closest("[role=option]"); if (li) choose(options[+li.id.slice(4)]); });

  // ---------------------------------------------------------------- the sentence read aloud, with the voice of the browser
  const synth = window.speechSynthesis;
  let speech = null;
  if (synth) synth.getVoices(); else $("speak").hidden = true;                      // the first call makes the browser load its voices
  function hush() {
    speech = null;
    if (synth) synth.cancel();
    $("speak").textContent = T.speak; $("note").textContent = "";
  }
  $("speak").onclick = () => {
    if (speech) return hush();
    hush();
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(T.voice));
    if (!voice) { $("note").textContent = T.noVoice; return; }
    const words = speech = new SpeechSynthesisUtterance(T.say($("answer").textContent + " " + $("quake").textContent));
    words.lang = voice.lang; words.voice = voice;
    words.onend = words.onerror = () => { if (speech === words) hush(); };
    $("speak").textContent = T.stop; synth.speak(words);
  };

  // ---------------------------------------------------------------- other controls
  $("year").onchange = (event) => set({ year: +event.target.value });
  $("region").onchange = (event) => set({ region: event.target.value });
  $("main").onchange = (event) => set({ main: +event.target.value });
  $("reset").onclick = () => { set({ ...NOTHING }); $("year").focus(); };
  $("lang").onclick = () => { state.lang = state.lang === "id" ? "en" : "id"; build(); };
  $("zoomIn").onclick = () => zoomAt(0.6);
  $("zoomOut").onclick = () => zoomAt(1 / 0.6);
  $("zoomReset").onclick = () => applyView(FULL);
  $("densityBtn").onclick = () => set({ density: state.density === 1 ? 0 : 1 });
  $("legend").addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.dataset.depth) set({ depthCls: state.depthCls === btn.dataset.depth ? "" : btn.dataset.depth });
    if (btn.dataset.mag) { const m = +btn.dataset.mag; set({ magBand: state.magBand === m ? 0 : m }); }
  });
  // Guided 4-step Story Tour
  $("storySteps").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-story]");
    if (!btn) return;
    const i = +btn.dataset.story;
    if (i === state.story) { set({ ...NOTHING }); return; }
    if (i === 0) {
      set({ ...NOTHING, region: "mal", density: 1, story: 0 });
      applyView({ lon0: 118, lat1: 5.5, span: 18 });
    } else if (i === 1) {
      set({ ...NOTHING, depthCls: "d", story: 1 });
      applyView({ lon0: 106, lat1: 2.0, span: 26 });
    } else if (i === 2) {
      set({ ...NOTHING, year: 2019, story: 2 });
      applyView(FULL);
    } else if (i === 3) {
      const palu = mains.find((e) => /Palu/i.test(e.q.place)) || mains[0];
      set({ ...NOTHING, main: palu ? palu.q.id : -1, story: 3 });
    }
  });

  await document.fonts.load('14px "Plus Jakarta Sans"');       // Vega measures text, so the font has to be there first
  await build();
  new ResizeObserver(() => {
    const width = $("map").clientWidth;
    if (width) Promise.all(Object.keys(PLOTS).map((id) => update(id, { width, height: PLOTS[id].height(width) }))).then(tips);
  }).observe($("map").parentElement);
})();
