<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class SsoController extends Controller
{
    public function redirect(Request $request): JsonResponse
    {
        $config = config('services.lawangsewu');
        if (empty($config['client_id']) || empty($config['client_secret'])) {
            return response()->json([
                'enabled' => false,
                'message' => 'SSO Lawangsewu belum dikonfigurasi (CLIENT_ID atau CLIENT_SECRET belum diatur di .env).',
            ], 400);
        }

        $state = Str::random(40);
        $query = http_build_query([
            'client_id' => $config['client_id'],
            'redirect_uri' => $config['redirect'],
            'response_type' => 'code',
            'scope' => '',
            'state' => $state,
        ]);

        return response()->json([
            'enabled' => true,
            'redirect_url' => rtrim($config['url'], '/') . '/oauth/authorize?' . $query,
        ]);
    }

    public function callback(Request $request): RedirectResponse
    {
        $code = $request->query('code');
        if (!$code) {
            $errorMsg = $request->query('error_description') ?: 'Otorisasi SSO Lawangsewu dibatalkan atau kode otorisasi tidak ditemukan.';
            return redirect('/a3n?sso_error=' . urlencode($errorMsg));
        }

        $config = config('services.lawangsewu');

        try {
            // Exchange code for token
            $response = Http::asForm()->timeout(15)->post(rtrim($config['url'], '/') . '/oauth/token', [
                'grant_type' => 'authorization_code',
                'client_id' => $config['client_id'],
                'client_secret' => $config['client_secret'],
                'redirect_uri' => $config['redirect'],
                'code' => $code,
            ]);

            if (!$response->successful()) {
                return redirect('/a3n?sso_error=' . urlencode('Gagal menukarkan token dengan Lawangsewu: ' . $response->body()));
            }

            $tokenData = $response->json();
            $accessToken = $tokenData['access_token'] ?? null;
            if (!$accessToken) {
                return redirect('/a3n?sso_error=' . urlencode('Access token Lawangsewu tidak ditemukan.'));
            }

            // Fetch user profile from Lawangsewu
            $userResponse = Http::withToken($accessToken)->timeout(10)
                ->get(rtrim($config['url'], '/') . '/api/user');

            if (!$userResponse->successful()) {
                return redirect('/a3n?sso_error=' . urlencode('Gagal mengambil data profil pengguna dari Lawangsewu.'));
            }

            $lawangsewuUser = $userResponse->json();
            $email = strtolower($lawangsewuUser['email'] ?? '');
            if (!$email) {
                return redirect('/a3n?sso_error=' . urlencode('Email pengguna tidak terdaftar di akun Lawangsewu.'));
            }

            // Sinkronisasi role PPID dari Lawangsewu SSO (mendukung superadmin, admin, atasan_ppid, petugas, atau none)
            $ppidRole = $lawangsewuUser['ppid_role'] ?? null;
            if ($ppidRole === 'none') {
                return redirect('/a3n?sso_error=' . urlencode('Akses PPID untuk akun Anda dinonaktifkan di portal SSO Lawangsewu.'));
            }

            if (!in_array($ppidRole, ['superadmin', 'admin', 'atasan_ppid', 'petugas'], true)) {
                if (!empty($lawangsewuUser['is_superadmin'])) {
                    $ppidRole = 'superadmin';
                } elseif (($lawangsewuUser['role'] ?? '') === 'admin') {
                    $ppidRole = 'admin';
                } elseif (($lawangsewuUser['role'] ?? '') === 'useradmin') {
                    $ppidRole = 'atasan_ppid';
                } else {
                    $ppidRole = 'petugas';
                }
            }

            $existingUser = User::where('email', $email)->first();
            if ($existingUser) {
                $existingUser->update([
                    'name' => $lawangsewuUser['name'] ?? $lawangsewuUser['alias'] ?? $existingUser->name,
                    'role' => $ppidRole,
                ]);
                $user = $existingUser->fresh();
            } else {
                $user = User::create([
                    'email' => $email,
                    'name' => $lawangsewuUser['name'] ?? $lawangsewuUser['alias'] ?? 'Aparatur PA Semarang',
                    'password' => Str::random(32),
                    'role' => $ppidRole,
                    'is_active' => true,
                ]);
            }

            if (!$user->is_active) {
                return redirect('/a3n?sso_error=' . urlencode('Akun PPID Anda dinonaktifkan oleh administrator.'));
            }

            // Generate personal access token
            $user->tokens()->delete();
            $sanctumToken = $user->createToken('ppid-sso', [$user->role])->plainTextToken;

            return redirect('/a3n?sso_token=' . urlencode($sanctumToken));
        } catch (\Throwable $e) {
            return redirect('/a3n?sso_error=' . urlencode('Terjadi kendala koneksi SSO: ' . $e->getMessage()));
        }
    }
}
