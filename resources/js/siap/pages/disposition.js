// ========================================
// SIAP — Disposition Page
// ========================================

import { dispositions, agendas, executives, getExecutive, formatDate, renderAvatar, isAdmin, isNotulen, isCenderamata, isPenghargaan } from '../data.js';

export function render() {
    return `
    <div class="animate-fade-in">
        <div class="page-header">
            <div>
                <div class="page-title">Disposisi</div>
                <div class="page-subtitle">Kelola delegasi dan disposisi agenda pimpinan</div>
            </div>
            <div class="page-actions" style="display:flex; gap:12px; align-items:center">
                <select class="form-select" id="disp-status-filter" style="width:auto;min-width:150px">
                    <option value="">Semua Status</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Diterima</option>
                    <option value="completed">Selesai</option>
                    <option value="rejected">Ditolak</option>
                </select>
                ${isAdmin() || isNotulen() || isCenderamata() || isPenghargaan() ? `
                <button class="btn btn-primary" id="btn-add-disposition">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right:6px"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Tambah Disposisi
                </button>
                ` : ''}
            </div>
        </div>


        <!-- Dispositions List -->
        <div id="disp-list">
            ${renderDispositionList(dispositions)}
        </div>
    </div>`;
}

function renderDispositionList(items) {
    if (items.length === 0) {
        return `<div class="siap-card"><div class="empty-state"><p>Tidak ada disposisi</p></div></div>`;
    }

    return items.map(d => {
        const agenda = agendas.find(a => a.id === d.agendaId);
        const fromExec = getExecutive(d.fromExecutive);
        const toExec = getExecutive(d.toExecutive);
        const statusMap = { 
            'pending': ['Pending', 'orange'], 
            'accepted': ['Diterima', 'blue'], 
            'completed': ['Selesai', 'green'], 
            'rejected': ['Ditolak', 'red'] 
        };
        const [statusLabel, statusColor] = statusMap[d.status] || ['—', 'gray'];

        return `
        <div class="siap-card mb-3">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px">
                <div>
                    <div style="font-size:15px;font-weight:600;color:var(--color-text-primary)">${agenda?.title || 'Agenda'}</div>
                    <div style="font-size:12px;color:var(--color-text-secondary);margin-top:4px">
                        ${agenda ? formatDate(agenda.date) : ''} · ${agenda?.timeStart || ''} - ${agenda?.timeEnd || ''}
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px">
                    <span class="badge badge-${statusColor}">${statusLabel}</span>
                    ${d.status === 'pending' && isAdmin() ? `
                        <button class="btn btn-success btn-sm btn-approve-disposition" style="padding:4px 8px;font-size:11px" data-id="${d.id}">
                            Terima
                        </button>
                        <button class="btn btn-danger btn-sm btn-reject-disposition" style="padding:4px 8px;font-size:11px;background-color:var(--color-accent-red);border-color:var(--color-accent-red);color:#fff;" data-id="${d.id}">
                            Tolak
                        </button>
                    ` : ''}
                    ${isAdmin() ? `
                        <button class="btn btn-ghost btn-sm btn-delete-disposition" style="color:var(--color-accent-red);padding:4px 8px;font-size:11px" data-id="${d.id}">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            Batalkan
                        </button>
                    ` : ''}
                </div>
            </div>
            
            <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--color-surface);border-radius:var(--radius-md);margin-bottom:14px">
                <div style="text-align:center">
                    ${renderAvatar(fromExec, 36, 12)}
                    <div style="font-size:10px;color:var(--color-text-tertiary);margin-top:4px">${fromExec?.short}</div>
                </div>
                <div style="flex-shrink:0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-tertiary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </div>
                <div style="text-align:center">
                    ${renderAvatar(toExec, 36, 12)}
                    <div style="font-size:10px;color:var(--color-text-tertiary);margin-top:4px">${toExec?.short}</div>
                </div>
                <div style="flex:1;margin-left:8px">
                    <div style="font-size:12px;font-weight:500;color:var(--color-text-primary)">Alasan Disposisi</div>
                    <div style="font-size:12px;color:var(--color-text-secondary);margin-top:2px">${d.reason}</div>
                </div>
            </div>

            <!-- History Timeline -->
            <div class="timeline" style="padding-left:20px">
                ${d.history.map(h => `
                    <div class="timeline-item" style="padding-bottom:12px">
                        <div class="timeline-dot" style="background:var(--color-primary);left:-17px;width:10px;height:10px;top:3px"></div>
                        <div style="display:flex;align-items:center;gap:8px">
                            <div style="font-size:12px;font-weight:500;color:var(--color-text-primary)">${h.action}</div>
                        </div>
                        <div style="font-size:11px;color:var(--color-text-tertiary)">${h.by} · ${h.date}</div>
                    </div>
                `).join('')}
            </div>
        </div>`;
    }).join('');
}

export function init() {
    const filter = document.getElementById('disp-status-filter');
    filter?.addEventListener('change', () => {
        const status = filter.value;
        const filtered = status ? dispositions.filter(d => d.status === status) : dispositions;
        const list = document.getElementById('disp-list');
        if (list) list.innerHTML = renderDispositionList(filtered);
    });

    document.getElementById('btn-add-disposition')?.addEventListener('click', () => window.openDispositionModal());

    const list = document.getElementById('disp-list');
    list?.addEventListener('click', async (e) => {
        const target = e.target;
        
        // 1. Approve
        const approveBtn = target.closest('.btn-approve-disposition');
        if (approveBtn) {
            const id = approveBtn.getAttribute('data-id');
            if (!confirm('Apakah Anda yakin ingin menerima disposisi ini?')) return;
            
            approveBtn.disabled = true;
            approveBtn.innerHTML = 'Memproses...';
            
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                const res = await fetch(`/api/dispositions/${id}/status`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify({ status: 'accepted' })
                });
                const data = await res.json();
                if (data.success) {
                    window.SIAP?.toast('Disposisi berhasil diterima!', 'success');
                    setTimeout(() => location.reload(), 1500);
                } else {
                    window.SIAP?.toast(data.message || 'Gagal memproses.', 'error');
                    approveBtn.disabled = false;
                    approveBtn.innerHTML = 'Terima';
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Terjadi kesalahan.', 'error');
                approveBtn.disabled = false;
                approveBtn.innerHTML = 'Terima';
            }
            return;
        }

        // 2. Reject
        const rejectBtn = target.closest('.btn-reject-disposition');
        if (rejectBtn) {
            const id = rejectBtn.getAttribute('data-id');
            if (!confirm('Apakah Anda yakin ingin menolak disposisi ini?')) return;
            
            rejectBtn.disabled = true;
            rejectBtn.innerHTML = 'Memproses...';
            
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                const res = await fetch(`/api/dispositions/${id}/status`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify({ status: 'rejected' })
                });
                const data = await res.json();
                if (data.success) {
                    window.SIAP?.toast('Disposisi berhasil ditolak!', 'success');
                    setTimeout(() => location.reload(), 1500);
                } else {
                    window.SIAP?.toast(data.message || 'Gagal memproses.', 'error');
                    rejectBtn.disabled = false;
                    rejectBtn.innerHTML = 'Tolak';
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Terjadi kesalahan.', 'error');
                rejectBtn.disabled = false;
                rejectBtn.innerHTML = 'Tolak';
            }
            return;
        }

        // 3. Cancel (Delete)
        const deleteBtn = target.closest('.btn-delete-disposition');
        if (deleteBtn) {
            const id = deleteBtn.getAttribute('data-id');
            if (!confirm('Apakah Anda yakin ingin membatalkan disposisi ini?')) return;
            
            deleteBtn.disabled = true;
            deleteBtn.innerHTML = 'Membatalkan...';
            
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                const res = await fetch(`/api/dispositions/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    }
                });
                const data = await res.json();
                if (data.success) {
                    window.SIAP?.toast('Disposisi berhasil dibatalkan!', 'success');
                    setTimeout(() => location.reload(), 1500);
                } else {
                    window.SIAP?.toast(data.message || 'Gagal membatalkan disposisi.', 'error');
                    deleteBtn.disabled = false;
                    deleteBtn.innerHTML = 'Batalkan';
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Terjadi kesalahan saat membatalkan disposisi.', 'error');
                deleteBtn.disabled = false;
                deleteBtn.innerHTML = 'Batalkan';
            }
            return;
        }
    });
}

window.openDispositionModal = function (initialAgendaId = null) {
    const modalHtml = `
    <div class="siap-modal-overlay open" id="disp-modal">
        <div class="siap-modal-content" style="max-width:500px">
            <div class="modal-header">
                <h3>Tambah Disposisi Baru</h3>
                <button class="drawer-close" onclick="document.getElementById('disp-modal').remove()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body" style="padding: 20px">
                <div class="form-group">
                    <label class="form-label">Pilih Agenda Terjadwal</label>
                    <select class="form-select" id="disp-agenda">
                        <option value="">-- Pilih Agenda --</option>
                        ${agendas.filter(a => ['scheduled', 'in-progress'].includes(a.status)).sort((a, b) => b.date.localeCompare(a.date)).map(a => `<option value="${a.id}" ${String(a.id) === String(initialAgendaId) ? 'selected' : ''}>${a.title.substring(0, 80)}${a.title.length > 80 ? '...' : ''} (${formatDate(a.date)})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group" style="margin-top: 16px">
                    <label class="form-label">Dari Pimpinan</label>
                    <select class="form-select" id="disp-from">
                        <option value="">-- Pilih Pimpinan Asal --</option>
                        ${executives.filter(e => ['gubernur', 'wagub', 'sekda', 'tp.pkk', 'dwp', 'staf ahli'].includes(e.id)).map(e => `<option value="${e.id}">${e.name} - ${e.title}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group" style="margin-top: 16px">
                    <label class="form-label">Disposisikan Ke</label>
                    <select class="form-select" id="disp-to">
                        <option value="">-- Pilih Pimpinan Pengganti --</option>
                        ${executives.filter(e => ['gubernur', 'wagub', 'sekda', 'tp.pkk', 'dwp', 'staf ahli'].includes(e.id)).map(e => `<option value="${e.id}">${e.name} - ${e.title}</option>`).join('')}
                        <option value="other">Lainnya</option>
                    </select>
                </div>
                <div class="form-group" id="disp-to-custom-group" style="margin-top: 16px; display: none;">
                    <label class="form-label">Nama Pimpinan Pengganti</label>
                    <input type="text" class="form-input" id="disp-to-custom" placeholder="">
                </div>
                <div class="form-group" style="margin-top: 16px">
                    <label class="form-label">Alasan Disposisi</label>
                    <textarea class="form-input" id="disp-reason" rows="3" placeholder=""></textarea>
                </div>
            </div>
            <div class="modal-footer" style="display:flex; justify-content:flex-end; gap:12px; padding: 20px; border-top: 1px solid var(--color-border-light)">
                <button class="btn btn-secondary" onclick="document.getElementById('disp-modal').remove()">Batal</button>
                <button class="btn btn-primary" id="disp-save">Simpan Disposisi</button>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    document.getElementById('disp-agenda').addEventListener('change', (e) => {
        const agendaId = e.target.value;
        if (agendaId) {
            const selectedAgenda = agendas.find(a => String(a.id) === String(agendaId));
            if (selectedAgenda) {
                document.getElementById('disp-from').value = (selectedAgenda.executiveIds && selectedAgenda.executiveIds.length > 0) ? selectedAgenda.executiveIds[0] : '';
            }
        }
    });

    if (initialAgendaId) {
        document.getElementById('disp-agenda').dispatchEvent(new Event('change'));
    }

    document.getElementById('disp-to').addEventListener('change', (e) => {
        const customGroup = document.getElementById('disp-to-custom-group');
        if (e.target.value === 'other') {
            customGroup.style.display = 'block';
        } else {
            customGroup.style.display = 'none';
            document.getElementById('disp-to-custom').value = '';
        }
    });

    document.getElementById('disp-save').addEventListener('click', async () => {
        const btn = document.getElementById('disp-save');
        btn.innerHTML = 'Menyimpan...';
        btn.disabled = true;

        const toExecutive = document.getElementById('disp-to').value;
        const toExecutiveCustom = document.getElementById('disp-to-custom')?.value || '';

        const payload = {
            agendaId: document.getElementById('disp-agenda').value,
            fromExecutive: document.getElementById('disp-from').value,
            toExecutive: toExecutive,
            toExecutiveCustom: toExecutiveCustom,
            reason: document.getElementById('disp-reason').value
        };

        if (!payload.agendaId || !payload.fromExecutive || !payload.toExecutive || (payload.toExecutive === 'other' && !payload.toExecutiveCustom.trim())) {
            window.SIAP?.toast('Harap lengkapi semua isian (Agenda, Pimpinan Asal, Pimpinan Pengganti).', 'warning');
            btn.innerHTML = 'Simpan Disposisi';
            btn.disabled = false;
            return;
        }

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch('/api/dispositions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                document.getElementById('disp-modal')?.remove();
                window.SIAP?.toast('Data disposisi berhasil disimpan!', 'success');
                setTimeout(() => location.reload(), 1500);
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan saat menyimpan disposisi.', 'error');
            btn.innerHTML = 'Simpan Disposisi';
            btn.disabled = false;
        }
    });
}
