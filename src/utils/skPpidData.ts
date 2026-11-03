export interface UnsurStrukturPPID {
  no: number;
  jabatanTim:
    | 'Dewan Pertimbangan'
    | 'Atasan PPID'
    | 'PPID'
    | 'PPID Pelaksana'
    | 'Petugas Layanan Informasi';
  jabatanDinasList: string[];
  ringkasanPeran: string;
  tugasList: string[];
}

export const SK_PPID_2026_META = {
  nomor: '24/KPA.W11-A1/SK.HM1.1/I/2026',
  tanggal: '2 Januari 2026',
  ditetapkanDi: 'Semarang',
  tentang: 'Penunjukan Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pengadilan Agama Semarang',
  penandatanganJabatan: 'Ketua Pengadilan Agama Semarang',
  rujukanBagan: 'Lampiran XVI Keputusan Ketua Mahkamah Agung RI Nomor : 2-144/KMA/SK/VIII/2022 Tanggal 30 Agustus 2022',
  pdfUrl: '/assets/sk-ppid-pa-semarang-2026.pdf',
  googleDriveUrl: 'https://drive.google.com/file/d/1E7X4VdidIMpb_S5cgziLBc8Tb87HHtCs/view?usp=sharing',
  googleDriveEmbedUrl: 'https://drive.google.com/file/d/1E7X4VdidIMpb_S5cgziLBc8Tb87HHtCs/preview',
  ukuranBerkas: '571 KB (8 Halaman · TTE BSrE BSSN)',
};

export const STRUKTUR_JABATAN_PPID: UnsurStrukturPPID[] = [
  {
    no: 1,
    jabatanTim: 'Dewan Pertimbangan',
    jabatanDinasList: [
      'Ketua Pengadilan Agama Semarang',
      'Wakil Ketua Pengadilan Agama Semarang',
      'Panitera Pengadilan Agama Semarang',
    ],
    ringkasanPeran:
      'Memberikan pertimbangan kepada Atasan PPID dan PPID terkait standar biaya salinan, pemutakhiran DIP, tanggapan keberatan, uji konsekuensi, dan sengketa informasi.',
    tugasList: [
      'Memberikan pertimbangan kepada Atasan PPID dalam menetapkan standar biaya perolehan salinan informasi di unit/satuan kerjanya dalam hal Salinan Informasi Publik perlu digandakan dengan menggunakan sarana berbayar;',
      'Memberikan pertimbangan kepada Atasan PPID dalam menetapkan dan memutakhirkan secara berkala DIP di unit/satuan kerjanya;',
      'Memberikan pertimbangan kepada Atasan PPID dalam menyusun tanggapan atas keberatan yang diajukan oleh Pemohon Informasi yang mengajukan keberatan;',
      'Memberikan pertimbangan kepada PPID dalam pengujian tentang konsekuensi yang timbul sebagaimana diatur dalam Pasal 19 Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik sebelum menyatakan Informasi Publik tertentu dikecualikan;',
      'Memberikan pertimbangan kepada Atasan PPID dalam hal terjadi sengketa informasi;',
      'Memberikan pertimbangan lain kepada Atasan PPID/PPID terkait pelaksanaan layanan Informasi Publik di pengadilan.',
    ],
  },
  {
    no: 2,
    jabatanTim: 'Atasan PPID',
    jabatanDinasList: ['Sekretaris Pengadilan Agama Semarang'],
    ringkasanPeran:
      'Membangun sistem pengelolaan informasi, menetapkan DIP & SOP, melakukan pengawasan/evaluasi, serta memberikan tanggapan atas keberatan informasi publik.',
    tugasList: [
      'Membangun dan mengembangkan sistem pengelolaan informasi dan dokumentasi secara efektif dan efisien berbasis teknologi di unit/satuan kerjanya;',
      'Mengangkat PPID, PPID Pelaksana, dan Petugas Layanan Informasi;',
      'Menganggarkan pembiayaan layanan informasi;',
      'Menyediakan sarana dan prasarana layanan informasi, termasuk papan pengumuman dan meja informasi unit/satuan kerjanya serta situs resmi;',
      'Menetapkan standar biaya perolehan salinan informasi di unit/satuan kerjanya dalam hal salinan Informasi Publik perlu digandakan dengan menggunakan sarana berbayar;',
      'Menetapkan dan memutakhirkan secara berkala DIP di unit/satuan kerjanya;',
      'Memberikan tanggapan atas keberatan yang diajukan oleh Pemohon Informasi yang mengajukan keberatan;',
      'Membuat dan mengumumkan laporan tentang layanan informasi sesuai dengan SK KMA 2-144 Tahun 2022 melalui media informasi di unit/satuan kerjanya;',
      'Melakukan evaluasi dan pengawasan terhadap pelaksanaan layanan informasi di unit/satuan kerjanya;',
      'Mewakili unit/satuan kerjanya di dalam proses penyelesaian sengketa di Komisi Informasi dan pengadilan atau mewakilkan kepada kuasanya;',
      'Memperhatikan pertimbangan yang disampaikan oleh Dewan Pertimbangan;',
      'Menetapkan Standar Operasional Prosedur (SOP) baik secara manual maupun secara elektronik berupa: (a) Pengumuman informasi; (b) Pengelolaan permohonan informasi; (c) Pengelolaan keberatan atas informasi; (d) Penanganan sengketa informasi publik oleh Atasan PPID; (e) Penetapan dan pemutakhiran DIP; (f) Pengujian tentang konsekuensi; (g) Pendokumentasian Informasi Publik; dan (h) Pendokumentasian Informasi Publik yang dikecualikan;',
      'Atasan PPID yang berada di bawah Mahkamah Agung menyusun SOP sebagaimana dimaksud pada angka 12 mengikuti standar yang diberlakukan di lingkungan Mahkamah Agung.',
    ],
  },
  {
    no: 3,
    jabatanTim: 'PPID',
    jabatanDinasList: ['Panitera Muda Hukum'],
    ringkasanPeran:
      'Menetapkan kebijakan layanan informasi publik, mengkoordinasikan pendokumentasian & pemutakhiran DIP, serta melaksanakan pengujian konsekuensi.',
    tugasList: [
      'Menetapkan kebijakan layanan Informasi Publik;',
      'Mengkoordinasikan pendokumentasian seluruh informasi dalam bentuk cetak atau elektronik yang meliputi: (a) Informasi yang wajib disediakan dan diumumkan secara berkala; (b) Informasi yang wajib tersedia setiap saat; (c) Informasi terbuka lainnya yang diminta Pemohon Informasi;',
      'Mengkoordinasikan pendataan informasi di Pengadilan Agama Semarang dalam rangka pembuatan dan pemutakhiran Daftar Informasi Publik paling kurang 2 (dua) kali dalam 1 (satu) tahun guna memastikan ketersediaan Informasi Publik dan jangka waktu penyimpanan Informasi Publik;',
      'Mengkoordinasikan pengumuman informasi yang wajib diumumkan secara berkala melalui media informasi yang ditentukan;',
      'Mengkoordinasikan pemberian informasi yang dapat diakses oleh publik dengan Petugas Layanan Informasi;',
      'Melaksanakan rapat koordinasi dan rapat kerja secara berkala dan/atau sesuai dengan kebutuhan dalam melaksanakan pelayanan Informasi Publik;',
      'Meminta klarifikasi kepada PPID Pelaksana dan/atau Petugas Layanan Informasi dalam melaksanakan pelayanan Informasi Publik;',
      'Melakukan pengujian tentang konsekuensi yang timbul sebagaimana diatur Pasal 19 Undang-Undang No. 14 Tahun 2008 tentang Keterbukaan Informasi Publik sebelum menyatakan informasi publik tertentu dikecualikan;',
      'Menyertakan alasan tertulis pengecualian informasi secara jelas dan tegas, dalam hal permohonan informasi ditolak;',
      'Mengkoordinasikan penghitaman atau pengaburan informasi yang dikecualikan beserta alasannya kepada Petugas Layanan Informasi;',
      'Mengembangkan kapasitas pengelola layanan informasi dalam rangka memberikan layanan secara prima (service excellent);',
      'Mengkoordinasikan dan memastikan agar pengajuan keberatan informasi diproses berdasarkan prosedur yang berlaku;',
      'Melakukan koordinasi dengan kementerian/lembaga yang terkait dalam pelaksanaan layanan Informasi Publik yang efektif dan efisien;',
      'Memperhatikan pertimbangan yang disampaikan oleh Dewan Pertimbangan;',
      'Menetapkan laporan layanan Informasi Publik;',
      'PPID bertanggung jawab kepada Atasan PPID dalam melaksanakan tugas, tanggung jawab, dan wewenangnya.',
    ],
  },
  {
    no: 4,
    jabatanTim: 'PPID Pelaksana',
    jabatanDinasList: [
      'Panitera Muda Permohonan',
      'Panitera Muda Gugatan',
      'Kepala Sub Bagian Kepegawaian, dan ORTALA',
      'Kepala Sub Bagian Umum dan Keuangan',
    ],
    ringkasanPeran:
      'Membantu PPID dalam pendokumentasian informasi publik, pemutakhiran DIP berkala, pengujian konsekuensi, serta koordinasi layanan dengan Petugas Layanan Informasi.',
    tugasList: [
      'Membantu PPID melaksanakan tanggung jawab, tugas, dan kewenangannya;',
      'Mendokumentasikan seluruh informasi dalam bentuk cetak atau elektronik yang meliputi: (a) Informasi yang wajib disediakan dan diumumkan secara berkala; (b) Informasi yang wajib tersedia setiap saat; (c) Informasi terbuka lainnya yang diminta Pemohon Informasi;',
      'Membantu PPID melakukan pemutakhiran DIP paling kurang 2 (dua) kali dalam 1 (satu) tahun;',
      'Membantu PPID mengumumkan informasi yang wajib diumumkan secara berkala melalui media yang ditentukan;',
      'Membantu PPID melakukan pengujian tentang konsekuensi yang timbul sebagaimana diatur Pasal 19 Undang-Undang No. 14 Tahun 2008 tentang Keterbukaan Informasi Publik sebelum menyatakan Informasi Publik tertentu dikecualikan;',
      'Membantu PPID menyusun alasan tertulis pengecualian informasi secara jelas dan tegas, dalam hal permohonan informasi ditolak;',
      'Mengkoordinasikan layanan Informasi Publik dengan Petugas Layanan Informasi;',
      'Membantu PPID dalam menyusun laporan layanan Informasi Publik.',
    ],
  },
  {
    no: 5,
    jabatanTim: 'Petugas Layanan Informasi',
    jabatanDinasList: [
      'Petugas Informasi / Panitera Pengganti',
    ],
    ringkasanPeran:
      'Memberikan pelayanan prima (service excellent), menerima dan mendokumentasikan permohonan maupun keberatan informasi secara manual/elektronik, serta meneruskannya kepada PPID Pelaksana.',
    tugasList: [
      'Memberikan layanan secara prima (service excellent) kepada Pemohon Informasi;',
      'Menerima dan memilih permohonan informasi baik secara manual maupun elektronik;',
      'Mendokumentasikan permohonan informasi dan keberatan atas permohonan informasi secara manual maupun elektronik;',
      'Meneruskan permohonan informasi kepada PPID Pelaksana;',
      'Dalam hal sudah tersedia sistem layanan informasi secara elektronik yang andal, petugas layanan informasi melakukan pendokumentasian sebagaimana dimaksud pada angka 3 secara elektronik.',
    ],
  },
];
