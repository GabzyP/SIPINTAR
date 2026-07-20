<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cenderamata;
use App\Exports\CenderamataExport;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class CenderamataController extends Controller
{
    private function validateAccessForCategory($kategori)
    {
        if (!Auth::check()) {
            abort(401);
        }
        
        $role = Auth::user()->role;
        if ($role === 'admin') {
            return;
        }
        
        if ($kategori === 'Cenderamata' && $role === 'cenderamata') {
            return;
        }
        
        if ($kategori === 'Penghargaan' && $role === 'penghargaan') {
            return;
        }
        
        abort(403, 'Akses ditolak. Anda tidak memiliki wewenang untuk kategori ini.');
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'kategori' => 'required|string|max:255',
            'asal' => 'required|string|max:255',
            'tanggal_diterima' => 'required|date',
            'deskripsi' => 'required|string',
            'foto_file' => 'nullable|image|max:2048',
        ]);

        $this->validateAccessForCategory($request->kategori);

        $fotoPath = null;
        if ($request->hasFile('foto_file')) {
            $file = $request->file('foto_file');
            $filename = time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
            
            // Target directory in public_path (works on both local and InfinityFree without symlink requirement)
            $publicDir = public_path('storage/cenderamata');
            if (!file_exists($publicDir)) {
                @mkdir($publicDir, 0755, true);
            }
            
            $file->move($publicDir, $filename);

            // Mirror to storage/app/public/cenderamata and storage/cenderamata as fallbacks
            $storageDir = storage_path('app/public/cenderamata');
            if (!file_exists($storageDir)) {
                @mkdir($storageDir, 0755, true);
            }
            @copy($publicDir . '/' . $filename, $storageDir . '/' . $filename);

            $fallbackDir = storage_path('cenderamata');
            if (!file_exists($fallbackDir)) {
                @mkdir($fallbackDir, 0755, true);
            }
            @copy($publicDir . '/' . $filename, $fallbackDir . '/' . $filename);

            $fotoPath = '/storage/cenderamata/' . $filename;
        }

        $slug = Str::slug($request->nama);
        $originalSlug = $slug;
        $counter = 1;
        while (Cenderamata::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
        }

        $cenderamata = Cenderamata::create([
            'nama' => $request->nama,
            'slug' => $slug,
            'kategori' => $request->kategori,
            'asal' => $request->asal,
            'tanggal_diterima' => $request->tanggal_diterima,
            'deskripsi' => $request->deskripsi,
            'foto' => $fotoPath,
            'created_by' => Auth::check() ? Auth::user()->name : 'Admin',
        ]);

        return response()->json(['success' => true, 'data' => $cenderamata]);
    }

    public function update(Request $request, $id)
    {
        $cenderamata = Cenderamata::findOrFail($id);

        $request->validate([
            'nama' => 'required|string|max:255',
            'kategori' => 'required|string|max:255',
            'asal' => 'required|string|max:255',
            'tanggal_diterima' => 'required|date',
            'deskripsi' => 'required|string',
            'foto_file' => 'nullable|image|max:2048',
        ]);

        $this->validateAccessForCategory($cenderamata->kategori);
        $this->validateAccessForCategory($request->kategori);

        $fotoPath = $cenderamata->foto;
        if ($request->hasFile('foto_file')) {
            // Hapus foto lama jika ada
            if ($fotoPath) {
                $photoRelative = ltrim(str_replace('/storage/', 'storage/', $fotoPath), '/');
                $pathsToDelete = [
                    public_path($photoRelative),
                    storage_path('app/public/' . str_replace('storage/', '', $photoRelative)),
                    storage_path(str_replace('storage/', '', $photoRelative)),
                ];
                foreach ($pathsToDelete as $delPath) {
                    if ($delPath && file_exists($delPath)) {
                        @unlink($delPath);
                    }
                }
            }
            
            $file = $request->file('foto_file');
            $filename = time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
            
            $publicDir = public_path('storage/cenderamata');
            if (!file_exists($publicDir)) {
                @mkdir($publicDir, 0755, true);
            }
            
            $file->move($publicDir, $filename);

            $storageDir = storage_path('app/public/cenderamata');
            if (!file_exists($storageDir)) {
                @mkdir($storageDir, 0755, true);
            }
            @copy($publicDir . '/' . $filename, $storageDir . '/' . $filename);

            $fallbackDir = storage_path('cenderamata');
            if (!file_exists($fallbackDir)) {
                @mkdir($fallbackDir, 0755, true);
            }
            @copy($publicDir . '/' . $filename, $fallbackDir . '/' . $filename);

            $fotoPath = '/storage/cenderamata/' . $filename;
        }

        $slug = $cenderamata->slug;
        if ($cenderamata->nama !== $request->nama) {
            $slug = Str::slug($request->nama);
            $originalSlug = $slug;
            $counter = 1;
            while (Cenderamata::where('slug', $slug)->where('id', '!=', $id)->exists()) {
                $slug = $originalSlug . '-' . $counter;
                $counter++;
            }
        }

        $cenderamata->update([
            'nama' => $request->nama,
            'slug' => $slug,
            'kategori' => $request->kategori,
            'asal' => $request->asal,
            'tanggal_diterima' => $request->tanggal_diterima,
            'deskripsi' => $request->deskripsi,
            'foto' => $fotoPath,
        ]);

        return response()->json(['success' => true, 'data' => $cenderamata]);
    }

    public function destroy($id)
    {
        $cenderamata = Cenderamata::findOrFail($id);
        $this->validateAccessForCategory($cenderamata->kategori);
        
        if ($cenderamata->foto) {
            $photoRelative = ltrim(str_replace('/storage/', 'storage/', $cenderamata->foto), '/');
            $pathsToDelete = [
                public_path($photoRelative),
                storage_path('app/public/' . str_replace('storage/', '', $photoRelative)),
                storage_path(str_replace('storage/', '', $photoRelative)),
            ];
            foreach ($pathsToDelete as $delPath) {
                if ($delPath && file_exists($delPath)) {
                    @unlink($delPath);
                }
            }
        }
        
        $cenderamata->delete();

        return response()->json(['success' => true]);
    }

    public function exportExcel(Request $request)
    {
        $kategori = $request->query('kategori');
        $dateStart = $request->query('date_start');
        $dateEnd = $request->query('date_end');
        return Excel::download(new CenderamataExport($kategori, $dateStart, $dateEnd), 'Galeri_Cenderamata.xlsx');
    }

    public function downloadPdf($id)
    {
        $cenderamata = Cenderamata::findOrFail($id);
        $pdf = Pdf::loadView('exports.cenderamata_pdf', compact('cenderamata'));
        return $pdf->download('Cenderamata_' . $cenderamata->slug . '.pdf');
    }
}
