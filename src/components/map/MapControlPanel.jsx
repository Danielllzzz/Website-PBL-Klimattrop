import { Play, Pause, Gauge, Layers3, MapPin, Columns2, ChevronRight, ChevronLeft, CalendarRange } from 'lucide-react';
import { PROVINSI_LIST, fmtPCI, kategoriPCI } from '../../utils/pciHelper';
import { TAHUN_AWAL, TAHUN_AKHIR, statusEnso } from '../../data/ensoYears';

const KECEPATAN = [0.5, 1, 2];
const LOMPATAN = [
  { tahun: 1997, label: "1997 · El Niño" },
  { tahun: 2010, label: "2010 · La Niña" },
  { tahun: 2023, label: "2023 · El Niño" },
  { tahun: 2024, label: "2024 · Terbaru" },
];

// Panel kontrol samping (collapsible): waktu, animasi, filter, opacity, bandingkan
export default function MapControlPanel({
  year, setYear, playing, setPlaying, speed, setSpeed,
  opacity, setOpacity, provinsi, setProvinsi,
  onBandingkan, jawaRow, terbuka, setTerbuka,
}) {
  const enso = statusEnso(year);
  const kat = kategoriPCI(jawaRow?.pci_mean);

  if (!terbuka) {
    return (
      <button
        onClick={() => setTerbuka(true)}
        className="glass-card flex h-full min-h-[480px] w-12 shrink-0 flex-col items-center gap-3 py-4 text-sky transition-colors hover:text-ice"
        title="Buka panel kontrol"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="font-mono text-[10px] uppercase tracking-widest [writing-mode:vertical-rl]">
          Panel Kontrol
        </span>
      </button>
    );
  }

  return (
    <aside className="glass-card flex w-full shrink-0 flex-col overflow-hidden lg:w-[300px] xl:w-[320px]">
      <div className="flex items-center justify-between border-b border-ocean/30 bg-abyss/40 px-4 py-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-steel" />
          <h3 className="text-sm font-bold text-ice">Panel Kontrol</h3>
        </div>
        <button
          onClick={() => setTerbuka(false)}
          className="rounded-lg p-1 text-sky hover:bg-navy hover:text-ice"
          title="Ciutkan panel"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* Tahun aktif + status */}
        <div className="rounded-xl border border-ocean/30 bg-abyss/50 p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-sky">
              <CalendarRange className="h-3.5 w-3.5" /> Tahun Aktif
            </span>
            <span
              className={`font-mono text-[10px] ${
                enso === 'El Niño' ? 'text-[#fc8d59]' : enso === 'La Niña' ? 'text-[#67e8f9]' : 'text-steel'
              }`}
            >
              {enso}
            </span>
          </div>
          <div className="mt-1 flex items-end justify-between">
            <span className="kpi-number font-display text-4xl">{year}</span>
            <div className="text-right">
              <p className="font-mono text-sm text-ice">{fmtPCI(jawaRow?.pci_mean)}</p>
              <p className="text-[10px] font-semibold" style={{ color: kat?.color }}>{kat?.label}</p>
            </div>
          </div>
        </div>

        {/* Slider waktu + animasi */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold text-sky">Kontrol Temporal</label>
            <span className="font-mono text-[10px] text-steel">{TAHUN_AWAL}–{TAHUN_AKHIR}</span>
          </div>
          <input
            type="range"
            min={TAHUN_AWAL}
            max={TAHUN_AKHIR}
            step={1}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            style={{ '--fill': `${((year - TAHUN_AWAL) / (TAHUN_AKHIR - TAHUN_AWAL)) * 100}%` }}
            aria-label="Slider tahun 1981 sampai 2025"
          />
          <div className="mt-1 flex justify-between font-mono text-[9px] text-steel">
            <span>1981</span><span>1992</span><span>2003</span><span>2014</span><span>2025</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-all active:scale-95 ${
                playing
                  ? 'bg-ice text-abyss shadow-glow'
                  : 'border border-ocean/60 bg-navy text-ice hover:shadow-glow-sm'
              }`}
              aria-label={playing ? 'Jeda animasi' : 'Putar animasi tahun'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>
            <div className="flex flex-1 gap-1 rounded-full border border-ocean/40 bg-abyss/60 p-1">
              {KECEPATAN.map((k) => (
                <button
                  key={k}
                  onClick={() => setSpeed(k)}
                  className={`flex-1 rounded-full py-1 font-mono text-[11px] font-semibold transition-all ${
                    speed === k ? 'bg-ice text-abyss shadow-glow-sm' : 'text-sky hover:text-ice'
                  }`}
                >
                  {k}x
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {LOMPATAN.map((l) => (
              <button
                key={l.tahun}
                onClick={() => setYear(l.tahun)}
                className={`rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-all ${
                  year === l.tahun
                    ? 'border-ice/60 bg-ocean/30 text-ice shadow-glow-sm'
                    : 'border-ocean/30 bg-abyss/40 text-sky hover:border-ice/40 hover:text-ice'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter & zoom provinsi */}
        <div>
          <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky">
            <MapPin className="h-3.5 w-3.5" /> Filter & Zoom Provinsi
          </label>
          <select
            value={provinsi || ''}
            onChange={(e) => setProvinsi(e.target.value || null)}
            className="w-full rounded-xl border border-ocean/45 bg-navy/70 px-3.5 py-2.5 pr-9 text-sm text-ice outline-none transition-colors focus:border-ice/60"
          >
            <option value="">Seluruh Jawa</option>
            {PROVINSI_LIST.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Opacity lapisan PCI */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-sky">
              <Layers3 className="h-3.5 w-3.5" /> Opasitas Lapisan PCI
            </label>
            <span className="font-mono text-[11px] text-ice">{opacity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            style={{ '--fill': `${opacity}%` }}
            aria-label="Opasitas lapisan PCI"
          />
        </div>

        {/* Mode bandingkan */}
        <button
          onClick={onBandingkan}
          className="btn-cta w-full justify-center !rounded-xl"
        >
          <Columns2 className="h-4 w-4" /> Bandingkan 2 Tahun
        </button>
        <p className="text-center font-mono text-[9px] leading-relaxed text-steel">
          default: 1997 (El Niño) vs 2010 (La Niña) · ΔPCI otomatis
        </p>
      </div>
    </aside>
  );
}