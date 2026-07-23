// ========================================
// SIAP — Drawer Component
// ========================================

import { getExecutive, getCategory, getStatus, agendas, dispositions, formatDate, isAdmin, executives, categories, users } from '../data.js';
import { setupMentionAutocomplete } from '../utils/mention.js';

export function formatOfficerDisplay(officerStr) {
    if (!officerStr) return '-';
    const cleanStr = String(officerStr).trim();
    if (!cleanStr || cleanStr === '-') return '-';

    const parts = cleanStr.split(/[\s,]+/);
    const badges = parts.map(p => {
        const username = p.trim().replace(/^@/, '');
        if (!username) return '';
        return `<span class="badge badge-primary" style="font-size:12px; font-weight:600; padding:2px 8px; margin-right:4px;">@${username}</span>`;
    }).filter(Boolean);

    return badges.length > 0 ? badges.join('') : cleanStr;
}

let drawerEl = null;
let currentAgenda = null;
let isEditMode = false;

export function openDrawer(agendaId) {
    currentAgenda = agendas.find(a => a.id === agendaId);
    if (!currentAgenda) return;
    isEditMode = false;

    if (!drawerEl) {
        drawerEl = document.createElement('div');
        drawerEl.id = 'siap-drawer';
        document.body.appendChild(drawerEl);
    }

    drawerEl.innerHTML = `
    <div class="siap-drawer-overlay" id="drawer-overlay"></div>
    <div class="siap-drawer-content" id="drawer-content"></div>`;

    renderDrawerInner();

    // Animate open
    requestAnimationFrame(() => {
        drawerEl.querySelector('#drawer-overlay').classList.add('open');
        drawerEl.querySelector('#drawer-content').classList.add('open');
    });

    // Bind close overlay
    drawerEl.querySelector('#drawer-overlay').addEventListener('click', closeDrawer);
}

function renderDrawerInner() {
    const agenda = currentAgenda;
    const contentEl = drawerEl.querySelector('#drawer-content');
    
    if (isEditMode) {
        contentEl.innerHTML = renderEditMode(agenda);
        bindEditEvents(agenda);
    } else {
        contentEl.innerHTML = renderViewMode(agenda);
        bindViewEvents(agenda);
    }

    // Bind close button
    contentEl.querySelector('#drawer-close').addEventListener('click', closeDrawer);
}

function renderViewMode(agenda) {
    const execs = (agenda.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
    const cat = getCategory(agenda.categoryId);
    const status = getStatus(agenda.status);
    const statusColors = { 'scheduled': 'blue', 'in-progress': 'orange', 'completed': 'green', 'cancelled': 'red', 'postponed': 'gray' };
    const agendaDispositions = dispositions.filter(d => d.agendaId === agenda.id);

    return `
        <div class="drawer-header">
            <div>
                <h3>${agenda.title}</h3>
                <div style="margin-top:4px">
                    ${execs.map(exec => `<span class="badge" style="background:${exec.color}15;color:${exec.color};margin-left:4px">${exec.short}</span>`).join('')}
                </div>
            </div>
            <button class="drawer-close" id="drawer-close">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
        <div class="drawer-body">
            <!-- Basic Info -->
            <div class="drawer-section">
                <div class="drawer-section-title">Informasi Acara</div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Pimpinan</div>
                    <div class="drawer-field-value">${execs.length > 0 ? execs.map(exec => `${exec.name} (${exec.title})`).join('<br>') : '-'}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Tanggal</div>
                    <div class="drawer-field-value">${formatDate(agenda.date)}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Waktu</div>
                    <div class="drawer-field-value">${agenda.timeStart}${agenda.timeEnd ? ` — ${agenda.timeEnd}` : ''} WIB</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Kategori</div>
                    <div class="drawer-field-value">
                        <span style="display:inline-flex;align-items:center;gap:6px">
                            <span style="width:8px;height:8px;border-radius:50%;background:${cat?.color || '#6B7280'}"></span>
                            ${cat?.name || agenda.categoryId}
                        </span>
                    </div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Lokasi</div>
                    <div class="drawer-field-value">${agenda.location}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Pengundang</div>
                    <div class="drawer-field-value">${agenda.institution || '-'}</div>
                </div>
            </div>

            <!-- Protocol Details -->
            <div class="drawer-section">
                <div class="drawer-section-title">Detail Protokol</div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Pendamping</div>
                    <div class="drawer-field-value">${agenda.companion || '-'}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Petugas</div>
                    <div class="drawer-field-value">${formatOfficerDisplay(agenda.officer)}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Kendaraan</div>
                    <div class="drawer-field-value">${agenda.vehicle || '-'}</div>
                </div>
                ${agenda.participants ? `<div class="drawer-field">
                    <div class="drawer-field-label">Peserta</div>
                    <div class="drawer-field-value">${agenda.participants}</div>
                </div>` : ''}
            </div>

            <!-- Travel Details (if applicable) -->
            ${agenda.categoryId === 'travel' ? `
            <div class="drawer-section">
                <div class="drawer-section-title">Detail Perjalanan</div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Keberangkatan</div>
                    <div class="drawer-field-value">${agenda.departure || '-'}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Kedatangan</div>
                    <div class="drawer-field-value">${agenda.arrival || '-'}</div>
                </div>
                <div class="drawer-field">
                    <div class="drawer-field-label">Transportasi</div>
                    <div class="drawer-field-value">${agenda.transportation || '-'}</div>
                </div>
                ${agenda.hotel ? `<div class="drawer-field">
                    <div class="drawer-field-label">Hotel</div>
                    <div class="drawer-field-value">${agenda.hotel}</div>
                </div>` : ''}
            </div>` : ''}

            <!-- Notes -->
            ${agenda.notes ? `
            <div class="drawer-section">
                <div class="drawer-section-title">Catatan</div>
                <div style="font-size:13px;color:var(--color-text-secondary);line-height:1.6;padding:8px 12px;background:var(--color-surface);border-radius:var(--radius-md)">
                    ${agenda.notes}
                </div>
            </div>` : ''}

            <!-- Disposition History -->
            ${agendaDispositions.length > 0 ? `
            <div class="drawer-section">
                <div class="drawer-section-title">Riwayat Disposisi</div>
                ${agendaDispositions.map(d => {
                    const fromExec = getExecutive(d.fromExecutive);
                    const toExec = getExecutive(d.toExecutive);
                    const dStatusColors = { 'pending': 'orange', 'accepted': 'blue', 'completed': 'green' };
                    return `
                    <div class="siap-card" style="padding:12px;margin-bottom:8px">
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                            <span class="badge badge-${dStatusColors[d.status] || 'gray'}" style="text-transform:capitalize">${d.status}</span>
                            <span style="font-size:12px;color:var(--color-text-secondary)">${fromExec?.short} → ${toExec?.short}</span>
                        </div>
                        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:8px">${d.reason}</div>
                        <div class="timeline" style="padding-left:20px">
                            ${d.history.map(h => `
                                <div class="timeline-item" style="padding-bottom:12px">
                                    <div class="timeline-dot" style="background:var(--color-primary);left:-17px;width:10px;height:10px;top:3px"></div>
                                    <div class="timeline-time">${h.date}</div>
                                    <div style="font-size:12px;color:var(--color-text-primary)">${h.action}</div>
                                    <div style="font-size:11px;color:var(--color-text-tertiary)">${h.by}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>`;
                }).join('')}
            </div>` : ''}

            <!-- Status Timeline -->
            <div class="drawer-section">
                <div class="drawer-section-title">Status Timeline</div>
                <div class="timeline">
                    <div class="timeline-item">
                        <div class="timeline-dot" style="background:var(--color-accent-green)"></div>
                        <div class="timeline-time">Dibuat</div>
                        <div class="timeline-content">Agenda dibuat oleh ${agenda.createdBy || 'Sistem'}</div>
                    </div>
                    ${agenda.updatedBy ? `
                    <div class="timeline-item">
                        <div class="timeline-dot" style="background:var(--color-accent-blue)"></div>
                        <div class="timeline-time">Diedit</div>
                        <div class="timeline-content">Agenda diedit oleh ${agenda.updatedBy}</div>
                    </div>` : ''}
                    ${agenda.status === 'in-progress' || agenda.status === 'completed' ? `
                    <div class="timeline-item">
                        <div class="timeline-dot" style="background:var(--color-accent-orange)"></div>
                        <div class="timeline-time">${agenda.timeStart} WIB</div>
                        <div class="timeline-content">Agenda dimulai</div>
                    </div>` : ''}
                    ${agenda.status === 'completed' ? `
                    <div class="timeline-item">
                        <div class="timeline-dot" style="background:var(--color-accent-blue)"></div>
                        <div class="timeline-time">${agenda.timeEnd} WIB</div>
                        <div class="timeline-content">Agenda selesai</div>
                    </div>` : ''}
                </div>
            </div>

            <!-- Actions -->
            <div class="drawer-section" style="display:flex;gap:8px;flex-wrap:wrap">
                ${isAdmin() ? `
                <button class="btn btn-secondary btn-sm" id="drawer-btn-disposisi">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4"></path><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><path d="M7 23l-4-4 4-4"></path><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>
                    Disposisi
                </button>
                <button class="btn btn-secondary btn-sm" id="drawer-btn-edit">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    Edit
                </button>
                <button class="btn btn-secondary btn-sm" id="drawer-btn-delete" style="color:var(--color-accent-red);border-color:var(--color-accent-red)20;background:var(--color-accent-red)10">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    Hapus
                </button>
                ` : ''}
            </div>
        </div>
    `;
}

function renderEditMode(agenda) {
    const isExecChecked = (id) => (agenda.executiveIds || []).includes(id) ? 'checked' : '';
    
    return `
        <div class="drawer-header" style="background: var(--color-surface); border-bottom: 1px solid var(--color-border);">
            <div>
                <h3 style="margin:0; font-size: 16px;">Edit Acara</h3>
                <div style="font-size: 12px; color: var(--color-text-secondary); margin-top: 4px;">Modifikasi detail acara langsung</div>
            </div>
            <button class="drawer-close" id="drawer-close">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
        <div class="drawer-body" style="padding-bottom: 120px;">
            <div class="form-group">
                <label class="form-label required">Judul Acara</label>
                <textarea class="form-input" style="width: 100%; resize: vertical;" id="edit-title" rows="3" placeholder="Contoh: Rapat Paripurna...">${agenda.title.replace(/"/g, '&quot;')}</textarea>
            </div>

            <div class="form-group">
                <label class="form-label required">Kategori</label>
                <select class="form-select" id="edit-category">
                    <option value="">Pilih Kategori...</option>
                    ${categories.map(c => `<option value="${c.id}" ${c.id === agenda.categoryId ? 'selected' : ''}>${c.name}</option>`).join('')}
                </select>
            </div>

            <div class="form-group">
                <label class="form-label required">Pimpinan</label>
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 8px; border: 1px solid var(--color-border); padding: 10px; border-radius: var(--radius-md); max-height: 150px; overflow-y: auto;">
                    ${executives.filter(e => ['gubernur', 'wagub', 'sekda', 'tp.pkk', 'dwp', 'staf ahli'].includes(e.id)).map(e => `
                        <label style="display:flex; align-items:center; gap:6px; font-size:13px; cursor:pointer;">
                            <input type="checkbox" name="edit-executive" value="${e.id}" ${isExecChecked(e.id)}>
                            ${e.short}
                        </label>
                    `).join('')}
                </div>
            </div>

            <div style="display:flex; gap:12px;">
                <div class="form-group" style="flex:1;">
                    <label class="form-label required">Tanggal</label>
                    <input type="date" class="form-input" id="edit-date" value="${agenda.date}">
                </div>
                <div class="form-group" style="width: 100px;">
                    <label class="form-label required">Mulai</label>
                    <input type="time" class="form-input" id="edit-timeStart" value="${agenda.timeStart}">
                </div>
                <div class="form-group" style="width: 100px;">
                    <label class="form-label">Selesai</label>
                    <input type="time" class="form-input" id="edit-timeEnd" value="${agenda.timeEnd || ''}">
                </div>
            </div>

            <div class="form-group">
                <label class="form-label required">Lokasi</label>
                <textarea class="form-input" style="width: 100%; resize: vertical;" id="edit-location" rows="2" placeholder="Nama gedung / ruangan">${agenda.location.replace(/"/g, '&quot;')}</textarea>
            </div>

            <div class="form-group">
                <label class="form-label">Pengundang</label>
                <textarea class="form-input" style="width: 100%; resize: vertical;" id="edit-institution" rows="2" placeholder="Asal surat undangan">${agenda.institution ? agenda.institution.replace(/"/g, '&quot;') : ''}</textarea>
            </div>
            
            <div class="drawer-section-title" style="margin-top: 24px;">Detail Protokol</div>

            <div class="form-group">
                <label class="form-label">Petugas Protokol</label>
                <input type="text" class="form-input" id="edit-officer" value="${agenda.officer ? agenda.officer.replace(/"/g, '&quot;') : ''}" placeholder="@">
            </div>

            <div class="form-group">
                <label class="form-label">Pendamping</label>
                <textarea class="form-input" style="width: 100%; resize: vertical;" id="edit-companion" rows="2" placeholder="OPD yang mendampingi">${agenda.companion ? agenda.companion.replace(/"/g, '&quot;') : ''}</textarea>
            </div>

            <div class="form-group">
                <label class="form-label">Catatan Tambahan</label>
                <textarea class="form-input" style="width: 100%; resize: vertical;" id="edit-notes" rows="3" placeholder="Pakaian PDH Khaki...">${agenda.notes || ''}</textarea>
            </div>
        </div>
        <div style="position: sticky; bottom: 0; padding: 16px 24px; background: var(--color-surface); border-top: 1px solid var(--color-border); display: flex; justify-content: flex-end; gap: 12px; box-shadow: 0 -4px 12px rgba(0,0,0,0.05); z-index: 10; margin-top: auto;">
            <button type="button" class="btn btn-secondary" id="drawer-btn-cancel">Batal</button>
            <button type="button" class="btn btn-primary" id="drawer-btn-save">Simpan Perubahan</button>
        </div>
    `;
}

function bindViewEvents(agenda) {
    document.getElementById('drawer-btn-cetak')?.addEventListener('click', () => {
        window.print();
    });

    document.getElementById('drawer-btn-disposisi')?.addEventListener('click', () => {
        if (window.openDispositionModal) {
            closeDrawer();
            setTimeout(() => window.openDispositionModal(agenda.id), 300);
        } else {
            window.SIAP?.toast('Fitur disposisi hanya tersedia di menu Disposisi', 'warning');
        }
    });

    document.getElementById('drawer-btn-edit')?.addEventListener('click', () => {
        isEditMode = true;
        renderDrawerInner();
    });

    document.getElementById('drawer-btn-delete')?.addEventListener('click', async () => {
        const confirmed = window.SIAP?.confirm ? await window.SIAP.confirm('Apakah Anda yakin ingin menghapus agenda ini? Tindakan ini tidak dapat dibatalkan.') : confirm('Apakah Anda yakin ingin menghapus agenda ini? Tindakan ini tidak dapat dibatalkan.');
        if (confirmed) {
            try {
                const btn = document.getElementById('drawer-btn-delete');
                btn.innerHTML = 'Menghapus...';
                btn.disabled = true;

                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                const res = await fetch(`/api/agendas/${agenda.id}`, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken }
                });
                const data = await res.json();
                if(data.success) {
                    window.SIAP?.toast('Agenda berhasil dihapus.', 'success');
                    closeDrawer();
                    setTimeout(() => location.reload(), 1000);
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Gagal menghapus agenda.', 'error');
                const btn = document.getElementById('drawer-btn-delete');
                btn.innerHTML = 'Hapus';
                btn.disabled = false;
            }
        }
    });
}

function bindEditEvents(agenda) {
    const editOfficerInput = document.getElementById('edit-officer');
    if (editOfficerInput) {
        setupMentionAutocomplete(editOfficerInput, users);
    }

    document.getElementById('drawer-btn-cancel')?.addEventListener('click', () => {
        isEditMode = false;
        renderDrawerInner();
    });

    document.getElementById('drawer-btn-save')?.addEventListener('click', async () => {
        const title = document.getElementById('edit-title').value.trim();
        const categoryId = document.getElementById('edit-category').value;
        const date = document.getElementById('edit-date').value;
        const timeStart = document.getElementById('edit-timeStart').value;
        const timeEnd = document.getElementById('edit-timeEnd').value;
        const location = document.getElementById('edit-location').value.trim();
        
        const executiveNodes = document.querySelectorAll('input[name="edit-executive"]:checked');
        const executiveIds = Array.from(executiveNodes).map(n => n.value);

        if (!title || !categoryId || !date || !timeStart || !location || executiveIds.length === 0) {
            window.SIAP?.toast('Silakan lengkapi semua field wajib (bertanda *)', 'warning');
            return;
        }

        const payload = {
            title, categoryId, date, timeStart, timeEnd, location, executiveIds,
            institution: document.getElementById('edit-institution').value.trim(),
            officer: document.getElementById('edit-officer').value.trim(),
            companion: document.getElementById('edit-companion').value.trim(),
            notes: document.getElementById('edit-notes').value.trim(),
            // keep old ones
            participants: agenda.participants,
            vehicle: agenda.vehicle,
            status: agenda.status
        };

        const btn = document.getElementById('drawer-btn-save');
        btn.innerHTML = 'Menyimpan...';
        btn.disabled = true;

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch(`/api/agendas/${agenda.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if(data.success) {
                window.SIAP?.toast('Agenda berhasil diperbarui!', 'success');
                // update local state
                Object.assign(agenda, payload);
                isEditMode = false;
                renderDrawerInner();
                // reload after tiny delay
                setTimeout(() => window.location.reload(), 800);
            } else {
                throw new Error(data.message || 'Error');
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Gagal menyimpan perubahan.', 'error');
            btn.innerHTML = 'Simpan Perubahan';
            btn.disabled = false;
        }
    });
}

export function closeDrawer() {
    if (!drawerEl) return;
    const overlay = drawerEl.querySelector('#drawer-overlay');
    const content = drawerEl.querySelector('#drawer-content');
    if (overlay) overlay.classList.remove('open');
    if (content) content.classList.remove('open');
    setTimeout(() => { if (drawerEl) drawerEl.innerHTML = ''; }, 350);
}
