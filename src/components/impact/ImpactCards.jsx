import { Wheat, Dam, Siren } from 'lucide-react';

const DAMPAK = [
  {
    icon: Wheat,
    judul: 'Pertanian & Kalender Tanam',
    ringkas: 'Konsentrasi hujan tinggi menggeser masa tanam padi.',
    isi: 'PCI yang meningkat berarti musim hujan memendek namun lebih intens. Petani di Jawa Timur dan DI Yogyakarta perlu menyesuaikan kalender tanam (mundur/maju mengikuti onset monsun), memilih varietas tahan kekeringan untuk musim kemarau panjang, dan mengatur irigasi tambahan pada fase kritis pengisian bulir.',
    poin: ['Pergeseran onset & akhir musim tanam', 'Varietas padi tahan kekeringan', 'Kalender tanam adaptif berbasis prakiraan musim'],
    contoh: '1982 · 2015 · 2023 — puso & mundur tanam saat El Niño',
  },
  {
    icon: Dam,
    judul: 'Pengelolaan Sumber Daya Air & Waduk',
    ringkas: 'Hujan menumpuk singkat menantang tampungan waduk.',
    isi: 'Waduk besar Jawa — Jatiluhur, Cirata, Saguling, Wonogiri, dan Sutami — harus menampung inflow besar dalam jendela waktu singkat saat puncak monsun, lalu menjaga cadangan sepanjang kemarau yang lebih panjang. Kurva aturan waduk (rule curve) perlu diperbarui mengikuti perubahan konsentrasi hujan 45 tahun terakhir.',
    poin: ['Rule curve adaptif terhadap PCI', 'Antisipasi inflow ekstrem singkat', 'Cadangan air kemarau lebih panjang'],
    contoh: '1997 · 2019 · 2023 — inflow waduk menyusut saat kemarau panjang',
  },
  {
    icon: Siren,
    judul: 'Mitigasi Bencana Hidrometeorologi',
    ringkas: 'Risiko ganda: banjir saat puncak, kekeringan saat kemarau.',
    isi: 'Kelas Tidak Teratur hingga Sangat Tidak Teratur (PCI > 15) pada tahun El Niño kuat menandakan risiko ganda: banjir dan longsor saat hujan intensif terkonsentrasi, disusul kekeringan meteorologis berkepanjangan. Sistem peringatan dini dan kesiapsiagaan daerah aliran sungai (DAS) kritis harus mengantisipasi kedua ekstrem dalam satu tahun yang sama.',
    poin: ['Peringatan dini banjir & longsor', 'Kekeringan meteorologis pasca-monsun', 'Kesiapsiagaan DAS kritis Jawa'],
    contoh: 'Banjir 2007 · 2020 · 2025; kekeringan 1982 · 2019',
  },
];

export default function ImpactCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {DAMPAK.map(({ icon: Icon, judul, ringkas, isi, poin, contoh }, i) => (
        <article
          key={judul}
          className="glass-card group relative flex flex-col overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
          style={{ animationDelay: `${i * 0.08}s` }}
        >
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-ocean/20 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-ocean/50 bg-gradient-to-br from-navy to-abyss shadow-glow-sm">
            <Icon className="h-5 w-5 text-ice" strokeWidth={1.6} />
          </div>
          <h3 className="relative mt-4 font-display text-lg font-semibold text-ice">{judul}</h3>
          <p className="relative mt-1 text-xs font-semibold text-sky">{ringkas}</p>
          <p className="relative mt-3 flex-1 text-xs leading-relaxed text-sky/90">{isi}</p>
          <p className="relative mt-3 rounded-lg border border-ocean/25 bg-abyss/40 px-2.5 py-1.5 font-mono text-[10px] leading-snug text-sky">
            <span className="font-bold text-ice">Kejadian tercatat:</span> {contoh}
          </p>
          <ul className="relative mt-4 space-y-1.5 border-t border-ocean/25 pt-3">
            {poin.map((p) => (
              <li key={p} className="flex items-center gap-2 text-[11px] text-ice">
                <span className="h-1 w-1 rounded-full bg-ice shadow-glow-sm" /> {p}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}