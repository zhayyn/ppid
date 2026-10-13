import React, { useState } from 'react';
import { PermohonanInformasi, KategoriPemohon, CaraMemperoleh, CaraMendapatkanSalinan } from '../types/ppid';
import { FileText, Send, Upload, CheckSquare, Info, ShieldAlert, CheckCircle2, Search, ArrowRight, Copy, Check, Printer, AlertTriangle, X } from 'lucide-react';
import { TandaTerimaModal } from './TandaTerimaModal';
import { LegalCitationHover } from './LegalCitationHover';
import { createPermohonan, uploadIdentity, translateErrorMessage } from '../utils/ppidApi';
import { Language } from '../utils/translations';

interface PermohonanFormProps {
  onSuccessSubmit: (newItem: PermohonanInformasi) => void;
  onTrack: (regNumber: string) => void;
  language?: Language;
}

export const PermohonanForm: React.FC<PermohonanFormProps> = ({ onSuccessSubmit, onTrack, language = 'id' }) => {
  const [kategoriPemohon, setKategoriPemohon] = useState<KategoriPemohon>('Perorangan');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [nik, setNik] = useState('');
  const [nomorTelepon, setNomorTelepon] = useState('');
  const [email, setEmail] = useState('');
  const [alamat, setAlamat] = useState('');
  const [pekerjaan, setPekerjaan] = useState('');
  const [klasifikasiInformasi, setKlasifikasiInformasi] = useState('Informasi Berkala');
  const [rincianInformasi, setRincianInformasi] = useState('');
  const [tujuanPenggunaan, setTujuanPenggunaan] = useState('');
  const [caraMemperoleh, setCaraMemperoleh] = useState<CaraMemperoleh>('Mendapatkan Salinan Informasi (Hardcopy / Softcopy)');
  const [caraMendapatkanSalinan, setCaraMendapatkanSalinan] = useState<CaraMendapatkanSalinan>('Email (Digital PDF)');
  const [setujuKetentuan, setSetujuKetentuan] = useState(false);
  const [fileIdentityName, setFileIdentityName] = useState<string>('');
  const [fileIdentity, setFileIdentity] = useState<File | null>(null);

  // Result notification modal state
  const [submissionFeedback, setSubmissionFeedback] = useState<{
    status: 'success' | 'error';
    data?: PermohonanInformasi;
    errorText?: string;
  } | null>(null);
  const [showTandaTerima, setShowTandaTerima] = useState<PermohonanInformasi | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // 1. Whitelist ekstensi yang diizinkan
      const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png'];
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      if (!allowedExts.includes(ext)) {
        setErrorMessage('Keamanan Dokumen: Hanya file PDF, JPG, atau PNG yang diperbolehkan.');
        e.target.value = '';
        return;
      }

      // 2. Batasi ukuran file maksimal 5 MB (konsisten dengan keterangan di UI)
      const MAX_SIZE_MB = 5;
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setErrorMessage(`Ukuran file melebihi batas maksimal ${MAX_SIZE_MB} MB.`);
        e.target.value = '';
        return;
      }

      // 3. Validasi magic bytes (file signature) untuk mencegah ekstensi palsu
      const reader = new FileReader();
      reader.onload = (evt) => {
        const arr = new Uint8Array(evt.target?.result as ArrayBuffer).subarray(0, 8);
        const header = Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');

        const isPDF   = header.startsWith('25504446');        // %PDF
        const isJPEG  = header.startsWith('ffd8ff');          // JPEG SOI
        const isPNG   = header.startsWith('89504e47');        // PNG magic
        const isValidMime = isPDF || isJPEG || isPNG;

        if (!isValidMime) {
          setErrorMessage('Keamanan: Format file tidak valid. Pastikan file adalah PDF, JPG, atau PNG asli.');
          e.target.value = '';
          return;
        }

        setErrorMessage('');
        setFileIdentity(file);
        setFileIdentityName(file.name);
      };
      reader.readAsArrayBuffer(file.slice(0, 8));
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const valMsg = {
      id: {
        required: 'Mohon lengkapi seluruh kolom isian bertanda bintang (*).',
        terms: 'Anda wajib menyetujui pernyataan hak dan ketentuan keterbukaan informasi.',
        nik: 'Nomor Induk Kependudukan (NIK) harus terdiri dari 16 digit angka.',
      },
      ar: {
        required: 'يرجى ملء جميع الحقول المطلوبة (*).',
        terms: 'يجب عليك الموافقة على بيان الشروط والأحكام.',
        nik: 'يجب أن يتكون رقم الهوية الوطنية (NIK) من ١٦ رقمًا.',
      },
      en: {
        required: 'Please complete all required fields marked with (*).',
        terms: 'You must agree to the terms and privacy statement.',
        nik: 'The national ID field must be 16 digits.',
      },
    }[language];

    if (!namaLengkap || !nik || !nomorTelepon || !email || !alamat || !rincianInformasi || !tujuanPenggunaan) {
      setErrorMessage(valMsg.required);
      return;
    }

    const cleanNik = nik.trim();
    if (!/^\d{16}$/.test(cleanNik)) {
      setErrorMessage(valMsg.nik);
      return;
    }

    if (!setujuKetentuan) {
      setErrorMessage(valMsg.terms);
      return;
    }

    setIsSubmitting(true);

    // Compute dates
    const today = new Date();
    const formattedToday = today.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    // SLA 10 working days estimate
    const estimateDate = new Date();
    estimateDate.setDate(today.getDate() + 14);
    const formattedEstimate = estimateDate.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const regNumber = `REG-PPID/PASMG/${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${randomSuffix}`;

    let documentToken: string | undefined;
    try {
      if (fileIdentity) {
        const uploadResult = await uploadIdentity(fileIdentity);
        documentToken = uploadResult.token;
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'File identitas gagal diperiksa.');
      setIsSubmitting(false);
      return;
    }

    const newPermohonan: PermohonanInformasi = {
      id: `REQ-${Date.now()}`,
      nomorRegistrasi: regNumber,
      tanggalPengajuan: formattedToday,
      estimasiSelesai: formattedEstimate,
      status: 'Pendaftaran Diterima',
      kategoriPemohon,
      namaLengkap,
      nik,
      nomorTelepon,
      email,
      alamat,
      pekerjaan,
      dokumenIdentitasUrl: documentToken,
      klasifikasiInformasi,
      rincianInformasi,
      tujuanPenggunaan,
      caraMemperoleh,
      caraMendapatkanSalinan,
      catatanPetugas: 'Berkas masuk antrean verifikasi Meja Informasi PTSP Pengadilan Agama Semarang.',
    };

    try {
      const result = await createPermohonan(newPermohonan);
      const persistedPermohonan = { ...newPermohonan, nomorRegistrasi: result.data.registration_number };
      onSuccessSubmit(persistedPermohonan);
      setSubmissionFeedback({
        status: 'success',
        data: persistedPermohonan,
      });
    } catch (error) {
      const raw = error instanceof Error ? error.message : 'Permohonan gagal disimpan ke server.';
      const translated = translateErrorMessage(raw, language);
      setErrorMessage(translated);
      setSubmissionFeedback({
        status: 'error',
        errorText: translated,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Info Box */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Standar Baku Pelayanan Informasi</span>
              <LegalCitationHover id="sk-kma-2-144" customLabel="Rujukan SK KMA" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Formulir Permohonan Informasi Publik Online
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Pengadilan Agama Semarang Kelas 1-A · Layanan Cepat, Transparan, dan Tanpa Pungutan Liar
            </p>
          </div>
        </div>

        {/* Notice Pelayanan */}
        <div className="mt-4 p-3 bg-emerald-50/80 rounded-lg border border-emerald-200/80 flex items-start gap-3 text-xs text-emerald-900">
          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold">Perhatian Pemohon:</span> Sesuai UU No. 14/2008 Pasal 22, permohonan informasi akan dijawab secara tertulis paling lambat <strong>10 (sepuluh) hari kerja</strong>. Biaya penyediaan informasi via format softcopy (PDF/Email) adalah <strong>Gratis (Rp 0,-)</strong>.
          </div>
        </div>
      </div>

      {/* Main Form Body */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8 space-y-8">
        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-3 text-rose-800 text-xs sm:text-sm font-medium">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* BAGIAN 1: IDENTITAS PEMOHON */}
        <div>
          <div className="pb-3 border-b border-slate-100 mb-5">
            <h3 className="text-base font-bold text-slate-900">1. Data Pemohon Informasi</h3>
            <p className="text-xs text-slate-500">Isi data diri Anda sesuai dokumen identitas resmi (KTP / SIM / Paspor).</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Kategori Pemohon */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kategori Pemohon <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(['Perorangan', 'Badan Hukum', 'Kuasa Hukum', 'Organisasi Masyarakat', 'Media / Peneliti'] as KategoriPemohon[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setKategoriPemohon(cat)}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border text-center transition-all ${
                      kategoriPemohon === cat
                        ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Nama Lengkap */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Lengkap (sesuai KTP) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Contoh: Muhammad Ihsan"
                className="w-full px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              />
            </div>

            {/* NIK / Identitas */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nomor Induk Kependudukan (NIK / KTP) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={16}
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                placeholder="Contoh: 3374012345670001"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              />
            </div>

            {/* Telepon / WhatsApp */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nomor Telepon / WhatsApp Aktif <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={nomorTelepon}
                onChange={(e) => setNomorTelepon(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Notifikasi status akan diteruskan ke nomor ini via WhatsApp Sinofita.
              </span>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Email Aktif <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Contoh: pemohon@gmail.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              />
            </div>

            {/* Pekerjaan / Instansi */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pekerjaan / Nama Lembaga / Instansi
              </label>
              <input
                type="text"
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                placeholder="Contoh: Dosen / Peneliti Universitas Diponegoro / Advokat"
                className="w-full px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              />
            </div>

            {/* Alamat Lengkap */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Lengkap Domisili <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Nama jalan, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten, Kode Pos"
                className="w-full px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              />
            </div>

            {/* Upload Identitas (KTP) */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Unggah Dokumen Identitas (KTP / Paspor / Surat Kuasa)
              </label>
              <div className="mt-1 flex items-center justify-between border-2 border-dashed border-slate-300 rounded-lg p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-800 block">
                      {fileIdentityName ? fileIdentityName : 'Pilih file KTP / Identitas (PDF/JPG/PNG)'}
                    </span>
                    <span className="text-[11px] text-slate-500">Maksimal 5MB · Digunakan semata-mata untuk verifikasi pemohon</span>
                  </div>
                </div>
                <label className="cursor-pointer px-3.5 py-1.5 bg-white text-xs font-semibold text-emerald-800 border border-emerald-700 rounded-md hover:bg-emerald-50 transition-colors">
                  <span>Pilih File</span>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* BAGIAN 2: RINCIAN INFORMASI YANG DIBUTUHKAN */}
        <div>
          <div className="pb-3 border-b border-slate-100 mb-5">
            <h3 className="text-base font-bold text-slate-900">2. Rincian Informasi yang Dibutuhkan</h3>
            <p className="text-xs text-slate-500">Deskripsikan informasi publik yang Anda minta secara jelas dan spesifik.</p>
          </div>

          <div className="space-y-5">
            {/* Klasifikasi */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Klasifikasi Informasi Publik
              </label>
              <select
                value={klasifikasiInformasi}
                onChange={(e) => setKlasifikasiInformasi(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium"
              >
                <option value="Informasi Berkala">Informasi Berkala (DIPA, Renstra, LAKIP, Profil Pengadilan)</option>
                <option value="Informasi Setiap Saat">Informasi Setiap Saat (SOP, Statistik Perkara, Regulasi MA)</option>
                <option value="Informasi Serta Merta">Informasi Serta Merta (Posbakum, Isbat Terpadu, Layanan Khusus)</option>
                <option value="Lainnya">Lainnya (Perlu Penelusuran PPID)</option>
              </select>
            </div>

            {/* Rincian Informasi */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rincian Informasi yang Dibutuhkan <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={rincianInformasi}
                onChange={(e) => setRincianInformasi(e.target.value)}
                placeholder="Jelaskan secara spesifik: judul dokumen, tahun anggaran, jenis perkara, atau topik informasi yang dimohonkan..."
                className="w-full px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium leading-relaxed"
              />
            </div>

            {/* Tujuan Penggunaan Informasi */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tujuan Penggunaan Informasi <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={tujuanPenggunaan}
                onChange={(e) => setTujuanPenggunaan(e.target.value)}
                placeholder="Jelaskan untuk keperluan apa informasi ini akan digunakan (contoh: penelitian akademis, advokasi perkara, pengawasan publik)..."
                className="w-full px-3.5 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 focus:border-transparent font-medium leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* BAGIAN 3: METODE PENYAMPAIAN & SALINAN INFORMASI */}
        <div>
          <div className="pb-3 border-b border-slate-100 mb-5">
            <h3 className="text-base font-bold text-slate-900">3. Metode Penyerahan Informasi</h3>
            <p className="text-xs text-slate-500">Sesuai format resmi Formulir Permohonan Informasi Publik Pengadilan Agama.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Cara Memperoleh Informasi */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Cara Memperoleh Informasi <span className="text-rose-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  'Melihat / Membaca / Mendengarkan / Mencatat',
                  'Mendapatkan Salinan Informasi (Hardcopy / Softcopy)',
                ].map((item) => (
                  <label
                    key={item}
                    className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                      caraMemperoleh === item
                        ? 'bg-emerald-50/70 border-emerald-600 text-slate-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="caraMemperoleh"
                      checked={caraMemperoleh === item}
                      onChange={() => setCaraMemperoleh(item as CaraMemperoleh)}
                      className="mt-1 text-emerald-800 focus:ring-emerald-700"
                    />
                    <span className="text-xs leading-relaxed">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Cara Mendapatkan Salinan Informasi */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Cara Mendapatkan Salinan Dokumen <span className="text-rose-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  'Mengambil Langsung di Meja PTSP',
                  'Kurir',
                  'Pos Tercatat',
                  'Email (Digital PDF)',
                  'WhatsApp (Sinofita)',
                ].map((method) => (
                  <label
                    key={method}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      caraMendapatkanSalinan === method
                        ? 'bg-emerald-50/70 border-emerald-600 text-slate-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="caraMendapatkanSalinan"
                      checked={caraMendapatkanSalinan === method}
                      onChange={() => setCaraMendapatkanSalinan(method as CaraMendapatkanSalinan)}
                      className="mt-0.5 text-emerald-800 focus:ring-emerald-700"
                    />
                    <span className="text-xs">{method}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BAGIAN 4: PERNYATAAN HAK DAN KETENTUAN (UU KIP NO. 14/2008) */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <CheckSquare className="w-4 h-4 text-emerald-700" />
            <span>Pernyataan & Persetujuan Pemohon Informasi</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Dengan mengirimkan formulir ini, saya menyatakan bahwa data yang saya berikan adalah benar, dan saya bersedia menggunakan informasi publik yang diperoleh sesuai dengan tujuan yang disebutkan dan tidak bertentangan dengan peraturan perundang-undangan. Saya memahami bahwa respon resmi akan diterbitkan dalam jangka waktu 10 (sepuluh) hari kerja.
          </p>
          <label className="flex items-center gap-3 pt-2 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={setujuKetentuan}
              onChange={(e) => setSetujuKetentuan(e.target.checked)}
              className="w-4 h-4 text-emerald-800 rounded border-slate-300 focus:ring-emerald-700"
            />
            <span className="text-xs font-semibold text-slate-800">
              Saya telah membaca dan menyetujui seluruh ketentuan Hak Pemohon Informasi Publik.
            </span>
          </label>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Bukti Tanda Terima Resmi beserta Nomor Pendaftaran akan langsung diterbitkan setelah formulir dikirim.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-400 text-white font-semibold rounded-lg shadow-sm hover:shadow transition-all text-sm"
          >
            <Send className="w-4 h-4 text-emerald-200" />
            <span>{isSubmitting ? 'Memproses Permohonan...' : 'Kirim Permohonan Informasi'}</span>
          </button>
        </div>
      </form>

      {/* Pop-up Notifikasi Hasil Pengiriman Permohonan (Berhasil / Gagal) */}
      {submissionFeedback && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {submissionFeedback.status === 'success' && submissionFeedback.data ? (
              <div>
                {/* Header Sukses dengan Pendaran Zamrud */}
                <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white p-6 sm:p-7 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-700/60 border-2 border-emerald-400/80 flex items-center justify-center mb-3 shadow-lg text-emerald-200">
                    <CheckCircle2 className="w-10 h-10 text-emerald-300" />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Permohonan Informasi Berhasil Terkirim!
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-sm mx-auto leading-relaxed">
                    Berkas Anda telah tercatat sah dalam sistem Meja Informasi PTSP Pengadilan Agama Semarang.
                  </p>
                </div>

                {/* Konten Rincian Tiket & Nomor Registrasi */}
                <div className="p-6 space-y-5">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Nomor Registrasi Resmi Anda
                    </span>
                    <div className="mt-1 flex items-center justify-center gap-2">
                      <span className="text-base sm:text-lg font-mono font-extrabold text-emerald-800 dark:text-emerald-400">
                        {submissionFeedback.data.nomorRegistrasi}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (submissionFeedback.data?.nomorRegistrasi) {
                            navigator.clipboard.writeText(submissionFeedback.data.nomorRegistrasi);
                            setIsCopied(true);
                            setTimeout(() => setIsCopied(false), 2000);
                          }
                        }}
                        className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                        title="Salin Nomor Registrasi"
                      >
                        {isCopied ? (
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {isCopied && (
                      <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                        Nomor registrasi berhasil disalin!
                      </p>
                    )}
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2 text-left text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Pemohon:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                          {submissionFeedback.data.namaLengkap}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Estimasi Jawaban:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono block">
                          {submissionFeedback.data.estimasiSelesai}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tawaran Cek Status Langsung */}
                  <div className="p-4 bg-gradient-to-r from-amber-50 to-emerald-50 dark:from-amber-950/30 dark:to-emerald-950/30 rounded-xl border border-amber-200/80 dark:border-amber-800/60 space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-xs uppercase tracking-wide">
                      <Search className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Pantau Perkembangan Berkas</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Ingin langsung mengecek tahapan verifikasi atau penelusuran dokumen permohonan Anda?
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const reg = submissionFeedback.data?.nomorRegistrasi;
                        setSubmissionFeedback(null);
                        if (reg) onTrack(reg);
                      }}
                      className="w-full mt-2 py-3 px-4 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 group"
                    >
                      <Search className="w-4 h-4 text-emerald-200" />
                      <span>Lacak Status Sekarang Menggunakan Nomor Ini</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>

                  {/* Tombol Aksi Tambahan */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const d = submissionFeedback.data;
                        setSubmissionFeedback(null);
                        if (d) setShowTandaTerima(d);
                      }}
                      className="w-full sm:flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Cetak Bukti Registrasi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmissionFeedback(null);
                        setNamaLengkap('');
                        setNik('');
                        setNomorTelepon('');
                        setEmail('');
                        setAlamat('');
                        setPekerjaan('');
                        setRincianInformasi('');
                        setTujuanPenggunaan('');
                        setSetujuKetentuan(false);
                        setFileIdentity(null);
                        setFileIdentityName('');
                        setErrorMessage('');
                      }}
                      className="w-full sm:w-auto py-2.5 px-4 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-xs font-medium transition-colors"
                    >
                      Tutup / Buat Baru
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Header Gagal Pengiriman */}
                <div className="bg-gradient-to-br from-rose-900 via-rose-800 to-slate-900 text-white p-6 sm:p-7 text-center relative overflow-hidden">
                  <div className="w-16 h-16 mx-auto rounded-full bg-rose-700/60 border-2 border-rose-400/80 flex items-center justify-center mb-3 shadow-lg text-rose-200">
                    <AlertTriangle className="w-10 h-10 text-rose-300" />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Pengiriman Permohonan Belum Berhasil
                  </h3>
                  <p className="text-xs sm:text-sm text-rose-100/90 mt-1 max-w-sm mx-auto leading-relaxed">
                    Terjadi kendala teknis saat memproses formulir Anda ke server.
                  </p>
                </div>

                <div className="p-6 space-y-4">
                  <div className="p-4 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                    <span className="font-bold block mb-1">Keterangan:</span>
                    {submissionFeedback.errorText || 'Koneksi ke sistem pelayanan sedang mengalami gangguan. Seluruh isian formulir Anda tetap tersimpan dan tidak hilang.'}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmissionFeedback(null)}
                      className="flex-1 py-3 px-4 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      Periksa Kembali & Coba Lagi
                    </button>
                    <a
                      href="https://wa.me/6282138722020?text=Halo%20Petugas%20PTSP%20PA%20Semarang,%20saya%20mengalami%20kendala%20saat%20mengirim%20permohonan%20informasi%20online."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold text-center border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      Bantuan WhatsApp Sinofita
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pop-up Tanda Terima Resmi Modal */}
      {showTandaTerima && (
        <TandaTerimaModal
          data={showTandaTerima}
          onClose={() => setShowTandaTerima(null)}
          onTrack={(reg) => {
            setShowTandaTerima(null);
            onTrack(reg);
          }}
        />
      )}
    </div>
  );
};
