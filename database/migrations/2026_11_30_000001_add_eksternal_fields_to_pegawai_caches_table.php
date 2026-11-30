<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pegawai_caches', function (Blueprint $table) {
            $table->string('nip')->nullable()->change();
            $table->string('instansi')->nullable()->default('Bapperida Kota Pekalongan')->after('nama');
            $table->boolean('is_eksternal')->default(false)->after('unit_kerja');
        });
    }

    public function down(): void
    {
        Schema::table('pegawai_caches', function (Blueprint $table) {
            $table->dropColumn(['instansi', 'is_eksternal']);
            $table->string('nip')->nullable(false)->change();
        });
    }
};
