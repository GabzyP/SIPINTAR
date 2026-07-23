// ========================================
// SIAP — Notulen Page
// ========================================

import { agendas, getExecutive, getCategory, formatDate, isAdmin, renderAvatar, executives } from '../data.js';
import { openNotulenModal } from '../components/notulen-modal.js';

export function render() {
    return `
    <div class="animate-fade-in">
        <div class="page-header">
            <div>
                <div class="page-title">Notulen</div>
                <div class="page-subtitle">Generate Notulen dari semua acara</div>
            </div>
        </div>

        <!-- Filter Bar -->
        <div class="siap-card mb-4">
            <div style="display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap">
                <div class="form-group" style="margin-bottom:0;min-width:140px">
                    <label class="form-label">Tanggal Mulai</label>
                    <input type="date" class="form-input" id="notulen-date-start" value="2026-07-01">
                </div>
                <div class="form-group" style="margin-bottom:0;min-width:140px">
                    <label class="form-label">Tanggal Akhir</label>
                    <input type="date" class="form-input" id="notulen-date-end" value="2026-07-31">
                </div>
                <div class="form-group" style="margin-bottom:0;min-width:180px">
                    <label class="form-label">Pimpinan</label>
                    <select class="form-select" id="notulen-executive">
                        <option value="">Semua Pimpinan</option>
                        ${executives.map(e => `<option value="${e.id}">${e.short}</option>`).join('')}
                    </select>
                </div>
                <button class="btn btn-primary" id="notulen-filter-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                    Filter
                </button>
            </div>
        </div>

        <div class="siap-card" style="padding:0">
            <div id="notulen-table-container"></div>
        </div>
    </div>`;
}

export function init() {
    renderTable();

    document.getElementById('notulen-filter-btn')?.addEventListener('click', () => {
        renderTable();
    });
}

function renderTable() {
    const container = document.getElementById('notulen-table-container');
    if (!container) return;

    const dateStart = document.getElementById('notulen-date-start')?.value || '';
    const dateEnd = document.getElementById('notulen-date-end')?.value || '';
    const executiveId = document.getElementById('notulen-executive')?.value || '';

    // Show all agendas in notulen
    let completedAgendas = [...agendas];

    if (dateStart) completedAgendas = completedAgendas.filter(a => a.date >= dateStart);
    if (dateEnd) completedAgendas = completedAgendas.filter(a => a.date <= dateEnd);
    if (executiveId) completedAgendas = completedAgendas.filter(a => (a.executiveIds || []).includes(executiveId));

    completedAgendas.sort((a, b) => {
        // Sort descending by date
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.timeStart.localeCompare(a.timeStart);
    });

    if (completedAgendas.length === 0) {
        container.innerHTML = `
            <div style="padding:40px; text-align:center; color:var(--color-text-tertiary)">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin:0 auto 16px auto;opacity:0.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                <div>Belum ada acara</div>
            </div>
        `;
        return;
    }

    const html = `
        <div style="overflow-x:auto;"><div style="min-width: 800px;">
        <table class="siap-table">
            <thead>
                <tr>
                    <th>Tanggal & Waktu</th>
                    <th>Pimpinan</th>
                    <th>Acara & Lokasi</th>
                    <th>Status</th>
                    <th style="text-align:right">Aksi</th>
                </tr>
            </thead>
            <tbody>
                ${completedAgendas.map(a => {
        const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
        const exec = execs.length > 0 ? execs[0] : null;
        const cat = getCategory(a.categoryId);
        const hasNotulen = !!a.notulen_html;

        const currentUser = window.SIAP_INITIAL_DATA?.currentUser || {};
        let canWrite = false;
        if (currentUser.role === 'admin') {
            canWrite = true;
        } else if (a.createdBy == currentUser.id) {
            canWrite = true;
        } else {
            const officerText = a.officer || '';
            const matches = officerText.match(/@?([a-zA-Z0-9_\-\.]+)/g) || [];
            const taggedUsernames = matches.map(m => m.replace(/^@/, '').toLowerCase()).filter(Boolean);
            
            if (taggedUsernames.length > 0) {
                const cleanedUserOfficerName = (currentUser.officer_name || '').replace(/^@/, '').toLowerCase();
                const cleanedUserName = (currentUser.name || '').replace(/\s+/g, '').toLowerCase();
                const cleanedEmailPrefix = (currentUser.email || '').split('@')[0].toLowerCase();

                if (
                    (cleanedUserOfficerName && taggedUsernames.includes(cleanedUserOfficerName)) ||
                    (cleanedUserName && taggedUsernames.includes(cleanedUserName)) ||
                    (cleanedEmailPrefix && taggedUsernames.includes(cleanedEmailPrefix))
                ) {
                    canWrite = true;
                }
            }
        }

        const status = a.notulen_status || (a.notulen_html ? 'published' : 'none');
        let canEdit = canWrite;
        if (currentUser.role !== 'admin') {
            if (status === 'submitted' || status === 'published') {
                canEdit = false;
            }
        }

        let statusBadge = '';
        if (status === 'draft') {
            statusBadge = `<span style="background:#fef3c7;color:#d97706;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600;border:1px solid #fde68a">Draf</span>`;
        } else if (status === 'submitted') {
            statusBadge = `<span style="background:#dbeafe;color:#2563eb;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600;border:1px solid #bfdbfe">Menunggu Review</span>`;
        } else if (status === 'published') {
            statusBadge = `<span style="background:#d1fae5;color:#059669;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600;border:1px solid #a7f3d0">Selesai</span>`;
        } else {
            statusBadge = `<span style="background:var(--color-bg-secondary);color:var(--color-text-tertiary);padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600;border:1px solid var(--color-border-light)">Belum Ditulis</span>`;
        }

        let btnText = 'Tulis';
        let btnClass = 'btn-primary';
        if (status === 'draft') {
            btnText = 'Edit Notulen';
            btnClass = 'btn-outline';
        } else if (status === 'submitted') {
            btnText = currentUser.role === 'admin' ? 'Review' : 'Tulis';
            btnClass = 'btn-primary';
        } else if (status === 'published') {
            btnText = 'Edit Notulen';
            btnClass = 'btn-outline';
        }

        return `
                    <tr>
                        <td style="white-space:nowrap">
                            <div style="font-weight:600">${formatDate(a.date)}</div>
                            <div style="font-size:12px;color:var(--color-text-secondary)">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''} WIB</div>
                        </td>
                        <td>
                            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:4px">
                                ${execs.map(e => `
                                    <div style="display:flex;align-items:center;gap:4px;background:var(--color-bg-secondary);padding:2px 6px;border-radius:12px;border:1px solid var(--color-border-light)">
                                        ${renderAvatar(e, 16, 8)}
                                        <span style="font-weight:500;font-size:11px">${e.short}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </td>
                        <td>
                            <div style="font-weight:600;margin-bottom:2px">${a.title}</div>
                            <div style="display:flex;gap:8px;font-size:12px">
                                <span style="color:var(--color-primary)">${cat ? cat.name : ''}</span>
                                <span style="color:var(--color-text-tertiary)">•</span>
                                <span style="color:var(--color-text-secondary)">${a.location}</span>
                            </div>
                        </td>
                        <td>
                            ${statusBadge}
                        </td>
                        <td style="text-align:right">
                            ${canEdit ? `
                                <button class="btn ${btnClass} btn-sm btn-tulis-notulen" data-id="${a.id}">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                                    ${btnText}
                                </button>
                            ` : `
                                <button class="btn btn-outline btn-sm btn-lihat-notulen" data-id="${a.id}" style="color: var(--color-text-secondary); border-color: var(--color-border); justify-content: center;">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                    Lihat
                                </button>
                            `}
                        </td>
                    </tr>
                    `;
    }).join('')}
            </tbody>
        </table>
        </div></div>
    `;

    container.innerHTML = html;

    // Tulis Notulen Clicks
    container.querySelectorAll('.btn-tulis-notulen').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const id = btn.dataset.id;
            const agenda = agendas.find(a => a.id == id);
            if (!agenda) {
                alert('Acara tidak ditemukan dengan ID: ' + id);
                return;
            }

            if (typeof openNotulenModal !== 'function') {
                alert('Fungsi modal belum siap. Refresh halaman.');
                return;
            }

            try {
                openNotulenModal(agenda, () => {
                    if (window.SIAP_RELOAD_NOTULEN) window.SIAP_RELOAD_NOTULEN();
                });
            } catch (err) {
                alert('Terjadi kesalahan: ' + err.message);
                console.error(err);
            }
        });
    });

    // Lihat Notulen Clicks (Read-only mode)
    container.querySelectorAll('.btn-lihat-notulen').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const id = btn.dataset.id;
            const agenda = agendas.find(a => a.id == id);
            if (!agenda) return;

            if (typeof openNotulenModal !== 'function') {
                alert('Fungsi modal belum siap. Refresh halaman.');
                return;
            }

            try {
                openNotulenModal(agenda, null, true); // Pass true for readOnly!
            } catch (err) {
                alert('Terjadi kesalahan: ' + err.message);
                console.error(err);
            }
        });
    });
}

window.SIAP_RELOAD_NOTULEN = renderTable;
