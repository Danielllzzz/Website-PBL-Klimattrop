import { useMemo, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, BarChart, Bar, Cell, LabelList,
} from 'recharts';
import { LineChart as LineIcon, BarChart3 } from 'lucide-react';
import { PROVINSI_LIST, warnaPCI, kategoriPCI, fmtPCI } from '../../utils/pciHelper';

// Warna identitas provinsi (kategorikal — bukan palet kelas PCI),
// dipisahkan oleh rona + luminance agar tetap terbaca di tema gelap.
export const WARNA_PROVINSI = {
  'Banten': '#67e8f9',
  'DKI Jakarta': '#e0f2fe',
  'Jawa Barat': '#38bdf8',
  'Jawa Tengah': '#a78bfa',
  'DI Yogyakarta': '#f0abfc',
  'Jawa Timur': '#fbbf24',
};

function TooltipProv({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-ocean/60 bg-abyss/95 px-3.5 py-2.5 text-xs shadow-card backdrop-blur-md">
      <p className="font-mono text-sm font-semibold text-ice">{label}</p>
      <div className="mt-1.5 space-y-1">
        {[...payload].sort((a, b) => b.value - a.value).map((p) => (
          <div key={p.dataKey} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.stroke || p.color }} />
            <span className="text-sky">{p.dataKey}</span>
            <span className="ml-auto pl-4 font-mono text-ice">{fmtPCI(p.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Perbandingan 6 provinsi: multi-line (ceklis) atau bar peringkat 45 tahun
export default function ProvinceComparisonChart({ provSeries, summary }) {
  const [mode, setMode] = useState('garis');
  const [aktif, setAktif] = useState(() => new Set(PROVINSI_LIST));

  const dataGaris = useMemo(() => {
    const perTahun = {};
    provSeries.forEach((r) => {
      (perTahun[r.year] ||= { year: r.year })[r.provinsi] = r.pci_mean;
    });
    return Object.values(perTahun).sort((a, b) => a.year - b.year);
  }, [provSeries]);

  const dataBar = useMemo(
    () =>
      [...summary]
        .sort((a, b) => b.pci_mean_45th - a.pci_mean_45th)
        .map((r) => ({ ...r, warna: warnaPCI(r.pci_mean_45th) })),
    [summary]
  );

  function toggle(prov) {
    setAktif((prev) => {
      const next = new Set(prev);
      if (next.has(prov)) {
        if (next.size > 1) next.delete(prov);
      } else {
        next.add(prov);
      }
      return next;
    });
  }

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-ice">Perbandingan 6 Provinsi</h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
            {mode === 'garis' ? 'deret waktu tahunan 1981–2025' : 'peringkat rata-rata PCI 45 tahun'}
          </p>
        </div>
        <div className="flex gap-1 rounded-full border border-ocean/40 bg-abyss/60 p-1">
          <button
            onClick={() => setMode('garis')}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              mode === 'garis' ? 'bg-ice text-abyss shadow-glow-sm' : 'text-sky hover:text-ice'
            }`}
          >
            <LineIcon className="h-3.5 w-3.5" /> Multi-line
          </button>
          <button
            onClick={() => setMode('bar')}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              mode === 'bar' ? 'bg-ice text-abyss shadow-glow-sm' : 'text-sky hover:text-ice'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" /> Peringkat
          </button>
        </div>
      </div>

      {mode === 'garis' && (
        <div className="mb-3 flex flex-wrap gap-2">
          {PROVINSI_LIST.map((p) => {
            const nyala = aktif.has(p);
            return (
              <button
                key={p}
                onClick={() => toggle(p)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-all ${
                  nyala
                    ? 'border-ocean/60 bg-navy/70 text-ice'
                    : 'border-ocean/25 bg-abyss/40 text-steel opacity-60'
                }`}
                aria-pressed={nyala}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: nyala ? WARNA_PROVINSI[p] : '#3f6593' }}
                />
                {p}
              </button>
            );
          })}
        </div>
      )}

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          {mode === 'garis' ? (
            <LineChart data={dataGaris} margin={{ top: 8, right: 12, bottom: 4, left: -10 }}>
              <CartesianGrid stroke="#3f6593" strokeOpacity={0.16} vertical={false} />
              <XAxis
                dataKey="year" type="number" domain={[1981, 2025]}
                ticks={[1981, 1990, 2000, 2010, 2020, 2025]}
                tickLine={false} axisLine={{ stroke: '#3f6593', strokeOpacity: 0.4 }}
              />
              <YAxis domain={[8, 26]} tickLine={false} axisLine={false} width={42} />
              <Tooltip content={<TooltipProv />} cursor={{ stroke: '#5b86b6', strokeDasharray: '4 4' }} />
              {PROVINSI_LIST.filter((p) => aktif.has(p)).map((p) => (
                <Line
                  key={p} type="monotone" dataKey={p}
                  stroke={WARNA_PROVINSI[p]} strokeWidth={1.7}
                  dot={false} activeDot={{ r: 3.5, stroke: '#000f22' }}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={dataBar} layout="vertical" margin={{ top: 4, right: 52, bottom: 4, left: 30 }}>
              <CartesianGrid stroke="#3f6593" strokeOpacity={0.16} horizontal={false} />
              <XAxis type="number" domain={[0, 22]} tickLine={false} axisLine={{ stroke: '#3f6593', strokeOpacity: 0.4 }} />
              <YAxis
                type="category" dataKey="provinsi" width={104} tickLine={false} axisLine={false}
                tick={{ fill: '#c0e6fd', fontSize: 11, fontFamily: 'Plus Jakarta Sans' }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const r = payload[0].payload;
                  const kat = kategoriPCI(r.pci_mean_45th);
                  return (
                    <div className="rounded-xl border border-ocean/60 bg-abyss/95 px-3.5 py-2.5 text-xs shadow-card">
                      <p className="font-bold text-ice">{r.provinsi}</p>
                      <p className="mt-1 font-mono text-sky">
                        rata-rata 45 th: <span className="text-ice">{fmtPCI(r.pci_mean_45th)}</span>
                      </p>
                      <p className="font-semibold" style={{ color: kat?.color }}>{kat?.label}</p>
                    </div>
                  );
                }}
                cursor={{ fill: '#3f6593', fillOpacity: 0.12 }}
              />
              <Bar dataKey="pci_mean_45th" radius={[0, 6, 6, 0]} barSize={22}>
                {dataBar.map((r) => (
                  <Cell key={r.provinsi} fill={r.warna} fillOpacity={0.88} />
                ))}
                <LabelList
                  dataKey="pci_mean_45th" position="right"
                  formatter={(v) => fmtPCI(v)}
                  style={{ fill: '#c0e6fd', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                />
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      {mode === 'bar' && (
        <p className="mt-2 border-t border-ocean/25 pt-2.5 text-[10px] text-steel">
          Warna batang mengikuti kelas PCI (palet data GEE) — semakin merah, semakin terkonsentrasi
          curah hujan sepanjang 45 tahun.
        </p>
      )}
    </div>
  );
}