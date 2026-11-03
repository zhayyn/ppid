<?php

namespace App\Http\Controllers;

use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Ringkasan agregat permohonan & keberatan informasi untuk Pusat Laporan Lawangsewu.
 *
 * Aman-by-design: hanya mengembalikan jumlah (agregat) dengan label dari daftar tertutup.
 * Tidak pernah mengembalikan nama, NIK, telepon, email, alamat, isi permohonan, atau berkas.
 * Diakses server-ke-server dengan bearer token rahasia (PPID_REPORT_TOKEN), bukan sesi pengguna.
 */
class ReportSummaryController extends Controller
{
    private const STATUSES = [
        'Pendaftaran Diterima', 'Verifikasi Petugas', 'Penelusuran Dokumen',
        'Penetapan & Penyiapan', 'Siap Diambil / Terkirim', 'Ditolak (Dikecualikan)',
    ];

    private const OBJECTION_STATUSES = [
        'Diajukan ke Atasan PPID', 'Sedang Ditinjau Atasan PPID', 'Tanggapan Diterbitkan',
    ];

    private const APPLICANT_CATEGORIES = [
        'Perorangan', 'Badan Hukum', 'Kuasa Hukum', 'Organisasi Masyarakat', 'Media / Peneliti',
    ];

    private const ACCESS_METHODS = [
        'Melihat / Membaca / Mendengarkan / Mencatat',
        'Mendapatkan Salinan Informasi (Hardcopy / Softcopy)',
    ];

    private const DELIVERY_METHODS = [
        'Mengambil Langsung di Meja PTSP', 'Kurir', 'Pos Tercatat', 'Email (Digital PDF)', 'WhatsApp (Sinofita)',
    ];

    public function __invoke(Request $request): JsonResponse
    {
        $expected = (string) config('services.report_summary.token');
        if ($expected === '') {
            return $this->fail('Integrasi laporan belum dikonfigurasi.', 503);
        }
        if (! hash_equals($expected, (string) $request->bearerToken())) {
            return $this->fail('Tidak diizinkan.', 401);
        }

        $data = $request->validate([
            'start' => ['required', 'date_format:Y-m-d'],
            'end' => ['required', 'date_format:Y-m-d', 'after_or_equal:start'],
        ]);

        // Periode dalam WIB (akhir inklusif); kolom created_at tersimpan dalam UTC.
        $start = CarbonImmutable::createFromFormat('!Y-m-d', $data['start'], 'Asia/Jakarta');
        $endExclusive = CarbonImmutable::createFromFormat('!Y-m-d', $data['end'], 'Asia/Jakarta')->addDay();
        if ($start->diffInDays($endExclusive) > 366) {
            return $this->fail('Periode maksimal 366 hari.', 422);
        }
        $from = $start->utc()->format('Y-m-d H:i:s');
        $to = $endExclusive->utc()->format('Y-m-d H:i:s');

        $requests = DB::table('information_requests')->where('created_at', '>=', $from)->where('created_at', '<', $to);
        $objections = DB::table('objections')->where('created_at', '>=', $from)->where('created_at', '<', $to);

        $day = 'DATE(DATE_ADD(created_at, INTERVAL 7 HOUR))';
        $firstRecorded = DB::table('information_requests')->min('created_at');

        return response()->json([
            'ok' => true,
            'schema_version' => 1,
            'generated_at' => now()->toIso8601String(),
            'period' => ['start' => $data['start'], 'end' => $data['end'], 'timezone' => 'Asia/Jakarta'],
            'first_recorded_date' => $firstRecorded
                ? CarbonImmutable::parse($firstRecorded, 'UTC')->setTimezone('Asia/Jakarta')->toDateString()
                : null,
            'requests' => [
                'total' => (clone $requests)->count(),
                'with_identity_document' => (clone $requests)->whereNotNull('document_id')->count(),
                'by_status' => $this->grouped(clone $requests, 'status', self::STATUSES),
                'by_applicant_category' => $this->grouped(clone $requests, 'applicant_category', self::APPLICANT_CATEGORIES),
                'by_access_method' => $this->grouped(clone $requests, 'access_method', self::ACCESS_METHODS),
                'by_delivery_method' => $this->grouped(clone $requests, 'delivery_method', self::DELIVERY_METHODS),
                'daily' => $this->daily(clone $requests, $day),
            ],
            'objections' => [
                'total' => (clone $objections)->count(),
                'by_status' => $this->grouped(clone $objections, 'status', self::OBJECTION_STATUSES),
                'daily' => $this->daily(clone $objections, $day),
            ],
        ])->header('Cache-Control', 'no-store, private');
    }

    /** Hitung per kolom; nilai di luar daftar tertutup digabung menjadi "Lainnya". */
    private function grouped($query, string $column, array $known): array
    {
        $rows = $query->select($column)->selectRaw('COUNT(*) AS n')->groupBy($column)->pluck('n', $column);
        $out = [];
        $other = 0;
        foreach ($rows as $label => $n) {
            if (in_array($label, $known, true)) {
                $out[$label] = (int) $n;
            } else {
                $other += (int) $n;
            }
        }
        if ($other > 0) {
            $out['Lainnya'] = $other;
        }

        return $out;
    }

    private function daily($query, string $daySql): array
    {
        return $query->selectRaw("$daySql AS day, COUNT(*) AS n")->groupByRaw($daySql)->pluck('n', 'day')
            ->map(fn ($n) => (int) $n)->all();
    }

    private function fail(string $message, int $status): JsonResponse
    {
        return response()->json(['ok' => false, 'message' => $message], $status)->header('Cache-Control', 'no-store');
    }
}

