// Daftar tahun anomali ENSO kuat (sinkron dengan PRD Bagian 4 — Halaman 3)
export const EL_NINO_YEARS = [1982, 1983, 1987, 1991, 1997, 1998, 2015, 2016, 2023];
export const LA_NINA_YEARS = [1988, 1989, 1999, 2000, 2007, 2010, 2011, 2020, 2021, 2022];

// Subset "kuat" untuk pemberian anomali pada data simulasi fallback
export const EL_NINO_KUAT = [1982, 1997, 2015, 2023];
export const LA_NINA_KUAT = [1999, 2010, 2022];

export function statusEnso(year) {
  if (EL_NINO_YEARS.includes(year)) return 'El Niño';
  if (LA_NINA_YEARS.includes(year)) return 'La Niña';
  return 'Netral';
}

export const TAHUN_AWAL = 1981;
export const TAHUN_AKHIR = 2025;
export const TAHUN_DEFAULT = 2024;

export const DAFTAR_TAHUN = Array.from(
  { length: TAHUN_AKHIR - TAHUN_AWAL + 1 },
  (_, i) => TAHUN_AWAL + i
);