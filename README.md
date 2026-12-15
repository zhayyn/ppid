# PPID Digital Platform — Portal Layanan Informasi Publik & Keberatan

*Containerized e-PPID public information request, ticketing, and objection portal built with React/Vite and Laravel 13 behind a zero-exposed-port Cloudflare Tunnel stack.*

**PPID Digital Platform** menyelesaikan kebutuhan lembaga peradilan dan instansi publik dalam menyelenggarakan layanan keterbukaan informasi publik (permohonan informasi, pengajuan keberatan, pelacakan tiket real-time, serta manajemen Daftar Informasi Publik) secara aman dan teraudit. Aplikasi memisahkan frontend **React/Vite** dan API **Laravel 13** dalam ekosistem kontainer terisolasi dengan pemindaian antivirus **ClamAV** wajib pada setiap dokumen unggahan dan akses publik penuh melalui **Cloudflare Tunnel**.

---

## Fitur Utama

- **Portal Layanan Informasi Publik (`src/components/`):** Formulir permohonan informasi (`PermohonanForm`), pengajuan keberatan (`KeberatanForm`), pelacakan status tiket real-time (`TrackingTiket`), Daftar Informasi Publik (`DaftarInformasiPublik`) dengan pencarian cepat `Ctrl+K`, serta ekspor formulir cetak & dokumen RTF (`formulirRtfExport.ts`).
- **Aksesibilitas & Antarmuka Tribahasa (`TopBarAccessibility`, `translations.ts`):** Dukungan 3 bahasa (**Indonesia, Inggris, Arab**), pengaturan ukuran teks (`normal`, `lg`, `xl`), dan mode gelap/terang.
- **Portal Admin & SSO Hybrid (`/a3n`, `AdminPortal`, `SsoController`):** Manajemen permohonan, keberatan, unduh dokumen terenkripsi, manajemen pengguna berbasis Laravel Sanctum, serta integrasi opsional SSO Lawangsewu dan endpoint agregat laporan server-ke-server (`PPID_REPORT_TOKEN`).
- **Keamanan Unggahan & Karantina Antivirus (`UploadController`):** Pembatasan ukuran request/upload (Nginx & PHP 50 MB; validasi file Laravel maks. 5 MB PDF/JPG/PNG), verifikasi magic signature `%PDF-` atau struktur gambar, penyimpanan ber-UUID pada volume privat `quarantine/`, dan pemindaian socket TCP **ClamAV** (`zINSTREAM`) wajib sebelum dokumen diterima.

---

## Tech Stack & Arsitektur Singkat

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons, Motion
- **Backend API:** PHP `8.3+` / `8.4-FPM`, Laravel 13, Laravel Sanctum 4
- **Database, Cache & Queue:** MariaDB 10.11, Redis 7 Alpine (`phpredis` untuk cache, session, & queue worker/scheduler)
- **Infrastruktur & Keamanan:** Docker Compose, Nginx 1.27 Alpine (`:8080` internal), ClamAV antivirus daemon (`:3310`), Cloudflare Tunnel (`cloudflared`), Makefile

```text
Cloudflare Tunnel
        |
        v
cloudflared -> nginx:8080 -> app:9000 (PHP-FPM Laravel 13)
                                  |
                     +------------+------------+
                     v            v            v
                   db          redis        clamav
                MariaDB      queue/cache   file scan
```

> Seluruh layanan berjalan di jaringan internal `ppid-network` tanpa membuka port aplikasi ke host publik; akses eksternal hanya melalui Cloudflare Tunnel.

```text
ppid/
├── src/                         # Frontend SPA React/Vite (formulir, tracking, admin portal, i18n)
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/    # Auth, InformationRequest, Objection, Upload, Sso, User, Spa
│   │   └── Models/              # InformationRequest, Objection, RequestHistory, UploadedDocument
│   ├── config/                  # Konfigurasi Laravel 13
│   ├── database/migrations/     # Skema tabel permohonan, keberatan, riwayat & dokumen
│   └── routes/api.php           # Endpoint publik (/requests, /objections) & admin (/a3n/*)
├── docker/
│   ├── entrypoint.sh            # Otomasi config/route/view cache & migrate saat startup
│   ├── nginx.Dockerfile         # Image Nginx 1.27 internal
│   ├── nginx.conf               # Aturan fastcgi & blokir akses .env/.log/.sql
│   └── php.ini                  # Konfigurasi upload & memory PHP-FPM
├── Dockerfile                   # Multi-stage build (Composer + Node 22 + PHP 8.4-FPM)
├── docker-compose.yml           # Orkestrasi app, nginx, db, redis, worker, scheduler, clamav, cloudflared
├── Makefile                     # Shortcut operasional (make up, down, logs, shell, migrate, build)
└── .env.example                 # Template konfigurasi produksi & SSO
```

---

## Prasyarat & Cara Menjalankan Lokal / Produksi

1. **Prasyarat:**
   - **Docker Engine** & **Docker Compose** (target produksi diuji pada Ubuntu 24.04 LTS).
   - **Node.js `22+`** (bila menjalankan frontend Vite secara terpisah di mode pengembangan).
2. **Konfigurasi Environment:**
   ```bash
   cp .env.example .env
   chmod 600 .env
   ```
   Sesuaikan `APP_URL`, `MYSQL_*` / `DB_*`, `REDIS_PASSWORD`, `PPID_ALLOWED_ORIGIN`, dan `CLOUDFLARE_TUNNEL_TOKEN` pada `.env`.
   Generate `APP_KEY` menggunakan container Composer/PHP sebelum menyalakan stack:
   ```bash
   docker run --rm -v "$(pwd)/backend:/app" -w /app composer:2 php artisan key:generate --show
   ```
3. **Persiapan Direktori Volume Persisten (Server Linux/Ubuntu):**
   ```bash
   sudo mkdir -p /media/storage/ppid-data/{mysql,redis,storage}
   sudo chown -R 33:33 /media/storage/ppid-data/storage
   sudo chmod 750 /media/storage/ppid-data/storage
   ```
4. **Build Image (pada Build Machine / CI) & Jalankan Layanan:**
   ```bash
   make build
   make up
   docker compose exec app php artisan ppid:create-admin
   ```
   *(Untuk mode pengembangan frontend terpisah: `npm install && npm run dev` di port `3000`.)*
5. **Perintah Operasional (`Makefile`):**
   - `make up` / `make down` / `make logs` / `make shell` / `make migrate` / `make config`.
   - ⚠️ Jangan menjalankan `docker compose down -v` di lingkungan produksi agar volume data tidak terhapus.

---

## Screenshots / Demo

| Tampilan | Pratinjau |
| :--- | :--- |
| Beranda Layanan Informasi Publik & Tracking Tiket | *(Tambahkan screenshot di sini)* |
| Formulir Permohonan Informasi & Unggahan Terverifikasi | *(Tambahkan screenshot di sini)* |
| Portal Admin (`/a3n`) & Riwayat Permohonan | *(Tambahkan screenshot di sini)* |

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](LICENSE).
