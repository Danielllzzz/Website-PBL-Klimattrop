import { useMemo } from 'react';
import { kategoriPCI, fmtPCI } from '../../utils/pciHelper';

const DEKADE = [
  { label: '1981–1990', dari: 1981, sampai: 1990 },
  { label: '1991–2000', dari: 1991, sampai: 2000 },
  { label: '2001–2010', dari: 2001, sampai: 2010 },
  { label: '2011–2020', dari: 2011, sampai: 2020 },
  { label: '2021–2025', dari: 2021, sampai: 2025 },
];

// Strip kartu kaca per dekade — klik untuk melompat ke tahun tengah dekade di peta
export default function DecadeStrip({ jawaSeries, year, go, showToast }) {
  const ringkas = useMemo(
    () =>
      DEKADE.map((d) => {
        const rows = jawaSeries.filter((r) => r.year >= d.dari && r.year <= d.sampai);
        const mean = rows.length
          ? rows.reduce((a, r) => a + r.pci_mean, 0) / rows.length
          : null;
        const puncak = rows.length
          ? rows.reduce((a, r) => (r.pci_mean > a.pci_mean ? r : a), rows[0])
          : null;
        return { ...d, mean, puncak };
      }),
    [jawaSeries]
  );

  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-sky">
          Rata-rata PCI per Dekade
        </h2>
        <span className="font-mono text-[11px] text-steel">klik untuk eksplorasi →</span>
      </div>
      <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ringkas.map((d) => {
          const kat = kategoriPCI(d.mean);
          const aktif = year >= d.dari && year <= d.sampai;
          return (
            <button
              key={d.label}
              onClick={() => {
                go('peta', { year: d.puncak?.year ?? d.dari });
                showToast(`Membuka tahun puncak dekade ${d.label}: ${d.puncak?.year}`);
              }}
              className={`glass-card group relative overflow-hidden p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-glow ${
                aktif ? '!border-ice/60 shadow-glow-sm' : ''
              }`}
            >
              <div
                className="absolute inset-x-0 top-0 h-[3px] opacity-80"
                style={{ backgroundColor: kat?.color || '#5b86b6' }}
              />
              <p className="font-mono text-[11px] tracking-wider text-sky">{d.label}</p>
              <p className="kpi-number mt-2 text-3xl">{fmtPCI(d.mean)}</p>
              <p className="mt-1.5 text-[11px] font-semibold" style={{ color: kat?.color }}>
                {kat?.label || '—'}
              </p>
              <p className="mt-2 border-t border-ocean/25 pt-2 font-mono text-[10px] text-steel">
                puncak {d.puncak?.year} · {fmtPCI(d.puncak?.pci_mean)}
              </p>
              {aktif && (
                <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-ice shadow-glow-sm" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}