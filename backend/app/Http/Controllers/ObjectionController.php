<?php

namespace App\Http\Controllers;

use App\Models\Objection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ObjectionController extends Controller
{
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
            'registration_number' => ['required', 'string', 'exists:information_requests,registration_number'],
            'applicant_name' => ['required', 'string', 'max:150'],
            'national_id' => ['required', 'digits:16'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['required', 'email', 'max:150'],
            'reason' => ['required', 'string', 'max:255'],
            'explanation' => ['required', 'string', 'max:10000'],
        ], [
            'national_id.digits' => $nationalIdDigitsMsg,
            'national_id.required' => $nationalIdReqMsg,
        ]);

        $record = Objection::create([
            ...$data,
            'objection_number' => sprintf('KBR-PPID/PASMG/%s/%s/%03d', now()->year, now()->format('m'), random_int(100, 999)),
            'submitted_at' => now()->toDateString(),
            'status' => 'Diajukan ke Atasan PPID',
        ]);

        return response()->json(['data' => $record], 201);
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => Objection::latest()->limit(200)->get()]);
    }

    public function update(Request $request, Objection $objection): JsonResponse
    {
        $user = $request->user();
        $isSuperAdmin = $this->isSuperAdmin($user);
        abort_unless($isSuperAdmin || in_array($user->role, ['superadmin', 'admin', 'atasan_ppid'], true), 403);

        $rules = [
            'status' => ['required', 'in:Diajukan ke Atasan PPID,Sedang Ditinjau Atasan PPID,Tanggapan Diterbitkan'],
            'supervisor_response' => ['nullable', 'string', 'max:10000'],
        ];

        if ($isSuperAdmin) {
            $rules = array_merge($rules, [
                'applicant_name' => ['sometimes', 'required', 'string', 'max:150'],
                'national_id' => ['sometimes', 'required', 'digits:16'],
                'phone' => ['sometimes', 'required', 'string', 'max:30'],
                'email' => ['sometimes', 'required', 'email', 'max:150'],
                'reason' => ['sometimes', 'required', 'string', 'max:255'],
                'explanation' => ['sometimes', 'required', 'string', 'max:10000'],
            ]);
        }

        $data = $request->validate($rules);
        $objection->update($data);

        return response()->json(['data' => $objection->fresh()]);
    }

    public function destroy(Request $request, Objection $objection): JsonResponse
    {
        abort_unless(
            $this->isSuperAdmin($request->user()),
            403,
            'Akses ditolak. Hanya Superadmin yang dapat menghapus data keberatan informasi.'
        );

        $objection->delete();

        return response()->json(['message' => 'Data keberatan informasi berhasil dihapus.']);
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
}