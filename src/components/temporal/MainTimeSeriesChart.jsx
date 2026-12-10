import { useMemo, useState } from 'react';
import {
  ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ReferenceLine, ReferenceArea, ReferenceDot,
} from 'recharts';
import { Map as MapIcon, Waves, Siren } from 'lucide-react';
import { EL_NINO_YEARS, LA_NINA_YEARS, statusEnso } from '../../data/ensoYears';
import { KEJADIAN_BENCANA, JENIS_BENCANA } from '../../data/disasterEvents';
import { kategoriPCI, fmtPCI, regresiLinear } from '../../utils/pciHelper';

function TooltipUtama({ active, payload }) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  const kat = kategoriPCI(r.pci_mean);
  const enso = statusEnso(r.year);
  const kejadian = KEJADIAN_BENCANA.filter((e) => e.year === r.year);
  return (
    <div className="rounded-xl border border-ocean/60 bg-abyss/95 px-3.5 py-2.5 text-xs shadow-card backdrop-blur-md">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-sm font-semibold text-ice">{r.year}</p>
        <span className={`font-mono text-[10px] ${enso === 'El Niño' ? 'text-[#fc8d59]' : enso === 'La Niña' ? 'text-[#67e8f9]' : 'text-steel'}`}>
          {enso}
        </span>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono text-[11px] text-sky">
        <span>mean <span className="text-ice">{fmtPCI(r.pci_mean)}</span></span>
        <span>std <span className="text-ice">{fmtPCI(r.pci_std)}</span></span>
        <span>min <span className="text-ice">{fmtPCI(r.pci_min)}</span></span>
        <span>max <span className="text-ice">{fmtPCI(r.pci_max)}</span></span>
      </div>
      <p className="mt-1.5 font-semibold" style={{ color: kat?.color }}>{kat?.label}</p>
      {kejadian.map((e) => (
        <p key={e.judul} className="mt-1 text-[10px] font-semibold" style={{ color: JENIS_BENCANA[e.jenis].color }}>
          {JENIS_BENCANA[e.jenis].label} · {e.judul}
        </p>
      ))}
      <p className="mt-1 text-[9px] uppercase tracking-wider text-steel">klik untuk set tahun aktif</p>
    </div>
  );
}

// Grafik utama deret waktu PCI Pulau Jawa: reference lines 10/15/20 + arsiran ENSO
// + garis rata-rata & tren regresi linear (gaya ui.Chart GEE: y = bx + a, R²)
export default function MainTimeSeriesChart({ jawaSeries, year, setYear, go, containerRef }) {
  const [tampilEnso, setTampilEnso] = useState(true);
  const [tampilBencana, setTampilBencana] = useState(true);

  const data = useMemo(() => jawaSeries, [jawaSeries]);
  const barisAktif = useMemo(() => jawaSeries.find((r) => r.year === year), [jawaSeries, year]);
  const reg = useMemo(() => regresiLinear(jawaSeries), [jawaSeries]);
  const dataTren = useMemo(
    () => data.map((r) => ({ ...r, tren: reg.intercept + reg.slope * r.year })),
    [data, reg]
  );
  const bencanaBertitik = useMemo(() => {
    const perTahun = new Map(jawaSeries.map((r) => [r.year, r]));
    return KEJADIAN_BENCANA.map((e) => ({ ...e, pci: perTahun.get(e.year)?.pci_mean })).filter(
      (e) => e.pci != null
    );
  }, [jawaSeries]);

  return (
    <div className="glass-card p-5" ref={containerRef}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-ice">
            Deret Waktu PCI Pulau Jawa · 1981–2025
          </h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
            rata-rata aritmetika piksel (ee.Reducer.mean)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Sakelar penanda ENSO */}
          <button
            onClick={() => setTampilEnso((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-sky transition-colors hover:text-ice"
            role="switch"
            aria-checked={tampilEnso}
          >
            <Waves className="h-4 w-4" />
            Penanda ENSO
            <span
              className={`relative h-5 w-9 rounded-full transition-colors ${tampilEnso ? 'bg-ice' : 'bg-ocean/60'}`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-abyss transition-all ${tampilEnso ? 'left-[18px]' : 'left-0.5'}`}
              />
            </span>
          </button>
          {/* Sakelar penanda tahun bencana hidrometeorologi */}
          <button
            onClick={() => setTampilBencana((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-sky transition-colors hover:text-ice"
            role="switch"
            aria-checked={tampilBencana}
          >
            <Siren className="h-4 w-4" />
            Penanda Bencana
            <span
              className={`relative h-5 w-9 rounded-full transition-colors ${tampilBencana ? 'bg-ice' : 'bg-ocean/60'}`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-abyss transition-all ${tampilBencana ? 'left-[18px]' : 'left-0.5'}`}
              />
            </span>
          </button>
          <button onClick={() => go('peta')} className="btn-ghost !px-3.5 !py-1.5 text-xs">
            <MapIcon className="h-3.5 w-3.5" /> Lihat Tahun {year} di Peta
          </button>
        </div>
      </div>

      <div className="relative h-[340px] cursor-pointer md:h-[380px]">
        {/* Anotasi statistik regresi (gaya output ui.Chart GEE) */}
        <div className="pointer-events-none absolute right-3 top-2 z-10 rounded-lg border border-ocean/40 bg-abyss/85 px-2.5 py-1.5 font-mono text-[10px] leading-relaxed text-sky backdrop-blur-sm">
          <p>
            y = <span className="text-ice">{reg.slope >= 0 ? '' : '−'}{Math.abs(reg.slope).toFixed(4)}x {reg.intercept >= 0 ? '+' : '−'} {Math.abs(reg.intercept).toFixed(3)}</span>
          </p>
          <p>
            R² = <span className="text-ice">{reg.r2.toFixed(4)}</span>
          </p>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={dataTren}
            margin={{ top: 56, right: 14, bottom: 8, left: -6 }}
            onClick={(e) => {
              if (e?.activeLabel != null) setYear(Number(e.activeLabel));
            }}
          >
            <defs>
              <linearGradient id="gradUtama" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c0e6fd" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#c0e6fd" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#3f6593" strokeOpacity={0.16} vertical={false} />
            <XAxis
              dataKey="year"
              type="number"
              domain={[1980.5, 2025.5]}
              ticks={[1981, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]}
              tickLine={false}
              axisLine={{ stroke: '#3f6593', strokeOpacity: 0.4 }}
              label={{ value: 'Tahun', position: 'insideBottomRight', offset: -2, fill: '#5b86b6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            />
            <YAxis
              domain={[6, 18]}
              ticks={[6, 8, 10, 12, 14, 16, 18]}
              tickLine={false}
              axisLine={false}
              width={44}
              label={{ value: 'PCI', angle: -90, position: 'insideLeft', offset: 8, fill: '#5b86b6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            />
            <Tooltip content={<TooltipUtama />} cursor={{ stroke: '#5b86b6', strokeDasharray: '4 4' }} />

            {/* Arsiran tahun ENSO kuat */}
            {tampilEnso && EL_NINO_YEARS.map((t) => (
              <ReferenceArea key={`el-${t}`} x1={t - 0.5} x2={t + 0.5} fill="#d73027" fillOpacity={0.1} strokeOpacity={0} />
            ))}
            {tampilEnso && LA_NINA_YEARS.map((t) => (
              <ReferenceArea key={`la-${t}`} x1={t - 0.5} x2={t + 0.5} fill="#38bdf8" fillOpacity={0.1} strokeOpacity={0} />
            ))}

            {/* Garis referensi kelas PCI (10, 15 — batas kelas yang relevan di rentang data) */}
            <ReferenceLine y={10} stroke="#91cf60" strokeDasharray="6 5" strokeOpacity={0.65}
              label={{ value: '10 · Seragam|Sedang', position: 'insideTopRight', fill: '#91cf60', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
            <ReferenceLine y={15} stroke="#fee08b" strokeDasharray="6 5" strokeOpacity={0.65}
              label={{ value: '15 · Sedang|Tidak Teratur', position: 'insideTopRight', fill: '#fee08b', fontSize: 9, fontFamily: 'JetBrains Mono' }} />

            {/* Garis rata-rata 45 tahun (putus-putus) */}
            <ReferenceLine y={reg.mean} stroke="#80aad3" strokeDasharray="3 5" strokeOpacity={0.9}
              label={{ value: `rata-rata ${fmtPCI(reg.mean)}`, position: 'insideBottomLeft', fill: '#80aad3', fontSize: 9, fontFamily: 'JetBrains Mono' }} />

            <Area type="monotone" dataKey="pci_mean" stroke="none" fill="url(#gradUtama)" />
            {/* Garis tren regresi linear */}
            <Line
              type="linear"
              dataKey="tren"
              stroke="#fc8d59"
              strokeWidth={1.8}
              strokeDasharray="7 4"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="pci_mean"
              stroke="#c0e6fd"
              strokeWidth={2.2}
              dot={{ r: 1.8, fill: '#80aad3', strokeWidth: 0 }}
              activeDot={{ r: 4.5, fill: '#c0e6fd', stroke: '#000f22', strokeWidth: 1.5 }}
            />
            {/* Penanda tahun bencana hidrometeorologi (warna sesuai jenis) */}
            {tampilBencana && bencanaBertitik.map((e) => (
              <ReferenceDot
                key={`bencana-${e.year}-${e.jenis}`}
                x={e.year}
                y={e.pci}
                r={4}
                fill={JENIS_BENCANA[e.jenis].color}
                stroke="#000f22"
                strokeWidth={1.5}
                isFront
              />
            ))}
            {/* Penanda tahun aktif global */}
            {barisAktif && (
              <ReferenceDot
                x={year}
                y={barisAktif.pci_mean}
                r={6}
                fill="#c0e6fd"
                stroke="#000f22"
                strokeWidth={2}
                label={{ value: String(year), position: 'top', fill: '#c0e6fd', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Penjelasan variabel sumbu X & Y */}
      <div className="mt-3 grid gap-2 rounded-xl border border-ocean/25 bg-abyss/40 p-3 text-[11px] leading-relaxed text-sky md:grid-cols-2">
        <p>
          <span className="font-mono font-bold text-ice">Sumbu X — Tahun</span>: satu titik per tahun
          (1981–2025, total 45 titik), mewakili rata-rata aritmetika seluruh piksel CHIRPS di Pulau Jawa
          (<span className="font-mono text-[10px]">ee.Reducer.mean</span>).
        </p>
        <p>
          <span className="font-mono font-bold text-ice">Sumbu Y — PCI</span>: nilai Precipitation
          Concentration Index (Oliver, 1980) tanpa satuan — makin besar makin terkonsentrasi hujannya.
          Garis oranye putus-putus = tren regresi linear, garis biru putus-putus = rata-rata 45 tahun.
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 border-t border-ocean/25 pt-3 text-[10px] text-sky">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#d73027]/30 ring-1 ring-[#d73027]/50" /> El Niño kuat
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#38bdf8]/30 ring-1 ring-[#38bdf8]/50" /> La Niña kuat
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#fc8d59]" /> tahun kekeringan
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" /> tahun banjir
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-[#fc8d59]" style={{ backgroundImage: 'repeating-linear-gradient(90deg,#fc8d59 0 5px,transparent 5px 8px)' }} /> tren linear
        </span>
        <span className="ml-auto font-mono text-steel">
          tahun aktif: <span className="text-ice">{year}</span> · klik titik mana pun untuk mengubah
        </span>
      </div>
    </div>
  );
}