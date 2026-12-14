// Every word on the page, in Indonesian (default) and English.
window.TEXT = {
  id: {
    other: "English", decimal: ",", thousands: ".",
    title: "Gempa kuat di Indonesia: paling banyak di timur, yang dalam hanya di bagian tengah, dan gempa besar yang dangkal lebih banyak susulannya.",
    subtitle: "2.000 gempa bermagnitudo 5 ke atas, 2016–2025, 11° LS–6° LU, 95–141° BT. Sumber: U.S. Geological Survey (USGS).",
    footer: "Data: USGS ANSS ComCat, diakses 6 Oktober 2026. Kelompok 05 (Kay's Family), EA234506.",
    regions: { sum: "Sumatera", phi: "Filipina", pap: "Papua", jnt: "Jawa–Nusa Tenggara", mal: "Maluku–Laut Banda", sul: "Sulawesi" },
    year: "Tahun", region: "Wilayah", allYears: "Semua tahun",
    yearsTitle: "Kapan: 2018 dan 2019 paling ramai",
    yearsSub: (region) => `Gempa per tahun; merah = ${region}. Garis putus-putus: rata-rata, 200. Klik satu tahun untuk memilihnya.`,
    regionsTitle: (year) => year ? `Wilayah pada ${year}, dibanding rata-rata masing-masing` : "Jumlah per wilayah, 2016–2025",
    regionsSub: (year) => year ? "Batang = tahun itu. Garis tegak = rata-rata per tahun wilayah itu. Dalam kurung = selisihnya."
      : "Pilih tahun untuk membandingkan dengan rata-rata. Klik wilayah untuk menandainya di grafik tahun.",
    total: "Semua wilayah", count: "Gempa", average: "Rata-rata per tahun", difference: "Selisih",
    answerAll: (region, n) => `Semua tahun: 2.000 gempa, rata-rata 200 per tahun. ${region}: ${n} gempa.`,
    answerYear: (year, n, top, v, mean) => `Tahun ${year}: ${n} gempa, rata-rata 200 per tahun. Paling naik dari rata-ratanya sendiri: ${top}, ${v} gempa (rata-rata ${mean}).`,
  },
  en: {
    other: "Bahasa Indonesia", decimal: ".", thousands: ",",
    title: "Indonesia's strong earthquakes: most strike the east, the deep ones only under the middle, and big shallow ones bring more.",
    subtitle: "2,000 earthquakes of magnitude 5 or more, 2016–2025, 11°S–6°N, 95–141°E. Source: U.S. Geological Survey (USGS).",
    footer: "Data: USGS ANSS ComCat, accessed 6 October 2026. Group 05 (Kay's Family), EA234506.",
    regions: { sum: "Sumatra", phi: "Philippines", pap: "Papua", jnt: "Java–Nusa Tenggara", mal: "Maluku–Banda Sea", sul: "Sulawesi" },
    year: "Year", region: "Region", allYears: "All years",
    yearsTitle: "When: 2018 and 2019 were the busiest years",
    yearsSub: (region) => `Earthquakes per year; red = ${region}. Dashed line: the mean, 200. Click a year to select it.`,
    regionsTitle: (year) => year ? `Regions in ${year}, against their own average` : "Count per region, 2016–2025",
    regionsSub: (year) => year ? "Bar = that year. Upright line = that region's average year. In brackets = the difference."
      : "Select a year to compare with the average. Click a region to mark it in the year chart.",
    total: "All regions", count: "Earthquakes", average: "Average per year", difference: "Difference",
    answerAll: (region, n) => `All years: 2,000 earthquakes, 200 per year on average. ${region}: ${n} earthquakes.`,
    answerYear: (year, n, top, v, mean) => `${year}: ${n} earthquakes, against an average of 200. Furthest above its own average: ${top}, ${v} earthquakes (average ${mean}).`,
  },
};
