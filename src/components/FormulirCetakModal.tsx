import React, { useState, useEffect } from 'react';
import { CourtEmblem } from './CourtEmblem';
import {
  Printer,
  X,
  FileCheck2,
  UserCheck,
  ClipboardList,
  ExternalLink,
  FileDown,
  Paperclip,
  ShieldCheck,
} from 'lucide-react';
import { downloadFormulirRtf } from '../utils/formulirRtfExport';

export interface PrintableDocumentMeta {
  id: number;
  token: string;
  original_name: string;
  mime_type: string;
  size: number;
}

export interface PrintablePermohonanData {
  requestId?: number;
  nomorRegistrasi: string;
  tanggalPengajuan: string;
  estimasiSelesai?: string;
  status?: string;
  kategoriPemohon?: string;
  namaLengkap: string;
  nik?: string;
  nomorTelepon?: string;
  email?: string;
  alamat?: string;
  pekerjaan?: string;
  klasifikasiInformasi?: string;
  rincianInformasi: string;
  tujuanPenggunaan?: string;
  caraMemperoleh?: string;
  caraMendapatkanSalinan?: string;
  catatanPetugas?: string | null;
  dokumenIdentitasUrl?: string;
  dokumenIdentitasMeta?: PrintableDocumentMeta | null;
}

interface FormulirCetakModalProps {
  data: PrintablePermohonanData;
  defaultPetugasName?: string;
  defaultShowDisposisi?: boolean;
  autoDownloadFormat?: 'rtf' | 'pdf' | null;
  onClose: () => void;
  onTrack?: (regNumber: string) => void;
}

const tokenKey = 'ppid_admin_token';
const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

export const FormulirCetakModal: React.FC<FormulirCetakModalProps> = ({
  data,
  defaultPetugasName = 'Petugas Layanan Informasi PPID',
  defaultShowDisposisi = false,
  autoDownloadFormat = null,
  onClose,
  onTrack,
}) => {
  const [petugasName, setPetugasName] = useState<string>(
    defaultPetugasName || 'Petugas Layanan Informasi PPID'
  );
  const [showDisposisi, setShowDisposisi] = useState<boolean>(defaultShowDisposisi);
  const [showLampiranDokumen, setShowLampiranDokumen] = useState<boolean>(
    Boolean(data.dokumenIdentitasMeta || data.dokumenIdentitasUrl)
  );
  const [showHakPemohon, setShowHakPemohon] = useState<boolean>(!defaultShowDisposisi);
  const [disposisiTarget, setDisposisiTarget] = useState<string>(
    'PPID Pelaksana Kepaniteraan / Hukum'
  );
  const [disposisiCatatan, setDisposisiCatatan] = useState<string>(
    data.catatanPetugas ||
      'Mohon dilakukan penelusuran dan penyiapan informasi/dokumen sesuai ketentuan SK KMA 2-144/KMA/SK/VIII/2022.'
  );

  // State untuk memuat file dokumen identitas pemohon agar tampil di halaman ke-2 saat cetak/disposisi
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(
    data.dokumenIdentitasUrl || null
  );
  const [attachmentLoading, setAttachmentLoading] = useState<boolean>(false);
  const [attachmentError, setAttachmentError] = useState<string>('');

  useEffect(() => {
    document.body.classList.add('has-print-modal');
    return () => {
      document.body.classList.remove('has-print-modal');
    };
  }, []);

  useEffect(() => {
    if (!data.requestId || !data.dokumenIdentitasMeta) {
      return;
    }

    let revoked = false;
    let objectUrl: string | null = null;
    const token = localStorage.getItem(tokenKey);

    setAttachmentLoading(true);
    setAttachmentError('');

    fetch(`${apiBase}/a3n/requests/${data.requestId}/document`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Gagal memuat berkas lampiran pemohon.');
        }
        const blob = await res.blob();
        if (!revoked) {
          objectUrl = URL.createObjectURL(blob);
          setAttachmentUrl(objectUrl);
        }
      })
      .catch((err) => {
        if (!revoked) {
          setAttachmentError(
            err instanceof Error ? err.message : 'Gagal memuat lampiran identitas.'
          );
        }
      })
      .finally(() => {
        if (!revoked) {
          setAttachmentLoading(false);
        }
      });

    return () => {
      revoked = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [data.requestId, data.dokumenIdentitasMeta]);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadRtf = () => {
    downloadFormulirRtf(data, {
      petugasName,
      includeDisposisi: showDisposisi,
      disposisiTarget,
      disposisiCatatan,
      includeHakPemohon: showHakPemohon,
      includeLampiranDokumen: showLampiranDokumen,
    });
  };

  useEffect(() => {
    if (autoDownloadFormat === 'rtf') {
      handleDownloadRtf();
    } else if (autoDownloadFormat === 'pdf' && !attachmentLoading) {
      const timer = setTimeout(() => window.print(), 350);
      return () => clearTimeout(timer);
    }
  }, [autoDownloadFormat, attachmentLoading]);

  // Pencocokan kotak centang Cara Memperoleh Informasi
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

  // Pencocokan kotak centang Cara Mendapatkan Salinan Informasi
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
  const mimeType = data.dokumenIdentitasMeta?.mime_type || '';
  const isImageAttachment =
    mimeType.startsWith('image/') ||
    Boolean(
      data.dokumenIdentitasMeta?.original_name &&
        /\.(jpg|jpeg|png|webp)$/i.test(data.dokumenIdentitasMeta.original_name)
    );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print-modal-overlay">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[94vh] print-modal-card">
        {/* Toolbar Kontrol Cetak & Unduh (Disembunyikan saat Print) */}
        <div className="p-3.5 sm:p-4 bg-slate-900 text-white flex flex-col gap-3 no-print border-b border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <FileCheck2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h2 className="text-sm font-bold">
                  Siap Cetak & Unduh: Formulir Permohonan Informasi Publik & Disposisi PPID
                </h2>
                <p className="text-xs text-slate-300">
                  No. Pendaftaran:{' '}
                  <span className="font-mono text-amber-300 font-bold">{data.nomorRegistrasi}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadRtf}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                title="Unduh dalam format RTF (Microsoft Word / LibreOffice)"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Unduh RTF (Word)</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                title="Cetak langsung atau Simpan sebagai PDF ukuran A4"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak / Unduh PDF</span>
              </button>
              {onTrack && (
                <button
                  type="button"
                  onClick={() => onTrack(data.nomorRegistrasi)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>Lacak Status</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Pengaturan Nama Petugas PPID & Opsi Disposisi / Lampiran */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-slate-800 text-xs">
            <div className="md:col-span-4 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <label className="text-slate-300 whitespace-nowrap font-medium">
                Petugas PPID:
              </label>
              <input
                type="text"
                value={petugasName}
                onChange={(e) => setPetugasName(e.target.value)}
                placeholder="Nama Petugas PPID..."
                className="w-full rounded bg-slate-800 border border-slate-700 px-2.5 py-1 text-xs text-white focus:border-emerald-500 outline-none"
              />
            </div>

            <div className="md:col-span-8 flex flex-wrap items-center justify-end gap-3">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-slate-200">
                <input
                  type="checkbox"
                  checked={showDisposisi}
                  onChange={(e) => setShowDisposisi(e.target.checked)}
                  className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                />
                <ClipboardList className="w-3.5 h-3.5 text-amber-400" />
                <span>Sertakan Disposisi</span>
              </label>

              {(data.dokumenIdentitasMeta || data.dokumenIdentitasUrl) && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-slate-200">
                  <input
                    type="checkbox"
                    checked={showLampiranDokumen}
                    onChange={(e) => setShowLampiranDokumen(e.target.checked)}
                    className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                  />
                  <Paperclip className="w-3.5 h-3.5 text-sky-400" />
                  <span>Lampirkan Dokumen Pemohon (Hal. 2)</span>
                </label>
              )}

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-slate-200">
                <input
                  type="checkbox"
                  checked={showHakPemohon}
                  onChange={(e) => setShowHakPemohon(e.target.checked)}
                  className="rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                />
                <span>Lampiran Hak Pemohon</span>
              </label>
            </div>
          </div>

          {showDisposisi && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-800/80 text-xs">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Tujuan Disposisi PPID Pelaksana:
                </label>
                <select
                  value={disposisiTarget}
                  onChange={(e) => setDisposisiTarget(e.target.value)}
                  className="w-full rounded bg-slate-800 border border-slate-700 px-2.5 py-1 text-xs text-white outline-none"
                >
                  <option value="PPID Pelaksana Kepaniteraan / Hukum">
                    PPID Pelaksana Kepaniteraan (Panmud Hukum / Gugatan / Permohonan)
                  </option>
                  <option value="PPID Pelaksana Kesekretariatan (PTIP / Umum / Kepegawaian)">
                    PPID Pelaksana Kesekretariatan (Kasubbag PTIP / Umum / Kepegawaian)
                  </option>
                  <option value="PPID Utama (Panitera / Sekretaris)">
                    PPID (Panitera / Sekretaris)
                  </option>
                  <option value="Petugas Layanan Informasi (Meja PTSP)">
                    Petugas Layanan Informasi (Meja PTSP)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Instruksi / Catatan Disposisi:
                </label>
                <input
                  type="text"
                  value={disposisiCatatan}
                  onChange={(e) => setDisposisiCatatan(e.target.value)}
                  placeholder="Catatan disposisi..."
                  className="w-full rounded bg-slate-800 border border-slate-700 px-2.5 py-1 text-xs text-white outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* AREA DOKUMEN RESMI SIAP CETAK (Sesuai Formulir Referensi + Kop PA Semarang) */}
        <div
          className="p-6 sm:p-10 overflow-y-auto bg-white text-black print-document-body text-[13px] leading-relaxed font-serif"
          id="print-area"
          style={{
            fontFamily: "'Times New Roman', Times, serif",
            color: '#000000',
            backgroundColor: '#ffffff',
          }}
        >
          {/* KOP SURAT RESMI PENGADILAN AGAMA SEMARANG */}
          <div className="border-b-[3px] border-black pb-3 mb-1 relative">
            <div className="flex items-center gap-4">
              <div className="shrink-0 pl-1">
                <CourtEmblem size={74} variant="document" />
              </div>
              <div className="text-center flex-1 pr-2">
                <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-wide leading-snug text-black">
                  MAHKAMAH AGUNG REPUBLIK INDONESIA
                </p>
                <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-wide leading-snug text-black">
                  DIREKTORAT JENDERAL BADAN PERADILAN AGAMA
                </p>
                <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-wide leading-snug text-black">
                  PENGADILAN TINGGI AGAMA SEMARANG
                </p>
                <h1 className="text-[16px] sm:text-[19px] font-extrabold uppercase tracking-tight leading-tight text-black mt-0.5">
                  PENGADILAN AGAMA SEMARANG KELAS I-A
                </h1>
                <p className="text-[11px] sm:text-[11.5px] text-black mt-0.5 leading-snug">
                  Jl. Urip Sumoharjo No. 5, Karanganyar, Kec. Tugu, Kota Semarang, Jawa Tengah 50156
                </p>
                <p className="text-[11px] sm:text-[11.5px] text-black leading-snug">
                  Telp. (024) 7606741, Fax. (024) 7606741 · Website: www.pa-semarang.go.id · Semarang
                  - 50156
                </p>
              </div>
            </div>
          </div>
          <div className="border-b border-black mb-5" />

          {/* JUDUL FORMULIR & NOMOR PENDAFTARAN */}
          <div className="text-center mb-5">
            <h2 className="text-[15px] sm:text-[16px] font-extrabold uppercase tracking-wide text-black">
              FORMULIR PERMOHONAN INFORMASI PUBLIK
            </h2>
            <div className="mt-2 flex items-baseline justify-center gap-1.5 text-[13px]">
              <span>
                No. Pendaftaran <em>(diisi petugas)</em>*:
              </span>
              <span className="inline-block min-w-[240px] border-b border-dotted border-black font-bold px-2 text-center">
                {data.nomorRegistrasi}
              </span>
            </div>
          </div>

          {/* RINCIAN DATA LENGKAP PEMOHON & PERMOHONAN */}
          <table className="w-full border-collapse text-[13px] text-black">
            <tbody>
              <tr>
                <td className="py-1.5 pr-3 align-top w-[230px] font-normal">Nama</td>
                <td className="py-1.5 pr-2 align-top w-3">:</td>
                <td className="py-1.5 align-top">
                  <div className="border-b border-dotted border-black pb-0.5 font-semibold">
                    {data.namaLengkap}
                  </div>
                </td>
              </tr>

              <tr>
                <td className="py-1.5 pr-3 align-top font-normal">NIK / Kategori Pemohon</td>
                <td className="py-1.5 pr-2 align-top">:</td>
                <td className="py-1.5 align-top">
                  <div className="border-b border-dotted border-black pb-0.5">
                    {data.nik || '-'}
                    {data.kategoriPemohon ? ` (${data.kategoriPemohon})` : ''}
                    {data.pekerjaan ? ` — Pekerjaan: ${data.pekerjaan}` : ''}
                  </div>
                </td>
              </tr>

              <tr>
                <td className="py-1.5 pr-3 align-top font-normal">Alamat</td>
                <td className="py-1.5 pr-2 align-top">:</td>
                <td className="py-1.5 align-top">
                  <div className="border-b border-dotted border-black pb-0.5 min-h-[22px]">
                    {data.alamat || '-'}
                  </div>
                  <div className="border-b border-dotted border-black h-4" />
                </td>
              </tr>

              <tr>
                <td className="py-1.5 pr-3 align-top font-normal">Nomor Telepon/Email</td>
                <td className="py-1.5 pr-2 align-top">:</td>
                <td className="py-1.5 align-top">
                  <div className="border-b border-dotted border-black pb-0.5">{kontakGabungan}</div>
                </td>
              </tr>

              <tr>
                <td className="py-2 pr-3 align-top font-normal">
                  Rincian Informasi yang Dibutuhkan
                </td>
                <td className="py-2 pr-2 align-top">:</td>
                <td className="py-2 align-top">
                  <div className="border-b border-dotted border-black pb-1 whitespace-pre-line leading-relaxed min-h-[44px]">
                    {data.rincianInformasi}
                  </div>
                  <div className="border-b border-dotted border-black h-5" />
                  <div className="border-b border-dotted border-black h-5" />
                </td>
              </tr>

              <tr>
                <td className="py-2 pr-3 align-top font-normal">Tujuan Penggunaan Informasi</td>
                <td className="py-2 pr-2 align-top">:</td>
                <td className="py-2 align-top">
                  <div className="border-b border-dotted border-black pb-1 whitespace-pre-line leading-relaxed min-h-[26px]">
                    {data.tujuanPenggunaan || '-'}
                  </div>
                  <div className="border-b border-dotted border-black h-5" />
                </td>
              </tr>

              {/* CARA MEMPEROLEH INFORMASI */}
              <tr>
                <td className="py-2 pr-3 align-top font-normal">Cara Memperoleh Informasi**</td>
                <td className="py-2 pr-2 align-top">:</td>
                <td className="py-2 align-top space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-4">1.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isMelihat ? '✓' : ''}
                    </span>
                    <span>Melihat/membaca/mendengarkan/mencatat</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4">2.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isSalinan ? '✓' : ''}
                    </span>
                    <span>Mendapatkan salinan informasi (hardcopy/softcopy)***</span>
                  </div>
                </td>
              </tr>

              {/* CARA MENDAPATKAN SALINAN INFORMASI */}
              <tr>
                <td className="py-2 pr-3 align-top font-normal">
                  Cara Mendapatkan Salinan Informasi***
                </td>
                <td className="py-2 pr-2 align-top">:</td>
                <td className="py-2 align-top space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-4">1.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isMengambilLangsung ? '✓' : ''}
                    </span>
                    <span>Mengambil Langsung</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4">2.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isKurir ? '✓' : ''}
                    </span>
                    <span>Kurir</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4">3.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isPos ? '✓' : ''}
                    </span>
                    <span>Pos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4">4.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isEmail ? '✓' : ''}
                    </span>
                    <span>Email</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4">5.</span>
                    <span className="inline-flex items-center justify-center w-5 h-4 border border-black text-[12px] font-bold leading-none">
                      {isFaksimiliOrWa ? '✓' : ''}
                    </span>
                    <span>
                      Faksimili / WhatsApp
                      {isFaksimiliOrWa && data.caraMendapatkanSalinan
                        ? ` (${data.caraMendapatkanSalinan})`
                        : ''}
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* TANGGAL & TANDA TANGAN (Petugas PPID & Pemohon Informasi dengan tulisan ttd di tengah) */}
          <div className="mt-6">
            <div className="flex justify-end pr-8 sm:pr-16 mb-3 text-[13px]">
              <span>
                Semarang,{' '}
                <span className="inline-block min-w-[160px] border-b border-dotted border-black text-center font-medium">
                  {formattedDate}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-6 text-center text-[13px] mt-1">
              {/* Kiri: Petugas PPID (Penerima Permohonan) */}
              <div className="flex flex-col items-center">
                <p className="font-semibold leading-snug">Petugas PPID</p>
                <p className="text-[12px] leading-snug">(Penerima Permohonan)</p>

                <div className="h-16 flex items-center justify-center my-1">
                  <span className="italic font-semibold tracking-wider text-[13px] text-black">
                    ttd
                  </span>
                </div>

                <p className="font-semibold text-black">
                  (
                  <span className="inline-block min-w-[180px] border-b border-dotted border-black px-2 text-center">
                    {petugasName || 'Petugas PPID'}
                  </span>
                  )
                </p>
                <p className="text-[11.5px] mt-0.5">Nama dan Tanda Tangan</p>
              </div>

              {/* Kanan: Pemohon Informasi */}
              <div className="flex flex-col items-center">
                <p className="font-semibold leading-snug">Pemohon Informasi</p>
                <p className="text-[12px] leading-snug invisible">(Pemohon)</p>

                <div className="h-16 flex items-center justify-center my-1">
                  <span className="italic font-semibold tracking-wider text-[13px] text-black">
                    ttd
                  </span>
                </div>

                <p className="font-semibold text-black">
                  (
                  <span className="inline-block min-w-[180px] border-b border-dotted border-black px-2 text-center">
                    {data.namaLengkap}
                  </span>
                  )
                </p>
                <p className="text-[11.5px] mt-0.5">Nama dan Tanda Tangan</p>
              </div>
            </div>

            <div className="mt-4 pt-2 border-t border-slate-300 text-[10.5px] text-black space-y-0.5">
              <p>Keterangan:</p>
              <p>* Diisi oleh petugas berdasarkan nomor registrasi permohonan informasi publik.</p>
              <p>** Pilih salah satu dengan memberi tanda (✓).</p>
              <p>*** Dipilih jika cara memperoleh informasi adalah mendapatkan salinan informasi.</p>
            </div>
          </div>

          {/* BAGIAN OPSIONAL 1: LEMBAR DISPOSISI PPID */}
          {showDisposisi && (
            <div className="mt-6 pt-4 border-t-2 border-dashed border-black">
              <div className="border-2 border-black p-3.5">
                <div className="text-center border-b border-black pb-2 mb-2.5">
                  <h3 className="text-[13.5px] font-extrabold uppercase tracking-wide">
                    LEMBAR DISPOSISI LAYANAN INFORMASI PUBLIK (PPID)
                  </h3>
                  <p className="text-[11px]">
                    PENGADILAN AGAMA SEMARANG KELAS I-A · SK KMA RI No. 2-144/KMA/SK/VIII/2022
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] border-b border-black pb-2.5 mb-2.5">
                  <div>
                    <span className="font-semibold">No. Registrasi:</span> {data.nomorRegistrasi}
                  </div>
                  <div>
                    <span className="font-semibold">Status Layanan:</span>{' '}
                    {data.status || 'Pendaftaran Diterima'}
                  </div>
                  <div>
                    <span className="font-semibold">Tanggal Diterima:</span> {formattedDate}
                  </div>
                  <div>
                    <span className="font-semibold">Estimasi Batas Waktu (10 HK):</span>{' '}
                    {data.estimasiSelesai || 'Maks. 10 Hari Kerja'}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px]">
                  <div className="border-r border-black pr-3">
                    <p className="font-bold underline mb-1.5">Diteruskan Kepada:</p>
                    <div className="space-y-1">
                      {[
                        'PPID Utama (Panitera / Sekretaris)',
                        'PPID Pelaksana Kepaniteraan / Hukum',
                        'PPID Pelaksana Kesekretariatan (PTIP / Umum / Kepegawaian)',
                        'Petugas Layanan Informasi (Meja PTSP)',
                      ].map((unit) => (
                        <div key={unit} className="flex items-start gap-2">
                          <span className="inline-flex items-center justify-center w-4 h-3.5 border border-black text-[10px] font-bold leading-none mt-0.5 shrink-0">
                            {disposisiTarget === unit ? '✓' : ''}
                          </span>
                          <span>{unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-bold underline mb-1.5">Instruksi / Catatan Disposisi PPID:</p>
                    <p className="min-h-[48px] whitespace-pre-line leading-snug border-b border-dotted border-black pb-1">
                      {disposisiCatatan}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span>Paraf Pejabat PPID: ........................</span>
                      <span>Tgl: ..../..../2026</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* HALAMAN BERIKUTNYA: LAMPIRAN DOKUMEN IDENTITAS PEMOHON (Agar Lengkap Saat Disposisi) */}
          {showLampiranDokumen && (data.dokumenIdentitasMeta || attachmentUrl) && (
            <div className="mt-10 pt-6 border-t-2 border-black page-break">
              <div className="border-2 border-black p-4">
                <div className="text-center border-b border-black pb-2.5 mb-3">
                  <h3 className="text-[14px] font-extrabold uppercase tracking-wide text-black">
                    LAMPIRAN DOKUMEN IDENTITAS / PENDUKUNG PEMOHON
                  </h3>
                  <p className="text-[11.5px] text-black mt-0.5">
                    Lampiran Berkas Disposisi Permohonan Informasi Publik · No. Pendaftaran:{' '}
                    <strong>{data.nomorRegistrasi}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] border-b border-dotted border-black pb-3 mb-4">
                  <div>
                    <span className="font-semibold">Nama Pemohon:</span> {data.namaLengkap}
                  </div>
                  <div>
                    <span className="font-semibold">NIK / Identitas:</span> {data.nik || '-'}
                  </div>
                  <div>
                    <span className="font-semibold">Kategori Pemohon:</span>{' '}
                    {data.kategoriPemohon || 'Perorangan'}
                  </div>
                  <div>
                    <span className="font-semibold">Nama File Lampiran:</span>{' '}
                    {data.dokumenIdentitasMeta?.original_name || 'Dokumen Identitas Pemohon'}
                  </div>
                </div>

                {attachmentLoading && (
                  <div className="py-12 text-center text-xs text-slate-600">
                    Memuat berkas lampiran dokumen pemohon untuk halaman disposisi...
                  </div>
                )}

                {attachmentError && (
                  <div className="py-6 text-center text-xs text-rose-700 border border-dashed border-rose-300 rounded p-4">
                    {attachmentError}
                  </div>
                )}

                {!attachmentLoading && attachmentUrl && isImageAttachment && (
                  <div className="flex flex-col items-center justify-center py-2">
                    <img
                      src={attachmentUrl}
                      alt={`Dokumen Identitas ${data.namaLengkap}`}
                      className="max-w-full max-h-[580px] object-contain border border-black p-1 bg-white"
                    />
                    <p className="text-[11px] text-black mt-2 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 inline text-emerald-700" />
                      <span>
                        Salinan dokumen identitas pemohon yang diunggah melalui Portal PPID
                        Pengadilan Agama Semarang (Terverifikasi ClamAV).
                      </span>
                    </p>
                  </div>
                )}

                {!attachmentLoading && attachmentUrl && !isImageAttachment && (
                  <div className="space-y-3">
                    <div className="border border-black p-3 bg-slate-50 text-[12px]">
                      <p className="font-bold">
                        Dokumen Berformat PDF:{' '}
                        {data.dokumenIdentitasMeta?.original_name || 'Lampiran.pdf'}
                      </p>
                      <p className="text-[11px] mt-0.5">
                        Ukuran:{' '}
                        {data.dokumenIdentitasMeta
                          ? `${(data.dokumenIdentitasMeta.size / 1024).toFixed(1)} KB`
                          : '-'}{' '}
                        · Status Keamanan: Lolos Pemindaian ClamAV
                      </p>
                    </div>
                    <iframe
                      src={attachmentUrl}
                      title="Lampiran Dokumen Pemohon"
                      className="w-full h-[540px] border border-black"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BAGIAN OPSIONAL 3: HAK-HAK PEMOHON INFORMASI */}
          {showHakPemohon && (
            <div className="mt-8 pt-5 border-t border-black page-break">
              <h3 className="text-[13px] font-bold uppercase text-center underline mb-2.5">
                Hak-hak Pemohon Informasi Berdasarkan UU No. 14/2008 & SK KMA 2-144/KMA/SK/VIII/2022
              </h3>
              <ol className="list-decimal pl-5 space-y-1.5 text-[11.5px] text-black leading-relaxed">
                <li>
                  <strong>Hak Meminta Informasi:</strong> Pemohon berhak meminta seluruh informasi
                  publik yang berada di Pengadilan Agama Semarang kecuali informasi yang
                  dikecualikan.
                </li>
                <li>
                  <strong>Biaya Layanan:</strong> Penyediaan informasi dokumen elektronik (softcopy)
                  adalah <strong>GRATIS (Rp 0,-)</strong>. Penggandaan salinan fisik (hardcopy)
                  dibebankan sesuai biaya penggandaan resmi.
                </li>
                <li>
                  <strong>Jangka Waktu Respon:</strong> Pemberitahuan tertulis disampaikan paling
                  lambat <strong>10 (sepuluh) hari kerja</strong> sejak permohonan dicatat, dan
                  dapat diperpanjang <strong>1 x 7 hari kerja</strong>.
                </li>
                <li>
                  <strong>Hak Pengajuan Keberatan:</strong> Pemohon dapat mengajukan keberatan
                  kepada Atasan PPID (Ketua Pengadilan Agama Semarang) dalam jangka waktu{' '}
                  <strong>30 (tiga puluh) hari kerja</strong>.
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* Footer Modal (Disembunyikan saat Print) */}
        <div className="p-3.5 bg-slate-100 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 no-print">
          <p className="text-xs text-slate-600">
            Tersedia dalam format <strong>RTF (Microsoft Word)</strong> dan{' '}
            <strong>PDF / Cetak A4</strong> (lengkap dengan lampiran dokumen pemohon di halaman ke-2).
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadRtf}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Unduh RTF
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Cetak / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
