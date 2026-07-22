<?php

namespace App\Services;

use App\Mail\MentionNotificationMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class MentionNotificationService
{
    /**
     * Parse mentioned usernames in agenda's officer field and dispatch notifications.
     *
     * @param object|array $agenda Agenda data object or array
     * @return void
     */
    public static function processMentions($agenda): void
    {
        try {
            $agendaObj = is_object($agenda) ? $agenda : (object)$agenda;
            $officerText = $agendaObj->officer ?? '';

            if (empty($officerText)) {
                return;
            }

            // Extract all @usernames
            preg_match_all('/@([a-zA-Z0-9_\.\-]+)/', $officerText, $matches);
            $usernames = array_unique(array_filter($matches[1] ?? []));

            if (empty($usernames)) {
                return;
            }

            // Find matching users in database
            $users = DB::table('users')
                ->whereIn('officer_name', $usernames)
                ->get();

            if ($users->isEmpty()) {
                return;
            }

            // Parse executive names
            $execNames = static::resolveExecutiveNames($agendaObj->executive_ids ?? ($agendaObj->executiveIds ?? null));

            foreach ($users as $user) {
                // 1. Send Email Notification
                if (!empty($user->email)) {
                    try {
                        Mail::to($user->email)->send(new MentionNotificationMail($agendaObj, $user, $execNames));
                        Log::info("Mention email sent to {$user->email} for agenda #{$agendaObj->id}");
                    } catch (\Exception $e) {
                        Log::error("Failed to send mention email to {$user->email}: " . $e->getMessage());
                    }
                }

                // 2. Send WhatsApp Notification
                if (!empty($user->phone)) {
                    try {
                        $waText = static::buildWaTextMessage($agendaObj, $user, $execNames);
                        WhatsAppService::sendMessage($user->phone, $waText);
                    } catch (\Exception $e) {
                        Log::error("Failed to send mention WA to {$user->phone}: " . $e->getMessage());
                    }
                }
            }
        } catch (\Exception $e) {
            Log::error("Error in MentionNotificationService::processMentions: " . $e->getMessage());
        }
    }

    /**
     * Resolve executive IDs to short/full names.
     */
    protected static function resolveExecutiveNames($execIdsInput): array
    {
        if (empty($execIdsInput)) return [];

        $execIds = is_array($execIdsInput) ? $execIdsInput : json_decode($execIdsInput, true);
        if (!is_array($execIds)) return [];

        $executives = DB::table('executives')->whereIn('id', $execIds)->get();
        if ($executives->isNotEmpty()) {
            return $executives->pluck('short')->filter()->values()->toArray();
        }

        // Fallback names mapping
        $map = [
            'gubernur' => 'Gubernur',
            'wagub' => 'Wagub',
            'sekda' => 'Sekda',
            'tp.pkk' => 'TP. PKK',
            'dwp' => 'DWP',
            'staf ahli' => 'Staf Ahli',
        ];

        $results = [];
        foreach ($execIds as $id) {
            $results[] = $map[strtolower($id)] ?? ucfirst($id);
        }
        return array_unique($results);
    }

    /**
     * Format Indonesian Date (e.g. 21 Juli 2026)
     */
    protected static function formatDateIndonesian($dateStr): string
    {
        if (empty($dateStr) || $dateStr === '-') return '-';
        $ts = strtotime($dateStr);
        if (!$ts) return $dateStr;

        $monthsId = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember'
        ];

        $day = date('j', $ts);
        $monthNum = (int)date('n', $ts);
        $year = date('Y', $ts);
        return "{$day} " . ($monthsId[$monthNum] ?? date('F', $ts)) . " {$year}";
    }

    /**
     * Format Time (HH:mm without trailing :00)
     */
    protected static function formatCleanTime($t): ?string
    {
        if (empty($t) || $t === '-') return null;
        if (strlen($t) >= 5) return substr($t, 0, 5);
        return $t;
    }

    /**
     * Format WhatsApp notification text message.
     */
    protected static function buildWaTextMessage($agenda, $user, array $execNames): string
    {
        $title = $agenda->title ?? '-';
        $date = static::formatDateIndonesian($agenda->date ?? null);
        
        $timeStart = static::formatCleanTime($agenda->time_start ?? ($agenda->timeStart ?? null)) ?? '-';
        $timeEnd = static::formatCleanTime($agenda->time_end ?? ($agenda->timeEnd ?? null));
        $timeStr = ($timeEnd && $timeEnd !== '00:00') ? "{$timeStart} - {$timeEnd} WIB" : "{$timeStart} WIB";
        
        $location = $agenda->location ?? '-';
        $institution = $agenda->institution ?? '-';
        $userName = $user->name ?? 'Petugas';
        $officerName = $user->officer_name ?? '';

        return "📌 *PEMBERITAHUAN MENTION AGENDA KADPIM*\n\n" .
            "Halo *{$userName}* (@{$officerName}), Anda ditugaskan dalam agenda berikut:\n\n" .
            "📝 *Judul Acara:* {$title}\n" .
            "📅 *Tanggal:* {$date}\n" .
            "⏰ *Waktu:* {$timeStr}\n" .
            "📍 *Lokasi:* {$location}\n" .
            "🏢 *Asal Undangan:* {$institution}\n\n" .
            "Mohon untuk mengecek aplikasi KADPIM untuk detail lebih lanjut. Terima kasih!";
    }
}
