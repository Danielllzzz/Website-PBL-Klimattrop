// Pemuatan GeoTIFF PCI tahunan (ekspor GEE, 224×75 px, ±0,05°) dan pewarnaan
// gradasi kontinu hijau→merah (8–25) persis contoh peta 1990. Data mentah disimpan
// untuk inspektor klik piksel; hasil di-cache per tahun dan bisa dipra-muat.

import { fromArrayBuffer } from 'geotiff';
import { rgbGradasiPCI } from './pciHelper';

const NAMA_FILE = (tahun) => `data/tahunan/PCI_Pulau_Jawa_${tahun}.tif`;

const cache = new Map();
const antrean = new Map();

/**
 * Muat + warnai raster satu tahun.
 * Hasil: { year, canvas, url, bounds, nilai (Float32Array) }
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

    const canvas = document.createElement('canvas');
    canvas.width = lebar;
    canvas.height = tinggi;
    const ctx = canvas.getContext('2d');
    const piksel = ctx.createImageData(lebar, tinggi);

    for (let i = 0; i < nilai.length; i++) {
      const v = nilai[i];
      const j = i * 4;
      if (Number.isNaN(v) || v < 1) {
        piksel.data[j + 3] = 0; // laut / tidak ada data → transparan
        continue;
      }
      const { r, g, b } = rgbGradasiPCI(v);
      piksel.data[j] = r;
      piksel.data[j + 1] = g;
      piksel.data[j + 2] = b;
      piksel.data[j + 3] = 255;
    }
    ctx.putImageData(piksel, 0, 0);

    return {
      year: tahun,
      canvas,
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
