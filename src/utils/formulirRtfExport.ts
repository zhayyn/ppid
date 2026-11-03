import { PrintablePermohonanData } from '../components/FormulirCetakModal';

export interface RtfExportOptions {
  petugasName: string;
  includeDisposisi: boolean;
  disposisiTarget: string;
  disposisiCatatan: string;
  includeHakPemohon: boolean;
  includeLampiranDokumen?: boolean;
}

function escapeRtf(value: string | null | undefined): string {
  const str = String(value ?? '');
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const ch = str[i];
    if (ch === '\\' || ch === '{' || ch === '}') {
      out += '\\' + ch;
    } else if (ch === '\n') {
      out += '\\line ';
    } else if (ch === '\r') {
      // skip
    } else if (code > 127) {
      out += `\\u${code > 32767 ? code - 65536 : code}?`;
    } else {
      out += ch;
    }
  }
  return out;
}

export function downloadFormulirRtf(
  data: PrintablePermohonanData,
  options: RtfExportOptions
): void {
  const accessLower = (data.caraMemperoleh || '').toLowerCase();
  const isMelihat =
    accessLower.includes('melihat') ||
    accessLower.includes('membaca') ||
    accessLower.includes('mendengarkan') ||
    accessLower.includes('mencatat');
  const isSalinan =
    accessLower.includes('salinan') ||
    accessLower.includes('hardcopy') ||
    accessLower.includes('softcopy') ||
    !isMelihat;

  const deliveryLower = (data.caraMendapatkanSalinan || '').toLowerCase();
  const isMengambilLangsung = deliveryLower.includes('langsung') || deliveryLower.includes('ptsp');
  const isKurir = deliveryLower.includes('kurir');
  const isPos = deliveryLower.includes('pos');
  const isEmail = deliveryLower.includes('email');
  const isFaksimiliOrWa =
    deliveryLower.includes('faksimili') ||
    deliveryLower.includes('fax') ||
    deliveryLower.includes('whatsapp') ||
    deliveryLower.includes('sinofita') ||
    deliveryLower.includes('wa');

  const formattedDate =
    data.tanggalPengajuan ||
    new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const kontakGabungan = [data.nomorTelepon, data.email].filter(Boolean).join(' / ') || '-';
  const nikKategori = [
    data.nik || '-',
    data.kategoriPemohon ? `(${data.kategoriPemohon})` : '',
    data.pekerjaan ? `— Pekerjaan: ${data.pekerjaan}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const row = (label: string, val: string) =>
    `\\trowd\\trgaph108\\cellx3200\\cellx3450\\cellx9600` +
    `\\pard\\intbl\\fs22 ${escapeRtf(label)}\\cell` +
    `\\pard\\intbl\\fs22 :\\cell` +
    `\\pard\\intbl\\fs22 ${val}\\cell\\row`;

  const box = (checked: boolean) => (checked ? '[\\b V\\b0 ]' : '[   ]');

  const caraMemperolehRtf =
    `1. ${box(isMelihat)} Melihat/membaca/mendengarkan/mencatat\\line ` +
    `2. ${box(isSalinan)} Mendapatkan salinan informasi (hardcopy/softcopy)***`;

  const caraSalinanRtf =
    `1. ${box(isMengambilLangsung)} Mengambil Langsung\\line ` +
    `2. ${box(isKurir)} Kurir\\line ` +
    `3. ${box(isPos)} Pos\\line ` +
    `4. ${box(isEmail)} Email\\line ` +
    `5. ${box(isFaksimiliOrWa)} Faksimili / WhatsApp${
      isFaksimiliOrWa && data.caraMendapatkanSalinan
        ? ` (${escapeRtf(data.caraMendapatkanSalinan)})`
        : ''
    }`;

  const disposisiUnits = [
    'PPID Utama (Panitera / Sekretaris)',
    'PPID Pelaksana Kepaniteraan / Hukum',
    'PPID Pelaksana Kesekretariatan (PTIP / Umum / Kepegawaian)',
    'Petugas Layanan Informasi (Meja PTSP)',
  ]
    .map((u) => `${box(options.disposisiTarget === u)} ${escapeRtf(u)}`)
    .join('\\line ');

  let rtf = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Times New Roman;}}`;
  rtf += `\\paperw11906\\paperh16838\\margl1134\\margr1134\\margt850\\margb850\\f0\\fs22 `;

  // KOP SURAT PENGADILAN AGAMA SEMARANG
  rtf += `\\pard\\qc\\b\\fs22 MAHKAMAH AGUNG REPUBLIK INDONESIA\\par `;
  rtf += `\\pard\\qc\\b\\fs22 DIREKTORAT JENDERAL BADAN PERADILAN AGAMA\\par `;
  rtf += `\\pard\\qc\\b\\fs22 PENGADILAN TINGGI AGAMA SEMARANG\\par `;
  rtf += `\\pard\\qc\\b\\fs28 PENGADILAN AGAMA SEMARANG KELAS I-A\\b0\\par `;
  rtf += `\\pard\\qc\\fs19 Jl. Urip Sumoharjo No. 5, Karanganyar, Kec. Tugu, Kota Semarang, Jawa Tengah 50156\\par `;
  rtf += `\\pard\\qc\\brdrb\\brdrdb\\brdrw15\\brsp80\\fs19 Telp. (024) 7606741, Fax. (024) 7606741 \\u183? Website: www.pa-semarang.go.id \\u183? Semarang - 50156\\par `;
  rtf += `\\pard\\sa120\\par `;

  // JUDUL
  rtf += `\\pard\\qc\\b\\fs26 FORMULIR PERMOHONAN INFORMASI PUBLIK\\b0\\par `;
  rtf += `\\pard\\qc\\sa180\\fs22 No. Pendaftaran {\\i (diisi petugas)}*: {\\b\\ul ${escapeRtf(
    data.nomorRegistrasi
  )}}\\par `;

  // TABEL ISIAN
  rtf += row('Nama', `{\\b ${escapeRtf(data.namaLengkap)}}`);
  rtf += row('NIK / Kategori Pemohon', escapeRtf(nikKategori));
  rtf += row('Alamat', escapeRtf(data.alamat || '-'));
  rtf += row('Nomor Telepon/Email', escapeRtf(kontakGabungan));
  rtf += row('Rincian Informasi yang Dibutuhkan', escapeRtf(data.rincianInformasi));
  rtf += row('Tujuan Penggunaan Informasi', escapeRtf(data.tujuanPenggunaan || '-'));
  rtf += row('Cara Memperoleh Informasi**', caraMemperolehRtf);
  rtf += row('Cara Mendapatkan Salinan Informasi***', caraSalinanRtf);

  rtf += `\\pard\\sa160\\par `;
  rtf += `\\pard\\qr\\ri720\\fs22 Semarang, {\\ul ${escapeRtf(formattedDate)}}\\par `;
  rtf += `\\pard\\sa80\\par `;

  // TABEL TANDA TANGAN 2 KOLOM
  rtf += `\\trowd\\trgaph108\\cellx4800\\cellx9600`;
  rtf += `\\pard\\intbl\\qc\\b\\fs22 Petugas PPID\\b0\\line\\fs20 (Penerima Permohonan)\\line\\line {\\i\\b ttd}\\line\\line ({\\b\\ul ${escapeRtf(
    options.petugasName || 'Petugas PPID'
  )}})\\line\\fs19 Nama dan Tanda Tangan\\cell`;
  rtf += `\\pard\\intbl\\qc\\b\\fs22 Pemohon Informasi\\b0\\line\\fs20 \\line\\line {\\i\\b ttd}\\line\\line ({\\b\\ul ${escapeRtf(
    data.namaLengkap
  )}})\\line\\fs19 Nama dan Tanda Tangan\\cell\\row`;

  rtf += `\\pard\\sa100\\fs18 Keterangan:\\line * Diisi oleh petugas berdasarkan nomor registrasi permohonan informasi publik.\\line ** Pilih salah satu dengan memberi tanda (V).\\line *** Dipilih jika cara memperoleh informasi adalah mendapatkan salinan informasi.\\par `;

  // LEMBAR DISPOSISI PPID
  if (options.includeDisposisi) {
    rtf += `\\pard\\sa120\\par `;
    rtf += `\\trowd\\trgaph140\\trbrdrt\\brdrs\\brdrw15\\trbrdrl\\brdrs\\brdrw15\\trbrdrb\\brdrs\\brdrw15\\trbrdrr\\brdrs\\brdrw15\\cellx9600`;
    rtf += `\\pard\\intbl\\qc\\b\\fs23 LEMBAR DISPOSISI LAYANAN INFORMASI PUBLIK (PPID)\\line\\b0\\fs18 PENGADILAN AGAMA SEMARANG KELAS I-A \\u183? SK KMA RI No. 2-144/KMA/SK/VIII/2022\\cell\\row`;

    rtf += `\\trowd\\trgaph140\\trbrdrl\\brdrs\\brdrw15\\trbrdrb\\brdrs\\brdrw10\\trbrdrr\\brdrs\\brdrw15\\cellx4800\\cellx9600`;
    rtf += `\\pard\\intbl\\fs20 {\\b No. Registrasi:} ${escapeRtf(
      data.nomorRegistrasi
    )}\\line {\\b Tanggal Diterima:} ${escapeRtf(formattedDate)}\\cell`;
    rtf += `\\pard\\intbl\\fs20 {\\b Status Layanan:} ${escapeRtf(
      data.status || 'Pendaftaran Diterima'
    )}\\line {\\b Estimasi Batas Waktu (10 HK):} ${escapeRtf(
      data.estimasiSelesai || 'Maks. 10 Hari Kerja'
    )}\\cell\\row`;

    rtf += `\\trowd\\trgaph140\\trbrdrl\\brdrs\\brdrw15\\trbrdrb\\brdrs\\brdrw15\\trbrdrr\\brdrs\\brdrw15\\cellx4800\\cellx9600`;
    rtf += `\\pard\\intbl\\fs20 {\\b\\ul Diteruskan Kepada:}\\line ${disposisiUnits}\\cell`;
    rtf += `\\pard\\intbl\\fs20 {\\b\\ul Instruksi / Catatan Disposisi PPID:}\\line ${escapeRtf(
      options.disposisiCatatan
    )}\\line\\line Paraf Pejabat PPID: ....................   Tgl: ..../..../2026\\cell\\row`;
  }

  // LAMPIRAN DOKUMEN PEMOHON DI HALAMAN BERIKUTNYA
  if (options.includeLampiranDokumen && data.dokumenIdentitasMeta) {
    rtf += `\\page `;
    rtf += `\\pard\\qc\\b\\fs24 LAMPIRAN DOKUMEN IDENTITAS / PENDUKUNG PEMOHON\\b0\\par `;
    rtf += `\\pard\\qc\\sa180\\fs20 No. Pendaftaran: {\\b ${escapeRtf(
      data.nomorRegistrasi
    )}} \\u183? Pemohon: {\\b ${escapeRtf(data.namaLengkap)}} (NIK: ${escapeRtf(
      data.nik || '-'
    )})\\par `;
    rtf += row('Nama Berkas Lampiran', escapeRtf(data.dokumenIdentitasMeta.original_name));
    rtf += row('Tipe Dokumen (MIME)', escapeRtf(data.dokumenIdentitasMeta.mime_type));
    rtf += row(
      'Ukuran Berkas',
      `${(data.dokumenIdentitasMeta.size / 1024).toFixed(1)} KB (Terverifikasi ClamAV)`
    );
    rtf += `\\pard\\sa160\\fs20 Catatan: Untuk mencetak citra visual KTP/Identitas langsung pada lembar ke-2, gunakan tombol {\\b Cetak / Simpan PDF} pada halaman pratinjau Admin PPID.\\par `;
  }

  rtf += `}`;

  const blob = new Blob([rtf], { type: 'application/rtf;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeReg = data.nomorRegistrasi.replace(/[^A-Za-z0-9_-]/g, '-');
  a.href = url;
  a.download = `Formulir-Disposisi-PPID-${safeReg}.rtf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

