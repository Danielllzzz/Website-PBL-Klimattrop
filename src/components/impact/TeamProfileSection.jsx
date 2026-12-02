import { GraduationCap, UserRound } from 'lucide-react';

// Anggota Kelompok 3 — PBL Analisis Spasial Kebumian (peran spesifik bisa diisi kemudian)
const ANGGOTA = [
  { nama: 'Liza Novianti', nim: 'G2401241009', peran: 'Anggota Kelompok 3', inisial: 'LN' },
  { nama: 'Nurul Wardah', nim: 'G2401241012', peran: 'Anggota Kelompok 3', inisial: 'NW' },
  { nama: 'Ratu Salsabila N.', nim: 'G2401241036', peran: 'Anggota Kelompok 3', inisial: 'RS' },
  { nama: 'Faizarantie Zahra C. W.', nim: 'G2401241037', peran: 'Anggota Kelompok 3', inisial: 'FZ' },
  { nama: 'Raffi Syafa Yudistira', nim: 'G2401241045', peran: 'Anggota Kelompok 3', inisial: 'RY' },
  { nama: 'Daniel Destianto Nathan I.', nim: 'G2401241046', peran: 'Anggota Kelompok 3', inisial: 'DN' },
  { nama: 'Ilham Nur Akbar', nim: 'G2401241051', peran: 'Anggota Kelompok 3', inisial: 'IA' },
  { nama: 'Muhammad Hanif', nim: 'G2401241059', peran: 'Anggota Kelompok 3', inisial: 'MH' },
  { nama: 'Debora Gadis Alexandria', nim: 'G2401241105', peran: 'Anggota Kelompok 3', inisial: 'DG' },
];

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
            {/* Placeholder foto / inisial */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-ocean/60 bg-gradient-to-br from-navy to-ocean/40 font-display text-xl font-semibold text-ice shadow-glow-sm transition-shadow group-hover:shadow-glow">
              {a.inisial}
            </div>
            <p className="mt-3 text-sm font-bold text-ice">{a.nama}</p>
            <p className="mt-0.5 font-mono text-[11px] text-steel">{a.nim}</p>
            <p className="mt-2 rounded-full border border-ocean/30 bg-navy/50 px-2.5 py-1 text-[10px] font-medium text-sky">
              {a.peran}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 border-t border-ocean/25 px-5 py-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-ocean/25 bg-abyss/40 px-4 py-3">
          <UserRound className="h-5 w-5 shrink-0 text-steel" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-sky">Dosen Pembimbing</p>
            <p className="text-sm font-semibold text-ice">Nama Dosen Pembimbing, M.Si.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-ocean/25 bg-abyss/40 px-4 py-3">
          <GraduationCap className="h-5 w-5 shrink-0 text-steel" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-sky">Mata Kuliah / Program Studi</p>
            <p className="text-sm font-semibold text-ice">
              Analisis Spasial Kebumian · Meteorologi
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}