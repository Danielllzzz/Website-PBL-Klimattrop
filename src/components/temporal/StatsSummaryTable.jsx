import { Download, ImageDown } from 'lucide-react';
import { PROVINSI_LIST, kategoriPCI, fmtPCI, unduhBerkas, unduhChartPNG } from '../../utils/pciHelper';
import { summaryKeCSV, provSeriesKeCSV } from '../../utils/dataLoader';

// Tabel statistik ringkas + ekspor CSV & PNG
export default function StatsSummaryTable({ summary, provSeries, chartRef, showToast }) {
  const baris = PROVINSI_LIST.map((p) => summary.find((r) => r.provinsi === p)).filter(Boolean);

  function unduhCSV() {
    const isi =
      '# Ringkasan 45 tahun per provinsi (format Ekspor 3 GEE)\n' +
      summaryKeCSV(baris) +
      '\n\n# Deret waktu per provinsi (format Ekspor 2 GEE)\n' +
      provSeriesKeCSV(provSeries);
    unduhBerkas('pci_statistik_provinsi_1981_2025.csv', isi);
    showToast('CSV statistik provinsi diunduh');
  }

  function simpanPNG() {
    const ok = unduhChartPNG(chartRef?.current, 'grafik_pci_pulau_jawa_1981_2025.png');
    showToast(ok ? 'Grafik utama disimpan sebagai PNG' : 'Grafik tidak ditemukan');
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ocean/30 bg-abyss/40 px-5 py-4">
        <div>
          <h3 className="text-sm font-bold text-ice">Statistik Klimatologis 45 Tahun per Provinsi</h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
            1981–2025 · min/maks piksel beserta tahunnya
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={unduhCSV} className="btn-ghost !px-3.5 !py-1.5 text-xs">
            <Download className="h-3.5 w-3.5" /> Unduh Data (.CSV)
          </button>
          <button onClick={simpanPNG} className="btn-cta !px-3.5 !py-1.5 text-xs">
            <ImageDown className="h-3.5 w-3.5" /> Simpan Grafik (.PNG)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-ocean/30 text-[10px] uppercase tracking-wider text-steel">
              <th className="px-5 py-3 font-semibold">Provinsi</th>
              <th className="px-4 py-3 font-semibold">Rata-rata 45 Th</th>
              <th className="px-4 py-3 font-semibold">Minimum (tahun)</th>
              <th className="px-4 py-3 font-semibold">Maksimum (tahun)</th>
              <th className="px-4 py-3 font-semibold">Std Deviasi</th>
              <th className="px-5 py-3 font-semibold">Kategori Dominan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ocean/15">
            {baris.map((r) => {
              const kat = kategoriPCI(r.pci_mean_45th);
              return (
                <tr key={r.provinsi} className="transition-colors hover:bg-ocean/10">
                  <td className="px-5 py-3 font-bold text-ice">{r.provinsi}</td>
                  <td className="px-4 py-3">
                    <span className="kpi-number text-sm">{fmtPCI(r.pci_mean_45th)}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-sky">
                    {fmtPCI(r.pci_min_45th)}
                    {r.pci_min_year && <span className="text-steel"> ({r.pci_min_year})</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-sky">
                    {fmtPCI(r.pci_max_45th)}
                    {r.pci_max_year && <span className="text-steel"> ({r.pci_max_year})</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-sky">± {fmtPCI(r.pci_std_45th)}</td>
                  <td className="px-5 py-3">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold text-abyss"
                      style={{ backgroundColor: kat?.color }}
                    >
                      {kat?.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-ocean/25 px-5 py-3 text-[10px] leading-relaxed text-steel">
        Catatan: rata-rata 45 tahun dihitung dari rata-rata aritmetika piksel tahunan
        (ee.Reducer.mean()); min/maks adalah ekstrem piksel spasial, tahun dalam kurung adalah tahun
        kemunculan ekstrem deret waktu provinsi.
      </p>
    </div>
  );
}