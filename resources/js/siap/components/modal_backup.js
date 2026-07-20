// ========================================
// SIAP — Modal Component
// ========================================

import { executives, categories, locations, institutions, officers, checkConflicts, getExecutive, getCategory, agendas, renderAvatar, statuses } from '../data.js';

let modalEl = null;
let currentStep = 1;
let formData = { executiveId: '', categoryId: '', title: '', date: '', timeStart: '', timeEnd: '', location: '', institution: '', officer: '', notes: '', participants: '', companion: '', vehicle: '' };

export function openAddAgendaModal(onSave, editData = null) {
    currentStep = 1;
    if (editData) {
        formData = { ...editData };
    } else {
        formData = { executiveId: '', categoryId: '', title: '', date: '', timeStart: '', timeEnd: '', location: '', institution: '', officer: '', notes: '', participants: '', companion: '', vehicle: '', status: 'scheduled' };
    }
    
    if (!modalEl) {
        modalEl = document.createElement('div');
        document.body.appendChild(modalEl);
    }

    renderModal(onSave);
    requestAnimationFrame(() => {
        modalEl.querySelector('.siap-modal-overlay').classList.add('open');
    });
}

export function closeModal() {
    if (modalEl) {
        const overlay = modalEl.querySelector('.siap-modal-overlay');
        if (overlay) overlay.classList.remove('open');
        setTimeout(() => { if (modalEl) modalEl.innerHTML = ''; }, 300);
    }
}

function renderModal(onSave) {
    const stepsConfig = [
        { num: 1, label: 'Pimpinan' },
        { num: 2, label: 'Kategori' },
        { num: 3, label: 'Detail' },
        { num: 4, label: 'Review' },
    ];

    modalEl.innerHTML = `
    <div class="siap-modal-overlay">
        <div class="siap-modal-content" style="max-width:720px">
            <div class="modal-header">
                <h3>${formData.id ? 'Edit Agenda' : 'Tambah Agenda Baru'}</h3>
                <button class="drawer-close" id="modal-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body">
                <div class="modal-steps">
                    ${stepsConfig.map((s, i) => `
                        <div class="modal-step ${currentStep > s.num ? 'completed' : ''} ${currentStep === s.num ? 'active' : ''}">
                            <div class="modal-step-number">${currentStep > s.num ? '✓' : s.num}</div>
                            <span>${s.label}</span>
                        </div>
                        ${i < stepsConfig.length - 1 ? '<div class="modal-step-line"></div>' : ''}
                    `).join('')}
                </div>
                <div id="modal-step-content" class="animate-fade-in">
                    ${renderStepContent()}
                </div>
            </div>
            <div class="modal-footer">
                ${currentStep > 1 ? '<button class="btn btn-secondary" id="modal-prev">Kembali</button>' : '<div></div>'}
                ${currentStep < 4
                    ? `<button class="btn btn-primary" id="modal-next" ${!canProceed() ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>Lanjut</button>`
                    : '<button class="btn btn-primary" id="modal-save">Simpan Agenda</button>'
                }
            </div>
        </div>
    </div>`;

    // Bind events
    modalEl.querySelector('#modal-close').addEventListener('click', closeModal);
    // Overlay click to close is disabled to prevent accidental closure
    // modalEl.querySelector('.siap-modal-overlay').addEventListener('click', (e) => {
    //     if (e.target === e.currentTarget) closeModal();
    // });

    if (modalEl.querySelector('#modal-prev')) {
        modalEl.querySelector('#modal-prev').addEventListener('click', () => {
            currentStep--;
            renderModal(onSave);
            modalEl.querySelector('.siap-modal-overlay').classList.add('open');
        });
    }

    if (modalEl.querySelector('#modal-next')) {
        modalEl.querySelector('#modal-next').addEventListener('click', () => {
            if (canProceed()) {
                currentStep++;
                renderModal(onSave);
                modalEl.querySelector('.siap-modal-overlay').classList.add('open');
            }
        });
    }

    if (modalEl.querySelector('#modal-save')) {
        modalEl.querySelector('#modal-save').addEventListener('click', async () => {
            const btn = modalEl.querySelector('#modal-save');
            btn.innerHTML = 'Menyimpan...';
            btn.disabled = true;
            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                const res = await fetch(formData.id ? `/api/agendas/${formData.id}` : '/api/agendas', {
                    method: formData.id ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify(formData)
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    closeModal();
                    window.SIAP?.toast('Agenda berhasil disimpan!', 'success');
                    setTimeout(() => location.reload(), 1500);
                } else {
                    window.SIAP?.toast('Gagal menyimpan: ' + (data.message || 'Server error'), 'error');
                    btn.innerHTML = 'Simpan Agenda';
                    btn.disabled = false;
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Terjadi kesalahan saat menyimpan agenda.', 'error');
                btn.innerHTML = 'Simpan Agenda';
                btn.disabled = false;
            }
        });
    }

    bindStepEvents(onSave);
}

function canProceed() {
    if (currentStep === 1) return formData.executiveId !== '';
    if (currentStep === 2) return formData.categoryId !== '';
    if (currentStep === 3) return formData.title !== '' && formData.date !== '' && formData.timeStart !== '' && formData.timeEnd !== '';
    return true;
}

function renderStepContent() {
    if (currentStep === 1) return renderStep1();
    if (currentStep === 2) return renderStep2();
    if (currentStep === 3) return renderStep3();
    if (currentStep === 4) return renderStep4();
    return '';
}

function renderStep1() {
    return `
    <h4 style="font-size:15px;font-weight:600;margin-bottom:16px;color:var(--color-text-primary)">Pilih Pimpinan</h4>
    <div class="selection-grid">
        ${executives.map(e => `
            <div class="selection-card ${formData.executiveId === e.id ? 'selected' : ''}" data-exec="${e.id}">
                <div style="display:flex;justify-content:center;margin-bottom:12px;">
                    ${renderAvatar(e, 56, 20)}
                </div>
                <div class="selection-card-title">${e.title}</div>
                <div class="selection-card-desc">${e.name}</div>
            </div>
        `).join('')}
    </div>`;
}

function renderStep2() {
    return `
    <h4 style="font-size:15px;font-weight:600;margin-bottom:16px;color:var(--color-text-primary)">Pilih Kategori</h4>
    <div class="selection-grid" style="grid-template-columns:repeat(4,1fr)">
        ${categories.map(c => `
            <div class="selection-card ${formData.categoryId === c.id ? 'selected' : ''}" data-cat="${c.id}" style="padding:14px 10px">
                <div class="selection-card-icon" style="background:${c.color}15;width:36px;height:36px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                </div>
                <div class="selection-card-title" style="font-size:12px">${c.name}</div>
            </div>
        `).join('')}
    </div>`;
}

function renderStep3() {
    const cat = getCategory(formData.categoryId);
    const catName = cat ? cat.name : '';

    let extraFields = '';
    if (formData.categoryId === 'meeting') {
        extraFields = `
        <div class="form-group">
            <label class="form-label">Peserta Rapat</label>
            <textarea class="form-textarea" id="form-participants" placeholder="Daftar peserta rapat...">${formData.participants || ''}</textarea>
        </div>`;
    } else if (formData.categoryId === 'audience') {
        extraFields = `
        <div class="form-group">
            <label class="form-label">Tamu / Delegasi</label>
            <input type="text" class="form-input" id="form-participants" placeholder="Nama tamu atau delegasi" value="${formData.participants || ''}">
        </div>`;
    } else if (formData.categoryId === 'ceremony') {
        extraFields = `
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">MC / Pembawa Acara</label>
                <input type="text" class="form-input" id="form-mc" placeholder="Nama MC">
            </div>
            <div class="form-group">
                <label class="form-label">Protokoler</label>
                <input type="text" class="form-input" id="form-protocol" placeholder="Nama protokoler">
            </div>
        </div>`;
    } else if (formData.categoryId === 'travel') {
        extraFields = `
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">Keberangkatan</label>
                <input type="text" class="form-input" id="form-departure" placeholder="Bandara, waktu">
            </div>
            <div class="form-group">
                <label class="form-label">Kedatangan</label>
                <input type="text" class="form-input" id="form-arrival" placeholder="Tujuan, waktu">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">Transportasi</label>
                <input type="text" class="form-input" id="form-transport" placeholder="Maskapai / kendaraan">
            </div>
            <div class="form-group">
                <label class="form-label">Hotel</label>
                <input type="text" class="form-input" id="form-hotel" placeholder="Nama hotel">
            </div>
        </div>`;
    }

    return `
    <h4 style="font-size:15px;font-weight:600;margin-bottom:4px;color:var(--color-text-primary)">Detail Agenda — ${catName}</h4>
    <p style="font-size:12px;color:var(--color-text-tertiary);margin-bottom:20px">Lengkapi informasi agenda berikut.</p>
    
    <div class="form-group">
        <label class="form-label">Judul Agenda <span class="required">*</span></label>
        <input type="text" class="form-input" id="form-title" placeholder="Masukkan judul agenda" value="${formData.title}">
    </div>
    <div class="form-row">
        <div class="form-group">
            <label class="form-label">Tanggal <span class="required">*</span></label>
            <input type="date" class="form-input" id="form-date" value="${formData.date}">
        </div>
        <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div>
                <label class="form-label">Mulai <span class="required">*</span></label>
                <input type="time" class="form-input" id="form-time-start" value="${formData.timeStart}">
            </div>
            <div>
                <label class="form-label">Selesai <span class="required">*</span></label>
                <input type="time" class="form-input" id="form-time-end" value="${formData.timeEnd}">
            </div>
        </div>
    </div>
    <div id="conflict-area"></div>
    <div class="form-row">
        <div class="form-group">
            <label class="form-label">Lokasi</label>
            <select class="form-select" id="form-location">
                <option value="">Pilih lokasi</option>
                ${locations.map(l => { const v = l.name || l; return `<option value="${v}" ${formData.location === v ? 'selected' : ''}>${v}</option>`; }).join('')}
            </select>
        </div>
        <div class="form-group">
            <label class="form-label">Institusi Pengundang</label>
            <select class="form-select" id="form-institution">
                <option value="">Pilih institusi</option>
                ${institutions.map(i => { const v = i.name || i; return `<option value="${v}" ${formData.institution === v ? 'selected' : ''}>${v}</option>`; }).join('')}
            </select>
        </div>
    </div>
    <div class="form-row">
        <div class="form-group">
            <label class="form-label">Petugas</label>
            <select class="form-select" id="form-officer">
                <option value="">Pilih petugas</option>
                ${officers.map(o => { const v = o.name || o; return `<option value="${v}" ${formData.officer === v ? 'selected' : ''}>${v}</option>`; }).join('')}
            </select>
        </div>
        <div class="form-group">
            <label class="form-label">Kendaraan</label>
            <input type="text" class="form-input" id="form-vehicle" placeholder="Kendaraan dinas" value="${formData.vehicle}">
        </div>
    </div>
    ${extraFields}
    <div class="form-group">
        <label class="form-label">Pendamping</label>
        <input type="text" class="form-input" id="form-companion" placeholder="Nama pendamping" value="${formData.companion}">
    </div>
    <div class="form-group">
        <label class="form-label">Catatan</label>
        <textarea class="form-textarea" id="form-notes" placeholder="Catatan tambahan...">${formData.notes}</textarea>
    </div>`;
}

function renderStep4() {
    const exec = getExecutive(formData.executiveId);
    const cat = getCategory(formData.categoryId);
    
    return `
    <h4 style="font-size:15px;font-weight:600;margin-bottom:4px;color:var(--color-text-primary)">Review Agenda</h4>
    <p style="font-size:12px;color:var(--color-text-tertiary);margin-bottom:20px">Periksa kembali data sebelum menyimpan.</p>
    
    <div class="siap-card" style="padding:16px">
        <div class="drawer-section">
            <div class="drawer-field">
                <div class="drawer-field-label">Pimpinan</div>
                <div class="drawer-field-value">
                    <span class="badge" style="background:${exec?.color}15;color:${exec?.color}">${exec?.title || '-'}</span>
                </div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Kategori</div>
                <div class="drawer-field-value">${cat?.name || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Judul</div>
                <div class="drawer-field-value" style="font-weight:600">${formData.title || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Tanggal</div>
                <div class="drawer-field-value">${formData.date || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Waktu</div>
                <div class="drawer-field-value">${formData.timeStart || '-'} — ${formData.timeEnd || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Lokasi</div>
                <div class="drawer-field-value">${formData.location || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Institusi</div>
                <div class="drawer-field-value">${formData.institution || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Petugas</div>
                <div class="drawer-field-value">${formData.officer || '-'}</div>
            </div>

            <div class="drawer-field">
                <div class="drawer-field-label">Pendamping</div>
                <div class="drawer-field-value">${formData.companion || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Kendaraan</div>
                <div class="drawer-field-value">${formData.vehicle || '-'}</div>
            </div>
            ${formData.notes ? `<div class="drawer-field">
                <div class="drawer-field-label">Catatan</div>
                <div class="drawer-field-value">${formData.notes}</div>
            </div>` : ''}
        </div>
    </div>`;
}

function bindStepEvents(onSave) {
    if (currentStep === 1) {
        modalEl.querySelectorAll('.selection-card[data-exec]').forEach(card => {
            card.addEventListener('click', () => {
                formData.executiveId = card.dataset.exec;
                renderModal(onSave);
                modalEl.querySelector('.siap-modal-overlay').classList.add('open');
            });
        });
    }

    if (currentStep === 2) {
        modalEl.querySelectorAll('.selection-card[data-cat]').forEach(card => {
            card.addEventListener('click', () => {
                formData.categoryId = card.dataset.cat;
                renderModal(onSave);
                modalEl.querySelector('.siap-modal-overlay').classList.add('open');
            });
        });
    }

    if (currentStep === 3) {
        const bindInput = (id, key) => {
            const el = modalEl.querySelector(`#${id}`);
            if (el) {
                el.addEventListener('input', () => { formData[key] = el.value; });
                el.addEventListener('change', () => {
                    formData[key] = el.value;
                    // Check conflicts
                    if (['form-date', 'form-time-start', 'form-time-end'].includes(id)) {
                        checkAndShowConflicts();
                    }
                    // Update next button state
                    const nextBtn = modalEl.querySelector('#modal-next');
                    if (nextBtn) {
                        if (canProceed()) {
                            nextBtn.disabled = false;
                            nextBtn.style.opacity = '1';
                            nextBtn.style.cursor = 'pointer';
                        } else {
                            nextBtn.disabled = true;
                            nextBtn.style.opacity = '0.5';
                            nextBtn.style.cursor = 'not-allowed';
                        }
                    }
                });
            }
        };

        bindInput('form-title', 'title');
        bindInput('form-date', 'date');
        bindInput('form-time-start', 'timeStart');
        bindInput('form-time-end', 'timeEnd');
        bindInput('form-location', 'location');
        bindInput('form-institution', 'institution');
        bindInput('form-officer', 'officer');

        bindInput('form-notes', 'notes');
        bindInput('form-companion', 'companion');
        bindInput('form-vehicle', 'vehicle');
        bindInput('form-participants', 'participants');
    }
}

function checkAndShowConflicts() {
    const area = modalEl.querySelector('#conflict-area');
    if (!area) return;
    
    if (formData.executiveId && formData.date && formData.timeStart && formData.timeEnd) {
        const conflicts = checkConflicts(formData.executiveId, formData.date, formData.timeStart, formData.timeEnd);
        if (conflicts.length > 0) {
            const exec = getExecutive(formData.executiveId);
            area.innerHTML = conflicts.map(c => `
                <div class="conflict-warning">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    <div class="conflict-warning-text">
                        <strong>⚠ ${exec.title} sudah memiliki agenda lain!</strong><br>
                        ${c.title} (${c.timeStart} - ${c.timeEnd})
                    </div>
                </div>
            `).join('');
        } else {
            area.innerHTML = '';
        }
    }
}

window.openAgendaModal = function(date, editData = null) {
    openAddAgendaModal(null, editData);
};
