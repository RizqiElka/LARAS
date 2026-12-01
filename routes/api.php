<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PegawaiController;
use App\Http\Controllers\Api\PenggunaController;
use App\Http\Controllers\Api\PerjalananDinasController;
use App\Http\Controllers\Api\SppdController;
use App\Http\Controllers\Api\SsoController;
use App\Http\Controllers\Api\SuratTugasController;
use App\Http\Controllers\Api\TarifPerwalController;
use App\Http\Controllers\Api\VerifikasiController;
use Illuminate\Support\Facades\Route;

Route::post('sso/exchange', [SsoController::class, 'exchange']);
Route::post('auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    Route::get('dashboard', [DashboardController::class, 'index']);

    Route::get('surat-tugas', [SuratTugasController::class, 'index']);
    Route::get('surat-tugas/{suratTugas}', [SuratTugasController::class, 'show']);
    Route::get('sppd', [SppdController::class, 'index']);

    Route::middleware('role:super_admin,admin')->group(function () {
        Route::get('pegawai', [PegawaiController::class, 'index']);
        Route::post('pegawai/sync', [PegawaiController::class, 'sync']);
        Route::post('pegawai/eksternal', [PegawaiController::class, 'storeEksternal']);
        Route::post('surat-tugas', [SuratTugasController::class, 'store']);
        Route::put('surat-tugas/{suratTugas}', [SuratTugasController::class, 'update']);
        Route::patch('surat-tugas/{suratTugas}', [SuratTugasController::class, 'update']);
        Route::delete('surat-tugas/{suratTugas}', [SuratTugasController::class, 'destroy']);
    });

    Route::middleware('role:super_admin')->group(function () {
        Route::post('sppd', [SppdController::class, 'store']);
        Route::post('sppd/hitung-tarif', [SppdController::class, 'hitungTarif']);
        Route::post('sppd/{sppd}/kirim-verifikasi', [SppdController::class, 'kirimVerifikasi']);

        Route::apiResource('tarif-perwal', TarifPerwalController::class)->parameters(['tarif-perwal' => 'tarifPerwal']);
        Route::post('pengguna/role', [PenggunaController::class, 'updateRole']);
        Route::post('pengguna/sync', [PenggunaController::class, 'sync']);
        Route::apiResource('pengguna', PenggunaController::class);
    });

    Route::get('perjalanan-dinas', [PerjalananDinasController::class, 'index']);
    Route::get('perjalanan-dinas/{perjalananDinas}', [PerjalananDinasController::class, 'show']);

    Route::middleware('role:super_admin,admin,user')->group(function () {
        Route::post('perjalanan-dinas/{perjalananDinas}/laporan', [PerjalananDinasController::class, 'saveLaporan']);
        Route::post('perjalanan-dinas/{perjalananDinas}/laporan/submit', [PerjalananDinasController::class, 'submitLaporan']);
        Route::delete('perjalanan-dinas/{perjalananDinas}/laporan/foto/{foto}', [PerjalananDinasController::class, 'deleteFoto']);
    });

    Route::middleware('role:super_admin,sekretaris')->group(function () {
        Route::get('verifikasi', [VerifikasiController::class, 'index']);
        Route::post('verifikasi/{perjalananDinas}/setujui', [VerifikasiController::class, 'setujui']);
        Route::post('verifikasi/{perjalananDinas}/revisi', [VerifikasiController::class, 'revisi']);
        Route::post('verifikasi/{perjalananDinas}/buka-kembali', [VerifikasiController::class, 'bukaKembali']);
    });
});
