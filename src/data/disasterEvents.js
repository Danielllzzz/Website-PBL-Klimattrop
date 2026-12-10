// Kejadian bencana hidrometeorologi terdokumentasi di Pulau Jawa yang ditautkan
// ke nilai PCI tahun bersangkutan (rata-rata & maksimum piksel, dataset GEE).
// mekanisme: PCI mean tinggi → kemarau panjang & hujan menumpuk singkat (kekeringan);
// PCI max tinggi → hujan ekstrem terkonsentrasi pada bulan/DAS tertentu (banjir).

export const JENIS_BENCANA = {
  kekeringan: { label: 'Kekeringan', color: '#fc8d59', ikon: 'Sun' },
  banjir: { label: 'Banjir', color: '#38bdf8', ikon: 'CloudRain' },
};

export const KEJADIAN_BENCANA = [
  {
    year: 1982,
    jenis: 'kekeringan',
    judul: 'Kekeringan El Niño 1982/83',
    wilayah: 'Jawa Tengah & Jawa Timur',
    dampak:
      'El Niño sangat kuat memperpanjang kemarau; gagal panen padi meluas dan krisis air bersih melanda sentra produksi pangan Jawa.',
    mitigasi: [
      'Cadangan air waduk & sumur resapan sebelum kemarau',
      'Varietas padi umur genjah & tahan kekeringan',
      'Kalender tanam mundur mengikuti onset monsun',
    ],
  },
  {
    year: 1997,
    jenis: 'kekeringan',
    judul: 'Kekeringan El Niño 1997/98',
    wilayah: 'Jawa Barat – Jawa Timur',
    dampak:
      'Kemarau meteorologis berkepanjangan menyusutkan inflow waduk besar (Jatiluhur, Wonogiri, Sutami) dan memangkas luas tanam musim kedua.',
    mitigasi: [
      'Rule curve waduk adaptif terhadap PCI',
      'Prioritas air baku saat elevasi kritis',
      'Diversifikasi tanaman kemarau (palawija)',
    ],
  },
  {
    year: 2007,
    jenis: 'banjir',
    judul: 'Banjir Besar Jakarta Februari 2007',
    wilayah: 'DKI Jakarta & sekitarnya',
    dampak:
      'Hujan ekstrem terkonsentrasi merendam sebagian besar Jakarta; puluhan korban jiwa dan kerugian ekonomi besar — PCI max tahun ini 20.76 meski mean moderat.',
    mitigasi: [
      'Normalisasi sungai & polder drainase kota',
      'Peringatan dini berbasis prakiraan hujan ekstrem',
      'Pengendalian tata ruang DAS hulu (Puncak–Ciliwung)',
    ],
  },
  {
    year: 2013,
    jenis: 'banjir',
    judul: 'Banjir Jakarta Januari 2013',
    wilayah: 'DKI Jakarta',
    dampak:
      'Puncak monsun yang intens menjebol tanggul kanal dan merendam permukiman bantaran; aktivitas kota lumpuh beberapa hari.',
    mitigasi: [
      'Penguatan tanggul & pintu air',
      'Early warning system ketinggian muka air',
      'Relokasi & hunian aman bantaran sungai',
    ],
  },
  {
    year: 2015,
    jenis: 'kekeringan',
    judul: 'Kekeringan El Niño Kuat 2015',
    wilayah: 'Jawa Tengah & Jawa Timur',
    dampak:
      'Kemarau panjang menyebabkan puso padi dan mundurnya masa tanam serentak; pasokan air irigasi turun drastis pada fase kritis pengisian bulir.',
    mitigasi: [
      'Irigasi suplementasi & pompanisasi terarah',
      'Asuransi usaha tani padi (AUTP)',
      'Prakiraan musim BMKG sebagai dasar kalender tanam',
    ],
  },
  {
    year: 2019,
    jenis: 'kekeringan',
    judul: 'Kekeringan IOD Positif 2019',
    wilayah: 'Jawa bagian selatan & timur',
    dampak:
      'IOD positif kuat menekan hujan monsun; PCI mean mencapai puncak 45 tahun (16.32) — kemarau meteorologis terpanjang dalam deret data.',
    mitigasi: [
      'Audit cadangan air multi-sektor sebelum kemarau',
      'Gerakan panen air hujan & embung desa',
      'Penyesuaian pola tanam berbasis indeks iklim',
    ],
  },
  {
    year: 2020,
    jenis: 'banjir',
    judul: 'Banjir Jabodetabek Awal Januari 2020',
    wilayah: 'Jabodetabek',
    dampak:
      'Hujan ekstrem Tahun Baru terkonsentrasi pada satu das harian; banjir bandang dan longsor di hulu serta genangan luas di hilir.',
    mitigasi: [
      'Kolam retensi & sumur resapan perkotaan',
      'Restorasi DAS hulu untuk memperlambat limpasan',
      'Evakuasi terencana berbasis zona risiko banjir',
    ],
  },
  {
    year: 2023,
    jenis: 'kekeringan',
    judul: 'Kekeringan El Niño 2023',
    wilayah: 'Jawa Tengah & Jawa Timur',
    dampak:
      'El Niño kuat kembali memperpanjang kemarau; cadangan waduk turun dan luas tanam padi musim kemarau menyusut.',
    mitigasi: [
      'Optimasi rule curve waduk antar-musim',
      'Efisiensi irigasi (giliran & pipenisasi)',
      'Pemantauan PCI onset sebagai sinyal dini',
    ],
  },
  {
    year: 2025,
    jenis: 'banjir',
    judul: 'Banjir Jabodetabek–Bekasi Maret 2025',
    wilayah: 'Jabodetabek & Bekasi',
    dampak:
      'Hujan ekstrem awal Maret merendam ribuan rumah; menunjukkan risiko banjir tetap tinggi meski PCI mean tahunan rendah karena konsentrasi hujan harian ekstrem.',
    mitigasi: [
      'Drainase mikro & pompa mobile respons cepat',
      'Peta risiko banjir berbasis DAS',
      'Literasi kesiapsiagaan warga bantaran',
    ],
  },
];