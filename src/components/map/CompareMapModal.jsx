import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeftRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import { PROVINSI_LIST, fmtPCI, kategoriPCI } from '../../utils/pciHelper';
import { DAFTAR_TAHUN, statusEnso } from '../../data/ensoYears';

// Pemilih tahun (di luar komponen induk agar tidak remount saat state berubah)
function PilihTahun({ nilai, set, label }) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-[10px] uppercase tracking-wider text-sky">{label}</span>
      <select
        value={nilai}
        onChange={(e) => set(Number(e.target.value))}
        className="rounded-lg border border-ocean/50 bg-navy/80 px-2.5 py-1.5 pr-8 font-mono text-sm text-ice outline-none focus:border-ice/60"
      >
        {DAFTAR_TAHUN.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
      <span className="hidden font-mono text-[10px] text-steel sm:inline">{statusEnso(nilai)}</span>
    </label>
  );
}

// Mode Bandingkan: 2 peta berdampingan tersinkron + ΔPCI otomatis
export default function CompareMapModal({ data, provByYear, jawaByYear, onClose }) {
  const [tahunA, setTahunA] = useState(1997); // El Niño kuat
  const [tahunB, setTahunB] = useState(2010); // La Niña kuat

  const mapARef = useRef(null);
  const mapBRef = useRef(null);
  const bendera = useRef(false);

  const rowsA = provByYear[tahunA] || {};
  const rowsB = provByYear[tahunB] || {};
  const jawaA = jawaByYear[tahunA];
  const jawaB = jawaByYear[tahunB];
  const deltaJawa = (jawaB?.pci_mean ?? 0) - (jawaA?.pci_mean ?? 0);

  const deltaProv = useMemo(
    () =>
      PROVINSI_LIST.map((p) => {
        const a = rowsA[p]?.pci_mean;
        const b = rowsB[p]?.pci_mean;
        return { provinsi: p, a, b, delta: a != null && b != null ? b - a : null };
      }),
    [rowsA, rowsB]
  );
  const maksDelta = Math.max(...deltaProv.map((d) => Math.abs(d.delta || 0)), 0.01);

  // Portal ke body: kolom konten App ber-stacking-context z-10, tanpa portal
  // modal akan tertimpa sidebar (z-950) dan TopBar meski z-1000.
  return createPortal(
    <div className="fixed inset-0 z-[1000] flex flex-col bg-abyss/92 backdrop-blur-lg">
      {/* Kepala modal */}
      <div className="flex flex-wrap items-center gap-3 border-b border-ocean/30 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-ocean/50 bg-navy shadow-glow-sm">
            <ArrowLeftRight className="h-4 w-4 text-ice" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ice">Mode Bandingkan 2 Tahun</h2>
            <p className="font-mono text-[10px] text-steel">peta tersinkron · geser salah satu, keduanya mengikuti</p>
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-4">
          <PilihTahun nilai={tahunA} set={setTahunA} label="Tahun A" />
          <PilihTahun nilai={tahunB} set={setTahunB} label="Tahun B" />
          <button
            onClick={onClose}
            className="rounded-xl border border-ocean/50 bg-navy/70 p-2 text-sky transition-colors hover:text-ice"
            aria-label="Tutup mode bandingkan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 lg:flex-row">
        {/* Dua peta berdampingan */}
        <div className="grid min-h-[320px] flex-1 grid-rows-2 gap-3 md:grid-cols-2 md:grid-rows-1">
          {[
            { tahun: tahunA, rows: rowsA, ref: mapARef, pasangan: mapBRef, tag: 'A', warna: '#fc8d59' },
            { tahun: tahunB, rows: rowsB, ref: mapBRef, pasangan: mapARef, tag: 'B', warna: '#67e8f9' },
          ].map((s) => (
            <div key={s.tag} className="relative overflow-hidden rounded-2xl border border-ocean/40 shadow-card">
              <InteractiveMap
                geojson={data.geojson}
                year={s.tahun}
                rowsProv={s.rows}
                opacity={82}
                mapRef={s.ref}
                pasanganRef={s.pasangan}
                benderaRef={bendera}
              />
              <div className="pointer-events-none absolute left-3 top-3 z-[800] flex items-center gap-2 rounded-full border border-ocean/50 bg-abyss/90 px-3.5 py-1.5 backdrop-blur-md">
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold text-abyss"
                  style={{ backgroundColor: s.warna }}
                >
                  {s.tag}
                </span>
                <span className="font-mono text-sm font-semibold text-ice">{s.tahun}</span>
                <span className="text-[10px] text-sky">{statusEnso(s.tahun)}</span>
                <span className="ml-1 border-l border-ocean/40 pl-2 font-mono text-[11px] text-ice">
                  Jawa {fmtPCI(s.tag === 'A' ? jawaA?.pci_mean : jawaB?.pci_mean)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Panel ΔPCI */}
        <aside className="glass-card flex w-full shrink-0 flex-col overflow-hidden lg:w-[300px]">
          <div className="border-b border-ocean/30 bg-abyss/40 px-4 py-3">
            <h3 className="text-sm font-bold text-ice">Selisih ΔPCI (B − A)</h3>
            <p className="font-mono text-[10px] text-steel">{tahunB} − {tahunA}</p>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="rounded-xl border border-ocean/30 bg-abyss/50 p-3.5 text-center">
              <p className="text-[10px] uppercase tracking-[0.18em] text-sky">Δ Pulau Jawa</p>
              <p
                className={`kpi-number mt-1 flex items-center justify-center gap-2 font-display text-4xl ${
                  deltaJawa > 0 ? '!text-[#fc8d59]' : deltaJawa < 0 ? '!text-[#67e8f9]' : ''
                }`}
              >
                {deltaJawa > 0 ? <TrendingUp className="h-6 w-6" /> : deltaJawa < 0 ? <TrendingDown className="h-6 w-6" /> : <Minus className="h-6 w-6" />}
                {deltaJawa > 0 ? '+' : ''}{fmtPCI(deltaJawa)}
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-sky">
                {deltaJawa < 0
                  ? `Hujan ${tahunB} lebih merata daripada ${tahunA}.`
                  : deltaJawa > 0
                    ? `Hujan ${tahunB} lebih terkonsentrasi daripada ${tahunA}.`
                    : 'Konsentrasi hujan kedua tahun setara.'}
              </p>
            </div>

            {deltaProv.map((d) => {
              const katA = kategoriPCI(d.a);
              const katB = kategoriPCI(d.b);
              const naik = (d.delta || 0) > 0;
              return (
                <div key={d.provinsi} className="rounded-xl border border-ocean/25 bg-abyss/40 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-ice">{d.provinsi}</p>
                    <span className={`font-mono text-xs font-semibold ${naik ? 'text-[#fc8d59]' : 'text-[#67e8f9]'}`}>
                      {naik ? '+' : ''}{fmtPCI(d.delta)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] text-sky">
                    <span style={{ color: katA?.color }}>{fmtPCI(d.a)}</span>
                    <span className="text-steel">→</span>
                    <span style={{ color: katB?.color }}>{fmtPCI(d.b)}</span>
                  </div>
                  {/* Bar delta dua arah */}
                  <div className="relative mt-2 h-1.5 rounded-full bg-navy">
                    <div className="absolute left-1/2 top-[-2px] h-[10px] w-px bg-steel/60" />
                    <div
                      className="absolute top-0 h-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: naik ? '#fc8d59' : '#67e8f9',
                        width: `${(Math.abs(d.delta || 0) / maksDelta) * 50}%`,
                        left: naik ? '50%' : undefined,
                        right: naik ? undefined : '50%',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>,
    document.body
  );
}