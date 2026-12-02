// ============================================================
// dataLoader.js — Kontrak integrasi data GEE (PRD 5.3)
//
// Aplikasi PERTAMA-TAMA mencoba memuat file asli hasil ekspor
// skrip GEE v2 dari folder public/data/:
//   1. pci_pulau_jawa_timeseries.csv   (Ekspor 1)
//   2. pci_per_provinsi_timeseries.csv (Ekspor 2)
//   3. pci_ringkasan_provinsi.csv      (Ekspor 3)
//   4. batas_provinsi_jawa.geojson     (Ekspor 4)
// Bila file belum tersedia / tidak valid, otomatis memakai
// fallbackPciData.js sehingga prototipe tetap berjalan 100%.
// ============================================================

import Papa from 'papaparse';
import {
  fallbackJawaSeries,
  fallbackProvSeries,
  fallbackSummary,
  fallbackGeoJSON,
} from '../data/fallbackPciData';
import { kategoriPCI, PROVINSI_LIST } from './pciHelper';

const BASE = import.meta.env.BASE_URL || '/';

async function ambilCSV(namaFile, kolomWajib) {
  try {
    const res = await fetch(`${BASE}data/${namaFile}`);
    if (!res.ok) return null;
    const teks = await res.text();
    // Vite/SPA fallback dapat mengembalikan HTML — tolak bila bukan CSV
    if (teks.trim().startsWith('<')) return null;
    const hasil = Papa.parse(teks.trim(), {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
    });
    if (!hasil.data?.length) return null;
    const kolom = hasil.meta.fields || [];
    if (!kolomWajib.every((k) => kolom.includes(k))) return null;
    return hasil.data;
  } catch {
    return null;
  }
}

async function ambilGeoJSON() {
  try {
    const res = await fetch(`${BASE}data/batas_provinsi_jawa.geojson`);
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.type !== 'FeatureCollection' || !json.features?.length) return null;
    const nama = json.features.map((f) => f.properties?.provinsi);
    if (!PROVINSI_LIST.every((p) => nama.includes(p))) return null;
    return json;
  } catch {
    return null;
  }
}

function angka(v) {
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return Number.isFinite(n) ? n : null;
}

function normalisasiBaris(row, kunciNama) {
  const mean = angka(row.pci_mean);
  const kat = kategoriPCI(mean);
  return {
    year: Number(row.year),
    [kunciNama]: row[kunciNama],
    pci_mean: mean,
    pci_min: angka(row.pci_min),
    pci_max: angka(row.pci_max),
    pci_std: angka(row.pci_std),
    kategori: row.kategori || (kat ? kat.label : 'Tidak Tersedia'),
  };
}

/**
 * Memuat seluruh dataset. Mengembalikan objek:
 * { jawaSeries, provSeries, summary, geojson, sumber: { ...status per file } }
 */
export async function loadAllData() {
  const [csvJawa, csvProv, csvRingkas, geojsonAsli] = await Promise.all([
    ambilCSV('pci_pulau_jawa_timeseries.csv', ['year', 'pci_mean']),
    ambilCSV('pci_per_provinsi_timeseries.csv', ['year', 'provinsi', 'pci_mean']),
    ambilCSV('pci_ringkasan_provinsi.csv', ['provinsi', 'pci_mean_45th']),
    ambilGeoJSON(),
  ]);

  const jawaSeries = csvJawa
    ? csvJawa.map((r) => normalisasiBaris(r, 'wilayah')).sort((a, b) => a.year - b.year)
    : fallbackJawaSeries;

  const provSeries = csvProv
    ? csvProv.map((r) => normalisasiBaris(r, 'provinsi')).sort((a, b) => a.year - b.year)
    : fallbackProvSeries;

  let summary;
  if (csvRingkas) {
    summary = csvRingkas.map((r) => ({
      provinsi: r.provinsi,
      pci_mean_45th: angka(r.pci_mean_45th),
      pci_min_45th: angka(r.pci_min_45th),
      pci_max_45th: angka(r.pci_max_45th),
      pci_std_45th: angka(r.pci_std_45th),
      kategori: r.kategori || kategoriPCI(angka(r.pci_mean_45th))?.label,
      // Tahun min/maks dicari dari deret waktu bila tersedia
      ...cariTahunEkstrem(provSeries, r.provinsi),
    }));
  } else {
    summary = fallbackSummary;
  }

  // Raster GeoTIFF PCI tahunan — probe ringan cukup untuk menandai ketersediaan
  let rasterTersedia = false;
  try {
    const cek = await fetch(`${BASE}data/tahunan/PCI_Pulau_Jawa_1990.tif`, { method: 'HEAD' });
    rasterTersedia = cek.ok;
  } catch {
    rasterTersedia = false;
  }

  return {
    jawaSeries,
    provSeries,
    summary,
    geojson: geojsonAsli || fallbackGeoJSON,
    sumber: {
      jawa: csvJawa ? 'GEE' : 'Simulasi',
      provinsi: csvProv ? 'GEE' : 'Simulasi',
      ringkasan: csvRingkas ? 'GEE' : 'Simulasi',
      geojson: geojsonAsli ? 'GEE' : 'Simulasi',
      raster: rasterTersedia ? 'GEE' : 'Simulasi',
    },
  };
}

function cariTahunEkstrem(provSeries, provinsi) {
  const rows = provSeries.filter((r) => r.provinsi === provinsi);
  if (!rows.length) return { pci_min_year: null, pci_max_year: null };
  const minRow = rows.reduce((a, r) => (r.pci_min < a.pci_min ? r : a), rows[0]);
  const maxRow = rows.reduce((a, r) => (r.pci_max > a.pci_max ? r : a), rows[0]);
  return { pci_min_year: minRow.year, pci_max_year: maxRow.year };
}

/** Ekspor CSV deret waktu Pulau Jawa (tombol pintas TopBar) */
export function jawaSeriesKeCSV(jawaSeries) {
  return Papa.unparse(
    jawaSeries.map(({ year, wilayah, pci_mean, pci_min, pci_max, pci_std, kategori }) => ({
      year, wilayah: wilayah || 'Pulau Jawa', pci_mean, pci_min, pci_max, pci_std, kategori,
    })),
    { columns: ['year', 'wilayah', 'pci_mean', 'pci_min', 'pci_max', 'pci_std', 'kategori'] }
  );
}

/** Ekspor CSV ringkasan 45 tahun per provinsi (format Ekspor 3 GEE) */
export function summaryKeCSV(summary) {
  return Papa.unparse(
    summary.map((r) => ({
      provinsi: r.provinsi,
      pci_mean_45th: r.pci_mean_45th,
      pci_min_45th: r.pci_min_45th,
      pci_max_45th: r.pci_max_45th,
      pci_std_45th: r.pci_std_45th,
      kategori: r.kategori,
    })),
    {
      columns: [
        'provinsi', 'pci_mean_45th', 'pci_min_45th', 'pci_max_45th', 'pci_std_45th', 'kategori',
      ],
    }
  );
}

/** Ekspor CSV deret waktu per provinsi (format long, Ekspor 2 GEE) */
export function provSeriesKeCSV(provSeries) {
  return Papa.unparse(
    provSeries.map(({ year, provinsi, pci_mean, pci_min, pci_max, pci_std, kategori }) => ({
      year, provinsi, pci_mean, pci_min, pci_max, pci_std, kategori,
    })),
    { columns: ['year', 'provinsi', 'pci_mean', 'pci_min', 'pci_max', 'pci_std', 'kategori'] }
  );
}