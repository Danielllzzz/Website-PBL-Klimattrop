import { Satellite, CalendarClock, Sigma, FileOutput, ArrowRight } from 'lucide-react';

const LANGKAH = [
  {
    icon: Satellite,
    judul: 'Akuisisi & Filter Wilayah',
    isi: 'CHIRPS Daily (UCSB-CHG/CHIRPS/DAILY) 1981–2025 difilter bersama batas 6 provinsi Pulau Jawa dari FAO/GAUL/2015/level1, dengan standardisasi nama provinsi (mis. "Dki Jakarta" → "DKI Jakarta").',
    kode: "ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')",
  },
  {
    icon: CalendarClock,
    judul: 'Agregasi Harian → Bulanan',
    isi: 'Curah hujan harian dijumlahkan per bulan kalender (mm/bulan) dengan pengaman bulan kosong (n_days > 0), menghasilkan 540 citra bulanan valid.',
    kode: 'dataBulan.sum().rename("P")',
  },
  {
    icon: Sigma,
    judul: 'Komputasi PCI Tahunan',
    isi: 'PCI = 100 × ΣPᵢ² / (ΣPᵢ)² dihitung per piksel per tahun, lalu di-mask hanya pada piksel dengan total hujan tahunan > 0 dan kelengkapan tepat 12 bulan.',
    kode: 'jumlahKuadrat.divide(totalTahunan.pow(2)).multiply(100)',
  },
  {
    icon: FileOutput,
    judul: 'Ekstraksi Spatiotemporal',
    isi: 'Rata-rata spasial per wilayah (ee.Reducer.mean()), ekspor GeoTIFF raster, CSV deret waktu Jawa & per provinsi, serta GeoJSON batas provinsi yang disederhanakan untuk Leaflet.',
    kode: 'Export.table.toDrive / Export.image.toDrive',
  },
];

// Diagram alur kerja GEE 4 langkah (visual horizontal → vertikal di mobile)
export default function GeeWorkflowDiagram() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {LANGKAH.map(({ icon: Icon, judul, isi, kode }, i) => (
        <div key={judul} className="glass-card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
          <span className="absolute -right-3 -top-5 font-display text-[80px] font-bold leading-none text-ocean/20 transition-colors group-hover:text-ocean/35">
            {i + 1}
          </span>
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-ocean/50 bg-gradient-to-br from-navy to-abyss shadow-glow-sm">
            <Icon className="h-5 w-5 text-ice" strokeWidth={1.6} />
          </div>
          <h4 className="relative mt-4 text-sm font-bold text-ice">{judul}</h4>
          <p className="relative mt-2 text-xs leading-relaxed text-sky">{isi}</p>
          <code className="relative mt-3 block truncate rounded-lg border border-ocean/30 bg-abyss/70 px-2.5 py-1.5 font-mono text-[10px] text-steel">
            {kode}
          </code>
          {i < LANGKAH.length - 1 && (
            <ArrowRight className="absolute right-2 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-steel xl:block" />
          )}
        </div>
      ))}
    </div>
  );
}