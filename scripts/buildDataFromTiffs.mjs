// ============================================================
// buildDataFromTiffs.mjs — Bangun statistik deret waktu PCI
// langsung dari 45 GeoTIFF hasil ekspor GEE (public/data/tahunan).
//
// Keluaran (dibaca otomatis oleh dataLoader.js):
//   public/data/pci_pulau_jawa_timeseries.csv   (Ekspor 1)
//   public/data/pci_per_provinsi_timeseries.csv (Ekspor 2)
//   public/data/pci_ringkasan_provinsi.csv      (Ekspor 3)
//
// Jalankan: node scripts/buildDataFromTiffs.mjs
// ============================================================

import { fromFile } from 'geotiff';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kategoriPCI, PROVINSI_LIST } from '../src/utils/pciHelper.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR_TIFF = path.join(__dirname, '..', 'public', 'data', 'tahunan');
const DIR_KELUAR = path.join(__dirname, '..', 'public', 'data');
const TAHUN = Array.from({ length: 45 }, (_, i) => 1981 + i);

// fallbackPciData.js memakai import tanpa ekstensi (gaya Vite) sehingga tidak
// bisa di-import langsung oleh Node — ekstrak objek GeoJSON-nya saja.
const sumberFallback = readFileSync(
  path.join(__dirname, '..', 'src', 'data', 'fallbackPciData.js'),
  'utf8'
);
const cocok = sumberFallback.match(
  /export const fallbackGeoJSON = ([\s\S]*?);\n\nconst cache = bangunDataFallback/
);
if (!cocok) throw new Error('fallbackGeoJSON tidak ditemukan di fallbackPciData.js');
const fallbackGeoJSON = new Function(`return (${cocok[1]});`)();

function titikDalamPoligon(lon, lat, ring) {
  let dalam = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dalam = !dalam;
  }
  return dalam;
}

function ringPoligon(fitur) {
  const g = fitur.geometry;
  if (g.type === 'Polygon') return [g.coordinates[0]];
  if (g.type === 'MultiPolygon') return g.coordinates.map((p) => p[0]);
  return [];
}

// Cari indeks provinsi (0..5) untuk sebuah titik; -1 bila di luar semua
function provinsiPada(lon, lat, poligonPerProv) {
  for (let i = 0; i < poligonPerProv.length; i++) {
    for (const ring of poligonPerProv[i]) {
      if (titikDalamPoligon(lon, lat, ring)) return i;
    }
  }
  return -1;
}

function statistik(nilai) {
  const n = nilai.length;
  if (!n) return null;
  let sum = 0;
  let min = Infinity;
  let max = -Infinity;
  for (const v of nilai) {
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const mean = sum / n;
  let sq = 0;
  for (const v of nilai) sq += (v - mean) ** 2;
  return { mean, min, max, std: Math.sqrt(sq / n) };
}

const bulat3 = (v) => Math.round(v * 1000) / 1000;

async function muatTiff(tahun) {
  const tif = await fromFile(path.join(DIR_TIFF, `PCI_Pulau_Jawa_${tahun}.tif`));
  const img = await tif.getImage();
  const bbox = img.getBoundingBox(); // [minLon, minLat, maxLon, maxLat]
  const rasters = await img.readRasters();
  return { data: rasters[0], w: img.getWidth(), h: img.getHeight(), bbox };
}

async function utama() {
  const poligonPerProv = PROVINSI_LIST.map((nama) => {
    const fitur = fallbackGeoJSON.features.find((f) => f.properties?.provinsi === nama);
    if (!fitur) throw new Error(`Provinsi ${nama} tidak ada di fallbackGeoJSON`);
    return ringPoligon(fitur);
  });

  // Grid piksel konstan antar tahun (resolusi & bbox sama) — petakan sekali
  const pertama = await muatTiff(1981);
  const dx = (pertama.bbox[2] - pertama.bbox[0]) / pertama.w;
  const dy = (pertama.bbox[3] - pertama.bbox[1]) / pertama.h;
  const lonPusat = (ix) => pertama.bbox[0] + (ix + 0.5) * dx;
  const latPusat = (iy) => pertama.bbox[3] - (iy + 0.5) * dy;

  const idxProvinsi = new Int16Array(pertama.w * pertama.h).fill(-1);
  for (let iy = 0; iy < pertama.h; iy++) {
    for (let ix = 0; ix < pertama.w; ix++) {
      idxProvinsi[iy * pertama.w + ix] = provinsiPada(lonPusat(ix), latPusat(iy), poligonPerProv);
    }
  }

  // Agregasi per tahun
  const jawaSeries = [];
  const provSeries = [];
  const nilaiTahun = [];

  for (const tahun of TAHUN) {
    const { data, w, h, bbox } = await muatTiff(tahun);
    if (w !== pertama.w || h !== pertama.h ||
        bbox[0] !== pertama.bbox[0] || bbox[2] !== pertama.bbox[2]) {
      throw new Error(`Grid ${tahun} berbeda dari 1981`);
    }
    const perProv = PROVINSI_LIST.map(() => []);
    const jawa = [];
    for (let i = 0; i < w * h; i++) {
      const v = data[i];
      if (Number.isNaN(v)) continue;
      jawa.push(v);
      const p = idxProvinsi[i];
      if (p >= 0) perProv[p].push(v);
    }
    const sJawa = statistik(jawa);
    nilaiTahun.push(sJawa.mean);
    const katJawa = kategoriPCI(sJawa.mean);
    jawaSeries.push({
      year: tahun,
      wilayah: 'Pulau Jawa',
      pci_mean: bulat3(sJawa.mean),
      pci_min: bulat3(sJawa.min),
      pci_max: bulat3(sJawa.max),
      pci_std: bulat3(sJawa.std),
      kategori: katJawa ? katJawa.label : 'Tidak Tersedia',
    });
    PROVINSI_LIST.forEach((prov, i) => {
      const s = statistik(perProv[i]);
      if (!s) return;
      const kat = kategoriPCI(s.mean);
      provSeries.push({
        year: tahun,
        provinsi: prov,
        pci_mean: bulat3(s.mean),
        pci_min: bulat3(s.min),
        pci_max: bulat3(s.max),
        pci_std: bulat3(s.std),
        kategori: kat ? kat.label : 'Tidak Tersedia',
      });
    });
    console.log(`${tahun}: mean ${sJawa.mean.toFixed(3)} (${jawa.length} piksel valid)`);
  }

  // Ringkasan 45 tahun per provinsi (semantik sama dengan fallbackPciData)
  const summary = PROVINSI_LIST.map((prov) => {
    const rows = provSeries.filter((r) => r.provinsi === prov);
    if (!rows.length) return null;
    const mean = rows.reduce((a, r) => a + r.pci_mean, 0) / rows.length;
    const minRow = rows.reduce((a, r) => (r.pci_min < a.pci_min ? r : a), rows[0]);
    const maxRow = rows.reduce((a, r) => (r.pci_max > a.pci_max ? r : a), rows[0]);
    const std = Math.sqrt(rows.reduce((a, r) => a + (r.pci_mean - mean) ** 2, 0) / rows.length);
    const kat = kategoriPCI(mean);
    return {
      provinsi: prov,
      pci_mean_45th: bulat3(mean),
      pci_min_45th: bulat3(minRow.pci_min),
      pci_max_45th: bulat3(maxRow.pci_max),
      pci_std_45th: bulat3(std),
      kategori: kat ? kat.label : 'Tidak Tersedia',
    };
  }).filter(Boolean);

  // Sanity check vs grafik GEE: regresi linear deret tahunan
  const n = TAHUN.length;
  const xm = TAHUN.reduce((a, t) => a + t, 0) / n;
  const ym = nilaiTahun.reduce((a, v) => a + v, 0) / n;
  let num = 0;
  let den = 0;
  TAHUN.forEach((t, i) => {
    num += (t - xm) * (nilaiTahun[i] - ym);
    den += (t - xm) ** 2;
  });
  const slope = num / den;
  const intercept = ym - slope * xm;
  let ssRes = 0;
  let ssTot = 0;
  TAHUN.forEach((t, i) => {
    ssRes += (nilaiTahun[i] - (intercept + slope * t)) ** 2;
    ssTot += (nilaiTahun[i] - ym) ** 2;
  });
  console.log(`\nRegresi: y = ${slope.toFixed(4)}x + ${intercept.toFixed(3)} · R² = ${(1 - ssRes / ssTot).toFixed(4)}`);
  console.log(`Rata-rata 45 th: ${ym.toFixed(3)}`);

  const keCSV = (kolom, rows) => {
    const kepala = kolom.join(',');
    const badan = rows.map((r) => kolom.map((k) => r[k]).join(',')).join('\n');
    return `${kepala}\n${badan}\n`;
  };

  mkdirSync(DIR_KELUAR, { recursive: true });
  const kolomJawa = ['year', 'wilayah', 'pci_mean', 'pci_min', 'pci_max', 'pci_std', 'kategori'];
  const kolomProv = ['year', 'provinsi', 'pci_mean', 'pci_min', 'pci_max', 'pci_std', 'kategori'];
  const kolomRingkas = ['provinsi', 'pci_mean_45th', 'pci_min_45th', 'pci_max_45th', 'pci_std_45th', 'kategori'];

  writeFileSync(path.join(DIR_KELUAR, 'pci_pulau_jawa_timeseries.csv'), keCSV(kolomJawa, jawaSeries));
  writeFileSync(path.join(DIR_KELUAR, 'pci_per_provinsi_timeseries.csv'), keCSV(kolomProv, provSeries));
  writeFileSync(path.join(DIR_KELUAR, 'pci_ringkasan_provinsi.csv'), keCSV(kolomRingkas, summary));
  console.log('\nCSV ditulis ke public/data/');
}

utama().catch((e) => {
  console.error(e);
  process.exit(1);
});
