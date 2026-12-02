import { Compass, Map, Activity, FlaskConical, Users, CloudRain, X } from 'lucide-react';

const MENU = [
  { id: 'beranda', label: 'Beranda', icon: Compass },
  { id: 'peta', label: 'Peta Interaktif', icon: Map },
  { id: 'temporal', label: 'Analisis Temporal', icon: Activity },
  { id: 'metodologi', label: 'Metodologi & Simulasi', icon: FlaskConical },
  { id: 'implikasi', label: 'Implikasi & Tim', icon: Users },
];

export default function Sidebar({ page, go, open, onClose }) {
  return (
    <>
      {/* Scrim drawer mobile */}
      {open && (
        <div
          className="fixed inset-0 z-[900] bg-abyss/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-[950] flex w-[240px] flex-col border-r border-ocean/30 bg-abyss/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Identitas proyek */}
        <div className="flex items-start justify-between px-5 pb-5 pt-6">
          <button onClick={() => go('beranda')} className="group flex items-center gap-3 text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ocean/50 bg-gradient-to-br from-navy to-abyss shadow-glow-sm transition-shadow group-hover:shadow-glow">
              <CloudRain className="h-5 w-5 text-ice" strokeWidth={1.6} />
            </div>
            <div>
              <p className="font-display text-lg font-semibold leading-none text-ice">JAVA-PCI</p>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-sky">
                Climate Observatory
              </p>
            </div>
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-sky hover:bg-navy hover:text-ice lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-5 h-px bg-gradient-to-r from-transparent via-ocean/60 to-transparent" />

        {/* Navigasi pill */}
        <nav className="mt-5 flex-1 space-y-1.5 px-4">
          {MENU.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={`pill-nav ${page === id ? 'pill-nav-active' : ''}`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 ${page === id ? 'text-ice' : 'text-steel'}`}
                strokeWidth={1.8}
              />
              <span className="truncate">{label}</span>
              {page === id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-ice shadow-glow-sm" />}
            </button>
          ))}
        </nav>

        {/* Kutipan klimatologi + siluet pegunungan Jawa */}
        <div className="px-5 pb-6">
          <svg viewBox="0 0 200 46" className="mb-3 w-full opacity-80" aria-hidden="true">
            <path
              d="M0 40 L18 30 L30 36 L48 18 L60 28 L78 10 L92 26 L108 16 L126 32 L142 22 L160 34 L178 26 L200 38"
              fill="none"
              stroke="#5b86b6"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M0 44 L26 38 L52 42 L84 34 L116 41 L150 36 L182 42 L200 40"
              fill="none"
              stroke="#3f6593"
              strokeWidth="1"
              strokeLinejoin="round"
              opacity="0.7"
            />
            <circle cx="78" cy="10" r="1.8" fill="#c0e6fd" />
            <circle cx="48" cy="18" r="1.3" fill="#80aad3" />
          </svg>
          <p className="font-display text-[13px] italic leading-relaxed text-sky">
            “Memahami ritme hujan, menjaga ketahanan Pulau Jawa.”
          </p>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-steel">
            CHIRPS · GEE · 1981–2025
          </p>
        </div>
      </aside>
    </>
  );
}