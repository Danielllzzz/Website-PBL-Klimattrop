import { useRef } from 'react';
import MainTimeSeriesChart from '../components/temporal/MainTimeSeriesChart';
import ProvinceComparisonChart from '../components/temporal/ProvinceComparisonChart';
import StatsSummaryTable from '../components/temporal/StatsSummaryTable';
import { fmtPCI } from '../utils/pciHelper';

export default function TemporalPage({ data, year, setYear, go, showToast, jawaStats45 }) {
  const chartRef = useRef(null);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <header className="animate-fade-up">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-steel">
          Modul 03 · Linked View
        </p>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="section-title mt-1">Analisis Temporal</h1>
          <p className="text-xs text-sky">
            klik titik tahun pada grafik → tahun aktif global{' '}
            <span className="font-mono text-ice">{year}</span> tersinkron ke peta
          </p>
        </div>
      </header>

      {/* KPI ringkas 45 tahun */}
      <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: 'Rata-rata 45 Tahun', nilai: fmtPCI(jawaStats45?.mean), sub: 'PCI Pulau Jawa' },
          { label: 'Tahun Konsentrasi Puncak', nilai: jawaStats45?.maxRow?.year, sub: `PCI ${fmtPCI(jawaStats45?.maxRow?.pci_mean)} — hujan paling menumpuk` },
          { label: 'Tahun Paling Merata', nilai: jawaStats45?.minRow?.year, sub: `PCI ${fmtPCI(jawaStats45?.minRow?.pci_mean)}` },
          { label: 'Tren Linear 45 Th', nilai: `${jawaStats45?.slope >= 0 ? '+' : ''}${(jawaStats45?.slope * 45).toFixed(2)}`, sub: 'Δ PCI total periode' },
        ].map((k) => (
          <div key={k.label} className="glass-card p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-sky">{k.label}</p>
            <p className="kpi-number mt-1.5 text-2xl">{k.nilai ?? '—'}</p>
            <p className="mt-1 font-mono text-[10px] text-steel">{k.sub}</p>
          </div>
        ))}
      </div>

      <MainTimeSeriesChart
        jawaSeries={data.jawaSeries}
        year={year}
        setYear={setYear}
        go={go}
        containerRef={chartRef}
      />

      <ProvinceComparisonChart provSeries={data.provSeries} summary={data.summary} />

      <StatsSummaryTable
        summary={data.summary}
        provSeries={data.provSeries}
        chartRef={chartRef}
        showToast={showToast}
      />
    </div>
  );
}