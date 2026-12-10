import { useMemo } from 'react';
import { Lightbulb } from 'lucide-react';
import ImpactCards from '../components/impact/ImpactCards';
import DisasterLinkSection from '../components/impact/DisasterLinkSection';
import TeamProfileSection from '../components/impact/TeamProfileSection';
import { fmtPCI } from '../utils/pciHelper';
import { EL_NINO_YEARS, LA_NINA_YEARS } from '../data/ensoYears';

export default function ImplikasiPage({ data, jawaStats45, summaryByProv, setYear, go }) {
  // Ringkasan temuan utama — dihitung langsung dari dataset aktif (mudah diedit)
  const temuan = useMemo(() => {
    const rows = data.jawaSeries;
    const rata = (arr) => (arr.length ? arr.reduce((a, r) => a + r.pci_mean, 0) / arr.length : null);
    const elNino = rata(rows.filter((r) => EL_NINO_YEARS.includes(r.year)));
    const laNina = rata(rows.filter((r) => LA_NINA_YEARS.includes(r.year)));
    const netral = rata(rows.filter((r) => !EL_NINO_YEARS.includes(r.year) && !LA_NINA_YEARS.includes(r.year)));
    const barat = summaryByProv['Banten']?.pci_mean_45th;
    const timur = summaryByProv['Jawa Timur']?.pci_mean_45th;
    return [
      {
        judul: 'Gradien barat–timur konsisten',
        isi: `Rata-rata PCI 45 tahun meningkat dari Banten (${fmtPCI(barat)}) menuju Jawa Timur (${fmtPCI(timur)}) — selisih ${fmtPCI((timur ?? 0) - (barat ?? 0))} poin. Jawa bagian timur hidup dengan musim yang jauh lebih kontras.`,
      },
      {
        judul: 'ENSO adalah pengendali utama',
        isi: `Pada tahun El Niño, rata-rata PCI Pulau Jawa melonjak ke ${fmtPCI(elNino)} vs ${fmtPCI(netral)} pada tahun netral; La Niña menekannya ke ${fmtPCI(laNina)}. Anomali iklim Samudra Pasifik terasa langsung pada ritme hujan Jawa.`,
      },
      {
        judul: 'Tren jangka panjang landai',
        isi: `Konsentrasi hujan berubah perlahan sepanjang 1981–2025 (Δ total ${jawaStats45 ? (jawaStats45.slope * 45).toFixed(2) : '—'} poin, arah ${jawaStats45?.slope >= 0 ? 'meningkat' : 'menurun'}). Perubahan kecil pada rata-rata dapat berarti pergeseran besar pada frekuensi tahun ekstrem.`,
      },
      {
        judul: 'Tahun ekstrem menuntut kesiapsiagaan ganda',
        isi: `Puncak konsentrasi terjadi pada ${jawaStats45?.maxRow?.year} (PCI ${fmtPCI(jawaStats45?.maxRow?.pci_mean)}). Tahun-tahun seperti ini menuntut mitigasi banjir saat puncak monsun sekaligus cadangan air untuk kemarau panjang sesudahnya.`,
      },
    ];
  }, [data, jawaStats45, summaryByProv]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      <header className="animate-fade-up">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-steel">
          Modul 05 · Dampak & Kontributor
        </p>
        <h1 className="section-title mt-1">Implikasi & Profil Tim</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sky">
          Apa arti 45 tahun data konsentrasi hujan bagi pertanian, air, dan keselamatan warga Jawa —
          dan siapa yang menyusun kajian ini.
        </p>
      </header>

      <section className="animate-fade-up" style={{ animationDelay: '0.06s' }}>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-sky">
          3 Dampak Praktis di Pulau Jawa
        </h2>
        <ImpactCards />
      </section>

      <section className="animate-fade-up" style={{ animationDelay: '0.08s' }}>
        <DisasterLinkSection
          jawaSeries={data.jawaSeries}
          onLihatTahun={(y) => {
            setYear(y);
            go('peta');
          }}
        />
      </section>

      <section className="glass-card relative overflow-hidden p-6">
        <div className="absolute -left-16 -top-16 h-52 w-52 rounded-full bg-ocean/25 blur-3xl" />
        <div className="relative flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-ice" />
          <h2 className="text-sm font-bold text-ice">Ringkasan Temuan Utama 1981–2025</h2>
        </div>
        <div className="relative mt-4 grid gap-4 md:grid-cols-2">
          {temuan.map((t, i) => (
            <div key={t.judul} className="flex gap-3.5 rounded-xl border border-ocean/25 bg-abyss/40 p-4">
              <span className="font-display text-3xl font-semibold leading-none text-ocean">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-sm font-bold text-ice">{t.judul}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-sky">{t.isi}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <TeamProfileSection />
      </section>
    </div>
  );
}