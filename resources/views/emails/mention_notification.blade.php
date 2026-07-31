<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SIPINTAR ADPIM</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4f7f6;
            margin: 0;
            padding: 20px;
            color: #333333;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            border: 1px solid #e2e8f0;
        }
        .email-header {
            background: linear-gradient(135deg, #6A9C89, #4A7A67);
            color: #ffffff;
            padding: 24px 28px;
            text-align: center;
        }
        .email-header h1 {
            margin: 0;
            font-size: 22px;
            font-weight: 700;
            letter-spacing: 0.5px;
        }
        .email-header p {
            margin: 6px 0 0 0;
            font-size: 13px;
            opacity: 0.9;
        }
        .email-body {
            padding: 28px;
        }
        .greeting {
            font-size: 15px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 16px;
        }
        .intro-text {
            font-size: 14px;
            line-height: 1.6;
            color: #4b5563;
            margin-bottom: 24px;
        }
        .badge-mention {
            display: inline-block;
            background-color: #E8F5F0;
            color: #4A7A67;
            font-weight: 600;
            padding: 3px 8px;
            border-radius: 6px;
            font-size: 13px;
        }
        .card-details {
            background: #f8fafc;
            border-left: 4px solid #6A9C89;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 24px;
        }
        .detail-row {
            display: flex;
            margin-bottom: 12px;
            font-size: 13px;
        }
        .detail-row:last-child {
            margin-bottom: 0;
        }
        .detail-label {
            width: 120px;
            font-weight: 600;
            color: #6b7280;
            flex-shrink: 0;
        }
        .detail-value {
            color: #111827;
            font-weight: 500;
            flex: 1;
        }
        .btn-action {
            display: block;
            width: 200px;
            margin: 28px auto 8px auto;
            padding: 12px 20px;
            background-color: #6A9C89;
            color: #ffffff !important;
            text-align: center;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 14px;
            box-shadow: 0 2px 4px rgba(106, 156, 137, 0.3);
        }
        .email-footer {
            background-color: #f1f5f9;
            padding: 16px 28px;
            text-align: center;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #e2e8f0;
        }
    </style>
</head>
<body>
    @php
        $agendaObj = is_object($agenda) ? $agenda : (object)$agenda;
        $title = $agendaObj->title ?? '-';

        // Format Date in Indonesian (e.g. 21 Juli 2026)
        $dateStr = $agendaObj->date ?? null;
        $formattedDate = '-';
        if (!empty($dateStr)) {
            $ts = strtotime($dateStr);
            if ($ts) {
                $monthsId = [
                    1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
                    5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
                    9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember'
                ];
                $day = date('j', $ts);
                $monthNum = (int)date('n', $ts);
                $year = date('Y', $ts);
                $formattedDate = "{$day} " . ($monthsId[$monthNum] ?? date('F', $ts)) . " {$year}";
            }
        }

        // Format Time (HH:mm without trailing :00)
        $formatTime = function($t) {
            if (empty($t) || $t === '-') return null;
            if (strlen($t) >= 5) return substr($t, 0, 5);
            return $t;
        };

        $timeStart = $formatTime($agendaObj->time_start ?? ($agendaObj->timeStart ?? null)) ?? '-';
        $timeEnd = $formatTime($agendaObj->time_end ?? ($agendaObj->timeEnd ?? null));
        $timeStr = ($timeEnd && $timeEnd !== '00:00') ? "{$timeStart} - {$timeEnd} WIB" : "{$timeStart} WIB";

        $location = $agendaObj->location ?? '-';
        $institution = $agendaObj->institution ?? '-';
        $notes = $agendaObj->notes ?? '';
        $userName = is_object($user) ? $user->name : ($user['name'] ?? 'Petugas');
        $officerName = is_object($user) ? $user->officer_name : ($user['officer_name'] ?? '');
    @endphp

    <div class="email-container">
        <div class="email-header">
            <h1>SIPINTAR ADPIM</h1>
            <p>SIstem Penjadwalan KegIataN Pimpinan, NoTulen dan PenghARgaan Biro Administrasi Pimpinan Setdaprovsu</p>
        </div>

        <div class="email-body">
            <div class="greeting">Halo {{ $userName }},</div>
            <div class="intro-text">
                Akun Anda (<span class="badge-mention">{{ '@' . $officerName }}</span>) telah ditugaskan dalam agenda berikut:
            </div>

            <div class="card-details">
                <div class="detail-row">
                    <div class="detail-label">Nama Agenda</div>
                    <div class="detail-value" style="font-size: 15px; font-weight: 700; color: #111827;">{{ $title }}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Tanggal</div>
                    <div class="detail-value">{{ $formattedDate }}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Waktu</div>
                    <div class="detail-value">{{ $timeStr }}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Lokasi</div>
                    <div class="detail-value">{{ $location }}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">Asal Undangan</div>
                    <div class="detail-value">{{ $institution }}</div>
                </div>
                @if(!empty($notes))
                <div class="detail-row">
                    <div class="detail-label">Catatan</div>
                    <div class="detail-value">{{ $notes }}</div>
                </div>
                @endif
            </div>

            <a href="{{ url('/') }}" class="btn-action">Buka Aplikasi SIPINTAR ADPIM</a>
        </div>

        <div class="email-footer">
            Email ini dikirim secara otomatis oleh SIPINTAR ADPIM (SIstem Penjadwalan KegIataN Pimpinan, NoTulen dan PenghARgaan Biro Administrasi Pimpinan Setdaprovsu).<br>
            Harap tidak membalas email ini secara langsung.
        </div>
    </div>
</body>
</html>
