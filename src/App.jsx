import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import BerandaPage from './pages/BerandaPage';
import PetaPage from './pages/PetaPage';
import TemporalPage from './pages/TemporalPage';
import MetodologiPage from './pages/MetodologiPage';
import ImplikasiPage from './pages/ImplikasiPage';
import { loadAllData } from './utils/dataLoader';
import { TAHUN_DEFAULT } from './data/ensoYears';
import { CloudRain } from 'lucide-react';

export default function App() {
  // ---------- State global (terhubung lintas halaman) ----------
  const [page, setPage] = useState('beranda');
  const [year, setYear] = useState(TAHUN_DEFAULT);
  const [focusProvince, setFocusProvince] = useState(null);
  const [data, setData] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Muat data GEE asli bila ada; fallback otomatis bila belum tersedia
  useEffect(() => {
    let hidup = true;
    loadAllData().then((d) => {
      if (hidup) setData(d);
    });
    return () => {
      hidup = false;
    };
  }, []);

  const showToast = useCallback((pesan) => {
    setToast(pesan);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Navigasi antar halaman + opsi fokus provinsi / tahun tertentu
  const go = useCallback((tujuan, opts = {}) => {
    if (opts.year != null) setYear(opts.year);
    setFocusProvince(opts.province ?? null);
    setPage(tujuan);
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, []);

  // ---------- Agregasi turunan (useMemo agar slider tahun mulus) ----------
  const jawaByYear = useMemo(() => {
    const m = {};
    (data?.jawaSeries || []).forEach((r) => (m[r.year] = r));
    return m;
  }, [data]);

  const provByYear = useMemo(() => {
    const m = {};
    (data?.provSeries || []).forEach((r) => {
      (m[r.year] ||= {})[r.provinsi] = r;
    });
    return m;
  }, [data]);

  const summaryByProv = useMemo(() => {
    const m = {};
    (data?.summary || []).forEach((r) => (m[r.provinsi] = r));
    return m;
  }, [data]);

  const jawaStats45 = useMemo(() => {
    const rows = data?.jawaSeries || [];
    if (!rows.length) return null;
    const mean = rows.reduce((a, r) => a + r.pci_mean, 0) / rows.length;
    const minRow = rows.reduce((a, r) => (r.pci_mean < a.pci_mean ? r : a), rows[0]);
    const maxRow = rows.reduce((a, r) => (r.pci_mean > a.pci_mean ? r : a), rows[0]);
    // Tren linear sederhana (least squares) 45 tahun
    const n = rows.length;
    const xm = rows.reduce((a, r) => a + r.year, 0) / n;
    const num = rows.reduce((a, r) => a + (r.year - xm) * (r.pci_mean - mean), 0);
    const den = rows.reduce((a, r) => a + (r.year - xm) ** 2, 0);
    const slope = den ? num / den : 0;
    return { mean, minRow, maxRow, slope };
  }, [data]);

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-abyss">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-ice/20" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-ocean/50 bg-navy/70 shadow-glow">
            <CloudRain className="h-7 w-7 text-ice" />
          </div>
        </div>
        <div className="text-center">
          <p className="font-display text-xl text-ice">JAVA-PCI · Climate Observatory</p>
          <p className="mt-1 font-mono text-xs text-sky">Memuat dataset PCI 1981–2025…</p>
        </div>
      </div>
    );
  }

  const konteks = {
    data, year, setYear, go, showToast,
    jawaByYear, provByYear, summaryByProv, jawaStats45,
    focusProvince, setFocusProvince,
  };

  return (
    <div className="relative min-h-screen bg-abyss">
      {/* Cahaya atmosfer latar global */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[480px] w-[720px] animate-drift-slow rounded-full bg-ocean/20 blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-[380px] w-[560px] animate-drift-slower rounded-full bg-navy/60 blur-[120px]" />
      </div>

      <Sidebar page={page} go={go} open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-[240px]">
        <TopBar
          year={year}
          setYear={setYear}
          go={go}
          data={data}
          showToast={showToast}
          onMenu={() => setNavOpen(true)}
        />
        <main className="flex-1 px-4 pb-14 pt-5 md:px-7">
          {page === 'beranda' && <BerandaPage {...konteks} />}
          {page === 'peta' && <PetaPage {...konteks} />}
          {page === 'temporal' && <TemporalPage {...konteks} />}
          {page === 'metodologi' && <MetodologiPage {...konteks} />}
          {page === 'implikasi' && <ImplikasiPage {...konteks} />}
        </main>
        <footer className="border-t border-ocean/25 px-7 py-4 text-center text-[11px] text-sky/70">
          JAVA-PCI · PBL Analisis Spasial Kebumian — CHIRPS Daily × Google Earth Engine ·
          PCI Oliver (1980) · Pulau Jawa 1981–2025
        </footer>
      </div>

      {/* Notifikasi aksi global */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[1200] animate-fade-up rounded-xl border border-ice/30 bg-navy/90 px-4 py-3 text-sm text-ice shadow-glow backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}