import { useMemo, useRef, useState } from 'react';
import { Search, Menu, Download, CalendarRange, MapPin } from 'lucide-react';
import { PROVINSI_LIST, unduhBerkas } from '../../utils/pciHelper';
import { jawaSeriesKeCSV } from '../../utils/dataLoader';
import { TAHUN_AWAL, TAHUN_AKHIR } from '../../data/ensoYears';

// Pencarian cepat: nama provinsi → peta terfokus; angka tahun → tahun aktif global
export default function TopBar({ year, setYear, go, data, showToast, onMenu }) {
  const [q, setQ] = useState('');
  const [terbuka, setTerbuka] = useState(false);
  const inputRef = useRef(null);

  const saran = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const hasil = [];
    PROVINSI_LIST.forEach((p) => {
      if (p.toLowerCase().includes(t)) hasil.push({ tipe: 'provinsi', label: p });
    });
    const angka = parseInt(t, 10);
    if (!Number.isNaN(angka)) {
      for (let y = TAHUN_AWAL; y <= TAHUN_AKHIR; y++) {
        if (String(y).startsWith(String(angka))) hasil.push({ tipe: 'tahun', label: String(y) });
        if (hasil.length > 14) break;
      }
    }
    return hasil.slice(0, 8);
  }, [q]);

  function pilih(item) {
    if (item.tipe === 'provinsi') {
      go('peta', { province: item.label });
      showToast(`Peta terfokus ke ${item.label}`);
    } else {
      const y = Number(item.label);
      setYear(y);
      showToast(`Tahun aktif global: ${y}`);
    }
    setQ('');
    setTerbuka(false);
    inputRef.current?.blur();
  }

  function submit(e) {
    e.preventDefault();
    if (saran.length) return pilih(saran[0]);
    const t = q.trim().toLowerCase();
    const prov = PROVINSI_LIST.find((p) => p.toLowerCase() === t);
    if (prov) return pilih({ tipe: 'provinsi', label: prov });
    const y = parseInt(t, 10);
    if (y >= TAHUN_AWAL && y <= TAHUN_AKHIR) return pilih({ tipe: 'tahun', label: String(y) });
    showToast('Tidak ditemukan — coba nama provinsi atau tahun 1981–2025');
  }

  function unduhCSV() {
    unduhBerkas('pci_pulau_jawa_timeseries.csv', jawaSeriesKeCSV(data.jawaSeries));
    showToast('CSV deret waktu Pulau Jawa diunduh');
  }

  return (
    <header className="sticky top-0 z-[850] border-b border-ocean/25 bg-abyss/80 px-4 py-3 backdrop-blur-xl md:px-7">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          className="rounded-xl border border-ocean/40 bg-navy/60 p-2 text-ice lg:hidden"
          aria-label="Buka menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Kapsul pencarian cepat */}
        <form onSubmit={submit} className="relative max-w-xl flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setTerbuka(true);
            }}
            onFocus={() => setTerbuka(true)}
            onBlur={() => setTimeout(() => setTerbuka(false), 150)}
            className="input-capsule"
            placeholder="Cari provinsi (mis. Jawa Timur) atau lompat ke tahun (1981–2025)…"
            aria-label="Pencarian cepat provinsi atau tahun"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-ice text-abyss shadow-glow-sm transition-transform hover:scale-105 active:scale-95"
          >
            <Search className="h-4 w-4" strokeWidth={2.5} />
          </button>

          {terbuka && saran.length > 0 && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-ocean/50 bg-navy/95 shadow-card backdrop-blur-xl">
              {saran.map((s, i) => (
                <button
                  key={`${s.tipe}-${s.label}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pilih(s)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-ice transition-colors hover:bg-ocean/30 ${
                    i > 0 ? 'border-t border-ocean/20' : ''
                  }`}
                >
                  {s.tipe === 'provinsi' ? (
                    <MapPin className="h-4 w-4 text-steel" />
                  ) : (
                    <CalendarRange className="h-4 w-4 text-steel" />
                  )}
                  <span className={s.tipe === 'tahun' ? 'font-mono' : ''}>{s.label}</span>
                  <span className="ml-auto text-[10px] uppercase tracking-wider text-sky/60">
                    {s.tipe === 'provinsi' ? 'Buka di Peta' : 'Set Tahun Aktif'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </form>

        <div className="ml-auto flex items-center gap-2.5">
          {/* Lencana tahun aktif global */}
          <div className="hidden items-center gap-2 rounded-full border border-ice/30 bg-navy/70 px-4 py-2 shadow-glow-sm sm:flex">
            <span className="h-2 w-2 animate-pulse-soft rounded-full bg-ice" />
            <span className="text-xs text-sky">Tahun:</span>
            <span className="font-mono text-sm font-semibold text-ice">{year}</span>
          </div>
          <button
            onClick={unduhCSV}
            className="btn-ghost !px-3.5 !py-2 text-xs"
            title="Unduh deret waktu PCI Pulau Jawa (.csv)"
          >
            <Download className="h-4 w-4" />
            <span className="hidden md:inline">Unduh CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}