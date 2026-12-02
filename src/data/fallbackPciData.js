// ============================================================
// fallbackPciData.js — Data simulasi realistis 1981–2025
// Dipakai otomatis oleh dataLoader.js bila CSV/GeoJSON asli
// hasil ekspor GEE belum tersedia di public/data/.
//
// Pola klimatologi yang direpresentasikan (PRD 5.4):
//  - Gradien barat–timur: PCI meningkat dari Banten ke Jawa Timur
//  - Lonjakan pada El Niño kuat (1982, 1997, 2015, 2023 → 18–23+)
//  - Penurunan moderat pada La Niña kuat (1999, 2010, 2022 → 10–13)
//  - Poligon GeoJSON representatif 6 provinsi Pulau Jawa
// ============================================================

import { DAFTAR_TAHUN, EL_NINO_YEARS, LA_NINA_YEARS, EL_NINO_KUAT, LA_NINA_KUAT } from './ensoYears';
import { kategoriPCI, PROVINSI_LIST } from '../utils/pciHelper';

// PRNG deterministik (mulberry32) agar data simulasi stabil antar-render
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

//Baseline klimatologis per provinsi (gradien barat → timur, PRD 5.4)
const BASELINE = {
  'Banten': 12.2,
  'DKI Jakarta': 13.7,
  'Jawa Barat': 12.9,
  'Jawa Tengah': 14.8,
  'DI Yogyakarta': 16.4,
  'Jawa Timur': 17.1,
};

// Bobot piksel aproximasi (jumlah piksel CHIRPS per provinsi ~ luas wilayah)
const BOBOT_PIKSEL = {
  'Banten': 96,
  'DKI Jakarta': 7,
  'Jawa Barat': 370,
  'Jawa Tengah': 345,
  'DI Yogyakarta': 32,
  'Jawa Timur': 480,
};

function buatBaris(year, nama, mean, rnd) {
  const min = Math.max(8.05, mean - (1.6 + rnd() * 1.4));
  const max = Math.min(34, mean + (3.8 + rnd() * 4.6));
  const std = 0.9 + rnd() * 1.3 + Math.max(0, mean - 14) * 0.08;
  const kat = kategoriPCI(mean);
  return {
    year,
    nama,
    pci_mean: +mean.toFixed(3),
    pci_min: +min.toFixed(3),
    pci_max: +max.toFixed(3),
    pci_std: +std.toFixed(3),
    kategori: kat ? kat.label : 'Tidak Tersedia',
  };
}

function bangunDataFallback() {
  const rnd = mulberry32(19812025);
  const jawaSeries = [];
  const provSeries = []; // format long: year × 6 provinsi

  for (const year of DAFTAR_TAHUN) {
    // Tren iklim jangka panjang: kenaikan konsentrasi sangat landai (~+0.35 / 45 th)
    const tren = ((year - 1981) / 44) * 0.35;
    // Anomali ENSO
    let anomali = 0;
    if (EL_NINO_KUAT.includes(year)) anomali = 5.6 + rnd() * 1.8;
    else if (EL_NINO_YEARS.includes(year)) anomali = 2.6 + rnd() * 1.4;
    else if (LA_NINA_KUAT.includes(year)) anomali = -(2.4 + rnd() * 1.0);
    else if (LA_NINA_YEARS.includes(year)) anomali = -(1.2 + rnd() * 0.9);

    let totalBobot = 0;
    let meanTertimbang = 0;
    let minJawa = Infinity;
    let maxJawa = -Infinity;
    const barisTahun = [];

    for (const prov of PROVINSI_LIST) {
      // Derau antar-tahun & variasi spasial lokal per provinsi
      const noise = (rnd() - 0.5) * 1.7;
      const responsEnso = 0.82 + rnd() * 0.4; // timur sedikit lebih responsif
      const mean = Math.max(8.4, BASELINE[prov] + tren + anomali * responsEnso + noise);
      const baris = buatBaris(year, prov, mean, rnd);
      barisTahun.push(baris);
      provSeries.push({ year, provinsi: prov, ...baris, nama: undefined });
      totalBobot += BOBOT_PIKSEL[prov];
      meanTertimbang += mean * BOBOT_PIKSEL[prov];
      minJawa = Math.min(minJawa, baris.pci_min);
      maxJawa = Math.max(maxJawa, baris.pci_max);
    }

    const meanJawa = meanTertimbang / totalBobot;
    const stdJawa =
      Math.sqrt(
        barisTahun.reduce((a, b) => a + (b.pci_mean - meanJawa) ** 2, 0) / barisTahun.length
      ) + 0.8;
    const katJawa = kategoriPCI(meanJawa);
    jawaSeries.push({
      year,
      wilayah: 'Pulau Jawa',
      pci_mean: +meanJawa.toFixed(3),
      pci_min: +minJawa.toFixed(3),
      pci_max: +maxJawa.toFixed(3),
      pci_std: +stdJawa.toFixed(3),
      kategori: katJawa ? katJawa.label : 'Tidak Tersedia',
    });
  }

  // Ringkasan klimatologis 45 tahun per provinsi
  const summary = PROVINSI_LIST.map((prov) => {
    const rows = provSeries.filter((r) => r.provinsi === prov);
    const mean = rows.reduce((a, r) => a + r.pci_mean, 0) / rows.length;
    const minRow = rows.reduce((a, r) => (r.pci_min < a.pci_min ? r : a), rows[0]);
    const maxRow = rows.reduce((a, r) => (r.pci_max > a.pci_max ? r : a), rows[0]);
    const std = Math.sqrt(rows.reduce((a, r) => a + (r.pci_mean - mean) ** 2, 0) / rows.length);
    const kat = kategoriPCI(mean);
    return {
      provinsi: prov,
      pci_mean_45th: +mean.toFixed(3),
      pci_min_45th: minRow.pci_min,
      pci_min_year: minRow.year,
      pci_max_45th: maxRow.pci_max,
      pci_max_year: maxRow.year,
      pci_std_45th: +std.toFixed(3),
      kategori: kat ? kat.label : 'Tidak Tersedia',
    };
  });

  return { jawaSeries, provSeries, summary };
}

// ============================================================
// GeoJSON representatif 6 provinsi Pulau Jawa (disederhanakan)
// Koordinat [lon, lat] — bentuk pantai & batas antar provinsi
// cukup representatif untuk demonstrasi WebGIS sebelum file
// batas_provinsi_jawa.geojson asli dari GEE diunggah.
// ============================================================
export const fallbackGeoJSON = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { provinsi: 'Banten' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [105.25, -6.5], [105.45, -6.2], [105.6, -6.05], [105.9, -5.98],
          [106.15, -6.0], [106.4, -6.05], [106.45, -6.1], [106.47, -6.45],
          [106.52, -6.75], [106.4, -7.05], [106.4, -7.3], [106.1, -7.1],
          [105.85, -6.95], [105.6, -6.9], [105.35, -6.82], [105.2, -6.65],
          [105.25, -6.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { provinsi: 'DKI Jakarta' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [106.65, -6.05], [106.85, -6.06], [107.0, -6.1], [107.02, -6.22],
          [106.95, -6.33], [106.82, -6.36], [106.68, -6.3], [106.65, -6.15],
          [106.65, -6.05],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { provinsi: 'Jawa Barat' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [106.45, -6.1], [106.65, -6.05], [106.65, -6.15], [106.68, -6.3],
          [106.82, -6.36], [106.95, -6.33], [107.02, -6.22], [107.0, -6.1],
          [107.3, -6.2], [107.6, -6.25], [107.9, -6.3], [108.2, -6.4],
          [108.5, -6.5], [108.7, -6.58], [108.85, -6.7], [108.88, -7.0],
          [108.85, -7.25], [108.8, -7.65], [108.55, -7.7], [108.2, -7.62],
          [107.85, -7.68], [107.5, -7.6], [107.2, -7.5], [106.9, -7.42],
          [106.65, -7.4], [106.4, -7.3], [106.4, -7.05], [106.52, -6.75],
          [106.47, -6.45], [106.45, -6.1],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { provinsi: 'Jawa Tengah' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [108.85, -6.7], [109.1, -6.8], [109.4, -6.85], [109.7, -6.85],
          [110.0, -6.7], [110.3, -6.55], [110.6, -6.48], [110.9, -6.5],
          [111.15, -6.65], [111.18, -7.0], [111.15, -7.35], [111.12, -7.75],
          [111.1, -8.18], [110.9, -8.15], [110.75, -8.1], [110.6, -8.05],
          [110.6, -7.78], [110.42, -7.76], [110.25, -7.78], [110.25, -7.95],
          [110.0, -7.85], [109.7, -7.78], [109.4, -7.75], [109.1, -7.72],
          [108.8, -7.65], [108.85, -7.25], [108.88, -7.0], [108.85, -6.7],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { provinsi: 'DI Yogyakarta' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [110.25, -7.78], [110.42, -7.76], [110.6, -7.78], [110.6, -8.05],
          [110.45, -8.02], [110.25, -7.95], [110.25, -7.78],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { provinsi: 'Jawa Timur' },
      geometry: {
        type: 'MultiPolygon',
        coordinates: [
          [[
            [111.15, -6.65], [111.45, -6.75], [111.75, -6.82], [112.05, -6.9],
            [112.35, -7.05], [112.6, -7.18], [112.75, -7.25], [112.9, -7.55],
            [113.15, -7.68], [113.45, -7.72], [113.8, -7.7], [114.1, -7.75],
            [114.4, -7.85], [114.55, -8.1], [114.6, -8.4], [114.4, -8.6],
            [114.1, -8.52], [113.8, -8.42], [113.45, -8.32], [113.1, -8.3],
            [112.75, -8.35], [112.4, -8.32], [112.05, -8.3], [111.7, -8.27],
            [111.4, -8.25], [111.1, -8.18], [111.12, -7.75], [111.15, -7.35],
            [111.18, -7.0], [111.15, -6.65],
          ]],
          // Pulau Madura (bagian dari Provinsi Jawa Timur)
          [[
            [112.7, -6.92], [113.0, -6.88], [113.35, -6.88], [113.7, -6.9],
            [114.05, -6.95], [114.1, -7.05], [113.8, -7.12], [113.45, -7.15],
            [113.1, -7.12], [112.8, -7.05], [112.7, -6.92],
          ]],
        ],
      },
    },
  ],
};

const cache = bangunDataFallback();

export const fallbackJawaSeries = cache.jawaSeries;
export const fallbackProvSeries = cache.provSeries.map(
  ({ year, provinsi, pci_mean, pci_min, pci_max, pci_std, kategori }) => ({
    year, provinsi, pci_mean, pci_min, pci_max, pci_std, kategori,
  })
);
export const fallbackSummary = cache.summary;