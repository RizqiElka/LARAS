<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('surat_tugas', function (Blueprint $table) {
            $table->text('dasar_surat_2')->nullable()->after('dasar_penugasan');
            $table->text('dasar_surat_3')->nullable()->after('dasar_surat_2');
            $table->date('tanggal_spt')->nullable()->after('tanggal_kembali');
            $table->string('alat_angkut')->default('Kendaraan Dinas')->change();
        });
    }

    public function down(): void
    {
        Schema::table('surat_tugas', function (Blueprint $table) {
            $table->dropColumn(['dasar_surat_2', 'dasar_surat_3', 'tanggal_spt']);
        });
    }
};
