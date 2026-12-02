// ============================================================
// pciHelper.js — Rumus PCI (Oliver, 1980), klasifikasi & palet data
// Palet di bawah IDENTIK dengan skrip GEE v2 (visualPCI.palette)
// ============================================================

export const PROVINSI_LIST = [
  'Banten',
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
];

// 4 kelas kategori PCI sesuai skrip GEE (tentukanKategoriPCI)
export const PCI_CLASSES = [
  {
    id: 'seragam',
    label: 'Seragam',
    labelEn: 'Uniform',
    range: '8 – 10',
    min: 8,
    max: 10,
    color: '#1a9850',
    desc: 'Distribusi curah hujan relatif merata sepanjang tahun.',
  },
  {
    id: 'sedang',
    label: 'Sedang',
    labelEn: 'Moderate',
    range: '10 – 15',
    min: 10,
    max: 15,
    color: '#91cf60',
    desc: 'Musim hujan dan kemarau mulai kontras secara moderat.',
  },
  {
    id: 'tidak-teratur',
    label: 'Tidak Teratur',
    labelEn: 'Irregular',
    range: '15 – 20',
    min: 15,
    max: 20,
    color: '#fee08b',
    desc: 'Curah hujan terkonsentrasi kuat pada bulan-bulan tertentu.',
  },
  {
    id: 'sangat-tidak-teratur',
    label: 'Sangat Tidak Teratur',
    labelEn: 'Strongly Irregular',
    range: '20 – 25+',
    min: 20,
    max: Infinity,
    color: '#d73027',
    desc: 'Konsentrasi ekstrem; rentan banjir saat puncak hujan & kekeringan panjang saat kemarau.',
  },
];

// Gradasi raster penuh 7 stop (untuk legenda gradasi / interpolasi warna)
export const PCI_RAMP = [
  '#1a9850',
  '#91cf60',
  '#d9ef8b',
  '#ffffbf',
  '#fee08b',
  '#fc8d59',
  '#d73027',
];

/** Rumus Oliver (1980): PCI = 100 × ΣPᵢ² / (ΣPᵢ)² */
export function hitungPCI(hujanBulanan) {
  const total = hujanBulanan.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  const kuadrat = hujanBulanan.reduce((a, b) => a + b * b, 0);
  return (100 * kuadrat) / (total * total);
}

/** Kategori 4 kelas — ambang identik dengan skrip GEE (<10, <15, <20, else) */
export function kategoriPCI(nilai) {
  if (nilai == null || Number.isNaN(nilai)) return null;
  if (nilai < 10) return PCI_CLASSES[0];
  if (nilai < 15) return PCI_CLASSES[1];
  if (nilai < 20) return PCI_CLASSES[2];
  return PCI_CLASSES[3];
}

export function warnaPCI(nilai) {
  const k = kategoriPCI(nilai);
  return k ? k.color : '#5b86b6';
}

/** Interpolasi linear pada ramp 7-stop (domain 8–25) untuk gradasi halus */
/** Gradasi PCI kontinu (8–25) → komponen {r,g,b} untuk kanvas raster */
export function rgbGradasiPCI(nilai) {
  const t = Math.min(1, Math.max(0, (nilai - 8) / (25 - 8)));
  const pos = t * (PCI_RAMP.length - 1);
  const i = Math.min(PCI_RAMP.length - 2, Math.floor(pos));
  const f = pos - i;
  const c1 = hexKeRgb(PCI_RAMP[i]);
  const c2 = hexKeRgb(PCI_RAMP[i + 1]);
  return {
    r: Math.round(c1[0] + (c2[0] - c1[0]) * f),
    g: Math.round(c1[1] + (c2[1] - c1[1]) * f),
    b: Math.round(c1[2] + (c2[2] - c1[2]) * f),
  };
}

export function warnaGradasiPCI(nilai) {
  const { r, g, b } = rgbGradasiPCI(nilai);
  return `rgb(${r}, ${g}, ${b})`;
}

function hexKeRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export const BULAN_LABEL = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

/** Format angka PCI konsisten 2 desimal (gaya JetBrains Mono) */
export function fmtPCI(v, d = 2) {
  return v == null || Number.isNaN(v) ? '—' : Number(v).toFixed(d);
}

/**
 * Regresi linear sederhana deret waktu PCI (least squares).
 * rows: [{ year, pci_mean }] → { slope, intercept, r2, mean }
 * Mengikuti gaya ui.Chart GEE: y = slope·x + intercept dan koefisien determinasi R².
 */
export function regresiLinear(rows) {
  const n = rows?.length || 0;
  if (!n) return { slope: 0, intercept: 0, r2: 0, mean: null };
  const xm = rows.reduce((a, r) => a + r.year, 0) / n;
  const ym = rows.reduce((a, r) => a + r.pci_mean, 0) / n;
  let num = 0;
  let den = 0;
  for (const r of rows) {
    num += (r.year - xm) * (r.pci_mean - ym);
    den += (r.year - xm) ** 2;
  }
  const slope = den ? num / den : 0;
  const intercept = ym - slope * xm;
  let ssRes = 0;
  let ssTot = 0;
  for (const r of rows) {
    const yh = intercept + slope * r.year;
    ssRes += (r.pci_mean - yh) ** 2;
    ssTot += (r.pci_mean - ym) ** 2;
  }
  const r2 = ssTot ? 1 - ssRes / ssTot : 0;
  return { slope, intercept, r2, mean: ym };
}

/** Unduh berkas teks (dipakai untuk ekspor CSV) */
export function unduhBerkas(namaFile, isi, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([isi], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Serialisasi chart SVG (Recharts) menjadi PNG bertema abyss */
export function unduhChartPNG(containerEl, namaFile, lebar = 1400) {
  const svg = containerEl?.querySelector('svg');
  if (!svg) return false;
  const clone = svg.cloneNode(true);
  const rect = svg.getBoundingClientRect();
  const rasio = rect.height / rect.width;
  clone.setAttribute('width', lebar);
  clone.setAttribute('height', Math.round(lebar * rasio));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const xml = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  const svgUrl = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = lebar;
    canvas.height = Math.round(lebar * rasio);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000f22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(svgUrl);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = namaFile;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };
  img.src = svgUrl;
  return true;
}