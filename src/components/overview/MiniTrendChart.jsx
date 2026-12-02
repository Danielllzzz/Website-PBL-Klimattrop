import { useMemo, useState } from 'react';
import {
  ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, ReferenceLine,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { EL_NINO_YEARS, LA_NINA_YEARS } from '../../data/ensoYears';
import { kategoriPCI, fmtPCI, regresiLinear } from '../../utils/pciHelper';

const FILTERS = [
  { id: 'semua', label: 'Semua' },
  { id: 'elnino', label: 'El Niño' },
  { id: 'lanina', label: 'La Niña' },
];

function TooltipMini({ active, payload }) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  const kat = kategoriPCI(r.pci_mean);
  return (
    <div className="rounded-xl border border-ocean/60 bg-abyss/95 px-3 py-2 text-xs shadow-card backdrop-blur-md">
      <p className="font-mono font-semibold text-ice">{r.year}</p>
      <p className="mt-1 text-sky">
        PCI <span className="font-mono text-ice">{fmtPCI(r.pci_mean)}</span>
      </p>
      <p className="font-semibold" style={{ color: kat?.color }}>{kat?.label}</p>
    </div>
  );
}

// Mini area chart bercahaya + filter cepat ENSO (dot ditonjolkan sesuai filter)
export default function MiniTrendChart({ jawaSeries, year, setYear, go }) {
  const [filter, setFilter] = useState('semua');

  const data = useMemo(
    () =>
      jawaSeries.map((r) => ({
        ...r,
        enso: EL_NINO_YEARS.includes(r.year)
          ? 'elnino'
          : LA_NINA_YEARS.includes(r.year)
            ? 'lanina'
            : 'netral',
      })),
    [jawaSeries]
  );

  const reg = useMemo(() => regresiLinear(jawaSeries), [jawaSeries]);
  const dataTren = useMemo(
    () => data.map((r) => ({ ...r, tren: reg.intercept + reg.slope * r.year })),
    [data, reg]
  );

  const dotRenderer = (props) => {
    const { cx, cy, payload, index } = props;
    const cocok = filter === 'semua' || payload.enso === filter;
    const aktifTahun = payload.year === year;
    if (aktifTahun) {
      return (
        <g key={`d-${index}`}>
          <circle cx={cx} cy={cy} r={7} fill="#c0e6fd" opacity={0.25} />
          <circle cx={cx} cy={cy} r={3.5} fill="#c0e6fd" stroke="#000f22" strokeWidth={1.5} />
        </g>
      );
    }
    if (!cocok) return <g key={`d-${index}`} />;
    const warna = payload.enso === 'elnino' ? '#fc8d59' : payload.enso === 'lanina' ? '#67e8f9' : '#80aad3';
    return (
      <circle
        key={`d-${index}`}
        cx={cx} cy={cy} r={filter === 'semua' ? 1.6 : 3.2}
        fill={warna} opacity={filter === 'semua' ? 0.55 : 0.95}
      />
    );
  };

  return (
    <div className="glass-card flex h-full flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-ice">Tren PCI Pulau Jawa</h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
            1981–2025 · rata-rata piksel
          </p>
        </div>
        <div className="flex gap-1 rounded-full border border-ocean/40 bg-abyss/60 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                filter === f.id ? 'bg-ice text-abyss shadow-glow-sm' : 'text-sky hover:text-ice'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[190px] flex-1 cursor-pointer">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={dataTren}
            margin={{ top: 8, right: 8, bottom: 0, left: -14 }}
            onClick={(e) => {
              if (e?.activeLabel != null) setYear(Number(e.activeLabel));
            }}
          >
            <defs>
              <linearGradient id="gradMini" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c0e6fd" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#c0e6fd" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#3f6593" strokeOpacity={0.18} vertical={false} />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={{ stroke: '#3f6593', strokeOpacity: 0.4 }}
              interval={8}
              label={{ value: 'Tahun', position: 'insideBottomRight', offset: -2, fill: '#5b86b6', fontSize: 9, fontFamily: 'JetBrains Mono' }}
            />
            <YAxis
              domain={[6, 18]}
              ticks={[6, 8, 10, 12, 14, 16, 18]}
              tickLine={false}
              axisLine={false}
              width={40}
              label={{ value: 'PCI', angle: -90, position: 'insideLeft', offset: 6, fill: '#5b86b6', fontSize: 9, fontFamily: 'JetBrains Mono' }}
            />
            <Tooltip content={<TooltipMini />} cursor={{ stroke: '#5b86b6', strokeDasharray: '4 4' }} />
            <ReferenceLine
              y={reg.mean}
              stroke="#80aad3"
              strokeOpacity={0.85}
              strokeDasharray="3 5"
            />
            <Area type="monotone" dataKey="pci_mean" stroke="none" fill="url(#gradMini)" />
            <Line
              type="linear"
              dataKey="tren"
              stroke="#fc8d59"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="pci_mean"
              stroke="#c0e6fd"
              strokeWidth={2}
              dot={dotRenderer}
              activeDot={{ r: 4, fill: '#c0e6fd', stroke: '#000f22' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-[10px] leading-relaxed text-steel">
        <span className="font-mono text-sky">X = tahun · Y = PCI</span> — garis oranye putus-putus = tren
        linear (y = {reg.slope >= 0 ? '' : '−'}{Math.abs(reg.slope).toFixed(4)}x {reg.intercept >= 0 ? '+' : '−'}{Math.abs(reg.intercept).toFixed(3)}, R² = {reg.r2.toFixed(4)}), garis biru putus-putus = rata-rata 45 tahun.
      </p>

      <button
        onClick={() => go('temporal')}
        className="mt-3 inline-flex items-center gap-1 self-end text-xs font-semibold text-sky transition-colors hover:text-ice"
      >
        Buka analisis lengkap <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}