<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('nip')->nullable()->after('email');
            $table->string('role')->default('user')->after('nip');
        });

        Schema::create('pegawai_caches', function (Blueprint $table) {
            $table->id();
            $table->string('nip')->unique();
            $table->string('nama');
            $table->string('jabatan');
            $table->string('golongan');
            $table->string('unit_kerja');
            $table->timestamps();
        });

        Schema::create('tarif_perwals', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_perwal');
            $table->string('golongan');
            $table->string('tujuan_zona');
            $table->unsignedBigInteger('uang_harian')->default(0);
            $table->unsignedBigInteger('biaya_transportasi')->default(0);
            $table->unsignedBigInteger('biaya_penginapan')->default(0);
            $table->date('berlaku_mulai');
            $table->timestamps();
        });

        Schema::create('surat_tugas', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_surat')->unique();
            $table->text('dasar_penugasan');
            $table->text('maksud_tujuan');
            $table->string('tempat_tujuan');
            $table->date('tanggal_berangkat');
            $table->date('tanggal_kembali');
            $table->string('alat_angkut');
            $table->string('created_by')->nullable();
            $table->timestamps();
        });

        Schema::create('surat_tugas_pegawai', function (Blueprint $table) {
            $table->id();
            $table->foreignId('surat_tugas_id')->constrained('surat_tugas')->cascadeOnDelete();
            $table->foreignId('pegawai_id')->constrained('pegawai_caches')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('perjalanan_dinas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('surat_tugas_id')->constrained('surat_tugas')->cascadeOnDelete();
            $table->string('status')->default('Surat tugas dibuat');
            $table->text('catatan_revisi')->nullable();
            $table->string('verified_by')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('sppds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perjalanan_dinas_id')->constrained('perjalanan_dinas')->cascadeOnDelete();
            $table->string('nomor_sppd')->unique();
            $table->unsignedBigInteger('uang_harian')->default(0);
            $table->unsignedBigInteger('biaya_transportasi')->default(0);
            $table->unsignedBigInteger('biaya_penginapan')->default(0);
            $table->unsignedBigInteger('biaya_lainnya')->default(0);
            $table->unsignedBigInteger('total_biaya')->default(0);
            $table->string('catatan_perwal')->nullable();
            $table->boolean('is_final')->default(false);
            $table->timestamps();
        });

        Schema::create('laporans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perjalanan_dinas_id')->constrained('perjalanan_dinas')->cascadeOnDelete();
            $table->text('dasar_pelaksanaan');
            $table->text('tujuan');
            $table->string('waktu_pelaksanaan');
            $table->string('tempat');
            $table->text('hasil');
            $table->string('status')->default('draf');
            $table->timestamps();
        });

        Schema::create('laporan_fotos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('laporan_id')->constrained('laporans')->cascadeOnDelete();
            $table->string('file_path');
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->string('user_role')->nullable();
            $table->string('action');
            $table->string('subject_type')->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('laporan_fotos');
        Schema::dropIfExists('laporans');
        Schema::dropIfExists('sppds');
        Schema::dropIfExists('perjalanan_dinas');
        Schema::dropIfExists('surat_tugas_pegawai');
        Schema::dropIfExists('surat_tugas');
        Schema::dropIfExists('tarif_perwals');
        Schema::dropIfExists('pegawai_caches');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['nip', 'role']);
        });
    }
};
