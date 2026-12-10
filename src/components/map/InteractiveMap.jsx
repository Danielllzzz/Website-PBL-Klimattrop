import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Pane, useMap } from 'react-leaflet';
import L from 'leaflet';
import { kategoriPCI, fmtPCI } from '../../utils/pciHelper';
import { statusEnso } from '../../data/ensoYears';
import { muatRasterPCI, praMuatRasterPCI, nilaiRasterPada } from '../../utils/rasterLoader';

const JAWA_BOUNDS = L.latLngBounds([[-8.9, 104.9], [-5.6, 114.9]]);

// Basemap utama: CartoDB Dark Matter (sesuai PRD). Sejak 2025 raster CARTO tanpa API key
// menyajikan watermark "API KEY REQUIRED"; probe piksel mendeteksinya lalu beralih otomatis
// ke Esri World Dark Gray (bebas key, nuansa gelap setara) agar peta tetap layak pakai.
const URL_CARTO = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const URL_ESRI =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ATRIBUSI_CARTO =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a> · CHIRPS/GEE';
const ATRIBUSI_ESRI =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; Esri — Dark Gray Canvas · CHIRPS/GEE';

// HTML tooltip inspektor provinsi (nama, tahun, mean/min/max, lencana kategori)
function buatTooltipHTML(provinsi, year, row) {
  const kat = kategoriPCI(row?.pci_mean);
  const enso = statusEnso(year);
  return `
    <div style="min-width:190px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <strong style="font-size:13px;color:#c0e6fd">${provinsi}</strong>
        <span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#80aad3">${year}</span>
      </div>
      <div style="margin-top:6px;display:flex;align-items:baseline;gap:6px">
        <span style="font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:600;color:#c0e6fd">${fmtPCI(row?.pci_mean)}</span>
        <span style="font-size:10px;color:#5b86b6">PCI mean</span>
      </div>
      <div style="margin-top:4px;font-family:'JetBrains Mono',monospace;font-size:10px;color:#80aad3">
        min ${fmtPCI(row?.pci_min)} · max ${fmtPCI(row?.pci_max)} · σ ${fmtPCI(row?.pci_std)}
      </div>
      <div style="margin-top:7px;display:flex;gap:6px;align-items:center">
        ${kat ? `<span style="background:${kat.color};color:#000f22;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px">${kat.label}</span>` : ''}
        <span style="font-size:10px;color:#5b86b6">${enso}</span>
      </div>
    </div>`;
}

// HTML popup nilai piksel raster (klik peta)
function buatPopupPikselHTML(tahun, nilai) {
  const kat = kategoriPCI(nilai);
  return `
    <div style="min-width:170px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <strong style="font-size:12px;color:#c0e6fd">PCI Piksel</strong>
        <span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#80aad3">${tahun}</span>
      </div>
      <div style="margin-top:5px;font-family:'JetBrains Mono',monospace;font-size:24px;font-weight:600;color:#c0e6fd">${fmtPCI(nilai)}</div>
      <div style="margin-top:6px">
        ${kat ? `<span style="background:${kat.color};color:#000f22;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px">${kat.label}</span>` : ''}
      </div>
      <div style="margin-top:6px;font-size:9px;color:#5b86b6">CHIRPS ±0,05° · raster tahunan GEE</div>
    </div>`;
}

// Blok baris nilai piksel untuk disisipkan ke popup provinsi saat raster aktif
function barisPikselHTML(raster, nilai) {
  if (raster == null || nilai == null) return '';
  const kat = kategoriPCI(nilai);
  return `
    <div style="margin-top:9px;padding-top:8px;border-top:1px solid rgba(63,101,147,0.35)">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <strong style="font-size:11px;color:#c0e6fd">PCI Piksel Di Sini</strong>
        <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#5b86b6">raster ${raster.year}</span>
      </div>
      <div style="margin-top:3px;display:flex;align-items:center;gap:8px">
        <span style="font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:600;color:#c0e6fd">${fmtPCI(nilai)}</span>
        ${kat ? `<span style="background:${kat.color};color:#000f22;font-size:9px;font-weight:700;padding:2px 7px;border-radius:999px">${kat.label}</span>` : ''}
      </div>
    </div>`;
}

// Terbang ke provinsi terpilih / kembali ke seluruh Jawa
function FocusController({ focusProvince, geojsonRef, onHandled, seluruhJawaKey }) {
  const map = useMap();
  useEffect(() => {
    if (!focusProvince) return;
    let target = null;
    geojsonRef.current?.eachLayer((l) => {
      if (l.feature?.properties?.provinsi === focusProvince) target = l;
    });
    if (target) {
      map.flyToBounds(target.getBounds(), { padding: [50, 50], duration: 1.1, maxZoom: 9 });
    }
    onHandled?.();
  }, [focusProvince, map, geojsonRef, onHandled]);

  useEffect(() => {
    if (seluruhJawaKey > 0) map.flyToBounds(JAWA_BOUNDS, { padding: [16, 16], duration: 1.1 });
  }, [seluruhJawaKey, map]);
  return null;
}

// Perbaikan ukuran kanvas setelah layout settles / resize jendela / perubahan layout responsif
function SizeFix() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 250);
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(map.getContainer());
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [map]);
  return null;
}

// Sinkronisasi gerakan dua peta pada mode bandingkan
function SyncHandler({ pasanganRef, benderaRef }) {
  const map = useMap();
  useEffect(() => {
    function gerak() {
      const lain = pasanganRef.current;
      if (!lain || benderaRef.current) return;
      benderaRef.current = true;
      lain.setView(map.getCenter(), map.getZoom(), { animate: false });
      benderaRef.current = false;
    }
    map.on('move', gerak);
    return () => map.off('move', gerak);
  }, [map, pasanganRef, benderaRef]);
  return null;
}

// Overlay raster GeoTIFF PCI tahun aktif (imageOverlay diganti per tahun)
function RasterOverlay({ tahun, opacity, onRaster, onStatus }) {
  const map = useMap();
  const overlayRef = useRef(null);

  useEffect(() => {
    let batal = false;
    onStatus?.('memuat');
    muatRasterPCI(tahun)
      .then((r) => {
        if (batal) return;
        if (overlayRef.current) map.removeLayer(overlayRef.current);
        overlayRef.current = L.imageOverlay(r.url, r.bounds, {
          opacity: opacity / 100,
          className: 'raster-pci',
          interactive: false,
        }).addTo(map);
        onRaster?.(r);
        onStatus?.('siap');
      })
      .catch(() => {
        if (!batal) onStatus?.('gagal');
      });
    return () => {
      batal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tahun, map]);

  useEffect(() => {
    overlayRef.current?.setOpacity(opacity / 100);
  }, [opacity]);

  return null;
}

// Klik peta → popup nilai PCI piksel raster terdekat
function InspektorPiksel({ rasterRef }) {
  const map = useMap();
  useEffect(() => {
    function klik(e) {
      const raster = rasterRef.current;
      const v = nilaiRasterPada(raster, e.latlng.lat, e.latlng.lng);
      if (v == null) return;
      L.popup({ className: 'pci-popup', closeButton: true })
        .setLatLng(e.latlng)
        .setContent(buatPopupPikselHTML(raster.year, v))
        .openOn(map);
    }
    map.on('click', klik);
    return () => map.off('click', klik);
  }, [map, rasterRef]);
  return null;
}

export default function InteractiveMap({
  geojson,
  year,
  rowsProv,          // { namaProvinsi: barisStatistik } untuk tahun aktif
  opacity = 80,
  focusProvince = null,
  onHandled,
  seluruhJawaKey = 0,
  pasanganRef,       // untuk sync mode bandingkan (opsional)
  benderaRef,
  mapRef,
  className = '',
  sorotKategori = null, // hover legenda → sorot kelas tertentu
  onRasterStatus,        // 'memuat' | 'siap' | 'gagal'
}) {
  const geojsonRef = useRef(null);
  const rasterRef = useRef(null);
  const [adaRaster, setAdaRaster] = useState(false);

  // Nilai tahun/statistik terbaru untuk dibaca handler klik fitur (onEachFeature dibuat sekali)
  const yearRef = useRef(year);
  const rowsProvRef = useRef(rowsProv);
  yearRef.current = year;
  rowsProvRef.current = rowsProv;

  // Probe satu tile CARTO: bila watermark teks terang terdeteksi / gagal dimuat, pakai Esri
  const [pakaiEsri, setPakaiEsri] = useState(false);
  useEffect(() => {
    let hidup = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!hidup) return;
      try {
        const cv = document.createElement('canvas');
        cv.width = img.naturalWidth || 256;
        cv.height = img.naturalHeight || 256;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let terang = 0;
        for (let i = 0; i < d.length; i += 4) {
          if ((d[i] + d[i + 1] + d[i + 2]) / 3 > 150) terang++;
        }
        // Watermark "API KEY REQUIRED" ≈ 0.8% piksel terang; tile Dark Matter asli ≈ 0
        if (terang / (cv.width * cv.height) > 0.003) setPakaiEsri(true);
      } catch {
        setPakaiEsri(true);
      }
    };
    img.onerror = () => hidup && setPakaiEsri(true);
    img.src = 'https://a.basemaps.cartocdn.com/dark_all/9/416/266.png';
    return () => {
      hidup = false;
    };
  }, []);

  // Pra-muat raster tahun tetangga agar animasi slider mulus
  useEffect(() => {
    praMuatRasterPCI(Math.max(1981, year - 1));
    praMuatRasterPCI(Math.min(2025, year + 1));
  }, [year]);

  const styleFn = useCallback(
    (feature) => {
      const row = rowsProv?.[feature.properties.provinsi];
      const kat = kategoriPCI(row?.pci_mean);
      const dasar = {
        fillColor: kat ? kat.color : '#3f6593',
        fillOpacity: 0,
        color: '#000f22',
        weight: 1.4,
        opacity: 0.9,
        stroke: true,
      };
      if (adaRaster) {
        // Mode raster: tanpa garis batas provinsi — hanya isi saat sorot/hover
        dasar.stroke = false;
        dasar.opacity = 0;
      } else {
        // Tanpa raster → choropleth 4 kelas (fallback)
        dasar.fillOpacity = (opacity / 100) * 0.85;
        dasar.color = '#000f22';
        dasar.weight = 1.5;
      }
      if (sorotKategori) {
        const cocok = kat?.label === sorotKategori;
        dasar.fillOpacity = cocok ? (adaRaster ? 0.32 : 0.9) : (adaRaster ? 0 : 0.06);
        if (!adaRaster) dasar.opacity = cocok ? 0.95 : 0.3;
      }
      return dasar;
    },
    [rowsProv, opacity, adaRaster, sorotKategori]
  );
  const styleFnRef = useRef(styleFn);
  styleFnRef.current = styleFn;

  // Perbarui warna & tooltip secara imperatif saat tahun/opacity berganti (mulus, tanpa remount)
  useEffect(() => {
    const layer = geojsonRef.current;
    if (!layer) return;
    layer.eachLayer((l) => {
      const prov = l.feature?.properties?.provinsi;
      l.setStyle(styleFn(l.feature));
      l.setTooltipContent(buatTooltipHTML(prov, year, rowsProv?.[prov]));
      l.setPopupContent(buatTooltipHTML(prov, year, rowsProv?.[prov]));
    });
  }, [styleFn, year, rowsProv]);

  const onEachFeature = useCallback((feature, layer) => {
    const prov = feature.properties.provinsi;
    layer.bindTooltip(buatTooltipHTML(prov, year, rowsProv?.[prov]), {
      sticky: true,
      className: 'pci-tooltip',
      direction: 'top',
      opacity: 1,
    });
    layer.bindPopup(buatTooltipHTML(prov, year, rowsProv?.[prov]), { className: 'pci-popup' });
    layer.on({
      mouseover: (e) => {
        const dasar = styleFnRef.current(feature);
        e.target.setStyle({
          ...dasar,
          weight: 2.5,
          color: '#c0e6fd',
          fillOpacity: Math.max(dasar.fillOpacity, adaRaster ? 0.18 : Math.min(0.95, dasar.fillOpacity + 0.12)),
        });
        e.target.bringToFront();
      },
      mouseout: (e) => e.target.setStyle(styleFnRef.current(feature)),
      // Klik poligon provinsi: popup provinsi dibuka oleh bindPopup; sisipkan
      // nilai piksel raster pada titik klik agar inspektor tetap berfungsi di daratan
      click: (e) => {
        const r = rasterRef.current;
        if (!r) return;
        const v = nilaiRasterPada(r, e.latlng.lat, e.latlng.lng);
        e.target.setPopupContent(
          buatTooltipHTML(prov, yearRef.current, rowsProvRef.current?.[prov]) +
            barisPikselHTML(r, v)
        );
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kunciGeojson = useMemo(() => JSON.stringify(geojson.features.length) + (geojson.features[0]?.properties?.provinsi || ''), [geojson]);

  return (
    <MapContainer
      ref={mapRef}
      bounds={JAWA_BOUNDS}
      boundsOptions={{ padding: [16, 16] }}
      className={`h-full w-full ${className}`}
      zoomControl={true}
      attributionControl={true}
      scrollWheelZoom={true}
    >
      <TileLayer
        key={pakaiEsri ? 'esri' : 'carto'}
        url={pakaiEsri ? URL_ESRI : URL_CARTO}
        attribution={pakaiEsri ? ATRIBUSI_ESRI : ATRIBUSI_CARTO}
        className="basemap-blue-tint"
        subdomains={pakaiEsri ? '' : 'abcd'}
        detectRetina={!pakaiEsri}
        maxZoom={pakaiEsri ? 16 : 19}
      />
      {/* Pane batas di atas overlay raster (400) agar garis provinsi tetap terlihat */}
      <Pane name="batas-provinsi" style={{ zIndex: 450 }} />
      <GeoJSON
        key={kunciGeojson}
        ref={geojsonRef}
        data={geojson}
        style={styleFn}
        onEachFeature={onEachFeature}
        pane="batas-provinsi"
      />
      <RasterOverlay
        tahun={year}
        opacity={opacity}
        onRaster={(r) => {
          rasterRef.current = r;
          setAdaRaster(true);
        }}
        onStatus={onRasterStatus}
      />
      <InspektorPiksel rasterRef={rasterRef} />
      <FocusController
        focusProvince={focusProvince}
        geojsonRef={geojsonRef}
        onHandled={onHandled}
        seluruhJawaKey={seluruhJawaKey}
      />
      <SizeFix />
      {pasanganRef && benderaRef && <SyncHandler pasanganRef={pasanganRef} benderaRef={benderaRef} />}
    </MapContainer>
  );
}
