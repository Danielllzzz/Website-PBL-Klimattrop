import { GraduationCap, ClipboardCheck, Users } from 'lucide-react';

// Anggota Kelompok 3 — PBL Analisis Spasial Kebumian
// Foto potret 3:4 hasil crop scripts/cropTeamPhotos.ps1 (wajah jelas, framing kepala–dada)
const ANGGOTA = [
  { nama: 'Liza Novianti', nim: 'G2401241009', foto: 'liza' },
  { nama: 'Nurul Wardah', nim: 'G2401241012', foto: 'nurul' },
  { nama: 'Ratu Salsabila N.', nim: 'G2401241036', foto: 'ratu' },
  { nama: 'Faizarantie Zahra C. W.', nim: 'G2401241037', foto: 'faizarantie' },
  { nama: 'Raffi Syafa Yudistira', nim: 'G2401241045', foto: 'rafi' },
  { nama: 'Daniel Destianto Nathan I.', nim: 'G2401241046', foto: 'daniel' },
  { nama: 'Ilham Nur Akbar', nim: 'G2401241051', foto: 'ilham' },
  { nama: 'Muhammad Hanif', nim: 'G2401241059', foto: 'hanif' },
  { nama: 'Debora Gadis Alexandria', nim: 'G2401241105', foto: 'debora' },
];

const DOSEN = [
  'Dr. Akhmad Faqih S.Si',
  'Dr. Drs. Bambang Dwi Dasanto M.Si.',
  'Dr. Givo Alsepan S.Si., M.Sc.',
];

const ASISTEN = ['Adwin Dzakaria Afdal'];

export default function TeamProfileSection() {
  return (
    <div className="glass-card overflow-hidden">
      <div className="border-b border-ocean/30 bg-abyss/40 px-5 py-4">
        <h3 className="text-sm font-bold text-ice">Profil Tim PBL · Kelompok 3</h3>
        <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
          mata kuliah analisis spasial kebumian · program studi meteorologi
        </p>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {ANGGOTA.map((a) => (
          <div
            key={a.nim}
            className="group rounded-xl border border-ocean/30 bg-abyss/40 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-ice/40 hover:shadow-glow-sm"
          >
            {/* Foto lingkaran: crop tengah agar wajah + bahu tetap terlihat jelas */}
            <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-2 border-ocean/60 bg-gradient-to-br from-navy to-ocean/40 shadow-glow-sm transition-shadow group-hover:shadow-glow">
              <img
                src={`assets/tim/${a.foto}.jpg`}
                alt={`Foto ${a.nama}`}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="mt-3 text-sm font-bold text-ice">{a.nama}</p>
            <p className="mt-0.5 font-mono text-[11px] text-steel">{a.nim}</p>
            <p className="mt-2 rounded-full border border-ocean/30 bg-navy/50 px-2.5 py-1 text-[10px] font-medium text-sky">
              Anggota Kelompok 3
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-ocean/25 px-5 py-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-ice" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky">Dosen Pengampu</p>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {DOSEN.map((d) => (
            <div
              key={d}
              className="flex items-center gap-3 rounded-xl border border-ocean/25 bg-abyss/40 px-4 py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean/50 bg-gradient-to-br from-navy to-ocean/40">
                <GraduationCap className="h-4 w-4 text-ice" />
              </span>
              <p className="text-xs font-semibold leading-snug text-ice">{d}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-ice" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky">Asisten Praktikum</p>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {ASISTEN.map((a) => (
            <div
              key={a}
              className="flex items-center gap-3 rounded-xl border border-ocean/25 bg-abyss/40 px-4 py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ocean/50 bg-gradient-to-br from-navy to-ocean/40">
                <Users className="h-4 w-4 text-ice" />
              </span>
              <p className="text-xs font-semibold leading-snug text-ice">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}