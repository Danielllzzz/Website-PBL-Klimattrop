import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import InteractiveMap from '../components/map/InteractiveMap';
import MapControlPanel from '../components/map/MapControlPanel';
import PciLegend from '../components/map/PciLegend';
import CompareMapModal from '../components/map/CompareMapModal';
import { TAHUN_AWAL, TAHUN_AKHIR } from '../data/ensoYears';

export default function PetaPage({
  data, year, setYear, jawaByYear, provByYear, focusProvince, setFocusProvince, showToast,
}) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [opacity, setOpacity] = useState(80);
  const [provinsi, setProvinsi] = useState(focusProvince || null);
  const [panelTerbuka, setPanelTerbuka] = useState(true);
  const [bandingkan, setBandingkan] = useState(false);
  const [seluruhJawaKey, setSeluruhJawaKey] = useState(0);
  const [sorotKategori, setSorotKategori] = useState(null);
  const [statusRaster, setStatusRaster] = useState('memuat');

  // Animasi tahun demi tahun (loop 1981→2025), kecepatan 0.5x/1x/2x
  useEffect(() => {
    if (!playing) return undefined;
    const interval = setInterval(() => {
      setYear((y) => (y >= TAHUN_AKHIR ? TAHUN_AWAL : y + 1));
    }, 900 / speed);
    return () => clearInterval(interval);
  }, [playing, speed, setYear]);

  // Fokus awal dari navigasi (strip provinsi / pencarian)
  useEffect(() => {
    if (focusProvince) setProvinsi(focusProvince);
  }, [focusProvince]);

  function pilihProvinsi(p) {
    setProvinsi(p);
    if (p) {
      setFocusProvince(p);
    } else {
      setFocusProvince(null);
      setSeluruhJawaKey((k) => k + 1);
    }
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      <header className="mb-4 animate-fade-up">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-steel">
          Modul 02 · WebGIS
        </p>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="section-title mt-1">Peta Interaktif PCI</h1>
          <p className="text-xs text-sky">
            Choropleth 6 provinsi · tahun <span className="font-mono text-ice">{year}</span> ·
            basemap CartoDB Dark Matter (fallback Esri Dark Gray)
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Kanvas peta ±72–75% lebar */}
        <div className="relative h-[480px] overflow-hidden rounded-2xl border border-ocean/40 shadow-card lg:h-[calc(100vh-230px)] lg:min-h-[520px] lg:flex-1">
          <InteractiveMap
            geojson={data.geojson}
            year={year}
            rowsProv={provByYear[year] || {}}
            opacity={opacity}
            focusProvince={focusProvince}
            onHandled={() => setFocusProvince(null)}
            seluruhJawaKey={seluruhJawaKey}
            sorotKategori={sorotKategori}
            onRasterStatus={setStatusRaster}
          />
          <PciLegend year={year} onHoverKategori={setSorotKategori} />
          <div className="pointer-events-none absolute right-3 top-3 z-[800] flex items-center gap-2 rounded-full border border-ocean/50 bg-abyss/90 px-3.5 py-1.5 font-mono text-[11px] text-ice backdrop-blur-md">
            {statusRaster === 'memuat' && (
              <>
                <span className="h-2 w-2 animate-pulse-soft rounded-full bg-sky" />
                <span className="text-sky">Memuat raster…</span>
              </>
            )}
            {statusRaster === 'siap' && (
              <>
                <span className="h-2 w-2 rounded-full bg-[#1a9850]" />
                <span>GeoTIFF GEE · <span className="text-sky">{year}</span></span>
              </>
            )}
            {statusRaster === 'gagal' && <span>Choropleth · {year}</span>}
          </div>
        </div>

        <MapControlPanel
          year={year}
          setYear={setYear}
          playing={playing}
          setPlaying={setPlaying}
          speed={speed}
          setSpeed={setSpeed}
          opacity={opacity}
          setOpacity={setOpacity}
          provinsi={provinsi}
          setProvinsi={pilihProvinsi}
          onBandingkan={() => setBandingkan(true)}
          jawaRow={jawaByYear[year]}
          terbuka={panelTerbuka}
          setTerbuka={setPanelTerbuka}
        />
      </div>

      <p className="mt-3 flex items-center gap-2 text-[11px] text-steel">
        <Info className="h-3.5 w-3.5 shrink-0" />
        Arahkan kursor / klik poligon untuk inspektor (mean, min, max, σ, kategori). Warna poligon
        mengikuti 4 kelas GEE; overlay raster PNG/GeoTIFF hasil GEE dapat ditambahkan pada
        InteractiveMap bila tersedia.
      </p>

      {bandingkan && (
        <CompareMapModal
          data={data}
          provByYear={provByYear}
          jawaByYear={jawaByYear}
          onClose={() => setBandingkan(false)}
        />
      )}
    </div>
  );
}