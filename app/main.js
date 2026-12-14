// Holds the selection, passes it to every chart as Vega-Lite parameters, and writes the sentence that states it.
(async function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const NOTHING = { year: 0, region: "", city: "", main: -1, quake: -1 };
  const state = { lang: new URLSearchParams(location.search).get("lang") === "en" ? "en" : "id", ...NOTHING };
  const views = {};

  // ---------------------------------------------------------------- data
  // One object per earthquake, the deep ones last so that they are drawn on top.
  const quakes = DATA.quakes.map(([lon, lat, depth, mag, time, region, place], id) =>
    ({ id, lon, lat, depth, mag, time, place, region: DATA.regions[region], year: new Date(time * 1000).getUTCFullYear(),
      cls: depth <= 70 ? "s" : depth <= 300 ? "i" : "d" }))
    .sort((a, b) => "sid".indexOf(a.cls) - "sid".indexOf(b.cls));
  const byId = new Map(quakes.map((q) => [q.id, q]));
  const cities = DATA.cities.map(([name, lat, lon]) => ({ name, lat, lon })).sort((a, b) => a.name.localeCompare(b.name));
  // Every M7+ from shallow to deep, with the earthquakes that followed within 100 km and 30 days.
  const WINDOW = DATA.windowDays * 86400;
  const mains = quakes.filter((q) => q.mag >= 7).sort((a, b) => a.depth - b.depth)
    .map((q) => ({ q, after: quakes.filter((p) => p.time > q.time && p.time <= q.time + WINDOW && distance(q, p) <= DATA.nearKm) }));
  const middle = (cls) => {                                    // the median number that followed, for one depth class
    const v = mains.filter((e) => e.q.cls === cls).map((e) => e.after.length).sort((a, b) => a - b), m = v.length >> 1;
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  };
  const count = (f) => quakes.filter(f).length;
  const most = (list, key) => list.reduce((a, b) => (b[key] > a[key] ? b : a));
  const years = [...new Set(quakes.map((q) => q.year))].sort();
  const regions = DATA.regions.map((key) => ({ key, n: count((q) => q.region === key) })).sort((a, b) => b.n - a.n);

  // ---------------------------------------------------------------- the selection as numbers the charts understand
  // The chosen point and the time window round it: ten years for a city, 30 days for an M7+.
  function focus() {
    const city = cities.find((c) => c.name === state.city), main = byId.get(state.main);
    if (main) return { place: 1, cLon: main.lon, cLat: main.lat, from: main.time, to: main.time + WINDOW };
    return city ? { place: 1, cLon: city.lon, cLat: city.lat, from: 0, to: 1e12 } : { place: 0, cLon: 0, cLat: 0, from: 0, to: 1e12 };
  }
  function near(q, f = focus()) {
    return !f.place || (q.time >= f.from && q.time <= f.to && distance({ lat: f.cLat, lon: f.cLon }, q) <= DATA.nearKm);
  }
  function chosen() {
    const f = focus();
    return quakes.filter((q) => (!state.year || q.year === state.year) && (!state.region || q.region === state.region) && near(q, f));
  }
  const redRegion = () => (state.city ? "" : state.region || regions[0].key);      // with nothing chosen, the year chart marks the busiest region
  function values(id) {
    const { year, region, city, quake } = state, f = focus();
    if (id === "map" || id === "depth") return { year, region, ...f, city, quake, hover: -1, ...VIEW };
    if (id === "regions") return { year, region: redRegion() };
    if (id === "after") return { main: state.main };
    if (state.main >= 0) f.place = 0;                          // an M7+ has no years to compare, so the year chart stays whole
    const list = quakes.filter((q) => near(q, f));
    return { year, region: redRegion(), ...f, average: list.length / years.length, top: Math.max(1, ...years.map((y) => list.filter((q) => q.year === y).length)) * 1.08 };
  }

  // ---------------------------------------------------------------- words
  let T;
  const locale = () => (state.lang === "id" ? "id-ID" : "en-GB");
  const num = (v, digits) => v.toLocaleString(locale(), { minimumFractionDigits: digits || 0, maximumFractionDigits: digits === undefined ? 1 : digits });
  const wib = (q, options) => new Date((q.time + 7 * 3600) * 1000).toLocaleString(locale(), { timeZone: "UTC", ...options });
  const day = (q) => wib(q, { day: "numeric", month: "long", year: "numeric" });
  const clock = (q) => wib(q, { hour: "2-digit", minute: "2-digit" }) + " " + T.zone;

  function sentence(list) {
    const { year, region, city } = state, main = mains.find((e) => e.q.id === state.main);
    if (main) {
      const { q, after } = main;
      return T.answerMain(num(q.mag, 1), T.place(q.place), day(q), after.length) + (after.length ? " " + T.strongestAfter(num(most(after, "mag").mag, 1)) : "");
    }
    if (city) {
      const words = [T.answerCity(city, year, num(list.length), num(quakes.filter((q) => near(q)).length / years.length))];
      if (list.length) { const q = most(list, "mag"); words.push(T.strongest(num(q.mag, 1), T.place(q.place), day(q))); } else words.push(T.none);
      const { cLat, cLon } = focus(), [x0, x1, y0, y1] = DATA.box, c = { lat: cLat, lon: cLon };
      if ([{ lat: cLat, lon: x0 }, { lat: cLat, lon: x1 }, { lat: y0, lon: cLon }, { lat: y1, lon: cLon }].some((edge) => distance(c, edge) < DATA.nearKm)) words.push(T.edge);
      return words.join(" ");
    }
    if (region) return T.answerRegion(T.regions[region], year, num(list.length), num(regions.find((r) => r.key === region).n / years.length), num(most(list, "depth").depth, 0));
    if (!year) return T.answerAll;
    const top = regions.map((r) => ({ ...r, v: count((q) => q.region === r.key && q.year === year), mean: r.n / years.length }))
      .reduce((a, b) => (b.v - b.mean > a.v - a.mean ? b : a));
    return T.answerYear(year, num(list.length), T.regions[top.key], top.v, num(top.mean));
  }
  function describe() {
    const { year, region, city } = state, q = byId.get(state.quake), list = chosen();
    $("year").value = year; $("region").value = region; $("city").value = city; $("main").value = state.main;
    $("reset").disabled = !Object.keys(NOTHING).some((k) => state[k] !== NOTHING[k]);
    const average = num(values("years").average);
    $("yearsTitle").textContent = T.yearsTitle(city);
    $("yearsSub").textContent = city ? T.yearsSubCity(city, average) : T.yearsSub(T.regions[redRegion()], average);
    $("regionsTitle").textContent = T.regionsTitle(year); $("regionsSub").textContent = T.regionsSub(year);
    $("afterSub").textContent = T.afterSub(num(middle("s")), num(middle("d")));
    $("answer").textContent = sentence(list);
    $("quake").textContent = q ? T.quake(num(q.mag, 1), T.place(q.place), `${day(q)}, ${clock(q)}`, num(q.depth, 0)) : "";
    $("map").setAttribute("aria-label", T.mapLabel(num(list.length))); $("depth").setAttribute("aria-label", T.depthLabel(num(list.length)));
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
      `<tr><td><button type="button" data-quake="${q.id}" aria-pressed="${q.id === state.quake}">${day(q)}</button> <span>${T.place(q.place)}</span></td>`
      + `<td class="n">${num(q.mag, 1)}</td><td class="n">${num(q.depth, 0)} km</td></tr>`).join("");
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
    if (change.region) state.city = "";
    if (change.city) state.region = "";
    if (change.region || change.city || change.year) state.main = -1;
    if (change.main >= 0) Object.assign(state, NOTHING);
    hush();
    if (!("quake" in change)) shown = 10;
    Object.assign(state, change);
    const q = byId.get(state.quake);
    if (q && !chosen().includes(q)) state.quake = -1;          // never keep an earthquake selected that is greyed out
    describe();
    for (const id of Object.keys(views)) update(id, values(id));
    tips(); travel();
  }
  function update(id, changes) {
    for (const [name, value] of Object.entries(changes)) views[id].signal(name, value);
    return views[id].runAsync();
  }

  // Move the map and the cross-section together to the chosen point, or back to the whole map.
  let frame = 0;
  function target() {
    const f = focus(), span = 8;
    if (!f.place) return FULL;
    const [x0, x1, y0, y1] = DATA.box, tall = span * RATIO, clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    return { lon0: clamp(f.cLon - span / 2, x0, x1 - span), lat1: clamp(f.cLat + tall / 2, y0 + tall, y1), span };
  }
  function travel() {
    cancelAnimationFrame(frame);
    const from = { ...VIEW }, to = target(), start = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || Object.keys(to).every((k) => from[k] === to[k]);
    const step = async (now) => {
      const k = still ? 1 : Math.min(1, Math.max(0, (now - start) / 450)), e = 1 - (1 - k) ** 3;
      for (const key of Object.keys(to)) VIEW[key] = k === 1 ? to[key] : from[key] + (to[key] - from[key]) * e;
      await Promise.all(["map", "depth"].map((id) => update(id, VIEW)));
      tips();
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
    document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T[e.dataset.t]; });
    hush();
    $("city").placeholder = T.cityHint; $("cities").setAttribute("aria-label", T.city);
    $("year").innerHTML = `<option value="0">${T.allYears}</option>` + years.map((y) => `<option>${y}</option>`).join("");
    $("region").innerHTML = `<option value="">${T.allRegions}</option>` + regions.map((r) => `<option value="${r.key}">${T.regions[r.key]}</option>`).join("");
    const dot = (size, color, label) => `<li><i style="width:${size}px;height:${size}px;background:${color}"></i>${label}</li>`;
    $("main").innerHTML = `<option value="-1">${T.noMain}</option>` + mains.map((e) => e.q).sort((a, b) => b.time - a.time)
      .map((q) => `<option value="${q.id}">${wib(q, { day: "numeric", month: "short", year: "numeric" })}, ${T.short(q.place)}, M${num(q.mag, 1)}</option>`).join("");
    $("legend").innerHTML = ["s", "i", "d"].map((c) => dot(12, COLOR[c], T.depths[c])).join("")
      + [5, 6, 7].map((m) => dot(Math.round(3.6 + (m - 5) * 2.8), COLOR.muted, m === 7 ? T.ringed : "M" + m)).join("");
    describe();
    const deep = quakes.filter((q) => q.cls === "d").map((q) => q.lon), west = Math.floor(Math.min(...deep)), east = Math.ceil(Math.max(...deep));
    facts(deep.length, west, east);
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
    const rows = mains.map(({ q, after }) => ({ id: q.id, cls: q.cls, n: after.length, deep: num(q.depth, 0) + " km", title: `M${num(q.mag, 1)}, ${day(q)}`,
      label: `${T.short(q.place)} \u2019${String(q.year).slice(2)} · ${num(q.depth, 0)} km` }));
    (await draw("after", afterSpec(T, values("after"), rows), "svg")).addEventListener("click", (event, item) => {
      const main = item && item.datum && item.datum.id;
      if (main === undefined) return;
      set({ main: main === state.main ? -1 : main });
      if (state.main >= 0) showMap();
    });
    tips();
  }
  // The four headline numbers of the Assignment 2 dashboard. They describe all the data, so they do not follow the selection.
  function facts(deep, west, east) {
    const percent = (v) => num(100 * v, 0) + "%", [first, second] = regions, mean = quakes.length / years.length;
    const busy = most(years.map((year) => ({ year, n: count((q) => q.year === year) })), "n"), s = middle("s"), d = middle("d");
    $("facts").setAttribute("aria-label", T.facts);
    $("facts").innerHTML = [
      [percent(first.n / quakes.length), T.fact1(T.regions[first.key]), T.fact1b(first.n, num(quakes.length), T.regions[second.key], percent(second.n / quakes.length))],
      [percent(deep / quakes.length), T.fact2, T.fact2b(deep, west, east)],
      ["+" + percent(busy.n / mean - 1), T.fact3(busy.year), T.fact3b(busy.n, num(mean))],
      [num(s / d) + "×", T.fact4, T.fact4b(num(s), num(d))],
    ].map(([big, what, detail]) => `<li><b>${big}</b><span>${what}</span><p class="muted">${detail}</p></li>`).join("");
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
      el.hidden = !q || id !== over;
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
  for (const id of Object.keys(PLOTS)) {
    $(id).addEventListener("pointermove", (event) => { if (event.pointerType !== "touch") point(id, nearest(id, event)); });
    $(id).addEventListener("pointerleave", () => point(id, -1));
    $(id).addEventListener("click", (event) => {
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
    const starts = cities.filter((c) => c.name.toLowerCase().startsWith(typed));
    options = starts.concat(cities.filter((c) => !starts.includes(c) && c.name.toLowerCase().includes(typed)));
    active = 0; show();
  }
  function show() {
    list.innerHTML = options.map((c, i) => `<li id="city${i}" role="option" aria-selected="${i === active}">${c.name}</li>`).join("") || `<li class="muted">${T.cityNone}</li>`;
    list.hidden = false; input.setAttribute("aria-expanded", "true");
    if (!options.length) { input.removeAttribute("aria-activedescendant"); return; }
    input.setAttribute("aria-activedescendant", "city" + active);
    const li = list.children[active];                          // scroll inside the list only, never the page
    if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
  }
  function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }
  function choose(c) { close(); set({ city: c.name }); }
  input.addEventListener("focus", () => input.select());
  input.addEventListener("input", open);
  input.addEventListener("click", open);
  input.addEventListener("blur", () => { close(); input.value = state.city; });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (list.hidden) open();
      else if (options.length) { active = (active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length; show(); }
    } else if (event.key === "Enter") {
      if (list.hidden) open(); else if (options.length) choose(options[active]);
    } else if (event.key === "Escape") { close(); input.value = state.city; }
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
  $("reset").onclick = () => { set({ ...NOTHING }); $("year").focus(); };          // this button is now disabled, so the focus has to go somewhere
  $("lang").onclick = () => { state.lang = state.lang === "id" ? "en" : "id"; build(); };

  await document.fonts.load('14px "Plus Jakarta Sans"');       // Vega measures text, so the font has to be there first
  await build();
  new ResizeObserver(() => {
    const width = $("map").clientWidth;
    if (width) Promise.all(Object.keys(PLOTS).map((id) => update(id, { width, height: PLOTS[id].height(width) }))).then(tips);
  }).observe($("map").parentElement);
})();
