<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('dispositions')->truncate();
        DB::table('agendas')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        Schema::table('agendas', function (Blueprint $table) {
            $table->dropForeign(['executive_id']);
            $table->dropColumn('executive_id');
            $table->json('executive_ids')->nullable()->after('id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('agendas', function (Blueprint $table) {
            $table->dropColumn('executive_ids');
            $table->string('executive_id', 50)->nullable()->after('id');
            $table->foreign('executive_id')->references('id')->on('executives')->onDelete('cascade');
        });
    }
};
