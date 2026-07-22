<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class NotulenFileController extends Controller
{
    /**
     * Prune files older than 30 days from storage & database.
     */
    protected static function pruneExpiredFiles(): void
    {
        try {
            $threshold = Carbon::now()->subDays(30);
            $expiredFiles = DB::table('notulen_files')
                ->where('created_at', '<=', $threshold)
                ->get();

            foreach ($expiredFiles as $file) {
                if (!empty($file->file_path)) {
                    // Try deleting from storage disk
                    if (Storage::disk('public')->exists($file->file_path)) {
                        Storage::disk('public')->delete($file->file_path);
                    }
                    // Fallback direct path delete
                    $fullPath = storage_path('app/public/' . $file->file_path);
                    if (file_exists($fullPath)) {
                        @unlink($fullPath);
                    }
                    $publicPath = public_path('storage/' . $file->file_path);
                    if (file_exists($publicPath)) {
                        @unlink($publicPath);
                    }
                }
            }

            if ($expiredFiles->isNotEmpty()) {
                DB::table('notulen_files')
                    ->whereIn('id', $expiredFiles->pluck('id'))
                    ->delete();
                Log::info("Auto-pruned " . $expiredFiles->count() . " expired notulen files (>30 days).");
            }
        } catch (\Exception $e) {
            Log::error("Error pruning expired notulen files: " . $e->getMessage());
        }
    }

    /**
     * Get list of files for a specific agenda.
     */
    public function index($agendaId)
    {
        // 1. Run auto-prune first
        static::pruneExpiredFiles();

        $files = DB::table('notulen_files')
            ->where('agenda_id', $agendaId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($file) {
                $created = Carbon::parse($file->created_at);
                $now = Carbon::now();
                $ageInDays = (int) $created::now()->diffInDays($created);
                $remainingDays = max(0, 30 - $ageInDays);

                return [
                    'id' => $file->id,
                    'agenda_id' => $file->agenda_id,
                    'file_name' => $file->file_name,
                    'file_url' => asset('storage/' . $file->file_path),
                    'file_size' => $file->file_size,
                    'file_size_formatted' => static::formatBytes($file->file_size),
                    'file_type' => $file->file_type,
                    'created_at' => $file->created_at,
                    'remaining_days' => $remainingDays,
                    'is_expired' => $remainingDays <= 0
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $files
        ]);
    }

    /**
     * Upload a new notulen file (Max 10MB).
     */
    public function upload(Request $request)
    {
        // Auto-prune on upload as well
        static::pruneExpiredFiles();

        $request->validate([
            'agenda_id' => 'required|exists:agendas,id',
            'file' => 'required|file|max:10240', // Max 10MB (10240 KB)
            'file_type' => 'nullable|string'
        ], [
            'file.max' => 'Ukuran file tidak boleh melebihi 10 MB.',
            'file.required' => 'File berkas tidak ditemukan.'
        ]);

        try {
            $agendaId = $request->input('agenda_id');
            $file = $request->file('file');
            $originalName = $file->getClientOriginalName();
            $fileSize = $file->getSize();
            $extension = strtolower($file->getClientOriginalExtension());
            $fileType = $request->input('file_type', in_array($extension, ['pdf', 'docx', 'doc']) ? $extension : 'attachment');

            $folder = 'notulen_files/' . date('Y/m');
            $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9_\.-]/', '', $originalName);
            $filePath = $file->storeAs($folder, $filename, 'public');

            $fileId = DB::table('notulen_files')->insertGetId([
                'agenda_id' => $agendaId,
                'file_name' => $originalName,
                'file_path' => $filePath,
                'file_size' => $fileSize,
                'file_type' => $fileType,
                'uploaded_by' => Auth::id(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $newFile = DB::table('notulen_files')->where('id', $fileId)->first();

            return response()->json([
                'success' => true,
                'message' => 'File berhasil disimpan ke Drive Notulen.',
                'data' => [
                    'id' => $newFile->id,
                    'agenda_id' => $newFile->agenda_id,
                    'file_name' => $newFile->file_name,
                    'file_url' => asset('storage/' . $newFile->file_path),
                    'file_size' => $newFile->file_size,
                    'file_size_formatted' => static::formatBytes($newFile->file_size),
                    'file_type' => $newFile->file_type,
                    'created_at' => $newFile->created_at,
                    'remaining_days' => 30
                ]
            ]);
        } catch (\Exception $e) {
            Log::error("Failed to upload notulen file: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengunggah berkas: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a notulen file.
     */
    public function destroy($id)
    {
        try {
            $file = DB::table('notulen_files')->where('id', $id)->first();
            if (!$file) {
                return response()->json(['success' => false, 'message' => 'File tidak ditemukan'], 444);
            }

            if (!empty($file->file_path)) {
                if (Storage::disk('public')->exists($file->file_path)) {
                    Storage::disk('public')->delete($file->file_path);
                }
                $fullPath = storage_path('app/public/' . $file->file_path);
                if (file_exists($fullPath)) {
                    @unlink($fullPath);
                }
            }

            DB::table('notulen_files')->where('id', $id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'File berhasil dihapus.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus file: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Helper to format bytes to human readable format.
     */
    protected static function formatBytes($bytes, $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= pow(1024, $pow);
        return round($bytes, $precision) . ' ' . $units[$pow];
    }
}
