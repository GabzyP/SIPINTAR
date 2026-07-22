<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MentionNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DataController extends Controller
{
    private function requireAdmin()
    {
        if (!Auth::check() || Auth::user()->role !== 'admin') {
            abort(403, 'Akses ditolak. Hanya admin yang bisa melakukan aksi ini.');
        }
    }

    private function requireAdminOrNotulen()
    {
        if (!Auth::check() || !in_array(Auth::user()->role, ['admin', 'notulen'])) {
            abort(403, 'Akses ditolak. Hanya admin atau notulen yang bisa melakukan aksi ini.');
        }
    }

    private function requireAgendaAccess($agendaId)
    {
        $agenda = DB::table('agendas')->where('id', $agendaId)->first();
        if (!$agenda) {
            abort(404, 'Agenda tidak ditemukan.');
        }

        $user = Auth::user();
        if (!$user) {
            abort(401);
        }

        // Creator always has access
        if ($agenda->created_by == $user->id) {
            return $agenda;
        }

        // Admin always has access
        if ($user->role === 'admin') {
            return $agenda;
        }

        // Check tags
        $officerText = trim($agenda->officer ?? '');
        if (!empty($officerText)) {
            preg_match_all('/@?([a-zA-Z0-9_\\-\\.]+)/', $officerText, $matches);
            $taggedUsernames = array_map('strtolower', array_filter($matches[1] ?? []));

            if (count($taggedUsernames) > 0) {
                $cleanedUserOfficerName = strtolower(ltrim($user->officer_name ?? '', '@'));
                $cleanedUserName = strtolower(str_replace(' ', '', $user->name ?? ''));
                $userEmailPrefix = strtolower(explode('@', $user->email ?? '')[0]);

                foreach ($taggedUsernames as $tag) {
                    if (
                        ($cleanedUserOfficerName && $cleanedUserOfficerName === $tag) ||
                        ($cleanedUserName && $cleanedUserName === $tag) ||
                        ($userEmailPrefix && $userEmailPrefix === $tag)
                    ) {
                        return $agenda;
                    }
                }
                abort(403, 'Akses ditolak. Anda tidak ditag untuk acara ini.');
            }
        }

        // If not admin and role is notulen, they must be tagged. Since there are no tags, deny access.
        if ($user->role === 'notulen') {
            abort(403, 'Akses ditolak. Anda tidak ditag untuk acara ini.');
        }

        return $agenda;
    }

    public function getMasterData()
    {
        return response()->json([
            'executives' => DB::table('executives')
                ->orderByRaw("
                    CASE 
                        WHEN LOWER(title) = 'gubernur' THEN 1 
                        WHEN LOWER(title) = 'wakil gubernur' THEN 2 
                        WHEN LOWER(title) = 'sekretaris daerah' THEN 3
                        WHEN LOWER(title) = 'ketua tp. pkk' THEN 4
                        WHEN LOWER(title) = 'ketua dwp' THEN 5
                        WHEN LOWER(title) = 'staf ahli i tp. pkk' THEN 6
                        ELSE 7 
                    END
                ")
                ->orderBy('created_at', 'asc')
                ->get()->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'title' => $item->title,
                    'short' => $item->short_title,
                    'initial' => $item->initial,
                    'color' => $item->color,
                    'avatar' => $item->avatar,
                ];
            }),
            'categories' => DB::table('categories')->get()->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'color' => $item->color,
                    'icon' => match ($item->id) {
                        'rapat' => 'users',
                        'audiensi' => 'message-square',
                        'kunjungan' => 'map-pin',
                        'acara-resmi' => 'calendar',
                        'paripurna' => 'book-open',
                        'internal' => 'shield',
                        'travel' => 'plane',
                        default => 'more-horizontal',
                    }
                ];
            }),
            'locations' => DB::table('master_locations')->select('id', 'name')->get(),
            'institutions' => DB::table('master_institutions')->select('id', 'name')->get(),
            'officers' => DB::table('master_officers')->select('id', 'name', 'position')->get(),
        ]);
    }

    public function storeExecutive(Request $request)
    {
        $this->requireAdmin();
        $id = Str::slug($request->name);
        $avatarPath = $request->avatar;
        if ($request->hasFile('avatar_file')) {
            $file = $request->file('avatar_file');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('images'), $filename);
            $avatarPath = '/images/' . $filename;
        }

        DB::table('executives')->insert([
            'id' => $id,
            'name' => $request->name,
            'title' => $request->title,
            'initial' => $request->initial,
            'short_title' => $request->short_title ?? $request->title,
            'color' => $request->color ?? '#3B82F6',
            'avatar' => $avatarPath,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['success' => true, 'id' => $id]);
    }

    public function storeAgenda(Request $request)
    {
        $this->requireAdmin();
        $executiveIds = $request->executiveIds;
        if (!is_array($executiveIds)) {
            $executiveIds = $request->executiveId ? [$request->executiveId] : [];
        }

        $categoryId = $request->categoryId;
        if (empty($categoryId)) $categoryId = 'lain-lain';
        if ($categoryId) {
            $existing = DB::table('categories')->where('id', $categoryId)->orWhere('name', $categoryId)->first();
            if ($existing) {
                $categoryId = $existing->id;
            } else {
                $slug = \Illuminate\Support\Str::slug($categoryId);
                if (empty($slug)) $slug = 'lain-lain';
                
                $baseSlug = $slug;
                $counter = 1;
                while (DB::table('categories')->where('id', $slug)->exists()) {
                    $slug = $baseSlug . '-' . $counter;
                    $counter++;
                }
                
                $colors = ['#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981', '#14B8A6', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#D946EF', '#F43F5E'];
                DB::table('categories')->insert([
                    'id' => $slug,
                    'name' => $categoryId,
                    'color' => $colors[array_rand($colors)],
                    'created_at' => now(),
                    'updated_at' => now()
                ]);
                $categoryId = $slug;
            }
        }

        $id = DB::table('agendas')->insertGetId([
            'executive_ids' => json_encode(array_values(array_filter($executiveIds))),
            'category_id' => $categoryId,
            'title' => $request->title,
            'date' => $request->date,
            'time_start' => $request->timeStart,
            'time_end' => $request->timeEnd,
            'location' => $request->location ?? '',
            'institution' => $request->institution ?? '',
            'officer' => $request->officer ?? '',
            'notes' => $request->notes ?? '',
            'participants' => $request->participants ?? '',
            'companion' => $request->companion ?? '',
            'vehicle' => $request->vehicle ?? '',
            'status' => $request->status ?? 'scheduled',
            'created_by' => Auth::id(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $ids = [$id];

        DB::table('activity_logs')->insert([
            'user_id' => null, // Assuming prototype no auth yet
            'action' => 'Agenda baru ditambahkan',
            'detail' => $request->title,
            'type' => 'create',
            'created_at' => now(),
        ]);

        $createdAgenda = DB::table('agendas')->where('id', $id)->first();
        if ($createdAgenda) {
            MentionNotificationService::processMentions($createdAgenda);
        }

        return response()->json(['success' => true, 'ids' => $ids ?? []]);
    }

    public function updateAgenda(Request $request, $id)
    {
        $this->requireAdmin();
        $this->requireAgendaAccess($id);
        $executiveIds = $request->executiveIds;
        if (!is_array($executiveIds)) {
            $executiveIds = $request->executiveId ? [$request->executiveId] : [];
        }

        $categoryId = $request->categoryId;
        if (empty($categoryId)) $categoryId = 'lain-lain';
        if ($categoryId) {
            $existing = DB::table('categories')->where('id', $categoryId)->orWhere('name', $categoryId)->first();
            if ($existing) {
                $categoryId = $existing->id;
            } else {
                $slug = \Illuminate\Support\Str::slug($categoryId);
                if (empty($slug)) $slug = 'lain-lain';
                
                $baseSlug = $slug;
                $counter = 1;
                while (DB::table('categories')->where('id', $slug)->exists()) {
                    $slug = $baseSlug . '-' . $counter;
                    $counter++;
                }
                
                $colors = ['#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981', '#14B8A6', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#D946EF', '#F43F5E'];
                DB::table('categories')->insert([
                    'id' => $slug,
                    'name' => $categoryId,
                    'color' => $colors[array_rand($colors)],
                    'created_at' => now(),
                    'updated_at' => now()
                ]);
                $categoryId = $slug;
            }
        }

        DB::table('agendas')->where('id', $id)->update([
            'executive_ids' => json_encode(array_values(array_filter($executiveIds))),
            'category_id' => $categoryId,
            'title' => $request->title,
            'date' => $request->date,
            'time_start' => $request->timeStart,
            'time_end' => $request->timeEnd,
            'location' => $request->location ?? '',
            'institution' => $request->institution ?? '',
            'officer' => $request->officer ?? '',
            'notes' => $request->notes ?? '',
            'participants' => $request->participants ?? '',
            'companion' => $request->companion ?? '',
            'vehicle' => $request->vehicle ?? '',
            'status' => $request->status ?? 'scheduled',
            'updated_by' => Auth::check() ? Auth::user()->name : 'Admin ADPIM',
            'updated_at' => now(),
        ]);

        DB::table('activity_logs')->insert([
            'user_id' => null,
            'action' => 'Agenda diperbarui',
            'detail' => $request->title,
            'type' => 'update',
            'created_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }

    public function updateAgendaStatus(Request $request, $id)
    {
        $this->requireAdmin();
        $this->requireAgendaAccess($id);
        DB::table('agendas')->where('id', $id)->update([
            'status' => $request->status,
            'updated_at' => now(),
        ]);

        DB::table('activity_logs')->insert([
            'user_id' => null,
            'action' => 'Status agenda diperbarui',
            'detail' => 'Status diubah menjadi: ' . $request->status,
            'type' => 'update',
            'created_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }

    public function updateNotulen(Request $request, $id)
    {
        $this->requireAdminOrNotulen();
        $agenda = $this->requireAgendaAccess($id);
        $user = Auth::user();

        $currentStatus = $agenda->notulen_status ?? 'none';
        $updateData = [];

        if ($request->has('notulenHtml')) {
            if ($user->role === 'notulen') {
                if (in_array($currentStatus, ['submitted', 'published'])) {
                    abort(403, 'Akses ditolak. Notulen sedang direview atau sudah disetujui.');
                }
            }
            $updateData['notulen_html'] = $request->notulenHtml;
        }

        if ($request->has('status')) {
            $newStatus = $request->status;
            if (!in_array($newStatus, ['none', 'draft', 'submitted', 'published'])) {
                abort(400, 'Status tidak valid.');
            }

            if ($user->role === 'notulen') {
                if (in_array($currentStatus, ['submitted', 'published'])) {
                    abort(403, 'Akses ditolak. Notulen sedang direview atau sudah disetujui.');
                }
                if ($newStatus === 'published') {
                    abort(403, 'Akses ditolak. Hanya admin yang bisa mempublikasikan notulen.');
                }
            }

            $updateData['notulen_status'] = $newStatus;
        }

        if ($request->has('feedback') && $user->role === 'admin') {
            $updateData['notulen_feedback'] = $request->feedback;
        }

        if (empty($updateData)) {
            return response()->json(['success' => false, 'message' => 'Tidak ada data untuk diperbarui.']);
        }

        $updateData['updated_by'] = $user->name;
        $updateData['updated_at'] = now();

        DB::table('agendas')->where('id', $id)->update($updateData);

        $updatedAgenda = DB::table('agendas')->where('id', $id)->first();
        if ($updatedAgenda) {
            MentionNotificationService::processMentions($updatedAgenda);
        }

        if ($request->has('status')) {
            DB::table('activity_logs')->insert([
                'user_id' => $user->id,
                'action' => 'Status notulen diubah',
                'detail' => 'Status notulen untuk "' . $agenda->title . '" diubah menjadi: ' . $request->status,
                'type' => 'update',
                'created_at' => now(),
            ]);
        }

        return response()->json([
            'success' => true,
            'updated_by' => $user->name,
            'notulen_status' => $updatedAgenda->notulen_status,
            'notulen_feedback' => $updatedAgenda->notulen_feedback,
        ]);
    }

    public function getAgenda($id)
    {
        $agenda = $this->requireAgendaAccess($id);
        return response()->json($agenda);
    }

    public function deleteAgenda($id)
    {
        $this->requireAdmin();
        $agenda = $this->requireAgendaAccess($id);
        if ($agenda) {
            DB::table('agendas')->where('id', $id)->delete();
            DB::table('dispositions')->where('agenda_id', $id)->delete(); // also clean up dispositions
            
            DB::table('activity_logs')->insert([
                'user_id' => null,
                'action' => 'Agenda dihapus',
                'detail' => $agenda->title,
                'type' => 'delete', // Or 'delete' maybe not fully styled but it will show up
                'created_at' => now(),
            ]);
        }
        return response()->json(['success' => true]);
    }

    public function storeDisposition(Request $request)
    {
        $role = Auth::user()->role;
        if (!in_array($role, ['admin', 'notulen', 'cenderamata', 'penghargaan'])) {
            abort(403, 'Akses ditolak.');
        }

        $toExecutive = $request->toExecutive;

        if ($toExecutive === 'other') {
            $customName = trim($request->toExecutiveCustom);
            $slug = substr(Str::slug($customName), 0, 50);

            // Check if this executive already exists
            $existing = DB::table('executives')->where('id', $slug)->first();
            if (!$existing) {
                // Determine initial
                $words = explode(' ', $customName);
                $initial = '';
                foreach ($words as $w) {
                    $initial .= strtoupper(substr($w, 0, 1));
                }
                $initial = substr($initial, 0, 3) ?: 'L';

                DB::table('executives')->insert([
                    'id' => $slug,
                    'name' => $customName,
                    'title' => $customName,
                    'initial' => $initial,
                    'short_title' => $customName,
                    'color' => '#6b7280', // Neutral gray
                    'avatar' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $toExecutive = $slug;
        }

        $status = ($role === 'admin') ? 'accepted' : 'pending';

        $id = DB::table('dispositions')->insertGetId([
            'agenda_id' => $request->agendaId,
            'from_executive_id' => $request->fromExecutive,
            'to_executive_id' => $toExecutive,
            'reason' => $request->reason ?: '-',
            'status' => $status,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        if ($status === 'accepted') {
            // Update the agenda to belong to the new executive
            $agenda = DB::table('agendas')->where('id', $request->agendaId)->first();
            if ($agenda) {
                $execs = json_decode($agenda->executive_ids, true) ?? [];
                if (($key = array_search($request->fromExecutive, $execs)) !== false) {
                    unset($execs[$key]);
                }
                if (!in_array($toExecutive, $execs)) {
                    $execs[] = $toExecutive;
                }
                DB::table('agendas')->where('id', $request->agendaId)->update([
                    'executive_ids' => json_encode(array_values($execs)),
                    'updated_at' => now(),
                ]);
            }
        }

        DB::table('activity_logs')->insert([
            'user_id' => Auth::id(),
            'action' => $status === 'accepted' ? 'Disposisi dibuat' : 'Disposisi diajukan',
            'detail' => 'Disposisi dari ' . $request->fromExecutive . ' ke ' . $toExecutive . ' (' . ($status === 'accepted' ? 'Diterima' : 'Diajukan') . ')',
            'type' => 'disposition',
            'created_at' => now(),
        ]);

        return response()->json(['success' => true, 'id' => $id]);
    }

    public function updateDispositionStatus(Request $request, $id)
    {
        $this->requireAdmin();
        $status = $request->status; // 'accepted' or 'rejected'

        if (!in_array($status, ['accepted', 'rejected'])) {
            return response()->json(['success' => false, 'message' => 'Status tidak valid.'], 400);
        }

        $disp = DB::table('dispositions')->where('id', $id)->first();
        if (!$disp) {
            return response()->json(['success' => false, 'message' => 'Disposisi tidak ditemukan.'], 404);
        }

        $oldStatus = $disp->status;

        // If changing from pending to accepted, apply agenda changes
        if ($status === 'accepted' && $oldStatus !== 'accepted') {
            $agenda = DB::table('agendas')->where('id', $disp->agenda_id)->first();
            if ($agenda) {
                $execs = json_decode($agenda->executive_ids, true) ?? [];
                if (($key = array_search($disp->from_executive_id, $execs)) !== false) {
                    unset($execs[$key]);
                }
                if (!in_array($disp->to_executive_id, $execs)) {
                    $execs[] = $disp->to_executive_id;
                }
                DB::table('agendas')->where('id', $disp->agenda_id)->update([
                    'executive_ids' => json_encode(array_values($execs)),
                    'updated_at' => now(),
                ]);
            }
        }

        DB::table('dispositions')->where('id', $id)->update([
            'status' => $status,
            'updated_at' => now(),
        ]);

        DB::table('activity_logs')->insert([
            'user_id' => Auth::id(),
            'action' => 'Disposisi diupdate',
            'detail' => 'Status disposisi ID ' . $id . ' diubah menjadi ' . ($status === 'accepted' ? 'Diterima' : 'Ditolak'),
            'type' => 'disposition',
            'created_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }

    public function deleteDisposition($id)
    {
        $this->requireAdmin();
        $disp = DB::table('dispositions')->where('id', $id)->first();
        if (!$disp) {
            return response()->json(['success' => false, 'message' => 'Disposisi tidak ditemukan.'], 404);
        }

        // Revert agenda pimpinan if the disposition was accepted or completed
        if (in_array($disp->status, ['accepted', 'completed'])) {
            $agenda = DB::table('agendas')->where('id', $disp->agenda_id)->first();
            if ($agenda) {
                $execs = json_decode($agenda->executive_ids, true) ?? [];
                // Remove replacement pimpinan
                if (($key = array_search($disp->to_executive_id, $execs)) !== false) {
                    unset($execs[$key]);
                }
                // Add original pimpinan
                if (!in_array($disp->from_executive_id, $execs)) {
                    $execs[] = $disp->from_executive_id;
                }
                DB::table('agendas')->where('id', $disp->agenda_id)->update([
                    'executive_ids' => json_encode(array_values($execs)),
                    'updated_at' => now(),
                ]);
            }
        }

        DB::table('dispositions')->where('id', $id)->delete();

        DB::table('activity_logs')->insert([
            'user_id' => Auth::id(),
            'action' => 'Disposisi dibatalkan',
            'detail' => 'Disposisi ID ' . $id . ' dibatalkan oleh Admin',
            'type' => 'disposition',
            'created_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }
    public function storeCategory(Request $request)
    {
        $this->requireAdmin();
        $id = Str::slug($request->name);
        DB::table('categories')->insert([
            'id' => $id,
            'name' => $request->name,
            'color' => $request->color ?? '#9CA3AF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['success' => true, 'id' => $id]);
    }

    public function storeInstitution(Request $request)
    {
        $this->requireAdmin();
        $id = DB::table('master_institutions')->insertGetId([
            'name' => $request->name,
            'created_at' => now(),
        ]);
        return response()->json(['success' => true, 'id' => $id]);
    }

    public function storeLocation(Request $request)
    {
        $this->requireAdmin();
        $id = DB::table('master_locations')->insertGetId([
            'name' => $request->name,
            'created_at' => now(),
        ]);
        return response()->json(['success' => true, 'id' => $id]);
    }



    public function updateExecutive(Request $request, $id)
    {
        $this->requireAdmin();
        $avatarPath = $request->avatar;
        if ($request->hasFile('avatar_file')) {
            $file = $request->file('avatar_file');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('images'), $filename);
            $avatarPath = '/images/' . $filename;
        }

        DB::table('executives')->where('id', $id)->update([
            'name' => $request->name,
            'title' => $request->title,
            'initial' => $request->initial,
            'color' => $request->color,
            'avatar' => $avatarPath,
            'updated_at' => now(),
        ]);
        return response()->json(['success' => true]);
    }

    public function deleteExecutive($id)
    {
        $this->requireAdmin();
        DB::table('executives')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function updateCategory(Request $request, $id)
    {
        $this->requireAdmin();
        DB::table('categories')->where('id', $id)->update([
            'name' => $request->name,
            'color' => $request->color,
            'updated_at' => now(),
        ]);
        return response()->json(['success' => true]);
    }

    public function deleteCategory($id)
    {
        $this->requireAdmin();
        DB::table('categories')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function updateInstitution(Request $request, $id)
    {
        $this->requireAdmin();
        DB::table('master_institutions')->where('id', $id)->update([
            'name' => $request->name,
        ]);
        return response()->json(['success' => true]);
    }

    public function deleteInstitution($id)
    {
        $this->requireAdmin();
        DB::table('master_institutions')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function updateLocation(Request $request, $id)
    {
        $this->requireAdmin();
        DB::table('master_locations')->where('id', $id)->update([
            'name' => $request->name,
        ]);
        return response()->json(['success' => true]);
    }

    public function deleteLocation($id)
    {
        $this->requireAdmin();
        DB::table('master_locations')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function storeOfficer(Request $request)
    {
        $this->requireAdmin();
        $id = DB::table('master_officers')->insertGetId([
            'name' => $request->name,
            'position' => $request->position,
            'created_at' => now(),
        ]);
        return response()->json(['success' => true, 'id' => $id]);
    }

    public function updateOfficer(Request $request, $id)
    {
        $this->requireAdmin();
        DB::table('master_officers')->where('id', $id)->update([
            'name' => $request->name,
            'position' => $request->position,
        ]);
        return response()->json(['success' => true]);
    }

    public function deleteOfficer($id)
    {
        $this->requireAdmin();
        DB::table('master_officers')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function scanAgendaImage(Request $request)
    {
        $this->requireAdmin();
        
        $request->validate([
            'image' => 'required|file|mimes:jpeg,jpg,png,webp,pdf|max:10240',
        ]);

        $file = $request->file('image');
        $mimeType = $file->getMimeType();
        $base64Data = base64_encode(file_get_contents($file->getRealPath()));

        $apiKey = env('GEMINI_API_KEY');
        $apiErrorMsg = null;

        $userInstruction = trim($request->input('instruction', ''));
        $promptText = "Anda adalah asisten khusus pembaca tabel dokumen agenda pimpinan daerah.\n";
        $promptText .= "Tugas Anda: Analisis gambar/dokumen tabel jadwal kegiatan pimpinan ini.\n\n";
        
        $promptText .= "PETUNJUK PENGENALAN KOLOM DAN ATURAN KHUSUS:\n";
        $promptText .= "1. WAKTU & JAM SELESAI:\n";
        $promptText .= "   - Jika kolom waktu tertulis '08.00 - selesai' atau sejenisnya di mana jam selesai tidak ditentukan/ditulis 'selesai', set \"timeStart\": \"08:00\" dan set \"timeEnd\": \"\" (STRING KOSONG, JANGAN ISI DENGAN 11:00 ATAU JAM LAIN).\n";
        $promptText .= "   - Jika ada jam selesai jelas (misal 08.00 - 10.00), isi \"timeStart\": \"08:00\" dan \"timeEnd\": \"10:00\".\n\n";
        
        $promptText .= "2. PEMETAAN PIMPINAN / EKSEKUTIF (Lihat Kolom DISPOSISI GUBERNUR dan Kolom PENDAMPING):\n";
        $promptText .= "   Periksa singkatan pimpinan di kolom Disposisi Gubernur / Pendamping dan ekstrak array \"executiveIds\" dengan aturan id berikut:\n";
        $promptText .= "   - 'Gubsu' / 'Gubernur' -> \"gubernur\"\n";
        $promptText .= "   - 'Wagubsu' / 'Wagub' / 'Wakil Gubernur' -> \"wagub\"\n";
        $promptText .= "   - 'Sekda' / 'Sekdasu' / 'Pj. Sekda' / 'Sekretaris Daerah' -> \"sekda\"\n";
        $promptText .= "   - 'PKK' / 'TP. PKK' / 'Ketua TP. PKK' -> \"tp.pkk\"\n";
        $promptText .= "   - 'DWP' / 'Ketua DWP' -> \"dwp\"\n";
        $promptText .= "   - 'Sahli' / 'Sahli Gubsu' / 'Staf Ahli' -> \"staf ahli\"\n";
        $promptText .= "   Jika ada lebih dari satu pimpinan di kolom Disposisi atau Pendamping (misal: Wagubsu & Pj. Sekda), masukkan semuanya ke array executiveIds, contoh: [\"wagub\", \"sekda\"].\n\n";
        
        $promptText .= "3. PETUGAS (officer):\n";
        $promptText .= "   - Biarkan \"officer\": \"\" (STRING KOSONG). JANGAN isi dengan '@admin' atau tag default apapun.\n\n";

        if (!empty($userInstruction)) {
            $promptText .= "4. INSTRUKSI KHUSUS TAMBAHAN PENGGUNA:\n{$userInstruction}\n(Patuhi instruksi khusus di atas secara ketat).\n\n";
        }

        $promptText .= "Format output WAJIB berupa JSON array murni tanpa format markdown ```json ```:\n[\n  {\n    \"title\": \"Nama / Acara\",\n    \"date\": \"YYYY-MM-DD\",\n    \"timeStart\": \"HH:MM\",\n    \"timeEnd\": \"\",\n    \"location\": \"Tempat\",\n    \"institution\": \"Asal Undangan\",\n    \"executiveIds\": [\"gubernur\", \"wagub\"],\n    \"officer\": \"\",\n    \"categoryId\": \"rapat/audiensi/kunjungan/acara-resmi/paripurna/internal/travel/lain-lain\",\n    \"participants\": \"Keterangan / Peserta\",\n    \"companion\": \"Isi teks kolom Pendamping\",\n    \"notes\": \"Catatan\"\n  }\n]";

        $rawApiKeys = env('GEMINI_API_KEY');
        if (!empty($rawApiKeys)) {
            $apiKeys = array_values(array_filter(array_map('trim', explode(',', $rawApiKeys))));
            $model = env('GEMINI_MODEL', 'gemini-3.5-flash');
            $apiErrorMsg = null;

            foreach ($apiKeys as $apiKey) {
                try {
                    $response = \Illuminate\Support\Facades\Http::timeout(45)->post("https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}", [
                        'contents' => [
                            [
                                'parts' => [
                                    ['text' => $promptText],
                                    [
                                        'inline_data' => [
                                            'mime_type' => $mimeType,
                                            'data' => $base64Data
                                        ]
                                    ]
                                ]
                            ]
                        ]
                    ]);

                    if ($response->successful()) {
                        $jsonText = $response->json('candidates.0.content.parts.0.text', '');
                        $jsonText = preg_replace('/```json\s*/i', '', $jsonText);
                        $jsonText = preg_replace('/```\s*/', '', $jsonText);
                        $jsonText = trim($jsonText);

                        $parsed = json_decode($jsonText, true);
                        if (is_array($parsed) && count($parsed) > 0) {
                            return response()->json([
                                'success' => true,
                                'agendas' => $parsed,
                                'source' => 'gemini',
                                'model' => $model
                            ]);
                        }
                    } else {
                        $status = $response->status();
                        $errorData = $response->json('error') ?? [];
                        $msg = $errorData['message'] ?? ('HTTP ' . $status);
                        if ($status === 429) {
                            $apiErrorMsg = "Batas kuota harian API ({$model}) telah terpakai. Mohon tunggu reset kuota ";
                        } else {
                            $apiErrorMsg = "Kendala API ({$model}): {$msg}";
                        }
                        \Illuminate\Support\Facades\Log::warning("Gemini API OCR ({$model}) HTTP {$status}: {$msg}");
                    }
                } catch (\Exception $e) {
                    $apiErrorMsg = "Gemini OCR Exception: " . $e->getMessage();
                    \Illuminate\Support\Facades\Log::error("Gemini OCR Exception: " . $e->getMessage());
                }
            }

            return response()->json([
                'success' => false,
                'message' => $apiErrorMsg ?? 'Gagal memproses gambar. Silakan periksa kunci API Anda.'
            ], 422);
        }

        $message = 'Konfigurasikan API KEY di .env untuk pembacaan otomatis dari gambar.';
        if ($apiKey) {
            $message = $apiErrorMsg ? "Kendala API: {$apiErrorMsg}" : "Terjadi kendala pada API, menggunakan pratinjau.";
        }

        return response()->json([
            'success' => true,
            'agendas' => $fallbackAgendas,
            'source' => 'fallback',
            'message' => $message
        ]);
    }

    public function storeAgendaBatch(Request $request)
    {
        $this->requireAdmin();
        $agendas = $request->input('agendas');

        if (!is_array($agendas) || empty($agendas)) {
            return response()->json(['success' => false, 'message' => 'Tidak ada data acara yang dikirim.'], 400);
        }

        $insertedIds = [];
        $createdCount = 0;

        DB::transaction(function () use ($agendas, &$insertedIds, &$createdCount) {
            foreach ($agendas as $item) {
                if (empty($item['title'])) continue;

                $executiveIds = isset($item['executiveIds']) && is_array($item['executiveIds']) ? $item['executiveIds'] : [];
                $categoryId = $item['categoryId'] ?? 'lain-lain';

                // Check or create category
                $existing = DB::table('categories')->where('id', $categoryId)->orWhere('name', $categoryId)->first();
                if ($existing) {
                    $categoryId = $existing->id;
                } else {
                    $slug = \Illuminate\Support\Str::slug($categoryId);
                    if (empty($slug)) $slug = 'lain-lain';
                    $baseSlug = $slug;
                    $counter = 1;
                    while (DB::table('categories')->where('id', $slug)->exists()) {
                        $slug = $baseSlug . '-' . $counter;
                        $counter++;
                    }
                    $colors = ['#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981', '#14B8A6', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#D946EF', '#F43F5E'];
                    DB::table('categories')->insert([
                        'id' => $slug,
                        'name' => $categoryId,
                        'color' => $colors[array_rand($colors)],
                        'created_at' => now(),
                        'updated_at' => now()
                    ]);
                    $categoryId = $slug;
                }

                $id = DB::table('agendas')->insertGetId([
                    'executive_ids' => json_encode(array_values(array_filter($executiveIds))),
                    'category_id' => $categoryId,
                    'title' => $item['title'],
                    'date' => $item['date'] ?? date('Y-m-d'),
                    'time_start' => !empty($item['timeStart']) ? $item['timeStart'] : '08:00',
                    'time_end' => (!empty($item['timeEnd']) && $item['timeEnd'] !== '00:00') ? $item['timeEnd'] : null,
                    'location' => $item['location'] ?? '',
                    'institution' => $item['institution'] ?? '',
                    'officer' => $item['officer'] ?? '',
                    'notes' => $item['notes'] ?? '',
                    'participants' => $item['participants'] ?? '',
                    'companion' => $item['companion'] ?? '',
                    'vehicle' => $item['vehicle'] ?? '',
                    'status' => $item['status'] ?? 'scheduled',
                    'created_by' => Auth::id(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $insertedIds[] = $id;
                $createdCount++;

                $createdAgenda = DB::table('agendas')->where('id', $id)->first();
                if ($createdAgenda) {
                    MentionNotificationService::processMentions($createdAgenda);
                }
            }

            if ($createdCount > 0) {
                DB::table('activity_logs')->insert([
                    'user_id' => Auth::id(),
                    'action' => 'Impor batch acara dari gambar',
                    'detail' => "Berhasil mengimpor {$createdCount} acara sekaligus.",
                    'type' => 'create',
                    'created_at' => now(),
                ]);
            }
        });

        return response()->json([
            'success' => true,
            'count' => $createdCount,
            'ids' => $insertedIds,
            'message' => "Berhasil menyimpan {$createdCount} acara."
        ]);
    }
}
