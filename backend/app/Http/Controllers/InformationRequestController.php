<?php

namespace App\Http\Controllers;

use App\Models\InformationRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class InformationRequestController extends Controller
{
    private const STATUSES = [
        'Pendaftaran Diterima', 'Verifikasi Petugas', 'Penelusuran Dokumen',
        'Penetapan & Penyiapan', 'Siap Diambil / Terkirim', 'Ditolak (Dikecualikan)',
    ];

    public function store(Request $request): JsonResponse
    {
        $lang = strtolower((string) ($request->header('Accept-Language') ?: $request->input('lang', 'id')));
        if (str_starts_with($lang, 'en')) {
            $nationalIdDigitsMsg = 'The national ID field must be 16 digits.';
            $nationalIdReqMsg = 'The national ID field is required.';
        } elseif (str_starts_with($lang, 'ar')) {
            $nationalIdDigitsMsg = 'يجب أن يتكون رقم الهوية الوطنية (NIK) من ١٦ رقمًا.';
            $nationalIdReqMsg = 'حقل رقم الهوية الوطنية مطلوب.';
        } else {
            $nationalIdDigitsMsg = 'Nomor Induk Kependudukan (NIK) harus terdiri dari 16 digit angka.';
            $nationalIdReqMsg = 'Nomor Induk Kependudukan (NIK) wajib diisi.';
        }

        $data = $request->validate([
            'applicant_category' => ['required', 'string', 'max:50'],
            'full_name' => ['required', 'string', 'max:150'],
            'national_id' => ['required', 'digits:16'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['required', 'email', 'max:150'],
            'address' => ['required', 'string', 'max:2000'],
            'occupation' => ['nullable', 'string', 'max:100'],
            'information_classification' => ['required', 'string', 'max:100'],
            'information_detail' => ['required', 'string', 'max:10000'],
            'purpose' => ['required', 'string', 'max:5000'],
            'access_method' => ['required', 'string', 'max:150'],
            'delivery_method' => ['required', 'string', 'max:100'],
            'document_token' => ['nullable', 'uuid'],
        ], [
            'national_id.digits' => $nationalIdDigitsMsg,
            'national_id.required' => $nationalIdReqMsg,
        ]);

        $documentId = null;
        if (!empty($data['document_token'])) {
            $documentId = DB::table('uploaded_documents')
                ->where('token', $data['document_token'])
                ->where('scan_status', 'clean')
                ->value('id');
            abort_unless($documentId, 422, 'Dokumen belum lolos pemeriksaan keamanan.');
        }
        unset($data['document_token']);

        $requestRecord = InformationRequest::create([
            ...$data,
            'registration_number' => $this->registrationNumber(),
            'submitted_at' => now()->toDateString(),
            'estimated_completed_at' => now()->addWeekdays(14)->toDateString(),
            'status' => self::STATUSES[0],
            'document_id' => $documentId,
            'staff_note' => 'Berkas masuk antrean verifikasi Meja Informasi PTSP.',
        ]);

        return response()->json(['data' => $requestRecord], 201);
    }

    public function track(Request $request): JsonResponse
    {
        $query = $request->validate(['query' => ['required', 'string', 'max:150']])['query'];
        $records = InformationRequest::query()
            ->where(fn ($builder) => $builder
                ->where('registration_number', $query)
                ->orWhere('national_id', $query)
                ->orWhere('email', $query))
            ->latest('id')->limit(10)->get([
                'id', 'registration_number', 'submitted_at', 'estimated_completed_at', 'status',
                'full_name', 'information_classification', 'information_detail',
                'access_method', 'delivery_method', 'staff_note',
            ]);

        return response()->json(['data' => $records]);
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => InformationRequest::with('document')->latest()->limit(200)->get()]);
    }

    public function downloadDocument(InformationRequest $informationRequest)
    {
        abort_unless($informationRequest->document_id, 404, 'Dokumen identitas tidak dilampirkan pada permohonan ini.');
        $document = $informationRequest->document;
        abort_unless($document, 404, 'Data dokumen tidak ditemukan.');

        $storage = Storage::disk('local');
        abort_unless($storage->exists($document->path), 404, 'File fisik dokumen tidak ditemukan di server.');

        return $storage->response(
            $document->path,
            $document->original_name,
            ['Content-Type' => $document->mime_type]
        );
    }

    public function update(Request $request, InformationRequest $informationRequest): JsonResponse
    {
        $user = $request->user();
        $isSuperAdmin = $this->isSuperAdmin($user);

        $rules = [
            'status' => ['required', 'string', 'in:' . implode(',', self::STATUSES)],
            'staff_note' => ['nullable', 'string', 'max:5000'],
        ];

        if ($isSuperAdmin) {
            $rules = array_merge($rules, [
                'applicant_category' => ['sometimes', 'required', 'string', 'max:50'],
                'full_name' => ['sometimes', 'required', 'string', 'max:150'],
                'national_id' => ['sometimes', 'required', 'digits:16'],
                'phone' => ['sometimes', 'required', 'string', 'max:30'],
                'email' => ['sometimes', 'required', 'email', 'max:150'],
                'address' => ['sometimes', 'required', 'string', 'max:2000'],
                'occupation' => ['nullable', 'string', 'max:100'],
                'information_classification' => ['sometimes', 'required', 'string', 'max:100'],
                'information_detail' => ['sometimes', 'required', 'string', 'max:10000'],
                'purpose' => ['sometimes', 'required', 'string', 'max:5000'],
                'access_method' => ['sometimes', 'required', 'string', 'max:150'],
                'delivery_method' => ['sometimes', 'required', 'string', 'max:100'],
            ]);
        }

        $data = $request->validate($rules);

        DB::transaction(function () use ($data, $informationRequest, $request): void {
            $oldStatus = $informationRequest->status;
            $informationRequest->update($data);
            if ($oldStatus !== $data['status']) {
                $informationRequest->histories()->create([
                    'user_id' => $request->user()->id,
                    'old_status' => $oldStatus,
                    'new_status' => $data['status'],
                    'note' => $data['staff_note'] ?? null,
                ]);
            }
        });

        return response()->json(['data' => $informationRequest->fresh()->load('document')]);
    }

    public function destroy(Request $request, InformationRequest $informationRequest): JsonResponse
    {
        abort_unless(
            $this->isSuperAdmin($request->user()),
            403,
            'Akses ditolak. Hanya Superadmin yang dapat menghapus data permohonan informasi.'
        );

        DB::transaction(function () use ($informationRequest): void {
            $informationRequest->histories()->delete();
            $informationRequest->delete();
        });

        return response()->json(['message' => 'Permohonan informasi berhasil dihapus.']);
    }

    private function isSuperAdmin($user): bool
    {
        if (!$user) {
            return false;
        }
        if ($user->role === 'superadmin') {
            return true;
        }
        $superEmail = strtolower((string) config('services.lawangsewu.superadmin_email', 'dbprakom@gmail.com'));
        return $superEmail !== '' && strtolower((string) $user->email) === $superEmail;
    }

    private function registrationNumber(): string
    {
        do {
            $number = sprintf('REG-PPID/PASMG/%s/%s/%04d', now()->year, now()->format('m'), random_int(1000, 9999));
        } while (InformationRequest::where('registration_number', $number)->exists());

        return $number;
    }
}