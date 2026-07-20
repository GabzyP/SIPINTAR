<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Cenderamata - {{ $cenderamata->nama }}</title>
    <style>
        @page {
            margin: 40px;
        }
        body {
            font-family: Arial, sans-serif;
            color: #1e293b;
            line-height: 1.5;
            margin: 0;
            padding: 0;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
            border-bottom: 2px solid #cbd5e1;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .header-table td {
            vertical-align: middle;
        }
        .photo-container {
            text-align: center;
            margin-bottom: 20px;
            height: 520px;
            display: block;
        }
        .photo-container img {
            max-height: 510px;
            max-width: 100%;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
        }
        .details-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 12px;
            margin-top: 10px;
        }
        .detail-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 10px 14px;
        }
        .detail-label {
            font-size: 10px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: bold;
            display: block;
            margin-bottom: 3px;
            letter-spacing: 0.5px;
        }
        .detail-value {
            font-size: 14px;
            color: #0f172a;
            font-weight: bold;
            display: block;
            line-height: 1.3;
        }
        .page-break {
            page-break-before: always;
        }
        .description-container {
            padding: 10px 0;
        }
        .description-title {
            font-size: 18px;
            color: #0f172a;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 8px;
            margin-bottom: 15px;
            font-weight: bold;
        }
        .description-content {
            font-size: 13px;
            line-height: 1.6;
            color: #334155;
            text-align: justify;
        }
    </style>
</head>
<body>
    <!-- Header Image -->
    <div class="header-container" style="text-align: center; margin-bottom: 20px;">
        @php
            $headerRelative = 'images/galeri.png';
            $headerPaths = [
                isset($_SERVER['DOCUMENT_ROOT']) ? $_SERVER['DOCUMENT_ROOT'] . '/' . $headerRelative : null,
                public_path($headerRelative),
                base_path('public/' . $headerRelative),
                base_path('../htdocs/' . $headerRelative),
                base_path('../public_html/' . $headerRelative),
            ];
            
            $headerBase64 = null;
            foreach ($headerPaths as $path) {
                if ($path && file_exists($path)) {
                    $type = pathinfo($path, PATHINFO_EXTENSION);
                    $data = @file_get_contents($path);
                    if ($data) {
                        $headerBase64 = 'data:image/' . $type . ';base64,' . base64_encode($data);
                        break;
                    }
                }
            }
        @endphp
        @if($headerBase64)
            <img src="{{ $headerBase64 }}" style="width: 100%; height: auto; display: block; margin: 0 auto;">
        @else
            <div style="width: 100%; padding: 15px 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; color: #64748b; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">
                Galeri Cenderamata Pimpinan
            </div>
        @endif
    </div>

    <!-- Main Photo -->
    <div class="photo-container">
        @if($cenderamata->foto)
            @php
                $photoRelative = str_replace('/storage/', 'storage/', $cenderamata->foto);
                $photoPaths = [
                    isset($_SERVER['DOCUMENT_ROOT']) ? $_SERVER['DOCUMENT_ROOT'] . '/' . $photoRelative : null,
                    public_path($photoRelative),
                    base_path('public/' . $photoRelative),
                    base_path('../htdocs/' . $photoRelative),
                    base_path('../public_html/' . $photoRelative),
                ];
                
                $photoBase64 = null;
                foreach ($photoPaths as $path) {
                    if ($path && file_exists($path)) {
                        $type = pathinfo($path, PATHINFO_EXTENSION);
                        $data = @file_get_contents($path);
                        if ($data) {
                            $photoBase64 = 'data:image/' . $type . ';base64,' . base64_encode($data);
                            break;
                        }
                    }
                }
            @endphp
            @if($photoBase64)
                <img src="{{ $photoBase64 }}" alt="Foto Cenderamata">
            @else
                <div style="padding: 100px 50px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; color: #64748b; font-weight: bold; font-size: 14px;">Foto tidak ditemukan di server</div>
            @endif
        @else
            <div style="padding: 100px 50px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; color: #64748b; font-weight: bold; font-size: 14px;">Tidak ada foto</div>
        @endif
    </div>

    <!-- 4 Points Details -->
    <table class="details-table">
        <tr>
            <td style="width: 50%; padding: 0;">
                <div class="detail-card">
                    <span class="detail-label">Nama Cenderamata</span>
                    <span class="detail-value">{{ $cenderamata->nama }}</span>
                </div>
            </td>
            <td style="width: 50%; padding: 0;">
                <div class="detail-card">
                    <span class="detail-label">Kategori</span>
                    <span class="detail-value">{{ $cenderamata->kategori }}</span>
                </div>
            </td>
        </tr>
        <tr>
            <td style="width: 50%; padding: 0;">
                <div class="detail-card">
                    <span class="detail-label">Asal / Pemberi</span>
                    <span class="detail-value">{{ $cenderamata->asal }}</span>
                </div>
            </td>
            <td style="width: 50%; padding: 0;">
                <div class="detail-card">
                    <span class="detail-label">Tanggal Diterima</span>
                    <span class="detail-value">{{ $cenderamata->tanggal_diterima ? $cenderamata->tanggal_diterima->format('d F Y') : '-' }}</span>
                </div>
            </td>
        </tr>
    </table>

    <!-- Description on Page 2 -->
    <div class="page-break description-container">
        <div class="description-title">Deskripsi</div>
        <div class="description-content">
            {!! nl2br(e($cenderamata->deskripsi)) !!}
        </div>
    </div>
</body>
</html>
