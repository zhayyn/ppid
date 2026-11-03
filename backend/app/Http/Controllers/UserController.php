<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(in_array($request->user()->role, ['superadmin', 'admin'], true), 403, 'Akses ditolak. Hanya administrator yang dapat mengelola pengguna.');

        $users = User::select(['id', 'name', 'email', 'role', 'is_active', 'created_at'])
            ->orderBy('id', 'asc')
            ->get();

        return response()->json(['data' => $users]);
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless(in_array($request->user()->role, ['superadmin', 'admin'], true), 403, 'Akses ditolak. Hanya administrator yang dapat menambahkan pengguna.');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'in:superadmin,admin,atasan_ppid,petugas'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if ($validated['role'] === 'superadmin' && !$this->isSuperAdmin($request->user())) {
            abort(403, 'Hanya Superadmin yang dapat menetapkan role Superadmin.');
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'password' => $validated['password'],
            'role' => $validated['role'],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'Pengguna berhasil ditambahkan.',
            'data' => $user->only(['id', 'name', 'email', 'role', 'is_active', 'created_at']),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        abort_unless(in_array($request->user()->role, ['superadmin', 'admin'], true), 403, 'Akses ditolak. Hanya administrator yang dapat mengedit pengguna.');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email,' . $user->id],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', 'in:superadmin,admin,atasan_ppid,petugas'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if (($validated['role'] === 'superadmin' || $user->role === 'superadmin') && !$this->isSuperAdmin($request->user())) {
            abort(403, 'Hanya Superadmin yang dapat mengubah akun Superadmin.');
        }

        $updateData = [
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'role' => $validated['role'],
            'is_active' => $validated['is_active'] ?? $user->is_active,
        ];

        if (!empty($validated['password'])) {
            $updateData['password'] = $validated['password'];
            $user->tokens()->delete();
        }

        $user->update($updateData);

        return response()->json([
            'message' => 'Data pengguna berhasil diperbarui.',
            'data' => $user->only(['id', 'name', 'email', 'role', 'is_active', 'created_at']),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        abort_unless(in_array($request->user()->role, ['superadmin', 'admin'], true), 403, 'Akses ditolak. Hanya administrator yang dapat menghapus pengguna.');
        abort_if($request->user()->id === $user->id, 422, 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.');
        if ($user->role === 'superadmin' && !$this->isSuperAdmin($request->user())) {
            abort(403, 'Hanya Superadmin yang dapat menghapus akun Superadmin.');
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Pengguna berhasil dihapus.']);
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
