// ========================================
// SIAP — Executive Schedule Page
// ========================================

import { executives, agendas, getAgendasForExecutive, getExecutive, getCategory, formatDate, getTodayStr, renderAvatar, statuses, isAdmin } from '../data.js';

export function render() {
    return `
    <div class="animate-fade-in">
        <div class="page-header">
            <div>
                <div class="page-title">Jadwal Pimpinan</div>
                <div class="page-subtitle">Kelola jadwal per pimpinan</div>
            </div>
        </div>

        <!-- Executive Tabs -->
        <div class="siap-tabs" id="exec-tabs">
            ${executives.map((e, i) => `
                <div class="siap-tab ${i === 0 ? 'active' : ''}" data-exec="${e.id}">
                    <span style="display:inline-flex;align-items:center;gap:6px">
                        <span style="width:8px;height:8px;border-radius:50%;background:${e.color}"></span>
                        ${e.title}
                    </span>
                </div>
            `).join('')}
        </div>

        <!-- Executive Content -->
        <div id="exec-content">
            ${renderExecutiveContent(executives[0].id)}
        </div>
    </div>`;
}

function renderExecutiveContent(execId) {
    const exec = getExecutive(execId);
    const execAgendas = getAgendasForExecutive(execId);
    const today = getTodayStr();
    const todayAgendas = execAgendas.filter(a => a.date === today);
    const upcomingAgendas = execAgendas.filter(a => a.date > today);

    return `
    <div class="animate-fade-in">
        <!-- Executive Info -->
        <div class="siap-card mb-4">
            <div style="display:flex;align-items:center;gap:16px">
                ${renderAvatar(exec, 52, 18)}
                <div style="flex:1">
                    <div style="font-size:16px;font-weight:700;color:var(--color-text-primary)">${exec.name}</div>
                    <div style="font-size:13px;color:var(--color-text-secondary)">${exec.title} Provinsi Sumatera Utara</div>
                </div>

            </div>
        </div>

        <!-- Today's Schedule -->
        ${todayAgendas.length > 0 ? `
        <div class="siap-card mb-4" style="padding:0">
            <div style="padding:14px 20px;border-bottom:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between">
                <div class="siap-card-title" style="color:var(--color-primary)">Acara Hari Ini</div>
                <span class="badge badge-primary">${todayAgendas.length}</span>
            </div>
            <div style="overflow-x:auto;"><div style="min-width: 800px;">
            <table class="siap-table">
                <thead><tr><th>Waktu</th><th>Pengundang</th><th>Acara</th><th>Lokasi</th></tr></thead>
                <tbody>
                    ${todayAgendas.map(a => {
        const cat = getCategory(a.categoryId);
        const statusMap = { 'scheduled': ['Terjadwal', 'blue'], 'in-progress': ['Berlangsung', 'orange'], 'completed': ['Selesai', 'green'], 'cancelled': ['Dibatalkan', 'red'], 'postponed': ['Ditunda', 'gray'] };
        const [sl, sc] = statusMap[a.status] || ['Terjadwal', 'blue'];
        return `<tr class="clickable" data-agenda-id="${a.id}">
                            <td style="font-weight:600;white-space:nowrap">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</td>
                            <td>${a.institution || '-'}</td>
                            <td style="font-weight:500">${a.title}</td>
                            <td style="font-size:12px;color:var(--color-text-secondary)">${a.location}</td>
                        </tr>`;
    }).join('')}
                </tbody>
            </table>
            </div></div>
        </div>` : ''}

        <!-- Upcoming Schedule -->
        <div class="siap-card" style="padding:0">
            <div style="padding:14px 20px;border-bottom:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between">
                <div class="siap-card-title">Acara Mendatang</div>
                <span class="badge badge-gray">${upcomingAgendas.length}</span>
            </div>
            ${upcomingAgendas.length > 0 ? `
            <div style="overflow-x:auto;"><div style="min-width: 800px;">
            <table class="siap-table">
                <thead><tr><th>Tanggal</th><th>Waktu</th><th>Pengundang</th><th>Acara</th><th>Lokasi</th></tr></thead>
                <tbody>
                    ${upcomingAgendas.map(a => {
        const cat = getCategory(a.categoryId);
        const statusMap = { 'scheduled': ['Terjadwal', 'blue'], 'in-progress': ['Berlangsung', 'orange'], 'completed': ['Selesai', 'green'], 'cancelled': ['Dibatalkan', 'red'], 'postponed': ['Ditunda', 'gray'] };
        const [sl, sc] = statusMap[a.status] || ['Terjadwal', 'blue'];
        return `<tr class="clickable" data-agenda-id="${a.id}">
                            <td style="font-size:12px;white-space:nowrap">${formatDate(a.date).split(',')[0]}, ${new Date(a.date + 'T00:00:00').getDate()}/${new Date(a.date + 'T00:00:00').getMonth() + 1}</td>
                            <td style="font-weight:600;white-space:nowrap">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</td>
                            <td>${a.institution || '-'}</td>
                            <td style="font-weight:500">${a.title}</td>
                            <td style="font-size:12px;color:var(--color-text-secondary)">${a.location}</td>
                        </tr>`;
    }).join('')}
                </tbody>
            </table>
            </div></div>` : `<div class="empty-state" style="padding:40px"><p>Tidak ada agenda mendatang</p></div>`}
        </div>
    </div>`;
}

export function init() {
    document.querySelectorAll('#exec-tabs .siap-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#exec-tabs .siap-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const content = document.getElementById('exec-content');
            if (content) {
                content.innerHTML = renderExecutiveContent(tab.dataset.exec);
                bindRowClicks();
            }
        });
    });

    bindRowClicks();
}

function bindRowClicks() {
    document.querySelectorAll('tr.clickable[data-agenda-id]').forEach(row => {
        row.addEventListener('click', (e) => {
            if (e.target.tagName.toLowerCase() === 'select') return;
            const id = parseInt(row.dataset.agendaId);
            if (window.SIAP?.openDrawer) window.SIAP.openDrawer(id);
        });
    });

    document.querySelectorAll('.table-status-select').forEach(select => {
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
