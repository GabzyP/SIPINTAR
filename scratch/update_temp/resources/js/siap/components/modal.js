// ========================================
// SIAP — Modal Component
// ========================================

import { executives, categories, locations, institutions, officers, checkConflicts, getExecutive, getCategory, agendas, renderAvatar, statuses, users } from '../data.js';
import { setupMentionAutocomplete } from '../utils/mention.js';
import { openEventScannerModal } from './event-scanner-modal.js';

let modalEl = null;
let currentStep = 1;
let formData = { executiveIds: [], categoryId: '', title: '', date: '', timeStart: '', timeEnd: '', location: '', institution: '', officer: '', notes: '', participants: '', companion: '', vehicle: '' };

export function openAddAgendaModal(onSave, editData = null) {
    currentStep = 1;
    if (editData) {
        formData = { ...editData };
    } else {
        formData = { executiveIds: [], categoryId: '', title: '', date: '', timeStart: '', timeEnd: '', location: '', institution: '', officer: '', notes: '', participants: '', companion: '', vehicle: '', status: 'scheduled' };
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
        { num: 2, label: 'Detail' },
        { num: 3, label: 'Review' },
    ];

    modalEl.innerHTML = `
    <div class="siap-modal-overlay">
        <div class="siap-modal-content" style="max-width:720px">
            <div class="modal-header">
                <h3>${formData.id ? 'Edit Acara' : 'Tambah Acara Baru'}</h3>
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
                ${currentStep < 3
            ? `<button class="btn btn-primary" id="modal-next" ${!canProceed() ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>Lanjut</button>`
            : '<button class="btn btn-primary" id="modal-save">Simpan Acara</button>'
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
    if (currentStep === 1) return formData.executiveIds && formData.executiveIds.length > 0;
    if (currentStep === 2) return formData.title !== '' && formData.date !== '' && formData.timeStart !== '';
    return true;
}

function renderStepContent() {
    if (currentStep === 1) return renderStep1();
    if (currentStep === 2) return renderStep3(); // Map step 2 to Detail
    if (currentStep === 3) return renderStep4(); // Map step 3 to Review
    return '';
}

function renderStep1() {
    return `
    <h4 style="font-size:15px;font-weight:600;margin-bottom:16px;color:var(--color-text-primary)">Pilih Pimpinan ${!formData.id ? '<span style="font-size:12px;color:var(--color-text-secondary);font-weight:normal"></span>' : ''}</h4>
    <div class="selection-grid">
        ${executives.filter(e => ['gubernur', 'wagub', 'sekda', 'tp.pkk', 'dwp', 'staf ahli'].includes(e.id)).map(e => `
            <div class="selection-card ${(formData.executiveIds || []).includes(e.id) ? 'selected' : ''}" data-exec="${e.id}">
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
    <h4 style="font-size:15px;font-weight:600;margin-bottom:4px;color:var(--color-text-primary)">Detail Acara</h4>
    <p style="font-size:12px;color:var(--color-text-tertiary);margin-bottom:20px">Lengkapi informasi acara berikut.</p>
    
    <div class="form-group">
        <label class="form-label">Judul Acara <span class="required">*</span></label>
        <input type="text" class="form-input" id="form-title" placeholder="Masukkan judul acara" value="${formData.title}">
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
                <label class="form-label">Selesai</label>
                <input type="time" class="form-input" id="form-time-end" value="${formData.timeEnd}">
            </div>
        </div>
    </div>
    <div id="conflict-area"></div>
    <div class="form-group">
        <label class="form-label">Lokasi</label>
        <input type="text" class="form-input" id="form-location" autocomplete="off" placeholder="" value="${formData.location}">
        <div id="location-suggestions" class="autocomplete-dropdown" style="display:none"></div>
    </div>
    <div class="form-row">
        <div class="form-group">
            <label class="form-label">Petugas</label>
            <input type="text" class="form-input" id="form-officer" autocomplete="off" placeholder="@" value="${formData.officer}">
        </div>

        <div class="form-group">
            <label class="form-label">Asal Undangan</label>
            <input type="text" class="form-input" id="form-institution" autocomplete="off" placeholder="" value="${formData.institution}">
            <div id="institution-suggestions" class="autocomplete-dropdown" style="display:none"></div>
        </div>
    </div>
    <div class="form-row">
        <div class="form-group">
            <label class="form-label">Kategori</label>
            <input type="text" class="form-input" id="form-category" autocomplete="off" placeholder="" value="${categories.find(c => c.id === formData.categoryId)?.name || formData.categoryId || ''}">
            <div id="category-suggestions" class="autocomplete-dropdown" style="display:none"></div>
        </div>
        <div class="form-group">
            <label class="form-label">Pendamping</label>
            <input type="text" class="form-input" id="form-companion" placeholder="Nama pendamping" value="${formData.companion}">
        </div>
    </div>
    ${extraFields}
    <div class="form-group">
        <label class="form-label">Kendaraan</label>
        <input type="text" class="form-input" id="form-vehicle" placeholder="Kendaraan dinas" value="${formData.vehicle}">
    </div>
    <div class="form-group">
        <label class="form-label">Catatan</label>
        <textarea class="form-textarea" id="form-notes" placeholder="Catatan tambahan...">${formData.notes}</textarea>
    </div>`;
}

function renderStep4() {
    const execs = (formData.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
    const cat = getCategory(formData.categoryId);

    return `
    <h4 style="font-size:15px;font-weight:600;margin-bottom:4px;color:var(--color-text-primary)">Review Agenda</h4>
    <p style="font-size:12px;color:var(--color-text-tertiary);margin-bottom:20px">Periksa kembali data sebelum menyimpan.</p>
    
    <div class="siap-card" style="padding:16px">
        <div class="drawer-section">
            <div class="drawer-field">
                <div class="drawer-field-label">Pimpinan</div>
                <div class="drawer-field-value">
                    ${execs.map(exec => `<span class="badge" style="background:${exec.color}15;color:${exec.color};margin-right:4px">${exec.title || '-'}</span>`).join('')}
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
                <div class="drawer-field-label">Asal Undangan</div>
                <div class="drawer-field-value">${formData.institution || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Kategori</div>
                <div class="drawer-field-value">${(categories.find(c => c.id === formData.categoryId) || { name: formData.categoryId || '-' }).name}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Petugas</div>
                <div class="drawer-field-value">${formData.officer || '-'}</div>
            </div>
            <div class="drawer-field">
                <div class="drawer-field-label">Lokasi</div>
                <div class="drawer-field-value">${formData.location || '-'}</div>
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

// Inject autocomplete dropdown CSS
if (!document.getElementById('autocomplete-styles')) {
    const style = document.createElement('style');
    style.id = 'autocomplete-styles';
    style.innerHTML = `
        .autocomplete-dropdown {
            position: fixed;
            background: #fff;
            border: 1px solid var(--color-border);
            border-radius: 6px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.15);
            max-height: 200px;
            overflow-y: auto;
            z-index: 99999;
        }
        .autocomplete-dropdown .autocomplete-item {
            padding: 8px 12px;
            cursor: pointer;
            font-size: 13px;
            color: var(--color-text-primary);
            border-bottom: 1px solid var(--color-border-light, #f0f0f0);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .autocomplete-dropdown .autocomplete-item:last-child { border-bottom: none; }
        .autocomplete-dropdown .autocomplete-item:hover,
        .autocomplete-dropdown .autocomplete-item.active { background: var(--color-bg-secondary); }
        .autocomplete-dropdown .autocomplete-empty {
            padding: 10px 12px;
            font-size: 12px;
            color: var(--color-text-tertiary);
        }
    `;
    document.head.appendChild(style);
}

/**
 * Setup custom autocomplete on an input.
 * Uses position:fixed + getBoundingClientRect so the dropdown always
 * appears right below the input regardless of modal/scroll context.
 */
function setupAutocomplete(input, items, onSelect, minChars = 3) {
    const dropdown = input.parentElement.querySelector('.autocomplete-dropdown');
    if (!input || !dropdown) return;

    // Move dropdown to body so it's not clipped by any parent overflow
    document.body.appendChild(dropdown);

    let activeIndex = -1;

    function getLabel(item) {
        return (typeof item === 'string') ? item : (item.name || '');
    }

    function positionDropdown() {
        const rect = input.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        const dropH = Math.min(200, dropdown.scrollHeight || 200);

        dropdown.style.width = rect.width + 'px';
        dropdown.style.left = rect.left + 'px';

        if (spaceBelow >= dropH || spaceBelow >= spaceAbove) {
            // Show below
            dropdown.style.top = (rect.bottom + 4) + 'px';
            dropdown.style.bottom = 'auto';
            dropdown.style.maxHeight = Math.min(200, spaceBelow - 8) + 'px';
        } else {
            // Not enough room below → show above
            dropdown.style.bottom = (window.innerHeight - rect.top + 4) + 'px';
            dropdown.style.top = 'auto';
            dropdown.style.maxHeight = Math.min(200, spaceAbove - 8) + 'px';
        }
    }

    function showDropdown(query) {
        const q = query.toLowerCase().trim();
        if (q.length < minChars) {
            dropdown.style.display = 'none';
            return;
        }

        const filtered = items
            .map(i => getLabel(i))
            .filter(label => label.toLowerCase().includes(q))
            .slice(0, 20);

        if (filtered.length === 0) {
            dropdown.innerHTML = '<div class="autocomplete-empty">Tidak ada hasil</div>';
        } else {
            dropdown.innerHTML = filtered
                .map((label, idx) => `<div class="autocomplete-item" data-index="${idx}" data-value="${label}">${label}</div>`)
                .join('');
        }

        dropdown.style.display = 'block';
        positionDropdown();
        activeIndex = -1;

        dropdown.querySelectorAll('.autocomplete-item').forEach(item => {
            item.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const val = item.getAttribute('data-value');
                input.value = val;
                dropdown.style.display = 'none';
                if (onSelect) onSelect(val);
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
            });
        });
    }

    input.addEventListener('input', () => showDropdown(input.value));

    input.addEventListener('keydown', (e) => {
        const items = dropdown.querySelectorAll('.autocomplete-item');
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIndex = Math.min(activeIndex + 1, items.length - 1);
            items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
            if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIndex = Math.max(activeIndex - 1, 0);
            items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
            if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' && activeIndex >= 0) {
            e.preventDefault();
            if (items[activeIndex]) items[activeIndex].dispatchEvent(new Event('mousedown'));
        } else if (e.key === 'Escape') {
            dropdown.style.display = 'none';
        }
    });

    input.addEventListener('blur', () => {
        setTimeout(() => { dropdown.style.display = 'none'; }, 150);
    });
}

function bindStepEvents(onSave) {
    if (currentStep === 1) {
        modalEl.querySelectorAll('.selection-card[data-exec]').forEach(card => {
            card.addEventListener('click', () => {
                const execId = card.dataset.exec;
                if (!formData.executiveIds) formData.executiveIds = [];

                if (formData.id) {
                    formData.executiveIds = [execId];
                } else {
                    if (formData.executiveIds.includes(execId)) {
                        formData.executiveIds = formData.executiveIds.filter(id => id !== execId);
                    } else {
                        formData.executiveIds.push(execId);
                    }
                }

                renderModal(onSave);
                modalEl.querySelector('.siap-modal-overlay').classList.add('open');
            });
        });
    }

    if (currentStep === 2) {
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
                    // Special case for category: re-render to show/hide extra fields
                    if (id === 'form-category') {
                        renderModal(onSave);
                        modalEl.querySelector('.siap-modal-overlay').classList.add('open');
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
        bindInput('form-category', 'categoryId');
        bindInput('form-location', 'location');
        bindInput('form-institution', 'institution');
        bindInput('form-officer', 'officer');

        const officerInput = modalEl.querySelector('#form-officer');
        if (officerInput) {
            setupMentionAutocomplete(officerInput, users);
        }

        // Custom autocomplete (min 3 chars) for Lokasi, Asal Undangan, Kategori
        const locationInput = modalEl.querySelector('#form-location');
        if (locationInput) {
            setupAutocomplete(locationInput, locations, null, 3);
        }

        const institutionInput = modalEl.querySelector('#form-institution');
        if (institutionInput) {
            setupAutocomplete(institutionInput, institutions, null, 3);
        }

        const categoryInput = modalEl.querySelector('#form-category');
        if (categoryInput) {
            const categoryItems = categories.map(c => c.name);
            setupAutocomplete(categoryInput, categoryItems, (val) => {
                // Sync categoryId from category name
                const found = categories.find(c => c.name === val);
                if (found) formData.categoryId = found.id;
            }, 3);
        }

        bindInput('form-notes', 'notes');
        bindInput('form-companion', 'companion');
        bindInput('form-vehicle', 'vehicle');
        bindInput('form-participants', 'participants');
    }
}

function checkAndShowConflicts() {
    const area = modalEl.querySelector('#conflict-area');
    if (!area) return;

    if (formData.executiveIds && formData.executiveIds.length > 0 && formData.date && formData.timeStart && formData.timeEnd) {
        let allConflicts = [];
        formData.executiveIds.forEach(execId => {
            const conflicts = checkConflicts(execId, formData.date, formData.timeStart, formData.timeEnd);
            if (conflicts.length > 0) {
                const exec = getExecutive(execId);
                allConflicts.push({ exec, conflicts });
            }
        });

        if (allConflicts.length > 0) {
            area.innerHTML = allConflicts.map(item => item.conflicts.map(c => `
                <div class="conflict-warning">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    <div class="conflict-warning-text">
                        <strong>⚠ ${item.exec.title} sudah memiliki agenda lain!</strong><br>
                        ${c.title} (${c.timeStart} - ${c.timeEnd})
                    </div>
                </div>
            `).join('')).join('');
        } else {
            area.innerHTML = '';
        }
    }
}

window.openAgendaModal = function (date, editData = null) {
    openAddAgendaModal(null, editData);
};
