import { CloudRain, ArrowRight, BookOpen, TrendingUp, TrendingDown } from 'lucide-react';
import { kategoriPCI, fmtPCI } from '../../utils/pciHelper';
import { statusEnso } from '../../data/ensoYears';

const TAHUN_CAPAT = [1981, 1997, 2010, 2024];

// Hero: foto hujan-hutan tropis + overlay navy, metrik utama, chip lompat tahun
export default function HeroBanner({ year, jawaRow, go }) {
  const kat = kategoriPCI(jawaRow?.pci_mean);
  const enso = statusEnso(year);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-ocean/40 shadow-card">
      {/* Latar foto + gradasi navy agar teks tetap terbaca */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(images/hujan-hutan.jpg)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-abyss via-abyss/90 to-abyss/60" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-abyss to-transparent" />

      <div className="relative grid gap-8 p-7 md:p-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
        {/* Kiri: judul editorial + CTA + chip tahun cepat */}
        <div className="animate-fade-up">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="chip !border-ice/30 !text-ice">
              <CloudRain className="h-3.5 w-3.5" /> PBL · Climate & Meteorology WebGIS
            </span>
            <span className="chip font-mono">1981–2025 · 45 Tahun</span>
          </div>
          <h1 className="font-display text-3xl font-semibold leading-[1.15] text-ice md:text-[2.6rem]">
            Analisis Spatiotemporal Variabilitas Konsentrasi Curah Hujan{' '}
            <span className="italic text-sky">Pulau Jawa</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-sky md:text-[15px]">
            Menelusuri ritme musim hujan selama 45 tahun melalui{' '}
            <em className="text-ice">Precipitation Concentration Index</em> (PCI, Oliver 1980) —
            diolah dari <span className="font-mono text-[13px] text-ice">CHIRPS Daily</span> via
            Google Earth Engine untuk membaca risiko banjir dan kekeringan di 6 provinsi.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => go('peta')} className="btn-cta">
              Eksplorasi Peta Interaktif <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => go('metodologi')} className="btn-ghost">
              <BookOpen className="h-4 w-4" /> Pelajari Metodologi
            </button>
          </div>

          {/* Lompat cepat ke tahun penting (interaktif → buka peta tahun itu) */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-steel">
              Lompat cepat
            </span>
            {TAHUN_CAPAT.map((t) => (
              <button
                key={t}
                onClick={() => go('peta', { year: t })}
                className={`rounded-full border px-3 py-1 font-mono text-xs transition-all hover:scale-105 hover:border-ice/60 hover:text-ice ${
                  year === t
                    ? 'border-ice/70 bg-ice/10 text-ice shadow-glow-sm'
                    : 'border-steel/40 bg-abyss/50 text-sky'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Kanan: metrik cuaca utama PCI tahun aktif */}
        <div
          className="glass-card relative animate-fade-up overflow-hidden p-6"
          style={{ animationDelay: '0.15s' }}
        >
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-ice/10 blur-2xl" />
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky">
              Rata-rata PCI Pulau Jawa
            </p>
            <CloudRain className="h-6 w-6 text-ice" strokeWidth={1.5} />
          </div>
          <div className="mt-3 flex items-end gap-3">
            <span className="kpi-number font-display text-6xl leading-none md:text-7xl">
              {fmtPCI(jawaRow?.pci_mean)}
            </span>
            <span className="mb-1.5 font-mono text-xs text-sky">/ {year}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {kat && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-abyss"
                style={{ backgroundColor: kat.color }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-abyss/60" />
                {kat.label}
              </span>
            )}
            <span
              className={`chip font-mono text-[11px] ${
                enso === 'El Niño'
                  ? '!border-pci-strong/50 !text-[#fc8d59]'
                  : enso === 'La Niña'
                    ? '!border-ice/40 !text-ice'
                    : ''
              }`}
            >
              {enso === 'El Niño' ? (
                <TrendingUp className="h-3 w-3" />
              ) : enso === 'La Niña' ? (
                <TrendingDown className="h-3 w-3" />
              ) : null}
              {enso}
            </span>
          </div>
          <div className="mt-5 flex items-center gap-5 border-t border-ocean/30 pt-4 font-mono text-sm">
            <span className="text-sky">
              H: <span className="text-ice">{fmtPCI(jawaRow?.pci_max)}</span>
            </span>
            <span className="h-4 w-px bg-ocean/50" />
            <span className="text-sky">
              L: <span className="text-ice">{fmtPCI(jawaRow?.pci_min)}</span>
            </span>
            <span className="ml-auto text-[10px] uppercase tracking-wider text-steel">
              piksel mean
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
