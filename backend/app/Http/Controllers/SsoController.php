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
            return redirect('/admin?sso_error=' . urlencode($errorMsg));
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
                return redirect('/admin?sso_error=' . urlencode('Gagal menukarkan token dengan Lawangsewu: ' . $response->body()));
            }

            $tokenData = $response->json();
            $accessToken = $tokenData['access_token'] ?? null;
            if (!$accessToken) {
                return redirect('/admin?sso_error=' . urlencode('Access token Lawangsewu tidak ditemukan.'));
            }

            // Fetch user profile from Lawangsewu
            $userResponse = Http::withToken($accessToken)->timeout(10)
                ->get(rtrim($config['url'], '/') . '/api/user');

            if (!$userResponse->successful()) {
                return redirect('/admin?sso_error=' . urlencode('Gagal mengambil data profil pengguna dari Lawangsewu.'));
            }

            $lawangsewuUser = $userResponse->json();
            $email = strtolower($lawangsewuUser['email'] ?? '');
            if (!$email) {
                return redirect('/admin?sso_error=' . urlencode('Email pengguna tidak terdaftar di akun Lawangsewu.'));
            }

            // Map role: superadmin/admin in Lawangsewu becomes admin in PPID, others become petugas
            $role = (!empty($lawangsewuUser['is_superadmin']) || ($lawangsewuUser['role'] ?? '') === 'admin') 
                ? 'admin' 
                : 'petugas';

            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'name' => $lawangsewuUser['name'] ?? $lawangsewuUser['alias'] ?? 'Aparatur PA Semarang',
                    'password' => Str::random(32),
                    'role' => $role,
                    'is_active' => true,
                ]
            );

            if (!$user->is_active) {
                return redirect('/admin?sso_error=' . urlencode('Akun PPID Anda dinonaktifkan oleh administrator.'));
            }

            // Generate personal access token
            $user->tokens()->delete();
            $sanctumToken = $user->createToken('ppid-sso', [$user->role])->plainTextToken;

            return redirect('/admin?sso_token=' . urlencode($sanctumToken));
        } catch (\Throwable $e) {
            return redirect('/admin?sso_error=' . urlencode('Terjadi kendala koneksi SSO: ' . $e->getMessage()));
        }
    }
}
