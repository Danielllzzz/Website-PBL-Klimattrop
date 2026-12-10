import { useMemo } from 'react';
import { CloudRain, Sun, Map as MapIcon, ShieldCheck, AlertTriangle } from 'lucide-react';
import { KEJADIAN_BENCANA, JENIS_BENCANA } from '../../data/disasterEvents';
import { fmtPCI, kategoriPCI } from '../../utils/pciHelper';

const IKON_JENIS = { kekeringan: Sun, banjir: CloudRain };

// Kartu satu kejadian: nilai PCI riil tahun tersebut + dampak + mitigasi
function KartuKejadian({ ev, row, onLihat }) {
  const jenis = JENIS_BENCANA[ev.jenis];
  const Ikon = IKON_JENIS[ev.jenis];
  const kat = kategoriPCI(row?.pci_mean);
  return (
    <article className="glass-card flex flex-col overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
      <div className="flex items-center justify-between gap-3">
        <span
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold"
          style={{ background: `${jenis.color}22`, color: jenis.color, border: `1px solid ${jenis.color}55` }}
        >
          <Ikon className="h-3 w-3" /> {jenis.label}
        </span>
        <span className="font-mono text-sm font-semibold text-ice">{ev.year}</span>
      </div>

      <h3 className="mt-3 font-display text-base font-semibold leading-snug text-ice">{ev.judul}</h3>
      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-steel">{ev.wilayah}</p>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-ocean/25 bg-abyss/40 p-2.5 font-mono text-[11px]">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-steel">PCI mean</p>
          <p className="text-sm font-semibold" style={{ color: kat?.color }}>{fmtPCI(row?.pci_mean)}</p>
        </div>
        <div>
          <p className="text-[9px] uppercase tracking-wider text-steel">PCI max piksel</p>
          <p className="text-sm font-semibold text-ice">{fmtPCI(row?.pci_max)}</p>
        </div>
      </div>

      <p className="mt-3 flex-1 text-xs leading-relaxed text-sky/90">{ev.dampak}</p>

      <div className="mt-3 border-t border-ocean/25 pt-3">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky">
          <ShieldCheck className="h-3 w-3" /> Mitigasi
        </p>
        <ul className="mt-1.5 space-y-1">
          {ev.mitigasi.map((m) => (
            <li key={m} className="flex items-start gap-2 text-[11px] leading-snug text-ice">
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ice shadow-glow-sm" /> {m}
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={() => onLihat(ev.year)}
        className="btn-ghost mt-3 !px-3 !py-1.5 text-[11px]"
      >
        <MapIcon className="h-3 w-3" /> Lihat PCI {ev.year} di Peta
      </button>
    </article>
  );
}

export default function DisasterLinkSection({ jawaSeries, onLihatTahun }) {
  const barisPerTahun = useMemo(() => {
    const m = new Map();
    for (const r of jawaSeries || []) m.set(r.year, r);
    return m;
  }, [jawaSeries]);

  const rataKekeringan = useMemo(() => {
    const rows = KEJADIAN_BENCANA.filter((e) => e.jenis === 'kekeringan')
      .map((e) => barisPerTahun.get(e.year))
      .filter(Boolean);
    return rows.length ? rows.reduce((a, r) => a + r.pci_mean, 0) / rows.length : null;
  }, [barisPerTahun]);
  const rataBanjir = useMemo(() => {
    const rows = KEJADIAN_BENCANA.filter((e) => e.jenis === 'banjir')
      .map((e) => barisPerTahun.get(e.year))
      .filter(Boolean);
    return rows.length ? rows.reduce((a, r) => a + r.pci_max, 0) / rows.length : null;
  }, [barisPerTahun]);

  return (
    <section className="space-y-4">
      <div className="glass-card relative overflow-hidden p-6">
        <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-ocean/25 blur-3xl" />
        <div className="relative flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-ice" />
          <h2 className="text-sm font-bold text-ice">PCI ↔ Bencana Hidrometeorologi Pulau Jawa</h2>
        </div>
        <p className="relative mt-2 max-w-3xl text-xs leading-relaxed text-sky">
          Sembilan kejadian terdokumentasi ditautkan langsung ke nilai PCI tahun bersangkutan dari
          dataset GEE. Dua pola terbaca: tahun <span className="font-semibold text-[#fc8d59]">kekeringan</span> memiliki
          PCI rata-rata tinggi (hujan menumpuk singkat, kemarau memanjang), sedangkan tahun{' '}
          <span className="font-semibold text-[#38bdf8]">banjir</span> memiliki PCI maksimum piksel tinggi
          (hujan ekstrem terkonsentrasi pada bulan/DAS tertentu) meski rata-ratanya moderat.
        </p>
        <div className="relative mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#fc8d59]/35 bg-[#fc8d59]/10 p-4">
            <p className="flex items-center gap-2 text-[11px] font-bold text-[#fc8d59]">
              <Sun className="h-3.5 w-3.5" /> Sinyal kekeringan · PCI mean
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ice">{fmtPCI(rataKekeringan)}</p>
            <p className="mt-1 text-[11px] leading-snug text-sky">
              rata-rata PCI mean pada 5 tahun kekeringan — di atas ambang kelas Tidak Teratur (15).
            </p>
          </div>
          <div className="rounded-xl border border-[#38bdf8]/35 bg-[#38bdf8]/10 p-4">
            <p className="flex items-center gap-2 text-[11px] font-bold text-[#38bdf8]">
              <CloudRain className="h-3.5 w-3.5" /> Sinyal banjir · PCI max piksel
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ice">{fmtPCI(rataBanjir)}</p>
            <p className="mt-1 text-[11px] leading-snug text-sky">
              rata-rata PCI maksimum piksel pada 4 tahun banjir — ekstrem lokal yang tidak terbaca oleh rata-rata pulau.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {KEJADIAN_BENCANA.map((ev) => (
          <KartuKejadian
            key={`${ev.year}-${ev.jenis}`}
            ev={ev}
            row={barisPerTahun.get(ev.year)}
            onLihat={onLihatTahun}
          />
        ))}
      </div>
    </section>
  );
}