import { useState } from 'react';
import { PCI_CLASSES } from '../../utils/pciHelper';

// Legenda mengambang pojok kiri bawah — 4 kelas GEE, hover menyorot kelas di peta
export default function PciLegend({ year, onHoverKategori }) {
  const [aktif, setAktif] = useState(null);

  function sorot(label) {
    setAktif(label);
    onHoverKategori?.(label);
  }

  return (
    <div
      className="pointer-events-auto absolute bottom-6 left-3 z-[800] w-[224px] rounded-xl border border-ocean/50 bg-abyss/90 p-3 shadow-card backdrop-blur-md"
      onMouseLeave={() => sorot(null)}
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-ice">
        Klasifikasi PCI
      </p>
      <p className="mb-2 font-mono text-[9px] text-steel">Oliver (1980) · {year} · arahkan untuk sorot</p>
      <ul className="space-y-1">
        {PCI_CLASSES.map((k) => (
          <li
            key={k.id}
            className={`group relative flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 transition-colors ${
              aktif === k.label ? 'bg-ocean/30' : 'hover:bg-ocean/15'
            }`}
            onMouseEnter={() => sorot(k.label)}
          >
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-[4px] ring-1 ring-abyss/60"
              style={{ backgroundColor: k.color }}
            />
            <span className="font-mono text-[10px] text-sky">{k.range}</span>
            <span className="text-[10px] leading-tight text-ice">{k.label}</span>
            {/* Tooltip penjelasan saat hover */}
            <div className="pointer-events-none absolute bottom-full left-0 z-50 mb-1.5 hidden w-52 rounded-lg border border-ocean/60 bg-navy/95 p-2.5 text-[10px] leading-relaxed text-sky shadow-card backdrop-blur-md group-hover:block">
              <p className="mb-1 font-bold" style={{ color: k.color }}>
                {k.label} <span className="font-normal italic text-steel">({k.labelEn})</span>
              </p>
              {k.desc}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
