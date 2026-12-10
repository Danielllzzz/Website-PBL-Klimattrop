// Pemuatan GeoTIFF PCI tahunan (ekspor GEE, 224×75 px, ±0,05°) dan pewarnaan
// gradasi kontinu hijau→merah (8–25). Raster di-upsample 4× dengan interpolasi
// bilinear agar gradasi mulus (tanpa blok piksel) saat peta di-zoom; data mentah
// tetap disimpan untuk inspektor klik piksel; hasil di-cache per tahun.

import { fromArrayBuffer } from 'geotiff';
import { PCI_RAMP } from './pciHelper';

const NAMA_FILE = (tahun) => `data/tahunan/PCI_Pulau_Jawa_${tahun}.tif`;

const FAKTOR = 4; // resolusi render = 4× grid asli (896×300)

// LUT 1024 warna dari ramp 7-stop (domain PCI 8–25) — hindari parsing hex per piksel
const LUT = (() => {
  const stops = PCI_RAMP.map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i + 1, i + 3), 16)));
  const tabel = new Uint8ClampedArray(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const pos = (i / 1023) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(pos));
    const f = pos - k;
    for (let c = 0; c < 3; c++) {
      tabel[i * 3 + c] = Math.round(stops[k][c] + (stops[k + 1][c] - stops[k][c]) * f);
    }
  }
  return tabel;
})();

const cache = new Map();
const antrean = new Map();

/**
 * Muat + warnai raster satu tahun (render bilinear 4×).
 * Hasil: { year, url, bounds, nilai (Float32Array grid asli), lebar, tinggi }
 */
export async function muatRasterPCI(tahun) {
  if (cache.has(tahun)) return cache.get(tahun);
  if (antrean.has(tahun)) return antrean.get(tahun);

  const janji = (async () => {
    const res = await fetch(NAMA_FILE(tahun));
    if (!res.ok) throw new Error(`GeoTIFF ${tahun} gagal dimuat (HTTP ${res.status})`);
    const tiff = await fromArrayBuffer(await res.arrayBuffer());
    const img = await tiff.getImage();
    const lebar = img.getWidth();
    const tinggi = img.getHeight();
    const [minLon, minLat, maxLon, maxLat] = img.getBoundingBox();
    const nilai = (await img.readRasters())[0];

    const outW = lebar * FAKTOR;
    const outH = tinggi * FAKTOR;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    const piksel = ctx.createImageData(outW, outH);
    const data = piksel.data;

    const valid = (v) => !Number.isNaN(v) && v >= 1;
    for (let y = 0; y < outH; y++) {
      const gy = (y + 0.5) / FAKTOR - 0.5;
      const y0 = Math.floor(gy);
      const fy = gy - y0;
      const y1 = y0 + 1;
      for (let x = 0; x < outW; x++) {
        const gx = (x + 0.5) / FAKTOR - 0.5;
        const x0 = Math.floor(gx);
        const fx = gx - x0;
        const x1 = x0 + 1;
        const j = (y * outW + x) * 4;

        // Sel terdekat menentukan darat/laut agar garis pantai tidak berdarah
        const cx = Math.min(lebar - 1, Math.max(0, Math.round(gx)));
        const cy = Math.min(tinggi - 1, Math.max(0, Math.round(gy)));
        if (!valid(nilai[cy * lebar + cx])) continue; // alpha tetap 0

        const v00 = nilai[y0 * lebar + x0];
        const v10 = nilai[y0 * lebar + x1];
        const v01 = nilai[y1 * lebar + x0];
        const v11 = nilai[y1 * lebar + x1];
        let acc = 0;
        let w = 0;
        if (valid(v00)) { const b = (1 - fx) * (1 - fy); acc += v00 * b; w += b; }
        if (valid(v10)) { const b = fx * (1 - fy); acc += v10 * b; w += b; }
        if (valid(v01)) { const b = (1 - fx) * fy; acc += v01 * b; w += b; }
        if (valid(v11)) { const b = fx * fy; acc += v11 * b; w += b; }
        if (!w) continue;

        const v = acc / w;
        const t = Math.min(1, Math.max(0, (v - 8) / 17));
        const li = Math.round(t * 1023) * 3;
        data[j] = LUT[li];
        data[j + 1] = LUT[li + 1];
        data[j + 2] = LUT[li + 2];
        data[j + 3] = 255;
      }
    }
    ctx.putImageData(piksel, 0, 0);

    return {
      year: tahun,
      url: canvas.toDataURL('image/png'),
      bounds: [[minLat, minLon], [maxLat, maxLon]],
      nilai,
      lebar,
      tinggi,
    };
  })();

  antrean.set(tahun, janji);
  try {
    const hasil = await janji;
    cache.set(tahun, hasil);
    return hasil;
  } finally {
    antrean.delete(tahun);
  }
}

/** Pra-muat raster (untuk animasi slider) tanpa menunggu */
export function praMuatRasterPCI(tahun) {
  if (cache.has(tahun) || antrean.has(tahun)) return;
  muatRasterPCI(tahun).catch(() => {});
}

/** Ambil nilai PCI pada koordinat lat/lng dari raster yang sudah dimuat */
export function nilaiRasterPada(raster, lat, lng) {
  if (!raster) return null;
  const [selatan, barat] = raster.bounds[0];
  const [utara, timur] = raster.bounds[1];
  if (lng < barat || lng > timur || lat < selatan || lat > utara) return null;
  const kolom = Math.floor(((lng - barat) / (timur - barat)) * raster.lebar);
  const baris = Math.floor(((utara - lat) / (utara - selatan)) * raster.tinggi);
  const v = raster.nilai[baris * raster.lebar + kolom];
  return Number.isNaN(v) || v < 1 ? null : v;
}
