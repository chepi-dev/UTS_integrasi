<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('konsinyasi', function (Blueprint $table) {
            $table->unsignedInteger('nominal_deposit')->default(0)->after('status');
            $table->string('status_deposit', 20)->default('DITAHAN')->after('nominal_deposit'); // DITAHAN | DIKEMBALIKAN
        });
    }

    public function down(): void
    {
        Schema::table('konsinyasi', function (Blueprint $table) {
            $table->dropColumn(['nominal_deposit', 'status_deposit']);
        });
    }
};
