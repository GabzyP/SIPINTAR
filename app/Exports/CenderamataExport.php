<?php
 
namespace App\Exports;
 
use App\Models\Cenderamata;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithDrawings;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
 
class CenderamataExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithDrawings
{
    private $rowNumber = 0;
    private $items;
    private $kategori;
    private $dateStart;
    private $dateEnd;

    public function __construct($kategori = null, $dateStart = null, $dateEnd = null)
    {
        $this->kategori = $kategori;
        $this->dateStart = $dateStart;
        $this->dateEnd = $dateEnd;
    }
 
    /**
    * @return \Illuminate\Support\Collection
    */
    public function collection()
    {
        $query = Cenderamata::orderBy('tanggal_diterima', 'desc');
        if ($this->kategori) {
            $query->where('kategori', $this->kategori);
        }
        if ($this->dateStart) {
            $query->where('tanggal_diterima', '>=', $this->dateStart);
        }
        if ($this->dateEnd) {
            $query->where('tanggal_diterima', '<=', $this->dateEnd);
        }
        $this->items = $query->get();
        return $this->items;
    }
 
    public function headings(): array
    {
        return [
            'No',
            'Nama',
            'Kategori',
            'Diberikan Oleh',
            'Tanggal',
            'Deskripsi',
            'Foto',
        ];
    }
 
    public function map($cenderamata): array
    {
        $this->rowNumber++;
        return [
            $this->rowNumber,
            $cenderamata->nama,
            $cenderamata->kategori,
            $cenderamata->asal,
            $cenderamata->tanggal_diterima ? $cenderamata->tanggal_diterima->format('Y-m-d') : '',
            $cenderamata->deskripsi,
            '', // Leave empty for Drawing coordinates 'G'
        ];
    }
 
    public function styles(Worksheet $sheet)
    {
        // Set column widths
        $sheet->getColumnDimension('A')->setWidth(8);   // No
        $sheet->getColumnDimension('B')->setWidth(35);  // Nama
        $sheet->getColumnDimension('C')->setWidth(20);  // Kategori
        $sheet->getColumnDimension('D')->setWidth(25);  // Diberikan Oleh (Asal)
        $sheet->getColumnDimension('E')->setWidth(15);  // Tanggal
        $sheet->getColumnDimension('F')->setWidth(65);  // Deskripsi
        $sheet->getColumnDimension('G')->setWidth(20);  // Foto
 
        // Enable wrap text for long text columns
        $sheet->getStyle('B')->getAlignment()->setWrapText(true);
        $sheet->getStyle('D')->getAlignment()->setWrapText(true);
        $sheet->getStyle('F')->getAlignment()->setWrapText(true);
 
        // Align all content to top-left
        $highestRow = $sheet->getHighestRow();
        $sheet->getStyle('A1:G' . $highestRow)->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_TOP);
        
        // Set Row Heights
        $sheet->getRowDimension(1)->setRowHeight(25);
        for ($r = 2; $r <= $highestRow; $r++) {
            $sheet->getRowDimension($r)->setRowHeight(85);
        }
 
        return [
            // Bold header row
            1 => ['font' => ['bold' => true]],
        ];
    }
 
    public function drawings()
    {
        $drawings = [];
        $row = 2; // Header is row 1
        
        foreach ($this->items as $item) {
            if ($item->foto) {
                $path = public_path(ltrim($item->foto, '/'));
                if (file_exists($path)) {
                    $drawing = new Drawing();
                    $drawing->setName($item->nama);
                    $drawing->setDescription($item->nama);
                    $drawing->setPath($path);
                    $drawing->setHeight(110); // Premium image scale (almost fills 85pt / 113px row height)
                    $drawing->setCoordinates('G' . $row);
                    $drawing->setOffsetX(15);
                    $drawing->setOffsetY(2); // Positioned near the very top and bottom
                    
                    $drawings[] = $drawing;
                }
            }
            $row++;
        }
        
        return $drawings;
    }
}
