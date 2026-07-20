// ========================================
// SIAP — Master Data Page
// ========================================

import { executives, institutions, locations, categories, renderAvatar } from '../data.js';

const tabs = [
    { id: 'executives', label: 'Pimpinan', icon: 'users' },
    { id: 'institutions', label: 'Pengundang', icon: 'building' },
    { id: 'locations', label: 'Lokasi', icon: 'map-pin' },
    { id: 'categories', label: 'Kategori', icon: 'tag' }
];

export function render() {
    return `
    <div class="animate-fade-in">
        <div class="page-header">
            <div>
                <div class="page-title">Master Data</div>
                <div class="page-subtitle">Kelola data referensi sistem</div>
            </div>
        </div>

        <div class="siap-tabs" id="master-tabs">
            ${tabs.map((t, i) => `
                <div class="siap-tab ${i === 0 ? 'active' : ''}" data-tab="${t.id}">${t.label}</div>
            `).join('')}
        </div>

        <div id="master-content">
            ${renderTabContent('executives')}
        </div>
    </div>`;
}

function renderTabContent(tabId) {
    switch (tabId) {
        case 'executives':
            return `
            <div class="siap-card animate-fade-in" style="padding:0">
                <div style="padding:14px 20px;border-bottom:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between">
                    <div class="siap-card-title">Daftar Pimpinan</div>
                    <button class="btn btn-primary btn-sm" id="btn-add-executive">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Tambah
                    </button>
                </div>
                <div style="overflow-x:auto;"><div style="min-width: 800px;">
                <table class="siap-table">
                    <thead><tr><th>Profil</th><th>Nama</th><th>Jabatan</th><th>Kode Warna</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${executives.map(e => `
                            <tr>
                                <td>${renderAvatar(e, 32, 12)}</td>
                                <td style="font-weight:500">${e.name}</td>
                                <td>${e.title}</td>
                                <td><span style="display:inline-flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:3px;background:${e.color}"></span>${e.color}</span></td>
                                <td>
                                    <div style="display:flex;gap:4px">
                                        <button class="btn btn-ghost btn-sm" onclick="window.editMasterData('executives', '${e.id}')">Edit</button>
                                        <button class="btn btn-ghost btn-sm" style="color:var(--color-accent-red)" onclick="window.deleteMasterData('executives', '${e.id}')">Hapus</button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                </div></div>
            </div>`;

        case 'institutions':
            return renderSimpleList('Pengundang', institutions, 'institutions');
        case 'locations':
            return renderSimpleList('Lokasi', locations, 'locations');
        case 'categories':
            return `
            <div class="siap-card animate-fade-in" style="padding:0">
                <div style="padding:14px 20px;border-bottom:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between">
                    <div class="siap-card-title">Kategori Acara</div>
                    <button class="btn btn-primary btn-sm" id="btn-add-categories">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Tambah
                    </button>
                </div>
                <table class="siap-table">
                    <thead><tr><th>#</th><th>Nama Kategori</th><th>Warna</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${categories.map((c, i) => `
                            <tr>
                                <td style="color:var(--color-text-tertiary)">${i + 1}</td>
                                <td style="font-weight:500"><span style="display:inline-flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:${c.color}"></span>${c.name}</span></td>
                                <td><span style="font-size:12px;color:var(--color-text-secondary)">${c.color}</span></td>
                                <td>
                                    <div style="display:flex;gap:4px">
                                        <button class="btn btn-ghost btn-sm" onclick="window.editMasterData('categories', '${c.id}')">Edit</button>
                                        <button class="btn btn-ghost btn-sm" style="color:var(--color-accent-red)" onclick="window.deleteMasterData('categories', '${c.id}')">Hapus</button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>`;

        default:
            return '<div class="empty-state"><p>Tab tidak ditemukan</p></div>';
    }
}

function renderSimpleList(title, items, id) {
    return `
    <div class="siap-card animate-fade-in" style="padding:0">
        <div style="padding:14px 20px;border-bottom:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between">
            <div class="siap-card-title">Daftar ${title}</div>
            <button class="btn btn-primary btn-sm" id="btn-add-${id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Tambah
            </button>
        </div>
        <table class="siap-table">
            <thead><tr><th>#</th><th>Nama</th><th>Aksi</th></tr></thead>
            <tbody>
                ${items.map((item, i) => `
                    <tr>
                        <td style="color:var(--color-text-tertiary)">${i + 1}</td>
                        <td style="font-weight:500">${item.name || item}</td>
                        <td>
                            <div style="display:flex;gap:4px">
                                <button class="btn btn-ghost btn-sm" onclick="window.editMasterData('${id}', '${item.id}')">Edit</button>
                                <button class="btn btn-ghost btn-sm" style="color:var(--color-accent-red)" onclick="window.deleteMasterData('${id}', '${item.id}')">Hapus</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>`;
}

export function init() {
    document.querySelectorAll('#master-tabs .siap-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('#master-tabs .siap-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const content = document.getElementById('master-content');
            if (content) {
                content.innerHTML = renderTabContent(tab.dataset.tab);
                bindTabEvents(tab.dataset.tab);
            }
        });
    });
    bindTabEvents('executives');
}

function bindTabEvents(tabId) {
    if (tabId === 'executives') {
        document.getElementById('btn-add-executive')?.addEventListener('click', () => openExecutiveModal(null));
    } else if (tabId === 'institutions') {
        document.getElementById('btn-add-institutions')?.addEventListener('click', () => openGenericModal('Pengundang', '/api/institutions'));
    } else if (tabId === 'locations') {
        document.getElementById('btn-add-locations')?.addEventListener('click', () => openGenericModal('Lokasi', '/api/locations'));
    } else if (tabId === 'categories') {
        document.getElementById('btn-add-categories')?.addEventListener('click', () => openCategoryModal(null));
    }
}

function openExecutiveModal(editData = null) {
    const isEdit = !!editData;
    const modalHtml = `
    <div class="siap-modal-overlay open" id="exec-modal">
        <div class="siap-modal-content" style="max-width:500px">
            <div class="modal-header">
                <h3>${isEdit ? 'Edit' : 'Tambah'} Pimpinan</h3>
                <button class="drawer-close" onclick="document.getElementById('exec-modal').remove()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body" style="padding: 20px">
                <div class="form-group">
                    <label class="form-label">Nama Lengkap</label>
                    <input type="text" class="form-input" id="exec-name" placeholder="Contoh: H. Bobby Nasution" value="${isEdit ? editData.name : ''}">
                </div>
                <div class="form-group" style="margin-top: 16px">
                    <label class="form-label">Jabatan</label>
                    <input type="text" class="form-input" id="exec-title" placeholder="Contoh: Gubernur" value="${isEdit ? editData.title : ''}">
                </div>
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px; margin-top: 16px">
                    <div class="form-group">
                        <label class="form-label">Avatar (Opsional)</label>
                        <input type="file" class="form-input" id="exec-avatar-file" accept="image/*">
                        <input type="hidden" id="exec-avatar" value="${isEdit ? (editData.avatar || '') : ''}">
                        ${isEdit && editData.avatar ? `<div style="margin-top:8px;font-size:11px;color:var(--color-text-secondary)">Avatar saat ini: <img src="${editData.avatar}" style="height:24px;border-radius:4px;vertical-align:middle;margin-left:4px"></div>` : ''}
                    </div>
                    <div class="form-group">
                        <label class="form-label">Warna Khas (Hex)</label>
                        <input type="text" class="form-input" id="exec-color" placeholder="#3B82F6" value="${isEdit ? editData.color : ''}">
                    </div>
                </div>
                <div class="form-group" style="margin-top: 16px">
                    <label class="form-label">Inisial</label>
                    <input type="text" class="form-input" id="exec-initial" placeholder="BN" maxlength="3" value="${isEdit ? editData.initial : ''}">
                </div>
            </div>
            <div class="modal-footer" style="display:flex; justify-content:flex-end; gap:12px; padding: 20px; border-top: 1px solid var(--color-border-light)">
                <button class="btn btn-secondary" onclick="document.getElementById('exec-modal').remove()">Batal</button>
                <button class="btn btn-primary" id="exec-save">Simpan Pimpinan</button>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    document.getElementById('exec-save').addEventListener('click', async () => {
        const formData = new FormData();
        formData.append('name', document.getElementById('exec-name').value);
        formData.append('title', document.getElementById('exec-title').value);
        formData.append('initial', document.getElementById('exec-initial').value);
        formData.append('color', document.getElementById('exec-color').value || '#3B82F6');
        
        const avatarFile = document.getElementById('exec-avatar-file')?.files[0];
        if (avatarFile) {
            formData.append('avatar_file', avatarFile);
        } else {
            formData.append('avatar', document.getElementById('exec-avatar').value);
        }

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            let method = isEdit ? 'PUT' : 'POST';
            if (isEdit) {
                formData.append('_method', 'PUT');
                method = 'POST';
            }
            const res = await fetch(isEdit ? `/api/executives/${editData.id}` : '/api/executives', {
                method: method,
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                },
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                document.getElementById('exec-modal')?.remove();
                window.SIAP?.toast('Data berhasil disimpan', 'success');
                window.reloadMasterData();
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan saat menyimpan data', 'error');
        }
    });
}

function openGenericModal(title, endpoint, editData = null) {
    const isEdit = !!editData;
    const modalHtml = `
    <div class="siap-modal-overlay open" id="generic-modal">
        <div class="siap-modal-content" style="max-width:500px">
            <div class="modal-header">
                <h3>${isEdit ? 'Edit' : 'Tambah'} ${title}</h3>
                <button class="drawer-close" onclick="document.getElementById('generic-modal').remove()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body" style="padding: 20px">
                <div class="form-group">
                    <label class="form-label">Nama ${title}</label>
                    <input type="text" class="form-input" id="generic-name" placeholder="Ketik nama ${title.toLowerCase()}..." value="${isEdit ? editData.name : ''}">
                </div>
            </div>
            <div class="modal-footer" style="display:flex; justify-content:flex-end; gap:12px; padding: 20px; border-top: 1px solid var(--color-border-light)">
                <button class="btn btn-secondary" onclick="document.getElementById('generic-modal').remove()">Batal</button>
                <button class="btn btn-primary" id="generic-save">Simpan</button>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    document.getElementById('generic-save').addEventListener('click', async () => {
        const payload = {
            name: document.getElementById('generic-name').value,
        };

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            const res = await fetch(isEdit ? `${endpoint}/${editData.id}` : endpoint, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                document.getElementById('generic-modal')?.remove();
                window.SIAP?.toast('Data berhasil disimpan', 'success');
                window.reloadMasterData();
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan saat menyimpan data', 'error');
        }
    });
}

function openCategoryModal(editData = null) {
    const isEdit = !!editData;
    const modalHtml = `
    <div class="siap-modal-overlay open" id="cat-modal">
        <div class="siap-modal-content" style="max-width:500px">
            <div class="modal-header">
                <h3>${isEdit ? 'Edit' : 'Tambah'} Kategori</h3>
                <button class="drawer-close" onclick="document.getElementById('cat-modal').remove()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body" style="padding: 20px">
                <div class="form-group">
                    <label class="form-label">Nama Kategori</label>
                    <input type="text" class="form-input" id="cat-name" placeholder="Contoh: Rapat Paripurna" value="${isEdit ? editData.name : ''}">
                </div>
                <div class="form-group" style="margin-top:16px">
                    <label class="form-label">Kode Warna (Hex)</label>
                    <input type="text" class="form-input" id="cat-color" placeholder="#10B981" value="${isEdit ? editData.color : ''}">
                </div>
            </div>
            <div class="modal-footer" style="display:flex; justify-content:flex-end; gap:12px; padding: 20px; border-top: 1px solid var(--color-border-light)">
                <button class="btn btn-secondary" onclick="document.getElementById('cat-modal').remove()">Batal</button>
                <button class="btn btn-primary" id="cat-save">Simpan</button>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    document.getElementById('cat-save').addEventListener('click', async () => {
        const payload = {
            name: document.getElementById('cat-name').value,
            color: document.getElementById('cat-color').value,
        };

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            const res = await fetch(isEdit ? `/api/categories/${editData.id}` : '/api/categories', {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                document.getElementById('cat-modal')?.remove();
                window.SIAP?.toast('Data berhasil disimpan', 'success');
                window.reloadMasterData();
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan saat menyimpan data', 'error');
        }
    });
}

window.deleteMasterData = async function (type, id) {
    const confirmed = window.SIAP?.confirm ? await window.SIAP.confirm('Yakin ingin menghapus data ini?') : confirm('Yakin ingin menghapus data ini?');
    if (!confirmed) return;
    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
        const res = await fetch(`/api/${type}/${id}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-TOKEN': csrfToken }
        });
        const data = await res.json();
        if (data.success) {
            window.SIAP?.toast('Data berhasil dihapus', 'success');
            window.reloadMasterData();
        }
    } catch (err) {
        window.SIAP?.toast('Gagal menghapus data', 'error');
    }
};

window.editMasterData = function (type, id) {
    let targetData = null;
    let title = '';
    let endpoint = '';

    if (type === 'executives') {
        targetData = executives.find(x => String(x.id) === String(id));
        if (targetData) openExecutiveModal(targetData);
    } else if (type === 'categories') {
        targetData = categories.find(x => String(x.id) === String(id));
        if (targetData) openCategoryModal(targetData);
    } else if (type === 'institutions') {
        targetData = institutions.find(x => String(x.id) === String(id));
        if (targetData) openGenericModal('Pengundang', '/api/institutions', targetData);
    } else if (type === 'locations') {
        targetData = locations.find(x => String(x.id) === String(id));
        if (targetData) openGenericModal('Lokasi', '/api/locations', targetData);
    }
};

window.reloadMasterData = async function () {
    try {
        const res = await fetch('/api/masterdata');
        const data = await res.json();
        executives.splice(0, executives.length, ...data.executives);
        categories.splice(0, categories.length, ...data.categories);
        institutions.splice(0, institutions.length, ...data.institutions);
        locations.splice(0, locations.length, ...data.locations);

        const activeTab = document.querySelector('#master-tabs .siap-tab.active')?.dataset?.tab;
        if (activeTab) {
            const content = document.getElementById('master-content');
            if (content) {
                content.innerHTML = renderTabContent(activeTab);
                bindTabEvents(activeTab);
            }
        }
    } catch (e) {
        console.error('Failed to reload data', e);
    }
};
