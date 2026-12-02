import { Database, Layers, Ruler, TrendingUp, CalendarRange, Sparkles, Quote } from 'lucide-react';
import HeroBanner from '../components/overview/HeroBanner';
import DecadeStrip from '../components/overview/DecadeStrip';
import MiniTrendChart from '../components/overview/MiniTrendChart';
import ProvinceQuickStrip from '../components/overview/ProvinceQuickStrip';
import { fmtPCI, kategoriPCI } from '../utils/pciHelper';

export default function BerandaPage({
  data, year, setYear, go, showToast, jawaByYear, provByYear, summaryByProv, jawaStats45,
}) {
  const jawaRow = jawaByYear[year];
  const sumberSimulasi = ['jawa', 'provinsi', 'ringkasan', 'geojson'].filter(
    (k) => data.sumber[k] === 'Simulasi'
  );
  const csvSimulasi = sumberSimulasi.some((k) => k !== 'geojson');
  const katBanten = kategoriPCI(summaryByProv['Banten']?.pci_mean_45th);
  const katTimur = kategoriPCI(summaryByProv['Jawa Timur']?.pci_mean_45th);

  const detail = [
    { icon: Database, label: 'Dataset', nilai: 'CHIRPS Daily', sub: 'UCSB-CHG/CHIRPS/DAILY' },
    { icon: Ruler, label: 'Resolusi Spasial', nilai: '5,56 km', sub: '≈ 0,05° · 5.566 m' },
    { icon: Layers, label: 'Total Citra', nilai: '540 Bulan', sub: '45 tahun × 12 bulan' },
    { icon: CalendarRange, label: 'PCI Rata-rata 45 Th', nilai: fmtPCI(jawaStats45?.mean), sub: 'rata-rata aritmetika piksel' },
    { icon: TrendingUp, label: 'PCI Tertinggi', nilai: fmtPCI(jawaStats45?.maxRow?.pci_mean), sub: `tahun ${jawaStats45?.maxRow?.year}` },
    { icon: TrendingUp, label: 'Tren 45 Tahun', nilai: `${jawaStats45?.slope >= 0 ? '+' : ''}${(jawaStats45?.slope * 45).toFixed(2)}`, sub: 'Δ PCI total periode (linear)' },
  ];

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      <HeroBanner year={year} jawaRow={jawaRow} go={go} />

      {sumberSimulasi.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-steel/40 bg-navy/40 px-4 py-3 text-xs text-sky backdrop-blur-md">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ice" />
          <p>
            {csvSimulasi ? (
              <>
                Statistik deret waktu masih memakai{' '}
                <span className="font-semibold text-ice">simulasi klimatologis realistis</span>.
                Letakkan file ekspor GEE (<span className="font-mono">pci_*.csv</span> &{' '}
                <span className="font-mono">batas_provinsi_jawa.geojson</span>) di folder{' '}
                <span className="font-mono text-ice">public/data/</span> agar tabel & grafik
                beralih ke data asli.
              </>
            ) : (
              <>
                Statistik deret waktu kini{' '}
                <span className="font-semibold text-ice">dihitung langsung dari 45 GeoTIFF GEE</span>{' '}
                (rata-rata piksel per tahun, <span className="font-mono">ee.Reducer.mean</span>).
                Batas provinsi masih memakai poligon representatif — letakkan{' '}
                <span className="font-mono text-ice">batas_provinsi_jawa.geojson</span> di{' '}
                <span className="font-mono text-ice">public/data/</span> agar sesuai batas resmi.
              </>
            )}{' '}
            Raster <span className="font-mono text-ice">GeoTIFF PCI tahunan (1981–2025)</span> asli
            GEE sudah aktif di Peta Interaktif.
          </p>
        </div>
      )}

      <DecadeStrip jawaSeries={data.jawaSeries} year={year} go={go} showToast={showToast} />

      {/* Bento grid 3 kolom proporsional */}
      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div className="min-h-[300px]">
          <MiniTrendChart jawaSeries={data.jawaSeries} year={year} setYear={setYear} go={go} />
        </div>

        {/* Detail klimatologi */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-bold text-ice">Detail Klimatologi</h3>
          <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-steel">
            parameter kajian
          </p>
          <ul className="space-y-2.5">
            {detail.map(({ icon: Icon, label, nilai, sub }) => (
              <li key={label} className="flex items-center gap-3 rounded-xl border border-ocean/25 bg-abyss/40 px-3 py-2 transition-colors hover:border-ice/40 hover:bg-abyss/60">
                <Icon className="h-4 w-4 shrink-0 text-steel" strokeWidth={1.8} />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-sky/80">{label}</p>
                  <p className="truncate font-mono text-[11px] text-steel">{sub}</p>
                </div>
                <span className="kpi-number shrink-0 text-sm">{nilai}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sorotan insight iklim */}
        <div className="glass-card relative flex flex-col overflow-hidden p-5">
          <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-steel/25 blur-3xl" />
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-ocean/20 to-transparent" />
          <h3 className="relative text-sm font-bold text-ice">Sorotan Iklim</h3>
          <p className="relative mb-4 font-mono text-[10px] uppercase tracking-wider text-steel">
            insight 1981–2025
          </p>
          <Quote className="relative h-6 w-6 text-steel" />
          <p className="relative mt-3 font-display text-lg italic leading-relaxed text-ice">
            Jawa timur hidup dalam ritme hujan yang jauh lebih terkonsentrasi daripada Jawa barat.
          </p>
          <p className="relative mt-3 text-xs leading-relaxed text-sky">
            Gradien barat–timur terlihat konsisten: rata-rata 45 tahun naik dari Banten{' '}
            <span className="font-semibold" style={{ color: katBanten?.color }}>
              {fmtPCI(summaryByProv['Banten']?.pci_mean_45th)} · {katBanten?.label}
            </span>{' '}
            menuju Jawa Timur{' '}
            <span className="font-semibold" style={{ color: katTimur?.color }}>
              {fmtPCI(summaryByProv['Jawa Timur']?.pci_mean_45th)} · {katTimur?.label}
            </span>
            . Tahun El Niño kuat (1982, 1997, 2015, 2023) mendorong PCI Pulau Jawa melonjak hingga
            kelas <span className="font-semibold text-[#fee08b]">Tidak Teratur</span>, puncaknya{' '}
            {jawaStats45?.maxRow?.year} (PCI {fmtPCI(jawaStats45?.maxRow?.pci_mean)}).
          </p>
          <div className="relative mt-auto pt-4">
            <div className="flex items-center justify-between font-mono text-[10px] text-steel">
              <span>BARAT · merata</span>
              <span>TIMUR · terkonsentrasi</span>
            </div>
            <div
              className="mt-1.5 h-2 rounded-full"
              style={{
                background: 'linear-gradient(to right, #1a9850, #91cf60, #d9ef8b, #ffffbf, #fee08b, #fc8d59, #d73027)',
              }}
            />
          </div>
        </div>
      </section>

      <ProvinceQuickStrip
        summaryByProv={summaryByProv}
        provByYear={provByYear}
        year={year}
        go={go}
        showToast={showToast}
      />
    </div>
  );
}