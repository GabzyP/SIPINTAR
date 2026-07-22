<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AppController;
use App\Http\Controllers\Api\DataController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\CenderamataController;
use App\Http\Controllers\Api\NotulenFileController;

// Auth routes (guest only)
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
Route::post('/register', [AuthController::class, 'register']);
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::get('/forgot-password', [PasswordResetController::class, 'request'])->middleware('guest')->name('password.request');
Route::post('/forgot-password', [PasswordResetController::class, 'email'])->middleware('guest')->name('password.email');
Route::get('/reset-password/{token}', [PasswordResetController::class, 'reset'])->middleware('guest')->name('password.reset');
Route::post('/reset-password', [PasswordResetController::class, 'update'])->middleware('guest')->name('password.update');

// Public Fallback route to serve cenderamata images directly if Apache/symlink falls through
Route::get('/storage/cenderamata/{filename}', function ($filename) {
    $paths = [
        public_path('storage/cenderamata/' . $filename),
        storage_path('app/public/cenderamata/' . $filename),
        storage_path('cenderamata/' . $filename),
        base_path('htdocs/storage/cenderamata/' . $filename),
        base_path('../htdocs/storage/cenderamata/' . $filename),
    ];
    foreach ($paths as $path) {
        if ($path && file_exists($path)) {
            return response()->file($path);
        }
    }
    abort(404, 'File gambar tidak ditemukan.');
});

// Public Fallback route to serve notulen files directly
Route::get('/storage/notulen_files/{year}/{month}/{filename}', function ($year, $month, $filename) {
    $relativePath = "notulen_files/{$year}/{$month}/{$filename}";
    $paths = [
        public_path('storage/' . $relativePath),
        storage_path('app/public/' . $relativePath),
    ];
    foreach ($paths as $path) {
        if ($path && file_exists($path)) {
            return response()->file($path);
        }
    }
    abort(404, 'File notulen tidak ditemukan.');
});

// API routes — Read (all authenticated users)
Route::middleware('auth')->group(function () {
    Route::get('/api/masterdata', [DataController::class, 'getMasterData']);
    
    // Profile
    Route::post('/api/profile/update', [AuthController::class, 'updateProfile']);

    // Notulen Files Drive
    Route::get('/api/notulen-files/{agendaId}', [NotulenFileController::class, 'index']);
    Route::post('/api/notulen-files/upload', [NotulenFileController::class, 'upload']);
    Route::delete('/api/notulen-files/{id}', [NotulenFileController::class, 'destroy']);

    // API routes — CUD (admin only)
    Route::post('/api/executives', [DataController::class, 'storeExecutive']);
    Route::put('/api/executives/{id}', [DataController::class, 'updateExecutive']);
    Route::delete('/api/executives/{id}', [DataController::class, 'deleteExecutive']);

    Route::match(['get', 'post'], '/api/agendas/scan-image', [DataController::class, 'scanAgendaImage']);
    Route::post('/api/agendas', [DataController::class, 'storeAgenda']);
    Route::post('/api/agendas/batch', [DataController::class, 'storeAgendaBatch']);
    Route::get('/api/agendas/{id}', [DataController::class, 'getAgenda']);
    Route::put('/api/agendas/{id}', [DataController::class, 'updateAgenda']);
    Route::put('/api/agendas/{id}/status', [DataController::class, 'updateAgendaStatus']);
    Route::put('/api/agendas/{id}/notulen', [DataController::class, 'updateNotulen']);
    Route::delete('/api/agendas/{id}', [DataController::class, 'deleteAgenda']);

    Route::post('/api/dispositions', [DataController::class, 'storeDisposition']);
    Route::put('/api/dispositions/{id}/status', [DataController::class, 'updateDispositionStatus']);
    Route::delete('/api/dispositions/{id}', [DataController::class, 'deleteDisposition']);

    Route::post('/api/categories', [DataController::class, 'storeCategory']);
    Route::put('/api/categories/{id}', [DataController::class, 'updateCategory']);
    Route::delete('/api/categories/{id}', [DataController::class, 'deleteCategory']);

    Route::post('/api/institutions', [DataController::class, 'storeInstitution']);
    Route::put('/api/institutions/{id}', [DataController::class, 'updateInstitution']);
    Route::delete('/api/institutions/{id}', [DataController::class, 'deleteInstitution']);

    Route::post('/api/locations', [DataController::class, 'storeLocation']);
    Route::put('/api/locations/{id}', [DataController::class, 'updateLocation']);
    Route::delete('/api/locations/{id}', [DataController::class, 'deleteLocation']);

    Route::post('/api/officers', [DataController::class, 'storeOfficer']);
    Route::put('/api/officers/{id}', [DataController::class, 'updateOfficer']);
    Route::delete('/api/officers/{id}', [DataController::class, 'deleteOfficer']);

    // Cenderamata
    Route::post('/api/cenderamatas', [CenderamataController::class, 'store']);
    Route::post('/api/cenderamatas/{id}', [CenderamataController::class, 'update']);
    Route::delete('/api/cenderamatas/{id}', [CenderamataController::class, 'destroy']);
    Route::get('/api/cenderamatas-export', [CenderamataController::class, 'exportExcel']);
    Route::get('/api/cenderamatas/{id}/pdf', [CenderamataController::class, 'downloadPdf']);

    // Main app (catch-all, must be last)
    Route::get('/{any?}', [AppController::class, 'index'])->where('any', '.*');
});
