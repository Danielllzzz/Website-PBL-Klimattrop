import { AlertTriangle, BookOpen, Info } from 'lucide-react';
import GeeWorkflowDiagram from '../components/methodology/GeeWorkflowDiagram';
import PciSimulatorWidget from '../components/methodology/PciSimulatorWidget';
import { PCI_CLASSES, PCI_RAMP } from '../utils/pciHelper';

export default function MetodologiPage() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      <header className="animate-fade-up">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-steel">
          Modul 04 · Transparansi Ilmiah
        </p>
        <h1 className="section-title mt-1">Metodologi & Simulasi PCI</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sky">
          Seluruh angka pada dashboard ini dapat ditelusuri: dari citra harian CHIRPS di Google
          Earth Engine hingga rumus konsentrasi hujan Oliver (1980). Coba sendiri bagaimana pola
          bulanan membentuk nilai PCI melalui kalkulator interaktif.
        </p>
      </header>

      <section className="animate-fade-up" style={{ animationDelay: '0.08s' }}>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-sky">
          Alur Kerja Google Earth Engine
        </h2>
        <GeeWorkflowDiagram />
      </section>

      {/* Kartu rumus + tabel klasifikasi */}
      <section className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="glass-card relative overflow-hidden p-6">
          <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-ocean/25 blur-3xl" />
          <div className="relative flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-steel" />
            <h3 className="text-sm font-bold text-ice">Formulasi Oliver (1980)</h3>
          </div>
          {/* Rumus dirender dengan HTML/CSS agar presisi tanpa dependensi LaTeX */}
          <div className="relative mt-6 flex items-center justify-center gap-3 rounded-xl border border-ocean/30 bg-abyss/60 px-4 py-7">
            <span className="font-display text-3xl italic text-ice">PCI</span>
            <span className="text-2xl text-sky">=</span>
            <span className="font-mono text-xl text-ice">100 ×</span>
            <span className="flex flex-col items-center">
              <span className="flex items-center gap-1 border-b border-sky/60 px-2 pb-1.5 font-mono text-lg text-ice">
                <span className="text-2xl leading-none">Σ</span>
                <span className="flex flex-col text-[9px] leading-tight text-sky">
                  <span>12</span>
                  <span>i=1</span>
                </span>
                <span>
                  P<sub>i</sub>
                  <sup>2</sup>
                </span>
              </span>
              <span className="flex items-center gap-1 px-2 pt-1.5 font-mono text-lg text-ice">
                <span className="text-xl">(</span>
                <span className="text-2xl leading-none">Σ</span>
                <span className="flex flex-col text-[9px] leading-tight text-sky">
                  <span>12</span>
                  <span>i=1</span>
                </span>
                <span>
                  P<sub>i</sub>
                </span>
                <span className="text-xl">)</span>
                <sup className="text-xs">2</sup>
              </span>
            </span>
          </div>
          <p className="relative mt-4 text-xs leading-relaxed text-sky">
            <span className="font-mono text-ice">Pᵢ</span> = total curah hujan bulan ke-i (mm).
            Nilai minimum teoritis <span className="font-mono text-ice">8,33</span> (hujan terbagi
            merata sempurna di 12 bulan) dan maksimum <span className="font-mono text-ice">100</span>{' '}
            (seluruh hujan turun dalam 1 bulan).
          </p>
          <div className="relative mt-4">
            <div
              className="h-2.5 rounded-full"
              style={{ background: `linear-gradient(to right, ${PCI_RAMP.join(', ')})` }}
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-steel">
              <span>8</span><span>12</span><span>16</span><span>20</span><span>25+</span>
            </div>
            <p className="mt-1 text-center font-mono text-[9px] uppercase tracking-wider text-steel">
              gradasi raster GEE · 7 stop warna
            </p>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="border-b border-ocean/30 bg-abyss/40 px-5 py-4">
            <h3 className="text-sm font-bold text-ice">Klasifikasi PCI — Identik Skrip GEE</h3>
            <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
              4 kelas · palet data hijau–merah
            </p>
          </div>
          <div className="divide-y divide-ocean/20">
            {PCI_CLASSES.map((k) => (
              <div key={k.id} className="group flex items-start gap-4 px-5 py-3.5 transition-colors hover:bg-ocean/10">
                <span
                  className="mt-0.5 h-9 w-9 shrink-0 rounded-lg shadow-card transition-transform group-hover:scale-110"
                  style={{ backgroundColor: k.color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <p className="text-sm font-bold text-ice">{k.label}</p>
                    <p className="text-[11px] italic text-steel">{k.labelEn}</p>
                    <span className="ml-auto font-mono text-xs font-semibold" style={{ color: k.color }}>
                      {k.range}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-sky">{k.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="animate-fade-up" style={{ animationDelay: '0.12s' }}>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-sky">
          Widget Edukatif — Rasakan Sendiri Konsentrasi Hujan
        </h2>
        <PciSimulatorWidget />
      </section>

      {/* Batasan studi (wajib sesuai PRD 2.6) */}
      <section className="glass-card border-l-4 !border-l-steel p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-ice" />
          <h3 className="text-sm font-bold text-ice">Batasan Studi & Catatan Metodologi</h3>
        </div>
        <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-sky">
          <li className="flex gap-2.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
            <span>
              Resolusi piksel CHIRPS ≈ <span className="font-mono text-ice">5,56 km (0,05°)</span> —
              objek lebih kecil dari satu piksel (mis. DKI Jakarta yang sempit) hanya terwakili
              sedikit piksel, sehingga statistiknya lebih sensitif terhadap variasi lokal.
            </span>
          </li>
          <li className="flex gap-2.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
            <span>
              Grafik deret waktu menggunakan{' '}
              <span className="font-mono text-ice">rata-rata aritmetika piksel (ee.Reducer.mean())</span>,{' '}
              <em>bukan</em> rata-rata berbobot luas (area-weighted mean). Nilai agregat karena itu
              mencerminkan rata-rata piksel valid, bukan rata-rata berbobot geometri wilayah.
            </span>
          </li>
          <li className="flex gap-2.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
            <span>
              Hanya tahun dengan <span className="font-mono text-ice">12 bulan lengkap</span> dan
              total hujan tahunan &gt; 0 yang dianalisis (masking GEE). CHIRPS adalah produk
              gabungan satelit–stasiun; ketidakpastian tetap ada terutama di wilayah pegunungan.
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}