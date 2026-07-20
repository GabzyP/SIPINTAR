// ========================================
// SIAP — Calendar Page
// ========================================

import { CalendarGrid } from '../components/calendar-grid.js';
import { getAgendasForDate, getExecutive, getCategory, formatDate, getTodayStr, agendas, statuses, isAdmin } from '../data.js';

let calendarGrid = null;
let currentViewMode = 'calendar'; // 'calendar' or 'table'
let selectedDateStr = getTodayStr();

export function render() {
    return `
    <div class="animate-fade-in" style="height:calc(100vh - 60px); display:flex; flex-direction:column; margin:-24px">
        <!-- Calendar View -->
        <div id="calendar-view-section" style="flex:1; padding:24px; overflow-y:auto; display:flex; flex-direction:column">
            <div class="cal-toolbar">
                <div class="cal-nav-group">
                    <button class="cal-nav-btn" id="cal-prev">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </button>
                    <button class="cal-nav-btn" id="cal-next">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                </div>
                <div class="cal-title" id="cal-title"></div>
                <div class="cal-view-group">
                    <button class="cal-view-btn active" data-view="month">Bulan</button>
                    <button class="cal-view-btn" data-view="week">Minggu</button>
                </div>
            </div>
            <div id="calendar-container" style="flex:1; display:flex; flex-direction:column; min-height:0"></div>
        </div>

        <!-- Table View (Hidden by default) -->
        <div id="table-view-section" style="flex:1; padding:24px; overflow-y:auto; display:none; background:var(--color-surface)">
            <div style="display:flex; align-items:center; gap:16px; margin-bottom:24px">
                <button class="btn btn-ghost" id="btn-back-to-calendar" title="Kembali ke Kalender">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                </button>
                <div>
                    <div class="page-title" style="font-size:20px">Daftar Acara</div>
                    <div class="page-subtitle" id="table-view-date-label"></div>
                </div>
            </div>
            <div class="siap-card" style="padding:0; overflow-x:auto;">
                <div id="agenda-table-container" style="min-width: 800px;"></div>
            </div>
        </div>
    </div>`;
}

export function init() {
    currentViewMode = 'calendar';
    const container = document.getElementById('calendar-container');
    if (!container) return;

    calendarGrid = new CalendarGrid(container, {
        date: new Date(),
        view: 'month',
        onDateClick: (dateStr) => {
            showTableView(dateStr);
        },
        onEventClick: (agendaId) => {
            if (window.SIAP?.openDrawer) window.SIAP.openDrawer(agendaId);
        },
    });

    calendarGrid.render();
    updateTitle();

    // Toolbar buttons
    document.getElementById('cal-today-btn')?.addEventListener('click', () => {
        calendarGrid.goToToday();
        updateTitle();
    });

    document.getElementById('cal-prev')?.addEventListener('click', () => {
        if (calendarGrid.view === 'week') {
            calendarGrid.currentDate.setDate(calendarGrid.currentDate.getDate() - 7);
            calendarGrid.render();
        } else {
            calendarGrid.navigateMonth(-1);
        }
        updateTitle();
    });

    document.getElementById('cal-next')?.addEventListener('click', () => {
        if (calendarGrid.view === 'week') {
            calendarGrid.currentDate.setDate(calendarGrid.currentDate.getDate() + 7);
            calendarGrid.render();
        } else {
            calendarGrid.navigateMonth(1);
        }
        updateTitle();
    });

    // View switcher
    document.querySelectorAll('.cal-view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cal-view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            calendarGrid.setView(btn.dataset.view);
            updateTitle();
        });
    });

    // Back to calendar button
    document.getElementById('btn-back-to-calendar')?.addEventListener('click', () => {
        showCalendarView();
    });
}

function updateTitle() {
    const titleEl = document.getElementById('cal-title');
    if (titleEl && calendarGrid) {
        titleEl.textContent = calendarGrid.getTitle();
    }
}

function showCalendarView() {
    currentViewMode = 'calendar';
    document.getElementById('calendar-view-section').style.display = 'flex';
    document.getElementById('table-view-section').style.display = 'none';
}

function showTableView(dateStr) {
    currentViewMode = 'table';
    selectedDateStr = dateStr;
    
    document.getElementById('calendar-view-section').style.display = 'none';
    document.getElementById('table-view-section').style.display = 'block';
    
    document.getElementById('table-view-date-label').textContent = formatDate(dateStr);
    
    renderTableForDate(dateStr);
}

function renderTableForDate(dateStr) {
    const container = document.getElementById('agenda-table-container');
    if (!container) return;

    const items = getAgendasForDate(dateStr);
    
    if (items.length === 0) {
        container.innerHTML = `<div class="empty-state" style="padding:40px">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <h3>Tidak ada acara</h3>
            <p>Tidak ada acara yang terdaftar untuk tanggal ini</p>
        </div>`;
        return;
    }

    let html = '<table class="siap-table"><thead><tr>';
    html += '<th style="width:50px">#</th><th>Waktu</th><th>Pimpinan</th><th>Acara</th><th>Lokasi</th>';
    html += '</tr></thead><tbody>';

    items.forEach((a, i) => {
        const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
        const cat = getCategory(a.categoryId);
        const statusMap = { 'scheduled': ['Terjadwal', 'blue'], 'in-progress': ['Berlangsung', 'orange'], 'completed': ['Selesai', 'green'], 'cancelled': ['Dibatalkan', 'red'] };
        const [statusLabel, statusColor] = statusMap[a.status] || ['—', 'gray'];

        html += `<tr class="clickable" data-agenda-id="${a.id}">
            <td style="color:var(--color-text-tertiary)">${i + 1}</td>
            <td style="font-weight:600;white-space:nowrap">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</td>
            <td>${execs.length > 0 ? '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">' + execs.map(exec => `<span class="badge" style="background:${exec.color}15;color:${exec.color};">${exec.short}</span>`).join('') + '</div>' : '-'}</td>
            <td style="font-weight:500;white-space:normal;word-break:break-word;max-width:300px;line-height:1.4">${a.title}</td>
            <td style="font-size:12px;color:var(--color-text-secondary);white-space:normal;word-break:break-word;max-width:200px">${a.location}</td>
        </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;

    // Bind row clicks
    container.querySelectorAll('tr.clickable').forEach(row => {
        row.addEventListener('click', (e) => {
            if (e.target.tagName.toLowerCase() === 'select') return;
            const id = parseInt(row.dataset.agendaId);
            if (window.SIAP?.openDrawer) window.SIAP.openDrawer(id);
        });
    });

    container.querySelectorAll('.table-status-select').forEach(select => {
        select.addEventListener('click', (e) => e.stopPropagation());
        
        select.addEventListener('change', async (e) => {
            e.stopPropagation();
            const newStatus = e.target.value;
            const agendaId = e.target.dataset.id;
            e.target.disabled = true;
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                const res = await fetch(`/api/agendas/${agendaId}/status`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify({ status: newStatus })
                });
                const data = await res.json();
                if (data.success) {
                    window.SIAP?.toast('Status berhasil diperbarui!', 'success');
                    setTimeout(() => location.reload(), 1000);
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Gagal memperbarui status', 'error');
                e.target.disabled = false;
            }
        });
    });
}
