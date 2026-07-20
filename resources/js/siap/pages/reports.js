// ========================================
import ExcelJS from 'exceljs';
// SIAP — Reports Page
// ========================================

import { agendas, executives, categories, institutions, locations, getExecutive, getCategory, formatDate } from '../data.js';

export function render() {
    return `
    <div class="animate-fade-in">
        <div class="page-header">
            <div>
                <div class="page-title">Laporan</div>
                <div class="page-subtitle">Ekspor dan cetak laporan acara pimpinan</div>
            </div>
            <div class="page-actions">
                <button class="btn btn-secondary" id="btn-export-pdf">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    Export PDF
                </button>
                <button class="btn btn-secondary" id="btn-export-excel">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                    Export Excel
                </button>
            </div>
        </div>

        <!-- Filter Bar -->
        <div class="siap-card mb-4">
            <div style="display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap">
                <div class="form-group" style="margin-bottom:0;flex:1;min-width:120px">
                    <label class="form-label">Tanggal Mulai</label>
                    <input type="date" class="form-input" id="report-date-start" value="2026-07-01">
                </div>
                <div class="form-group" style="margin-bottom:0;flex:1;min-width:120px">
                    <label class="form-label">Tanggal Akhir</label>
                    <input type="date" class="form-input" id="report-date-end" value="2026-07-31">
                </div>
                <div class="form-group" style="margin-bottom:0;flex:1.2;min-width:140px">
                    <label class="form-label">Pimpinan</label>
                    <select class="form-select" id="report-exec">
                        <option value="">Semua Pimpinan</option>
                        ${executives.map(e => `<option value="${e.id}">${e.title}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group" style="margin-bottom:0;flex:1.2;min-width:140px">
                    <label class="form-label">Pengundang</label>
                    <select class="form-select" id="report-inst">
                        <option value="">Semua Pengundang</option>
                        ${institutions.map(c => { const v = c.name || c; return `<option value="${v}">${v}</option>`; }).join('')}
                    </select>
                </div>
                <div class="form-group" style="margin-bottom:0;flex:1.2;min-width:140px">
                    <label class="form-label">Lokasi</label>
                    <select class="form-select" id="report-loc">
                        <option value="">Semua Lokasi</option>
                        ${locations.map(l => { const v = l.name || l; return `<option value="${v}">${v}</option>`; }).join('')}
                    </select>
                </div>
                <button class="btn btn-primary" id="report-filter-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                    Filter
                </button>
            </div>
        </div>

        <!-- Results -->
        <div class="siap-card" style="padding:0">
            <div style="padding:14px 20px;border-bottom:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between">
                <div class="siap-card-title">Hasil Laporan</div>
                <span class="badge badge-gray" id="report-count">${agendas.length} data</span>
            </div>
            <div id="report-table-container">
                ${renderReportTable([...agendas].sort((a, b) => a.date.localeCompare(b.date) || a.timeStart.localeCompare(b.timeStart)))}
            </div>
        </div>
    </div>`;
}

function renderReportTable(items) {
    if (items.length === 0) {
        return `<div class="empty-state" style="padding:40px"><h3>Tidak ada data</h3><p>Tidak ada acara yang sesuai dengan filter</p></div>`;
    }

    let html = '<div style="overflow-x:auto"><table class="siap-table"><thead><tr>';
    html += '<th>No</th><th>Tanggal</th><th>Waktu</th><th>Pimpinan</th><th>Acara</th><th>Lokasi</th>';
    html += '</tr></thead><tbody>';

    items.forEach((a, i) => {
        const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
        const cat = getCategory(a.categoryId);
        const dateObj = new Date(a.date + 'T00:00:00');
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const dateShort = `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;

        html += `<tr class="clickable" data-agenda-id="${a.id}">
            <td style="color:var(--color-text-tertiary)">${i + 1}</td>
            <td style="white-space:nowrap;font-size:12px">${dateShort}</td>
            <td style="font-weight:600;white-space:nowrap;font-size:12px">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</td>
            <td>${execs.length > 0 ? '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">' + execs.map(exec => `<span class="badge" style="background:${exec.color}15;color:${exec.color};font-size:10px;">${exec.short}</span>`).join('') + '</div>' : '-'}</td>
            <td style="font-weight:500">${a.title}</td>
            <td style="font-size:11px;color:var(--color-text-secondary)">${a.location}</td>
        </tr>`;
    });

    html += '</tbody></table></div>';
    return html;
}

export function init() {
    document.getElementById('report-filter-btn')?.addEventListener('click', () => {
        const dateStart = document.getElementById('report-date-start')?.value || '';
        const dateEnd = document.getElementById('report-date-end')?.value || '';
        const execSelect = document.getElementById('report-exec');
        const execIds = execSelect ? Array.from(execSelect.selectedOptions).map(o => o.value).filter(v => v !== '') : [];
        const inst = document.getElementById('report-inst')?.value || '';
        const loc = document.getElementById('report-loc')?.value || '';

        let filtered = [...agendas];
        if (dateStart) filtered = filtered.filter(a => a.date >= dateStart);
        if (dateEnd) filtered = filtered.filter(a => a.date <= dateEnd);
        if (execIds.length > 0) filtered = filtered.filter(a => a.executiveIds && a.executiveIds.some(id => execIds.includes(id)));
        if (inst) filtered = filtered.filter(a => a.institution === inst);
        if (loc) filtered = filtered.filter(a => a.location === loc);

        filtered.sort((a, b) => a.date.localeCompare(b.date) || a.timeStart.localeCompare(b.timeStart));

        const container = document.getElementById('report-table-container');
        if (container) container.innerHTML = renderReportTable(filtered);

        const count = document.getElementById('report-count');
        if (count) count.textContent = `${filtered.length} data`;

        bindRowClicks();
        window.SIAP?.toast(`Ditemukan ${filtered.length} data`, 'success');
    });

    // Export PDF
    document.getElementById('btn-export-pdf')?.addEventListener('click', () => {
        if (!window.html2pdf) {
            window.SIAP?.toast('Library PDF belum siap', 'error');
            return;
        }
        window.SIAP?.toast('Menyiapkan file PDF...', 'info');
        
        const html = generateCleanTableHTML();
        const element = document.createElement('div');
        element.innerHTML = html;
        
        const opt = {
            margin:       10,
            filename:     'Laporan_Acara_Pimpinan.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }
        };
        window.html2pdf().set(opt).from(element).save();
    });

    // Export Excel (ExcelJS)
    document.getElementById('btn-export-excel')?.addEventListener('click', async () => {
        const table = document.querySelector('#report-table-container table');
        if (!table) return;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Laporan');

        const rows = document.querySelectorAll('#report-table-container table tr');
        rows.forEach((row, rowIndex) => {
            const cols = row.querySelectorAll('th, td');
            const rowData = [];
            cols.forEach((col) => rowData.push(col.innerText || ""));
            const addedRow = worksheet.addRow(rowData);
            
            // Format cells: wrap text, align top
            addedRow.eachCell((cell, colNumber) => {
                if (rowIndex === 0) {
                    // Header row: bold and centered
                    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                    cell.font = { bold: true };
                } else {
                    // Data row: wrap text, align top
                    cell.alignment = { vertical: 'top', wrapText: true };
                }
            });
        });

        // Set column widths based on fixed preferred widths for best appearance
        const colWidths = [5, 15, 10, 25, 50, 30]; 
        worksheet.columns.forEach((column, i) => {
            column.width = colWidths[i] || 20;
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "Laporan_Acara_Pimpinan.xlsx";
        link.click();
    });

    // Print
    document.getElementById('btn-print-report')?.addEventListener('click', () => {
        const html = generateCleanTableHTML();
        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    });

    bindRowClicks();
}

function generateCleanTableHTML() {
    let tableHTML = document.querySelector('#report-table-container')?.innerHTML || '';
    
    tableHTML = tableHTML.replace(/var\(--color-text-primary\)/g, '#111827')
                         .replace(/var\(--color-text-secondary\)/g, '#4b5563')
                         .replace(/var\(--color-text-tertiary\)/g, '#6b7280')
                         .replace(/var\(--color-border\)/g, '#e5e7eb')
                         .replace(/siap-table/g, 'pdf-table');

    return `
        <div class="pdf-export-wrapper">
            <style>
                .pdf-export-wrapper { font-family: Arial, sans-serif; padding: 20px; color: #111827; background: #ffffff; }
                .pdf-export-wrapper h2 { text-align: center; margin-bottom: 20px; color: #000000; }
                .pdf-export-wrapper table { width: 100%; border-collapse: collapse; font-size: 12px; }
                .pdf-export-wrapper th, .pdf-export-wrapper td { border: 1px solid #ddd !important; padding: 8px; text-align: left; color: #000000; }
                .pdf-export-wrapper th { background-color: #f3f4f6 !important; color: #000000; font-weight: bold; }
            </style>
            <h2>LAPORAN ACARA PIMPINAN</h2>
            ${tableHTML}
        </div>
    `;
}

function bindRowClicks() {
    document.querySelectorAll('#report-table-container tr.clickable').forEach(row => {
        row.addEventListener('click', () => {
            const id = parseInt(row.dataset.agendaId);
            if (window.SIAP?.openDrawer) window.SIAP.openDrawer(id);
        });
    });
}
