import { users } from '../data.js';
import { setupMentionAutocomplete } from '../utils/mention.js';

export function openEventScannerModal() {
    const modalId = 'event-scanner-modal-overlay';
    document.getElementById(modalId)?.remove();

    const categories = window.SIAP_INITIAL_DATA?.categories || [
        { id: 'rapat', name: 'Rapat' },
        { id: 'audiensi', name: 'Audiensi' },
        { id: 'kunjungan', name: 'Kunjungan' },
        { id: 'acara-resmi', name: 'Acara Resmi' },
        { id: 'paripurna', name: 'Paripurna' },
        { id: 'internal', name: 'Internal' },
        { id: 'travel', name: 'Perjalanan Dinas' },
        { id: 'lain-lain', name: 'Lain-lain' }
    ];

    const executives = window.SIAP_INITIAL_DATA?.executives || [
        { id: 'gubernur', short: 'Gubernur' },
        { id: 'wagub', short: 'Wagub' },
        { id: 'sekda', short: 'Sekda' },
        { id: 'tp.pkk', short: 'TP. PKK' },
        { id: 'dwp', short: 'DWP' },
        { id: 'staf ahli', short: 'Staf Ahli' }
    ];

    const html = `
    <div class="siap-modal-overlay open" id="${modalId}">
        <div class="siap-modal-content animate-fade-in" style="max-width: 1150px; width: 95%; max-height: 88vh; display: flex; flex-direction: column; overflow: hidden;">
            <div class="modal-header" style="flex-shrink: 0;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <div>
                        <h2 style="margin:0; font-size:18px; font-weight:600; color:var(--color-text-primary);">Input Acara dari Gambar</h2>
                        <p style="margin:2px 0 0 0; font-size:12px; color:var(--color-text-tertiary);">Pindai foto jadwal untuk menambahkan banyak acara sekaligus</p>
                    </div>
                </div>
                <button class="drawer-close" id="scanner-modal-close" title="Tutup Modal">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body" style="padding: 20px; overflow-y: auto; flex: 1;">
                <!-- Custom AI Filter Instruction Input -->
                <div class="form-group" style="margin-bottom: 16px;">
                    <label class="form-label" style="font-size: 13px; font-weight: 600; color: var(--color-text-primary); display: flex; align-items: center; gap: 6px;">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--color-primary);"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        Beri Instruksi
                    </label>
                    <div style="display:flex; gap:8px;">
                        <input type="text" id="scanner-instruction-input" class="form-input" style="font-size: 12px; flex:1;" value="Hanya ambil acara untuk Gubernur, Wagub, Sekda, PKK, DWP, Staf Ahli, abaikan pejabat lainnya.">
                        <button class="btn btn-secondary" id="scanner-btn-apply-instruction" style="font-size:12px; padding:6px 12px; white-space:nowrap; display:none; align-items:center; gap:6px;" title="Pindai ulang gambar dengan instruksi baru">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                        </button>
                    </div>
                </div>

                <!-- Upload Area -->
                <div id="scanner-upload-area" style="border: 2px dashed var(--color-border, #cbd5e1); border-radius: 12px; padding: 60px 20px; text-align: center; background: var(--color-surface-hover, #f8fafc); cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--color-border)'">
                    <input type="file" id="scanner-file-input" accept="image/*,.pdf" style="display:none;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--color-primary); margin-bottom:16px;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    <div style="font-size:16px; font-weight:600; color:var(--color-text-primary); margin-bottom:6px;">Pilih atau Tarik File ke Sini</div>
                    <div style="font-size:13px; color:var(--color-text-tertiary);">Mendukung file JPG, PNG, WEBP (Maksimal 10MB)</div>
                </div>

                <!-- Loading State -->
                <div id="scanner-loading" style="display:none; text-align:center; padding:60px 20px;">
                    <div class="animate-spin" style="width:44px; height:44px; border:4px solid #e2e8f0; border-top-color:var(--color-primary, #2563eb); border-radius:50%; margin:0 auto 16px auto;"></div>
                    <div style="font-size:16px; font-weight:600; color:var(--color-text-primary);">Menganalisis Gambar & Membaca Acara...</div>
                    <div style="font-size:13px; color:var(--color-text-tertiary); margin-top:4px;">Sistem sedang mengurai detail acara dari gambar yang diupload</div>
                </div>

                <!-- Preview Table State -->
                <div id="scanner-preview-container" style="display:none;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
                        <div style="font-size:14px; font-weight:600; color:var(--color-text-primary);" id="scanner-count-label">Hasil Ekstraksi Acara</div>
                        <div style="display:flex; gap:8px;">
                            <button class="btn btn-secondary" id="scanner-btn-reupload" style="font-size:12px; padding:6px 12px;">Ganti Gambar</button>
                            <button class="btn btn-secondary" id="scanner-btn-add-row" style="font-size:12px; padding:6px 12px;">Tambah Baris</button>
                        </div>
                    </div>

                    <div style="overflow-x:auto; max-height: 52vh; border:1px solid var(--color-border, #e2e8f0); border-radius:8px;">
                        <table style="width:100%; border-collapse:collapse; font-size:12px; text-align:left;">
                            <thead style="background:var(--color-surface-hover, #f8fafc); position:sticky; top:0; z-index:2; border-bottom:1px solid var(--color-border,#e2e8f0);">
                                <tr>
                                    <th style="padding:10px; width:25px;">#</th>
                                    <th style="padding:10px; min-width:240px;">Judul Acara *</th>
                                    <th style="padding:10px; min-width:115px;">Tanggal *</th>
                                    <th style="padding:10px; min-width:75px;">Mulai</th>
                                    <th style="padding:10px; min-width:75px;">Selesai</th>
                                    <th style="padding:10px; min-width:150px;">Pimpinan</th>
                                    <th style="padding:10px; min-width:180px;">Lokasi</th>
                                    <th style="padding:10px; min-width:160px;">Asal Undangan</th>
                                    <th style="padding:10px; min-width:130px;">Petugas</th>
                                    <th style="padding:10px; width:35px; text-align:center;">Hapus</th>
                                </tr>
                            </thead>
                            <tbody id="scanner-table-body">
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <div class="modal-footer" style="padding:16px 20px; display:flex; justify-content:flex-end; align-items:center; flex-shrink: 0;">
                <button class="btn btn-primary" id="scanner-btn-save" style="display:none;">Simpan Semua Acara</button>
            </div>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);

    const overlay = document.getElementById(modalId);
    const closeBtn = document.getElementById('scanner-modal-close');
    const uploadArea = document.getElementById('scanner-upload-area');
    const fileInput = document.getElementById('scanner-file-input');
    const loadingState = document.getElementById('scanner-loading');
    const previewContainer = document.getElementById('scanner-preview-container');
    const tableBody = document.getElementById('scanner-table-body');
    const saveBtn = document.getElementById('scanner-btn-save');
    const reuploadBtn = document.getElementById('scanner-btn-reupload');
    const addRowBtn = document.getElementById('scanner-btn-add-row');
    const applyInstructionBtn = document.getElementById('scanner-btn-apply-instruction');
    const instructionInput = document.getElementById('scanner-instruction-input');

    let extractedItems = [];
    let currentFile = null;

    const closeModal = () => {
        document.querySelectorAll('.mention-dropdown').forEach(el => el.remove());
        overlay?.classList.remove('open');
        setTimeout(() => overlay?.remove(), 300);
    };

    closeBtn.addEventListener('click', closeModal);

    uploadArea.addEventListener('click', () => fileInput.click());

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--color-primary)';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--color-border)';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--color-border)';
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    reuploadBtn.addEventListener('click', () => {
        previewContainer.style.display = 'none';
        saveBtn.style.display = 'none';
        uploadArea.style.display = 'block';
        applyInstructionBtn.style.display = 'none';
        fileInput.value = '';
        currentFile = null;
    });

    const triggerRescan = () => {
        if (currentFile) {
            previewContainer.style.display = 'none';
            handleFile(currentFile);
        } else {
            window.SIAP?.toast('Silakan pilih file gambar terlebih dahulu', 'info');
        }
    };

    applyInstructionBtn.addEventListener('click', triggerRescan);

    instructionInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (currentFile) {
                triggerRescan();
            }
        }
    });

    addRowBtn.addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0];
        extractedItems.push({
            title: '',
            date: today,
            timeStart: '09:00',
            timeEnd: '',
            location: '',
            institution: '',
            executiveIds: [],
            categoryId: 'rapat',
            officer: '',
            participants: '',
            companion: '',
            notes: ''
        });
        renderTable();
    });

    async function handleFile(file) {
        currentFile = file;
        uploadArea.style.display = 'none';
        loadingState.style.display = 'block';

        const defaultInst = 'Hanya ambil acara untuk Gubernur, Wagub, Sekda, PKK, DWP, Staf Ahli, abaikan pejabat lainnya.';
        const instruction = instructionInput?.value?.trim() || defaultInst;
        const formData = new FormData();
        formData.append('image', file);
        formData.append('instruction', instruction);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const scanUrl = window.location.origin + '/api/agendas/scan-image';
            const res = await fetch(scanUrl, {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': csrfToken },
                body: formData
            });

            const data = await res.json();
            loadingState.style.display = 'none';

            if (res.ok && data.success && Array.isArray(data.agendas)) {
                extractedItems = data.agendas;
                renderTable();
                previewContainer.style.display = 'block';
                saveBtn.style.display = 'inline-flex';
                applyInstructionBtn.style.display = 'inline-flex';
                if (data.message) {
                    window.SIAP?.toast(data.message, 'info');
                }
            } else {
                window.SIAP?.toast(data.message || 'Gagal mengekstrak gambar', 'error');
                uploadArea.style.display = 'block';
                applyInstructionBtn.style.display = 'none';
            }
        } catch (err) {
            console.error(err);
            loadingState.style.display = 'none';
            uploadArea.style.display = 'block';
            applyInstructionBtn.style.display = 'none';
            window.SIAP?.toast('Terjadi kesalahan jaringan/sistem', 'error');
        }
    }

    function renderTable() {
        tableBody.innerHTML = '';
        document.getElementById('scanner-count-label').innerText = `Hasil Ekstraksi (${extractedItems.length} Acara)`;

        extractedItems.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid var(--color-border, #f1f5f9)';

            const itemExecIds = Array.isArray(item.executiveIds) ? item.executiveIds : [];
            const execCheckboxes = executives.map(ex => {
                const isChecked = itemExecIds.includes(ex.id) ? 'checked' : '';
                return `
                    <label style="display:inline-flex; align-items:center; gap:3px; margin-right:6px; font-size:11px; cursor:pointer;">
                        <input type="checkbox" class="row-exec-cb" value="${ex.id}" ${isChecked}>
                        <span>${ex.short || ex.title || ex.name}</span>
                    </label>
                `;
            }).join('');

            tr.innerHTML = `
                <td style="padding:6px 6px; color:var(--color-text-tertiary); text-align:center; vertical-align:top;">${index + 1}</td>
                <td style="padding:6px; vertical-align:top;"><textarea class="form-input row-title" rows="2" placeholder="Judul acara" style="padding:6px 8px; font-size:12px; width:100%; min-width:240px; min-height:54px; resize:vertical; font-family:inherit; line-height:1.4;" required>${item.title || ''}</textarea></td>
                <td style="padding:6px; vertical-align:top;"><input type="date" class="form-input row-date" value="${item.date || ''}" style="padding:5px 4px; font-size:11px; width:100%;" required></td>
                <td style="padding:6px; vertical-align:top;"><input type="time" class="form-input row-time-start" value="${item.timeStart || ''}" style="padding:5px 2px; font-size:11px; width:100%;"></td>
                <td style="padding:6px; vertical-align:top;"><input type="time" class="form-input row-time-end" value="${item.timeEnd || ''}" placeholder="Selesai" style="padding:5px 2px; font-size:11px; width:100%;"></td>
                <td style="padding:6px; max-width:160px; vertical-align:top;"><div style="display:flex; flex-wrap:wrap; gap:2px;">${execCheckboxes}</div></td>
                <td style="padding:6px; vertical-align:top;"><textarea class="form-input row-location" rows="2" placeholder="Lokasi" style="padding:6px 8px; font-size:12px; width:100%; min-width:180px; min-height:54px; resize:vertical; font-family:inherit; line-height:1.4;">${item.location || ''}</textarea></td>
                <td style="padding:6px; vertical-align:top;"><textarea class="form-input row-institution" rows="2" placeholder="Instansi" style="padding:6px 8px; font-size:12px; width:100%; min-width:160px; min-height:54px; resize:vertical; font-family:inherit; line-height:1.4;">${item.institution || ''}</textarea></td>
                <td style="padding:6px; vertical-align:top;"><input type="text" class="form-input row-officer" value="${item.officer ? (item.officer.startsWith('@') ? item.officer : '@' + item.officer) : ''}" placeholder="@username" style="padding:5px 8px; font-size:12px; width:100%; min-width:110px;"></td>
                <td style="padding:6px; text-align:center; vertical-align:top;">
                    <button class="btn-del-row" data-index="${index}" style="background:none; border:none; color:var(--color-accent-red, #ef4444); cursor:pointer; padding:4px;" title="Hapus baris ini">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        tableBody.querySelectorAll('.btn-del-row').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'));
                extractedItems.splice(idx, 1);
                renderTable();
            });
        });

        tableBody.querySelectorAll('.row-officer').forEach(officerInput => {
            const userList = (users && users.length > 0) ? users : (window.SIAP_INITIAL_DATA?.users || []);
            setupMentionAutocomplete(officerInput, userList);
        });
    }

    saveBtn.addEventListener('click', async () => {
        const rows = tableBody.querySelectorAll('tr');
        const finalAgendas = [];

        rows.forEach((tr, index) => {
            const title = tr.querySelector('.row-title')?.value?.trim();
            const date = tr.querySelector('.row-date')?.value;
            const checkedExecs = Array.from(tr.querySelectorAll('.row-exec-cb:checked')).map(cb => cb.value);
            const originalItem = extractedItems[index] || {};

            const rawOfficer = (tr.querySelector('.row-officer')?.value || '').trim();
            const officer = rawOfficer ? rawOfficer.split(/[\s,]+/).map(w => {
                const clean = w.trim().replace(/^@/, '');
                return clean ? `@${clean}` : '';
            }).filter(Boolean).join(' ') : '';

            if (title && date) {
                finalAgendas.push({
                    title: title,
                    date: date,
                    timeStart: tr.querySelector('.row-time-start')?.value || '',
                    timeEnd: tr.querySelector('.row-time-end')?.value || '',
                    executiveIds: checkedExecs,
                    location: tr.querySelector('.row-location')?.value || '',
                    institution: tr.querySelector('.row-institution')?.value || '',
                    categoryId: originalItem.categoryId || 'lain-lain',
                    officer: officer,
                    notes: 'Diimpor dari gambar'
                });
            }
        });

        if (finalAgendas.length === 0) {
            window.SIAP?.toast('Harap isi minimal 1 acara valid (Judul & Tanggal wajib)', 'error');
            return;
        }

        saveBtn.disabled = true;
        saveBtn.innerText = 'Menyimpan...';

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch('/api/agendas/batch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({ agendas: finalAgendas })
            });

            const data = await res.json();
            if (res.ok && data.success) {
                window.SIAP?.toast(data.message || 'Berhasil menyimpan semua acara', 'success');
                closeModal();
                setTimeout(() => window.location.reload(), 1000);
            } else {
                window.SIAP?.toast(data.message || 'Gagal menyimpan acara', 'error');
                saveBtn.disabled = false;
                saveBtn.innerText = 'Simpan Semua Acara';
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan sistem', 'error');
            saveBtn.disabled = false;
            saveBtn.innerText = 'Simpan Semua Acara';
        }
    });
}
