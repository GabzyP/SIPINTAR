<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AppController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $userId = $user->id;
        $userOfficerName = $user->officer_name;
        $currentUser = [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'initial' => strtoupper(substr($user->name, 0, 1)) . strtoupper(substr(explode(' ', $user->name)[1] ?? '', 0, 1)),
            'avatar' => $user->avatar,
            'banner' => $user->banner,
            'phone' => $user->phone,
            'officer_name' => $user->officer_name,
        ];

        $executives = DB::table('executives')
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
                'initial' => $item->initial,
                'short' => $item->short_title,
                'color' => $item->color,
                'avatar' => $item->avatar,
            ];
        });

        $categories = DB::table('categories')->get()->map(function ($item) {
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
        });

        $userRole = $user->role;
        $agendas = DB::table('agendas')
            ->leftJoin('users', 'agendas.created_by', '=', 'users.id')
            ->select('agendas.*', 'users.name as creator_name')
            ->get()
            ->filter(function ($item) use ($userId, $userOfficerName, $userRole, $user) {
                // Admin and Notulen can see all agendas in the list
                if ($userRole === 'admin' || $userRole === 'notulen') {
                    return true;
                }

                // Creator always has access
                if ($item->created_by == $userId) {
                    return true;
                }

                // Check tags in officer pelaksana
                $officerText = trim($item->officer ?? '');
                if (!empty($officerText)) {
                    preg_match_all('/@?([a-zA-Z0-9_\\-\\.]+)/', $officerText, $matches);
                    $taggedUsernames = array_map('strtolower', array_filter($matches[1] ?? []));

                    if (count($taggedUsernames) > 0) {
                        $cleanedUserOfficerName = strtolower(ltrim($userOfficerName ?? '', '@'));
                        $cleanedUserName = strtolower(str_replace(' ', '', $user->name ?? ''));
                        $userEmailPrefix = strtolower(explode('@', $user->email ?? '')[0]);

                        foreach ($taggedUsernames as $tag) {
                            if (
                                ($cleanedUserOfficerName && $cleanedUserOfficerName === $tag) ||
                                ($cleanedUserName && $cleanedUserName === $tag) ||
                                ($userEmailPrefix && $userEmailPrefix === $tag)
                            ) {
                                return true;
                            }
                        }
                        return false;
                    }
                }

                return true;
            })
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'executiveIds' => json_decode($item->executive_ids, true) ?? [],
                    'categoryId' => $item->category_id,
                    'title' => $item->title ?? '',
                    'date' => $item->date ?? '',
                    'timeStart' => isset($item->time_start) ? substr($item->time_start, 0, 5) : '',
                    'timeEnd' => (!empty($item->time_end) && $item->time_end !== '00:00:00') ? substr($item->time_end, 0, 5) : '',
                    'location' => $item->location ?? '',
                    'institution' => $item->institution ?? '',
                    'officer' => $item->officer ?? '',
                    'status' => $item->status ?? 'scheduled',
                    'notes' => $item->notes ?? '',
                    'companion' => $item->companion ?? '',
                    'vehicle' => $item->vehicle ?? '',
                    'participants' => $item->participants ?? '',
                    'departure' => $item->departure ?? '',
                    'arrival' => $item->arrival ?? '',
                    'transportation' => $item->transportation ?? '',
                    'hotel' => $item->hotel ?? '',
                    'notulen_html' => $item->notulen_html ?? null,
                    'notulen_status' => $item->notulen_status ?? 'none',
                    'notulen_feedback' => $item->notulen_feedback ?? null,
                    'createdBy' => $item->creator_name ?? 'Admin ADPIM',
                    'updatedBy' => $item->updated_by ?? null,
                ];
            })->values();

        $dispositions = DB::table('dispositions')->get()->map(function ($item) {
            return [
                'id' => $item->id,
                'agendaId' => $item->agenda_id,
                'fromExecutive' => $item->from_executive_id,
                'toExecutive' => $item->to_executive_id,
                'reason' => $item->reason,
                'status' => $item->status,
                'date' => date('Y-m-d', strtotime($item->created_at)),
                'history' => [],
            ];
        });

        $activityLogs = DB::table('activity_logs')->orderBy('created_at', 'desc')->get()->map(function ($item) {
            return [
                'id' => $item->id,
                'type' => $item->type,
                'action' => $item->action,
                'detail' => $item->detail,
                'time' => date('Y-m-d H:i:s', strtotime($item->created_at)),
            ];
        });

        $locations = DB::table('master_locations')->select('id', 'name')->get();
        $institutions = DB::table('master_institutions')->select('id', 'name')->get();
        $officers = DB::table('master_officers')->select('id', 'name', 'position')->get();

        $cenderamatas = \App\Models\Cenderamata::orderBy('tanggal_diterima', 'desc')->get()->map(function ($item) {
            return [
                'id' => $item->id,
                'nama' => $item->nama,
                'slug' => $item->slug,
                'kategori' => $item->kategori,
                'asal' => $item->asal,
                'tanggal_diterima' => $item->tanggal_diterima ? $item->tanggal_diterima->format('Y-m-d') : '',
                'deskripsi' => $item->deskripsi,
                'foto' => $item->foto ? asset($item->foto) : null,
                'created_by' => $item->created_by,
            ];
        });

        $users = DB::table('users')
            ->select('id', 'name', 'email', 'role', 'officer_name', 'avatar')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'email' => $item->email,
                    'role' => $item->role,
                    'officerName' => $item->officer_name,
                    'avatar' => $item->avatar,
                ];
            });

        return view('siap', compact('executives', 'categories', 'agendas', 'dispositions', 'activityLogs', 'locations', 'institutions', 'officers', 'cenderamatas', 'currentUser', 'users'));
    }
}
