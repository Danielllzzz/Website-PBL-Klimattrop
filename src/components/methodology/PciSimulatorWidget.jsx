import { useMemo, useState } from 'react';
import { RotateCcw, Droplets } from 'lucide-react';
import { hitungPCI, kategoriPCI, fmtPCI, BULAN_LABEL } from '../../utils/pciHelper';

// Preset pola hujan bulanan (mm) — nilai PCI dihitung dari rumus Oliver asli
const PRESET = [
  {
    label: 'Hujan Merata (PCI ~8.5)',
    nilai: [155, 145, 150, 148, 152, 147, 150, 153, 149, 151, 146, 154],
  },
  {
    label: 'Pola Monsun Normal Jawa (PCI ~14)',
    nilai: [400, 340, 260, 140, 70, 35, 20, 15, 35, 120, 280, 380],
  },
  {
    label: 'Ekstrem Musiman / Kering Panjang (PCI >22)',
    nilai: [600, 560, 420, 60, 5, 0, 0, 0, 0, 10, 90, 500],
  },
];

const AWAL = PRESET[1].nilai;

// Widget edukatif: 12 slider hujan bulanan → PCI & kategori real-time
export default function PciSimulatorWidget() {
  const [hujan, setHujan] = useState(AWAL);

  const pci = useMemo(() => hitungPCI(hujan), [hujan]);
  const kat = kategoriPCI(pci);
  const total = hujan.reduce((a, b) => a + b, 0);
  const maksBulan = Math.max(...hujan, 1);

  function ubah(i, v) {
    setHujan((prev) => prev.map((x, j) => (j === i ? Number(v) : x)));
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ocean/30 bg-abyss/40 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-ocean/50 bg-navy shadow-glow-sm">
            <Droplets className="h-5 w-5 text-ice" strokeWidth={1.6} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ice">Kalkulator Mini — Simulasi PCI</h3>
            <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
              geser hujan bulanan · lihat konsentrasi berubah
            </p>
          </div>
        </div>
        <button
          onClick={() => setHujan(AWAL)}
          className="btn-ghost !px-3.5 !py-1.5 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1.4fr_1fr]">
        {/* 12 slider bulan */}
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {PRESET.map((p) => (
              <button
                key={p.label}
                onClick={() => setHujan(p.nilai)}
                className={`chip transition-all hover:!border-ice/50 hover:!text-ice ${
                  hujan.join() === p.nilai.join() ? '!border-ice/60 !bg-ocean/30 !text-ice shadow-glow-sm' : ''
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {hujan.map((v, i) => (
              <label key={i} className="flex items-center gap-3">
                <span className="w-8 shrink-0 font-mono text-[11px] text-sky">{BULAN_LABEL[i]}</span>
                <input
                  type="range"
                  min={0}
                  max={600}
                  step={5}
                  value={v}
                  onChange={(e) => ubah(i, e.target.value)}
                  style={{ '--fill': `${(v / 600) * 100}%` }}
                  aria-label={`Curah hujan ${BULAN_LABEL[i]}`}
                />
                <span className="w-14 shrink-0 text-right font-mono text-[11px] text-ice">
                  {v} <span className="text-steel">mm</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Hasil: grafik batang mini + nilai PCI live */}
        <div className="flex flex-col rounded-xl border border-ocean/30 bg-abyss/50 p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-sky">Nilai PCI</p>
              <p className="kpi-number font-display text-5xl leading-tight">
                {pci == null ? '—' : fmtPCI(pci)}
              </p>
            </div>
            {kat ? (
              <span
                className="rounded-full px-3 py-1.5 text-center text-[11px] font-bold leading-tight text-abyss transition-colors duration-300"
                style={{ backgroundColor: kat.color }}
              >
                {kat.label}
              </span>
            ) : (
              <span className="chip">Tidak ada hujan</span>
            )}
          </div>
          <p className="mt-1 font-mono text-[10px] text-steel">
            ΣP = {total} mm/tahun · min teoritis 8,33 · maks 100
          </p>

          {/* Batang 12 bulan real-time */}
          <div className="mt-4 flex h-32 items-end gap-1.5">
            {hujan.map((v, i) => (
              <div key={i} className="group relative flex-1">
                <div
                  className="w-full rounded-t-[4px] transition-all duration-300"
                  style={{
                    height: `${Math.max(2, (v / maksBulan) * 112)}px`,
                    background:
                      v === maksBulan && v > 0
                        ? 'linear-gradient(to top, #5b86b6, #c0e6fd)'
                        : 'linear-gradient(to top, #1b3554, #5b86b6)',
                    boxShadow: v === maksBulan && v > 0 ? '0 0 12px rgba(192,230,253,0.4)' : 'none',
                  }}
                />
                <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-navy px-1 font-mono text-[9px] text-ice opacity-0 transition-opacity group-hover:opacity-100">
                  {v}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-1.5">
            {BULAN_LABEL.map((b) => (
              <span key={b} className="flex-1 text-center font-mono text-[8px] text-steel">
                {b[0]}
              </span>
            ))}
          </div>

          <p className="mt-3 border-t border-ocean/25 pt-3 text-[11px] leading-relaxed text-sky">
            {kat
              ? kat.desc
              : 'Masukkan curah hujan > 0 pada minimal satu bulan untuk menghitung PCI.'}
          </p>
        </div>
      </div>
    </div>
  );
}