import { MapPin } from 'lucide-react';
import { PROVINSI_LIST, kategoriPCI, fmtPCI } from '../../utils/pciHelper';

// Strip pintasan 6 provinsi — klik membuka peta terfokus ke provinsi tsb.
export default function ProvinceQuickStrip({ summaryByProv, provByYear, year, go, showToast }) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-sky">
          Jelajahi 6 Provinsi
        </h2>
        <span className="font-mono text-[11px] text-steel">rata-rata 45 tahun · klik untuk zoom</span>
      </div>
      <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {PROVINSI_LIST.map((prov) => {
          const ringkas = summaryByProv[prov];
          const tahunIni = provByYear[year]?.[prov];
          const kat = kategoriPCI(ringkas?.pci_mean_45th);
          const katTahun = kategoriPCI(tahunIni?.pci_mean);
          return (
            <button
              key={prov}
              onClick={() => {
                go('peta', { province: prov });
                showToast(`Peta terfokus ke ${prov}`);
              }}
              className="glass-card group relative overflow-hidden p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:!border-ice/50 hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2"
                  style={{ borderColor: kat?.color, backgroundColor: `${kat?.color}22` }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: kat?.color }} />
                </span>
                <MapPin className="h-4 w-4 text-steel transition-colors group-hover:text-ice" />
              </div>
              <p className="mt-3 truncate text-sm font-bold text-ice">{prov}</p>
              <p className="kpi-number mt-1 text-2xl">{fmtPCI(ringkas?.pci_mean_45th)}</p>
              <p className="mt-0.5 text-[10px] font-semibold" style={{ color: kat?.color }}>
                {kat?.label}
              </p>
              <p className="mt-2 border-t border-ocean/25 pt-2 font-mono text-[10px] text-steel">
                {year}:{' '}
                <span style={{ color: katTahun?.color }}>{fmtPCI(tahunIni?.pci_mean)}</span>
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}