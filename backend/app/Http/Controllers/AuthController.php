<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::where('email', $credentials['email'])->where('is_active', true)->first();
        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Email atau password salah.'], 401);
        }

        $user->tokens()->delete();
        $token = $user->createToken('ppid-admin', [$user->role])->plainTextToken;

        return response()->json([
            'token' => $token,
            'admin' => $this->presentAdmin($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Sesi berhasil diakhiri.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['admin' => $this->presentAdmin($request->user())]);
    }

    private function presentAdmin(User $user): array
    {
        $superEmail = strtolower((string) config('services.lawangsewu.superadmin_email', 'dbprakom@gmail.com'));
        $isSuperAdmin = $user->role === 'superadmin'
            || ($superEmail !== '' && strtolower((string) $user->email) === $superEmail);

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $isSuperAdmin && $user->role === 'admin' ? 'superadmin' : $user->role,
            'is_superadmin' => $isSuperAdmin,
        ];
    }
}