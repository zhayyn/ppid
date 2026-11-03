import React, { useState } from 'react';
import { CourtEmblem } from './CourtEmblem';
import {
  Shield,
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Download,
  ExternalLink,
  ClipboardList,
  Network,
} from 'lucide-react';
import { LegalBasisHoverCard } from './LegalCitationHover';
import { LEGAL_BASIS_REGISTRY } from '../utils/legalBasisData';
import { SK_PPID_2026_META, STRUKTUR_JABATAN_PPID } from '../utils/skPpidData';
import { InstitutionalMarks } from './InstitutionalMarks';

export const ProfilPPID: React.FC = () => {
  const [showAllNumbers, setShowAllNumbers] = useState(false);
  const [activeStructureTab, setActiveStructureTab] = useState<'bagan' | 'tugas'>('bagan');
  const [showPdfPreview, setShowPdfPreview] = useState(true);
  const [pdfSource, setPdfSource] = useState<'local' | 'gdrive'>('local');

  const legalItems = Object.values(LEGAL_BASIS_REGISTRY);

  const dewanPertimbangan = STRUKTUR_JABATAN_PPID.find((s) => s.jabatanTim === 'Dewan Pertimbangan');
  const atasanPpid = STRUKTUR_JABATAN_PPID.find((s) => s.jabatanTim === 'Atasan PPID');
  const ppid = STRUKTUR_JABATAN_PPID.find((s) => s.jabatanTim === 'PPID');
  const ppidPelaksana = STRUKTUR_JABATAN_PPID.find((s) => s.jabatanTim === 'PPID Pelaksana');
  const petugasInformasi = STRUKTUR_JABATAN_PPID.find(
    (s) => s.jabatanTim === 'Petugas Layanan Informasi'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Profil Header */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-10">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="shrink-0 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <CourtEmblem size={96} animated={true} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-semibold mb-2">
              <Shield className="w-3.5 h-3.5 text-emerald-700" />
              <span>Wilayah Bebas dari Korupsi (WBK)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Pejabat Pengelola Informasi dan Dokumentasi (PPID)
            </h2>
            <h3 className="text-base sm:text-lg font-bold text-emerald-800 mt-1">
              Pengadilan Agama Semarang Kelas 1-A
            </h3>
            <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              PPID Pengadilan Agama Semarang bertanggung jawab dalam penyimpanan, pendokumentasian, penyediaan, dan pelayanan informasi publik di lingkungan peradilan agama tingkat pertama Kota Semarang dengan asas keterbukaan, kemudahan, dan integritas peradilan.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-950 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Penanda institusi</p>
            <h3 className="mt-1 text-lg font-bold text-white">Integritas, layanan digital, dan identitas resmi</h3>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-400">
              Kumpulan identitas dan penghargaan ditempatkan sebagai penanda kepercayaan, bukan dekorasi yang mengambil alih informasi layanan.
            </p>
          </div>
          <InstitutionalMarks />
        </div>
      </div>

      {/* Visi dan Misi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Visi PPID</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-3">
              "Terwujudnya Pelayanan Informasi Publik Peradilan yang Modern, Transparan, Cepat, dan Berkeadilan"
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mewujudkan badan peradilan yang agung dengan menjamin kepastian pemenuhan hak asasi setiap warga negara atas informasi publik sesuai ketentuan perundang-undangan.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 mb-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600" />
            <span>Misi PPID</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-3">Misi Utama Pelayanan</h3>
          <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
              <span>Menyediakan akses informasi peradilan yang mudah, cepat, akurat, dan murah bagi seluruh lapisan masyarakat.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
              <span>Mengembangkan sistem dokumentasi dan digitalisasi peradilan melalui inovasi teknologi informasi (Sinofita & PTSP Online).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
              <span>Meningkatkan kompetensi, integritas, dan keramahan aparatur pelaksana layanan informasi.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* STRUKTUR PELAKSANA LAYANAN INFORMASI DAN DOKUMENTASI (JABATAN SAJA)   */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-1">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Struktur Pelaksana Layanan Informasi dan Dokumentasi</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
              Struktur Organisasi PPID Pengadilan Agama Semarang
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              Berdasarkan <strong>Keputusan Ketua Pengadilan Agama Semarang Nomor : {SK_PPID_2026_META.nomor}</strong> Tanggal <strong>{SK_PPID_2026_META.tanggal}</strong> serta mengacu pada bagan baku <strong>{SK_PPID_2026_META.rujukanBagan}</strong>.
            </p>
          </div>

          {/* Segmented Control Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setActiveStructureTab('bagan')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${activeStructureTab === 'bagan'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Bagan Struktur</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveStructureTab('tugas')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeStructureTab === 'tugas'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Tugas, Tanggung Jawab & Wewenang</span>
            </button>
          </div>
        </div>

        {/* TAB 1: BAGAN STRUKTUR (HANYA JABATAN SESUAI LAMPIRAN XVI SK KMA 2-144/2022 & SK KPA 24/2026) */}
        {activeStructureTab === 'bagan' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
              {/* Header Dokumen Bagan */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-2xs shrink-0">
                    <CourtEmblem size={48} animated={false} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Pengadilan Agama Semarang Kelas I-A
                    </p>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-tight">
                      Struktur Pelaksana Layanan Informasi dan Dokumentasi
                    </h4>
                  </div>
                </div>
                <div className="text-[11px] text-slate-600 font-mono sm:text-right leading-relaxed bg-white px-3 py-2 rounded-lg border border-slate-200">
                  <div>LAMPIRAN XVI : SK KMA RI NO. 2-144/KMA/SK/VIII/2022</div>
                  <div className="font-bold text-slate-900">
                    SK KPA SEMARANG NO. : {SK_PPID_2026_META.nomor}
                  </div>
                  <div>TANGGAL : {SK_PPID_2026_META.tanggal}</div>
                </div>
              </div>

              {/* DIAGRAM CANVAS — Mengikuti Persis Topologi 2D Lampiran XVI SK KMA 2-144/KMA/SK/VIII/2022 */}
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[760px] max-w-5xl mx-auto pt-2">
                  <div className="grid grid-cols-[1fr_64px_1fr_40px_1fr] items-stretch">
                    {/* ============================================================= */}
                    {/* ROW 1: Dewan Pertimbangan (Kiri) --- (putus-putus) --- Atasan PPID (Tengah) */}
                    {/* ============================================================= */}
                    {/* Col 1, Row 1: Dewan Pertimbangan */}
                    <div className="col-start-1 row-start-1 bg-white rounded-xl border-2 border-slate-800 shadow-xs p-4 flex flex-col justify-center">
                      <div className="text-center pb-2 mb-2 border-b border-slate-200">
                        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-slate-900">
                          Dewan Pertimbangan
                        </span>
                      </div>
                      {dewanPertimbangan && (
                        <ul className="space-y-1.5 text-xs">
                          {dewanPertimbangan.jabatanDinasList.map((jabatan, idx) => (
                            <li
                              key={idx}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-center font-semibold text-slate-800"
                            >
                              {jabatan}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Col 2, Row 1: Garis Putus-Putus Horizontal (Dewan Pertimbangan <---> Atasan PPID) */}
                    <div className="col-start-2 row-start-1 flex flex-col items-center justify-center">
                      <div className="w-full border-t-2 border-dashed border-slate-700" />
                    </div>

                    {/* Col 3, Row 1: Atasan PPID */}
                    <div className="col-start-3 row-start-1 bg-slate-900 text-white rounded-xl border-2 border-slate-900 shadow-md p-4 flex flex-col justify-center">
                      <div className="text-center pb-2 mb-2 border-b border-slate-700">
                        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-amber-300">
                          Atasan PPID
                        </span>
                      </div>
                      {atasanPpid && (
                        <div className="text-center space-y-1">
                          <div className="text-sm font-extrabold text-white">
                            {atasanPpid.jabatanDinasList[0]}
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            {atasanPpid.ringkasanPeran}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* ============================================================= */}
                    {/* ROW 2: Garis Vertikal (Atasan PPID -> PPID)                   */}
                    {/* ============================================================= */}
                    <div className="col-start-3 row-start-2 flex justify-center">
                      <div className="w-0.5 h-10 bg-slate-800" />
                    </div>

                    {/* ============================================================= */}
                    {/* ROW 3: PPID (Tengah) + Garis Siku Kanan Atas ke PPID Pelaksana */}
                    {/* ============================================================= */}
                    <div className="col-start-3 row-start-3 bg-emerald-900 text-white rounded-xl border-2 border-emerald-950 shadow-md p-4 flex flex-col justify-center">
                      <div className="text-center pb-2 mb-2 border-b border-emerald-700/80">
                        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                          PPID
                        </span>
                      </div>
                      {ppid && (
                        <div className="text-center space-y-1">
                          <div className="text-sm font-extrabold text-white">
                            {ppid.jabatanDinasList[0]}
                          </div>
                          <p className="text-[11px] text-emerald-100/90 leading-snug">
                            {ppid.ringkasanPeran}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Col 4, Row 3: Garis Horizontal keluar dari sisi kanan PPID */}
                    <div className="col-start-4 row-start-3 flex items-center">
                      <div className="w-full border-t-2 border-slate-800" />
                    </div>

                    {/* Col 5, Row 3: Garis Siku dari kanan PPID turun ke atas PPID Pelaksana */}
                    <div className="col-start-5 row-start-3 flex flex-col">
                      <div className="h-1/2" />
                      <div className="h-1/2 w-1/2 border-t-2 border-r-2 border-slate-800" />
                    </div>

                    {/* ============================================================= */}
                    {/* ROW 4: Garis Vertikal (PPID -> Petugas) & Kotak PPID Pelaksana (Kanan) */}
                    {/* ============================================================= */}
                    <div className="col-start-3 row-start-4 flex justify-center">
                      <div className="w-0.5 h-full min-h-[120px] bg-slate-800" />
                    </div>

                    {/* Col 5, Row 4: Kotak PPID Pelaksana (di sisi kanan antara PPID & Petugas) */}
                    <div className="col-start-5 row-start-4 bg-white rounded-xl border-2 border-emerald-800 shadow-xs p-4 flex flex-col justify-center">
                      <div className="text-center pb-2 mb-2 border-b border-slate-200">
                        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                          PPID Pelaksana
                        </span>
                      </div>
                      {ppidPelaksana && (
                        <ul className="space-y-1.5 text-xs">
                          {ppidPelaksana.jabatanDinasList.map((jabatan, idx) => (
                            <li
                              key={idx}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50/60 border border-emerald-200/80 text-center font-semibold text-slate-800 leading-snug"
                            >
                              {jabatan}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* ============================================================= */}
                    {/* ROW 5: Petugas Layanan Informasi (Tengah) + Garis Siku Bawah dari PPID Pelaksana */}
                    {/* ============================================================= */}
                    <div className="col-start-3 row-start-5 bg-amber-50/90 rounded-xl border-2 border-amber-700 shadow-xs p-4 flex flex-col justify-center">
                      <div className="text-center pb-2 mb-2 border-b border-amber-200">
                        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-amber-950">
                          Petugas Layanan Informasi
                        </span>
                      </div>
                      {petugasInformasi && (
                        <div className="text-center space-y-1">
                          <div className="text-sm font-extrabold text-amber-950">
                            {petugasInformasi.jabatanDinasList[0]}
                          </div>
                          <p className="text-[11px] text-amber-900 leading-snug">
                            {petugasInformasi.ringkasanPeran}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Col 4, Row 5: Garis Horizontal masuk ke sisi kanan Petugas Layanan Informasi */}
                    <div className="col-start-4 row-start-5 flex items-center">
                      <div className="w-full border-t-2 border-slate-800" />
                    </div>

                    {/* Col 5, Row 5: Garis Siku dari bawah PPID Pelaksana belok kiri ke Petugas Layanan Informasi */}
                    <div className="col-start-5 row-start-5 flex flex-col">
                      <div className="h-1/2 w-1/2 border-b-2 border-r-2 border-slate-800" />
                      <div className="h-1/2" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Keterangan Garis Bagan */}
              <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-600">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 border-t-2 border-slate-700 inline-block" />
                    <span>Garis Instruksi / Koordinasi Pelaksana</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 border-t-2 border-dashed border-slate-600 inline-block" />
                    <span>Garis Pertimbangan (Dewan Pertimbangan — Atasan PPID)</span>
                  </span>
                </div>
                <div className="font-medium text-slate-700">
                  Ditetapkan di Semarang · {SK_PPID_2026_META.tanggal} · {SK_PPID_2026_META.penandatanganJabatan}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RINCIAN TUGAS, TANGGUNG JAWAB, DAN WEWENANG (LAMPIRAN II SK — HANYA JABATAN) */}
        {activeStructureTab === 'tugas' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <strong className="text-slate-900">LAMPIRAN II :</strong> Tugas, Tanggung Jawab, dan Wewenang Struktur Pelaksana Pelayanan Informasi dan Dokumentasi
              </div>
              <div className="font-mono font-semibold text-emerald-800">{SK_PPID_2026_META.nomor}</div>
            </div>

            <div className="space-y-4">
              {STRUKTUR_JABATAN_PPID.map((item) => (
                <div
                  key={item.no}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {item.no}. {item.jabatanTim}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mt-1.5">
                        Jabatan Dinas: {item.jabatanDinasList.join(' · ')}
                      </h4>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">
                      {item.tugasList.length} Butir Tugas & Wewenang
                    </span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    {item.tugasList.map((tugas, idx) => (
                      <li key={idx} className="pl-1">
                        {tugas}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* PREVIEW PDF SK PPID PA SEMARANG TAHUN 2026                             */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-1">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Dokumen Surat Keputusan Resmi (TTE BSrE BSSN)</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Keputusan Ketua Pengadilan Agama Semarang Nomor : {SK_PPID_2026_META.nomor}
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Tentang {SK_PPID_2026_META.tentang} · Ditetapkan di {SK_PPID_2026_META.ditetapkanDi} pada tanggal{' '}
              <strong>{SK_PPID_2026_META.tanggal}</strong> ({SK_PPID_2026_META.ukuranBerkas}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPdfPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors"
            >
              {showPdfPreview ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-slate-600" />
                  <span>Sembunyikan Preview</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Tampilkan Preview PDF</span>
                </>
              )}
            </button>

            <a
              href={SK_PPID_2026_META.pdfUrl}
              download="SK_PPID_PA_Semarang_2026.pdf"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-emerald-200" />
              <span>Unduh PDF Resmi</span>
            </a>

            <a
              href={SK_PPID_2026_META.googleDriveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors"
            >
              <span>Google Drive</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            </a>
          </div>
        </div>

        {showPdfPreview && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span>Sumber Penampil PDF:</span>
                <button
                  type="button"
                  onClick={() => setPdfSource('local')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${pdfSource === 'local'
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  Server PPID (Cepat)
                </button>
                <button
                  type="button"
                  onClick={() => setPdfSource('gdrive')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${pdfSource === 'gdrive'
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  Google Drive Viewer
                </button>
              </div>
              <a
                href={SK_PPID_2026_META.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
              >
                <span>Buka Layar Penuh di Tab Baru</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="w-full rounded-xl overflow-hidden border border-slate-300 bg-slate-900 shadow-inner">
              <iframe
                src={
                  pdfSource === 'local'
                    ? `${SK_PPID_2026_META.pdfUrl}#view=FitH`
                    : SK_PPID_2026_META.googleDriveEmbedUrl
                }
                title={`Preview SK PPID PA Semarang Nomor ${SK_PPID_2026_META.nomor}`}
                className="w-full h-[680px] border-0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Dasar Hukum dengan Mode Sembunyi & Muncul saat Disorot */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800 mb-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 mb-1">
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Landasan Yuridis & Regulasi</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Dasar Hukum Pelayanan Keterbukaan Informasi Publik
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Nomor SK dan pasal resmi disembunyikan secara baku agar tampilan bersih dan nyaman dibaca. <strong>Sorot (hover) kartu apapun</strong> untuk membuka nomor regulasi resmi.
            </p>
          </div>

          {/* User Toggle: Sembunyikan vs Tampilkan Semua */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowAllNumbers((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
              title="Alihkan mode tampilan nomor SK"
            >
              {showAllNumbers ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-amber-500" />
                  <span>Sembunyikan (Mode Sorot / Hover)</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tampilkan Semua Nomor SK</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Grid of Legal Basis Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {legalItems.map((item) => (
            <LegalBasisHoverCard
              key={item.id}
              item={item}
              forceShow={showAllNumbers}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
