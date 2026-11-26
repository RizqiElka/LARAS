<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PenggunaController extends Controller
{
    public function index()
    {
        return response()->json(['data' => User::orderBy('name')->get()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'nip' => 'nullable|string|max:50',
            'role' => 'required|in:super_admin,admin,user,sekretaris',
        ]);

        $user = User::create([
            ...$validated,
            'password' => Hash::make('password'),
        ]);

        return response()->json(['data' => $user], 201);
    }

    public function update(Request $request, User $pengguna)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $pengguna->id,
            'nip' => 'nullable|string|max:50',
            'role' => 'required|in:super_admin,admin,user,sekretaris',
        ]);

        $pengguna->update($validated);
        return response()->json(['data' => $pengguna]);
    }

    public function destroy(User $pengguna)
    {
        $pengguna->delete();
        return response()->json(['message' => 'Pengguna dihapus']);
    }
}
