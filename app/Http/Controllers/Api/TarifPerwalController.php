<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TarifPerwal;
use Illuminate\Http\Request;

class TarifPerwalController extends Controller
{
    public function index()
    {
        return response()->json(['data' => TarifPerwal::orderByDesc('berlaku_mulai')->get()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nomor_perwal' => 'required|string|max:255',
            'golongan' => 'required|string|max:100',
            'tujuan_zona' => 'required|string|max:150',
            'uang_harian' => 'required|numeric|min:0',
            'biaya_transportasi' => 'required|numeric|min:0',
            'biaya_penginapan' => 'required|numeric|min:0',
            'berlaku_mulai' => 'required|date',
        ]);

        return response()->json(['data' => TarifPerwal::create($validated)], 201);
    }

    public function update(Request $request, TarifPerwal $tarifPerwal)
    {
        $validated = $request->validate([
            'nomor_perwal' => 'required|string|max:255',
            'golongan' => 'required|string|max:100',
            'tujuan_zona' => 'required|string|max:150',
            'uang_harian' => 'required|numeric|min:0',
            'biaya_transportasi' => 'required|numeric|min:0',
            'biaya_penginapan' => 'required|numeric|min:0',
            'berlaku_mulai' => 'required|date',
        ]);

        $tarifPerwal->update($validated);
        return response()->json(['data' => $tarifPerwal]);
    }

    public function destroy(TarifPerwal $tarifPerwal)
    {
        $tarifPerwal->delete();
        return response()->json(['message' => 'Tarif dihapus']);
    }
}
