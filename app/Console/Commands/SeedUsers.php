<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class SeedUsers extends Command
{
    protected $signature = 'seed:users';
    protected $description = 'Seed default admin and viewer users';

    public function handle()
    {
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin','viewer','notulen','cenderamata','penghargaan') NOT NULL DEFAULT 'viewer'");
        $this->info('Role enum updated.');

        // Clear existing users
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        DB::table('users')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        DB::table('users')->insert([
            [
                'name' => 'Admin ADPIM',
                'email' => 'admin@adpim.go.id',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Viewer',
                'email' => 'viewer@adpim.go.id',
                'password' => Hash::make('viewer123'),
                'role' => 'viewer',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        $this->info('Users seeded: admin@adpim.go.id / admin123, viewer@adpim.go.id / viewer123');
    }
}
