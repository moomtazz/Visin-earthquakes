// Every word on the page, in Indonesian (default) and English, and the translation of the USGS place names.
(function () {
const DIRECTION = { N: "utara", NNE: "utara-timur laut", NE: "timur laut", ENE: "timur-timur laut", E: "timur", ESE: "timur-tenggara",
  SE: "tenggara", SSE: "selatan-tenggara", S: "selatan", SSW: "selatan-barat daya", SW: "barat daya", WSW: "barat-barat daya",
  W: "barat", WNW: "barat-barat laut", NW: "barat laut", NNW: "utara-barat laut" };
const PLACE = { "Banda Sea": "Laut Banda", "Molucca Sea": "Laut Maluku", "Flores Sea": "Laut Flores", "Ceram Sea": "Laut Seram",
  "Savu Sea": "Laut Sawu", "Java Sea": "Laut Jawa", "Arafura Sea": "Laut Arafura", "South Indian Ocean": "Samudra Hindia bagian selatan",
  "southern Sumatra": "Sumatera bagian selatan", "northern Sumatra": "Sumatera bagian utara", "Java": "Jawa" };
const COUNTRY = { Indonesia: "", Philippines: ", Filipina", "Timor Leste": ", Timor-Leste", Palau: ", Palau", "Papua New Guinea": ", Papua Nugini" };

// "72 km N of Palu, Indonesia" -> "72 km di utara Palu"
function placeInIndonesian(place) {
  const far = place.match(/^(\d+) km (\w+) of (.+)$/), parts = (far ? far[3] : place).split(", ");
  const country = parts.length > 1 && parts[parts.length - 1] in COUNTRY ? COUNTRY[parts.pop()] : "";
  const name = parts.join(", ");
  return (far ? `${far[1]} km di ${DIRECTION[far[2]]} ` : "")
    + (PLACE[name] || name.replace(/^(.+) region$/, "sekitar $1").replace(/^Pulau[- ]Pulau /, "Kepulauan ")) + country;
}

// Only the name: "72 km N of Palu, Indonesia" -> "Palu"
const bare = (place) => place.replace(/^\d+ km \w+ of /, "").replace(/, [^,]+$/, "").replace(/ region$/, "");

window.TEXT = {
  id: {
    other: "English", decimal: ",", thousands: ".",
    title: "Gempa kuat di Indonesia: paling banyak di timur, yang dalam hanya di bagian tengah, dan gempa besar yang dangkal lebih banyak susulannya.",
    subtitle: "2.000 gempa bermagnitudo 5 ke atas, 2016–2025, 11° LS–6° LU, 95–141° BT. Sumber: U.S. Geological Survey (USGS).",
    footer: "Data: USGS ANSS ComCat, diakses 6 Oktober 2026. Kelompok 05 (Kay's Family), EA234506.",
    regions: { sum: "Sumatera", phi: "Filipina", pap: "Papua", jnt: "Jawa–Nusa Tenggara", mal: "Maluku–Laut Banda", sul: "Sulawesi" },
    facts: "Angka utama dari semua data",
    fact1: (r) => `di ${r}`, fact1b: (n, all, r, p) => `${n} dari ${all}; berikutnya ${r}, ${p}`,
    fact2: "lebih dalam dari 300 km", fact2b: (n, a, b) => `${n} gempa, semuanya di antara ${a} dan ${b}° BT`,
    fact3: (y) => `pada ${y}`, fact3b: (n, mean) => `${n} gempa, rata-rata sepuluh tahun ${mean}`,
    fact4: "lebih banyak susulan", fact4b: (s, d) => `setelah M7+ dangkal dibanding yang dalam (median ${s} dan ${d})`,
    year: "Tahun", region: "Wilayah", allYears: "Semua tahun", allRegions: "Semua wilayah",
    city: "Cari kota (radius 100 km)", cityHint: "misalnya Surabaya", cityNone: "Kota tidak ada di daftar", reset: "Hapus pilihan",
    main: "Gempa besar (M7+)", noMain: "Belum dipilih", depth: "Kedalaman", followers: "Susulan M5+",
    short: (place) => placeInIndonesian(bare(place)).replace("Kepulauan", "Kep."),
    afterTitle: "Setelahnya: gempa besar yang dangkal lebih banyak susulannya",
    afterSub: (s, d) => `Gempa M5+ dalam 100 km dan 30 hari setelah setiap M7+. Median: dangkal ${s}, dalam ${d}. Klik satu untuk melihatnya di peta.`,
    answerMain: (m, place, date, n) => `Gempa M${m}, ${place}, ${date}: ${n ? `dalam 30 hari berikutnya ada ${n} gempa M5+ lain` : "tidak ada gempa M5+ lain dalam 30 hari berikutnya"} dalam jarak 100 km.`,
    strongestAfter: (m) => `Yang paling kuat di antaranya M${m}.`,
    mapTitle: "Di mana: kebanyakan gempa kuat terjadi di Indonesia timur",
    mapSub: "Satu titik satu gempa: warna = kedalaman, ukuran = magnitudo. Arahkan atau klik titik untuk tanggal, kekuatan, dan kedalamannya.",
    islands: [["SUMATERA", 100.2, .6], ["KALIMANTAN", 114, .5], ["JAWA", 110.2, -7.1], ["SULAWESI", 121.2, -3.9], ["PAPUA", 138, -4.4]],
    densest: "Terpadat: Laut Maluku", east: (d) => `${d}° BT`, north: (d) => (d === 0 ? "0°" : `${Math.abs(d)}° ${d < 0 ? "LS" : "LU"}`),
    depths: { s: "Dangkal 0–70 km", i: "Menengah 70–300 km", d: "Dalam, lebih dari 300 km" }, ringed: "M7+ (bercincin)",
    place: placeInIndonesian, zone: "WIB", deep: (km) => `Kedalaman ${km} km`,
    quake: (m, place, when, km) => `Gempa yang dipilih: M${m}, ${place}, ${when}, kedalaman ${km} km.`,
    mapLabel: (n) => `Peta ${n} gempa yang dipilih. Rinciannya ada di daftar gempa.`,
    listTitle: (n) => `Daftar gempa pada pilihan ini (${n})`, listSub: "Pilih satu tanggal untuk menandai gempanya di peta dan di penampang.",
    speak: "Bacakan", stop: "Berhenti", voice: "id", noVoice: "Browser ini tidak punya suara bahasa Indonesia. Coba buka di Microsoft Edge dengan internet.",
    say: (s) => s.replace(/\bM(\d)/g, "magnitudo $1").replace(/(\d)\+/g, "$1 ke atas").replace(/ km\b/g, " kilometer").replace(/(\d)–(\d)/g, "$1 sampai $2"),
    sortBy: "Urutkan", sorts: ["Paling kuat", "Paling dalam", "Terbaru"], cols: ["Tanggal (WIB) dan lokasi", "Magnitudo", "Kedalaman"], more: "Tampilkan 20 lagi",
    depthTitle: "Seberapa dalam: yang dalam hanya di bagian tengah, 108–129° BT",
    depthSub: "Bumi dilihat dari samping: kiri–kanan sama dengan peta di atas, makin ke bawah makin dalam.",
    depthLabel: (n) => `Penampang kedalaman ${n} gempa yang dipilih.`,
    yearsTitle: (city) => (city ? `Kapan: gempa di sekitar ${city}` : "Kapan: 2018 dan 2019 paling ramai"),
    yearsSub: (region, mean) => `Gempa per tahun; merah = ${region}. Garis putus-putus: rata-rata, ${mean}. Klik satu tahun untuk memilihnya.`,
    yearsSubCity: (city, mean) => `Gempa per tahun dalam 100 km dari ${city}. Garis putus-putus: rata-rata, ${mean}. Klik satu tahun untuk memilihnya.`,
    regionsTitle: (year) => year ? `Wilayah pada ${year}, dibanding rata-rata masing-masing` : "Jumlah per wilayah, 2016–2025",
    regionsSub: (year) => year ? "Batang = tahun itu. Garis tegak = rata-rata per tahun wilayah itu. Dalam kurung = selisihnya."
      : "Pilih tahun untuk membandingkan dengan rata-rata. Klik wilayah untuk melihatnya saja di peta dan di grafik tahun.",
    count: "Gempa", average: "Rata-rata per tahun", redPart: "Bagian merah",
    answerAll: "Semua data: 2.000 gempa, rata-rata 200 per tahun. Cari kota, pilih tahun, wilayah, atau gempa besar, atau klik titik di peta.",
    answerRegion: (region, year, n, mean, km) => `${region}, ${year ? "tahun " + year : "2016–2025"}: ${n} gempa. Rata-rata wilayah ini ${mean} per tahun. Paling dalam ${km} km.`,
    answerCity: (city, year, n, mean) => `Dalam 100 km dari ${city}, ${year ? "tahun " + year : "2016–2025"}: ${n} gempa. Rata-rata ${mean} per tahun.`,
    strongest: (m, place, date) => `Paling kuat M${m}, ${place}, ${date}.`,
    none: "Tidak ada gempa M5 ke atas dalam data ini. Itu tidak berarti bebas gempa.",
    edge: "Sebagian lingkaran ada di luar batas data, jadi jumlahnya bisa kurang.",
    answerYear: (year, n, top, v, mean) => `Tahun ${year}: ${n} gempa, rata-rata 200 per tahun. Paling naik dari rata-ratanya sendiri: ${top}, ${v} gempa (rata-rata ${mean}).`,
  },
  en: {
    other: "Bahasa Indonesia", decimal: ".", thousands: ",",
    title: "Indonesia's strong earthquakes: most strike the east, the deep ones only under the middle, and big shallow ones bring more.",
    subtitle: "2,000 earthquakes of magnitude 5 or more, 2016–2025, 11°S–6°N, 95–141°E. Source: U.S. Geological Survey (USGS).",
    footer: "Data: USGS ANSS ComCat, accessed 6 October 2026. Group 05 (Kay's Family), EA234506.",
    regions: { sum: "Sumatra", phi: "Philippines", pap: "Papua", jnt: "Java–Nusa Tenggara", mal: "Maluku–Banda Sea", sul: "Sulawesi" },
    facts: "Headline numbers of all the data",
    fact1: (r) => `in ${r}`, fact1b: (n, all, r, p) => `${n} of ${all}; next is ${r} with ${p}`,
    fact2: "deeper than 300 km", fact2b: (n, a, b) => `${n} earthquakes, all between ${a} and ${b}°E`,
    fact3: (y) => `in ${y}`, fact3b: (n, mean) => `${n} earthquakes vs a 10-year mean of ${mean}`,
    fact4: "more aftershocks", fact4b: (s, d) => `after a shallow M7+ than a deep one (median ${s} vs ${d})`,
    year: "Year", region: "Region", allYears: "All years", allRegions: "All regions",
    city: "Find a city (100 km radius)", cityHint: "for example Surabaya", cityNone: "This city is not in the list", reset: "Clear selection",
    main: "Big earthquake (M7+)", noMain: "None chosen", depth: "Depth", followers: "M5+ that followed",
    short: (place) => bare(place).replace(/^Pulau[- ]Pulau /, ""),
    afterTitle: "What follows: big shallow earthquakes bring more",
    afterSub: (s, d) => `M5+ within 100 km in the 30 days after each M7+. Median: shallow ${s}, deep ${d}. Click one to see it on the map.`,
    answerMain: (m, place, date, n) => `M${m}, ${place}, ${date}: ${n || "no"} other M5+ earthquake${n === 1 ? "" : "s"} within 100 km in the next 30 days.`,
    strongestAfter: (m) => `The strongest of them was M${m}.`,
    mapTitle: "Where: most strong earthquakes hit eastern Indonesia",
    mapSub: "One dot per earthquake: colour = depth, size = magnitude. Point at or click a dot for its date, strength and depth.",
    islands: [["SUMATRA", 100.2, .6], ["BORNEO", 114, .5], ["JAVA", 110.2, -7.1], ["SULAWESI", 121.2, -3.9], ["PAPUA", 138, -4.4]],
    densest: "Densest: Molucca Sea", east: (d) => `${d}°E`, north: (d) => (d === 0 ? "0°" : `${Math.abs(d)}°${d < 0 ? "S" : "N"}`),
    depths: { s: "Shallow 0–70 km", i: "Intermediate 70–300 km", d: "Deep over 300 km" }, ringed: "M7+ (ringed)",
    place: (place) => place.replace(/, Indonesia$/, ""), zone: "WIB (UTC+7)", deep: (km) => `${km} km deep`,
    quake: (m, place, when, km) => `Selected earthquake: M${m}, ${place}, ${when}, ${km} km deep.`,
    mapLabel: (n) => `Map of the ${n} selected earthquakes. The details are in the list of earthquakes.`,
    listTitle: (n) => `Earthquakes in this selection (${n})`, listSub: "Choose a date to mark that earthquake on the map and in the cross-section.",
    speak: "Read aloud", stop: "Stop", voice: "en", noVoice: "This browser has no English voice.",
    say: (s) => s.replace(/\bM(\d)/g, "magnitude $1").replace(/(\d)\+/g, "$1 or more").replace(/ km\b/g, " kilometres").replace(/(\d)–(\d)/g, "$1 to $2"),
    sortBy: "Sort", sorts: ["Strongest", "Deepest", "Latest"], cols: ["Date (WIB) and place", "Magnitude", "Depth"], more: "Show 20 more",
    depthTitle: "How deep: the deep ones sit only under the middle, 108–129°E",
    depthSub: "The ground seen from the side: left to right as on the map above, further down is deeper.",
    depthLabel: (n) => `Depth cross-section of the ${n} selected earthquakes.`,
    yearsTitle: (city) => (city ? `When: earthquakes near ${city}` : "When: 2018 and 2019 were the busiest years"),
    yearsSub: (region, mean) => `Earthquakes per year; red = ${region}. Dashed line: the mean, ${mean}. Click a year to select it.`,
    yearsSubCity: (city, mean) => `Earthquakes per year within 100 km of ${city}. Dashed line: the mean, ${mean}. Click a year to select it.`,
    regionsTitle: (year) => year ? `Regions in ${year}, against their own average` : "Count per region, 2016–2025",
    regionsSub: (year) => year ? "Bar = that year. Upright line = that region's average year. In brackets = the difference."
      : "Select a year to compare with the average. Click a region to see only that one on the map and in the year chart.",
    count: "Earthquakes", average: "Average per year", redPart: "The red part",
    answerAll: "All data: 2,000 earthquakes, 200 per year on average. Find a city, choose a year, a region or a big earthquake, or click a dot on the map.",
    answerRegion: (region, year, n, mean, km) => `${region}, ${year || "2016–2025"}: ${n} earthquakes. This region averages ${mean} per year. The deepest was at ${km} km.`,
    answerCity: (city, year, n, mean) => `Within 100 km of ${city}, ${year || "2016–2025"}: ${n} earthquakes. The average is ${mean} per year.`,
    strongest: (m, place, date) => `Strongest: M${m}, ${place}, ${date}.`,
    none: "No earthquake of M5 or more in this data. That does not mean it is free of earthquakes.",
    edge: "Part of the circle lies outside the data, so the count may be too low.",
    answerYear: (year, n, top, v, mean) => `${year}: ${n} earthquakes, against an average of 200. Furthest above its own average: ${top}, ${v} earthquakes (average ${mean}).`,
  },
};
})();
