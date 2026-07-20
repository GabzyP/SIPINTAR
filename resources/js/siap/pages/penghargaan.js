import { isAdmin, isPenghargaan } from '../data.js';
import { exportInfographic } from '../components/infographic-exporter.js';

let cenderamatas = [];
let searchQuery = '';
let dateStart = '';
let dateEnd = '';
let sortOrder = 'desc';
let currentPage = 1;
const itemsPerPage = 12;

export function render() {
    // Reset filters and page state when navigating to this page
    searchQuery = '';
    
    // Default to last 1 year
    const now = new Date();
    dateEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);
    dateStart = `${oneYearAgo.getFullYear()}-${String(oneYearAgo.getMonth() + 1).padStart(2, '0')}-${String(oneYearAgo.getDate()).padStart(2, '0')}`;
    
    sortOrder = 'desc';
    currentPage = 1;

    // Initial load from global data
    cenderamatas = window.SIAP_INITIAL_DATA.cenderamatas || [];

    if (!document.getElementById('cenderamata-styles')) {
        const style = document.createElement('style');
        style.id = 'cenderamata-styles';
        style.textContent = `
            .cenderamata-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                gap: 24px;
                margin-bottom: 24px;
            }
            .cenderamata-card-image-wrapper {
                height: auto;
                width: 100%;
                aspect-ratio: 4 / 5;
                background: var(--color-surface-hover);
                overflow: hidden;
            }
            .cenderamata-filter-container .form-select,
            .cenderamata-filter-container .form-input {
                height: 38px !important;
                padding-top: 8px !important;
                padding-bottom: 8px !important;
                font-size: 13px !important;
            }
            .cenderamata-detail-card {
                display: flex;
                flex-direction: column;
                overflow: hidden;
                position: relative;
            }
            .cenderamata-detail-image-wrapper {
                width: 100%;
                background: none;
                text-align: center;
            }
            .cenderamata-detail-image-wrapper img {
                display: block;
                max-width: 100%;
                height: auto;
                max-height: 500px;
                margin: 0 auto;
            }
            .cenderamata-detail-info {
                flex: 1;
                padding: 32px;
                display: flex;
                flex-direction: column;
            }
            .cenderamata-btn-back {
                margin-bottom: 16px;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                width: fit-content;
            }
            .cenderamata-detail-title {
                font-size: 28px;
                margin: 0 0 16px 0;
                color: var(--color-text-primary);
                line-height: 1.2;
            }
            @media (min-width: 769px) {
                .cenderamata-detail-card {
                    flex-direction: row !important;
                }
                .cenderamata-detail-image-wrapper {
                    flex: 0 0 auto !important;
                    width: auto !important;
                    text-align: left !important;
                }
                .cenderamata-detail-image-wrapper img {
                    height: 500px !important;
                    width: auto !important;
                    margin: 0 !important;
                }
                .cenderamata-detail-info {
                    max-width: none !important;
                }
                .cenderamata-btn-back {
                    position: absolute !important;
                    top: 32px !important;
                    right: 32px !important;
                    margin-bottom: 0 !important;
                    z-index: 10;
                }
                .cenderamata-detail-title {
                    padding-right: 180px !important;
                }
            }
            @media (max-width: 768px) {
                .cenderamata-grid {
                    grid-template-columns: 1fr !important;
                }
                .cenderamata-card-image-wrapper {
                    height: auto !important;
                    aspect-ratio: 1 / 1 !important;
                }
                .cenderamata-filter-container {
                    flex-direction: column !important;
                    align-items: stretch !important;
                    gap: 12px !important;
                }
                .cenderamata-filter-container > div {
                    width: 100% !important;
                    margin: 0 !important;
                }
                .cenderamata-select-wrapper {
                    display: flex !important;
                    width: 100% !important;
                    gap: 12px !important;
                    margin: 0 !important;
                    flex-wrap: wrap !important;
                }
                .cenderamata-select-wrapper > .form-group {
                    flex: 1 !important;
                    width: auto !important;
                    margin: 0 !important;
                }
                .cenderamata-filter-container .form-group {
                    flex: none !important;
                }
                .cenderamata-filter-container .form-select,
                .cenderamata-filter-container .form-input {
                    width: 100% !important;
                }
                .cenderamata-filter-container .actions-wrapper {
                    display: flex !important;
                    gap: 8px !important;
                    width: 100% !important;
                }
                .cenderamata-filter-container .actions-wrapper button {
                    flex: 1 !important;
                    justify-content: center !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    return `
        <div class="page-header" style="margin-bottom: 24px;">
            <div>
                <div class="page-title">Penghargaan</div>
                <div class="page-subtitle">Daftar penghargaan pimpinan</div>
            </div>
        </div>

        <div class="siap-card cenderamata-filter-container" style="padding: 16px; margin-bottom: 24px; display:flex; gap:12px; align-items:center; flex-wrap:wrap; justify-content: space-between; width: 100%;">
            <!-- Search Bar -->
            <div class="form-group" style="margin-bottom:0; flex:1; min-width: 200px;">
                <div style="position:relative">
                    <svg style="position:absolute; left:12px; top:10px; color:var(--color-text-tertiary)" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input type="text" class="form-input" id="search-cenderamata" placeholder="Cari penghargaan" style="padding-left:36px; width:100%;" value="${searchQuery}">
                </div>
            </div>
            
            <!-- Date Filters and Sort -->
            <div class="cenderamata-select-wrapper" style="display:flex; gap:12px; align-items:center; flex: 2; flex-wrap: wrap; margin-bottom:0;">
                <!-- Tanggal Mulai -->
                <div class="form-group" style="margin-bottom:0; flex: 1; min-width: 120px;">
                    <input type="date" class="form-input" id="filter-date-start" value="${dateStart}">
                </div>
                <!-- Tanggal Akhir -->
                <div class="form-group" style="margin-bottom:0; flex: 1; min-width: 120px;">
                    <input type="date" class="form-input" id="filter-date-end" value="${dateEnd}">
                </div>
                <!-- Sort Order (Waktu) -->
                <div class="form-group" style="margin-bottom:0; flex: 1; min-width: 100px;">
                    <select class="form-select" id="sort-order">
                        <option value="desc">Terbaru</option>
                        <option value="asc">Terlama</option>
                    </select>
                </div>
            </div>
            
            <!-- Actions -->
            <div class="actions-wrapper" style="display:flex; gap: 8px; align-items:center;">
                <button class="btn btn-secondary" id="btn-export-excel">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    Export Excel
                </button>
                ${(isAdmin() || isPenghargaan()) ? `
                <button class="btn btn-primary" id="btn-add-cenderamata">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Tambah Baru
                </button>
                ` : ''}
            </div>
        </div>

        <div id="cenderamata-grid-container"></div>
        <div id="cenderamata-detail-container" style="display:none;"></div>
    `;
}

export function init() {
    bindEvents();
    renderGrid();
}

function bindEvents() {
    document.getElementById('search-cenderamata')?.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        currentPage = 1;
        renderGrid();
    });

    document.getElementById('filter-date-start')?.addEventListener('change', (e) => {
        dateStart = e.target.value;
        currentPage = 1;
        renderGrid();
    });

    document.getElementById('filter-date-end')?.addEventListener('change', (e) => {
        dateEnd = e.target.value;
        currentPage = 1;
        renderGrid();
    });

    document.getElementById('sort-order')?.addEventListener('change', (e) => {
        sortOrder = e.target.value;
        currentPage = 1;
        renderGrid();
    });

    document.getElementById('btn-export-excel')?.addEventListener('click', function() {
        const btn = this;
        if (btn.disabled) return;
        
        btn.disabled = true;
        const originalHtml = btn.innerHTML;
        let timeLeft = 2;
        
        const updateText = () => {
            btn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="animate-spin"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                Menyiapkan (${timeLeft}s)
            `;
        };
        
        updateText();
        
        const timer = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
                clearInterval(timer);
                window.location.href = `/api/cenderamatas-export?kategori=Penghargaan&date_start=${dateStart}&date_end=${dateEnd}`;
                
                // Re-enable after download trigger
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }, 3000);
            } else {
                updateText();
            }
        }, 1000);
    });

    document.getElementById('btn-add-cenderamata')?.addEventListener('click', () => {
        openModal();
    });
}

function renderGrid() {
    const gridContainer = document.getElementById('cenderamata-grid-container');
    const detailContainer = document.getElementById('cenderamata-detail-container');
    
    if(!gridContainer) return;
    
    gridContainer.style.display = 'block';
    detailContainer.style.display = 'none';

    let filtered = cenderamatas.filter(c => {
        const matchSearch = c.nama.toLowerCase().includes(searchQuery) || 
                            c.asal.toLowerCase().includes(searchQuery) || 
                            c.deskripsi.toLowerCase().includes(searchQuery);
        const matchCat = c.kategori === 'Penghargaan';
        
        let matchDate = true;
        if (dateStart) {
            matchDate = matchDate && (c.tanggal_diterima >= dateStart);
        }
        if (dateEnd) {
            matchDate = matchDate && (c.tanggal_diterima <= dateEnd);
        }
        
        return matchSearch && matchCat && matchDate;
    });

    filtered.sort((a, b) => {
        const dateA = new Date(a.tanggal_diterima || 0);
        const dateB = new Date(b.tanggal_diterima || 0);
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(startIdx, startIdx + itemsPerPage);

    if (filtered.length === 0) {
        gridContainer.innerHTML = `<div style="text-align:center; padding: 40px; color:var(--color-text-tertiary);">Tidak ada penghargaan yang ditemukan pada periode ini.</div>`;
        return;
    }

    let html = `<div class="cenderamata-grid">`;
    
    paginated.forEach(c => {
        const img = c.foto ? c.foto : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 300"><rect fill="%23f1f5f9" width="400" height="300"/><text fill="%2394a3b8" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%" y="50%" text-anchor="middle">Tanpa Foto</text></svg>';
        
        html += `
        <div class="siap-card cenderamata-card" data-id="${c.id}" style="display:flex; flex-direction:column; overflow:hidden; transition: box-shadow 0.2s, transform 0.2s; cursor:pointer;" onmouseover="this.style.boxShadow='var(--shadow-md)'; this.style.transform='translateY(-2px)'" onmouseout="this.style.boxShadow='var(--shadow-sm)'; this.style.transform='none'">
            <div class="cenderamata-card-image-wrapper">
                <img src="${img}" alt="${c.nama}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div style="padding: 16px; display:flex; flex-direction:column; flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                    <h3 style="margin:0; font-size:16px; color:var(--color-text-primary); line-height:1.4; font-weight:600; flex:1;">${c.nama}</h3>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-text-tertiary); flex-shrink: 0; margin-left: 8px; margin-top: 3px;"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                </div>
                <div style="font-size:12px; color:var(--color-text-tertiary); margin-bottom: 8px;">${c.tanggal_diterima}</div>
                <p style="font-size:13px; color:var(--color-text-secondary); line-height:1.5; margin:0 0 16px 0; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                    ${c.deskripsi}
                </p>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; font-size:12px; border-top: 1px solid var(--color-border); padding-top: 12px;">
                    <span style="color:var(--color-text-secondary); font-weight:500;">Dari: ${c.asal}</span>
                </div>
            </div>
        </div>
        `;
    });
    
    html += `</div>`;

    // Pagination
    if (totalPages > 1) {
        html += `
        <div style="display:flex; justify-content:center; align-items:center; gap:8px; margin-top:24px;">
            <button class="btn btn-secondary" id="btn-prev-page" ${currentPage === 1 ? 'disabled' : ''}>Sebelumnya</button>
            <span style="font-size:14px; color:var(--color-text-secondary);">Halaman ${currentPage} dari ${totalPages}</span>
            <button class="btn btn-secondary" id="btn-next-page" ${currentPage === totalPages ? 'disabled' : ''}>Selanjutnya</button>
        </div>
        `;
    }

    gridContainer.innerHTML = html;

    // Bind card click
    gridContainer.querySelectorAll('.cenderamata-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const id = parseInt(card.getAttribute('data-id'));
            renderDetail(id);
        });
    });

    document.getElementById('btn-prev-page')?.addEventListener('click', () => {
        if (currentPage > 1) { currentPage--; renderGrid(); }
    });
    document.getElementById('btn-next-page')?.addEventListener('click', () => {
        if (currentPage < totalPages) { currentPage++; renderGrid(); }
    });
}

function renderDetail(id) {
    const c = cenderamatas.find(item => item.id === id);
    if (!c) return;

    const gridContainer = document.getElementById('cenderamata-grid-container');
    const detailContainer = document.getElementById('cenderamata-detail-container');
    
    gridContainer.style.display = 'none';
    detailContainer.style.display = 'block';

    const img = c.foto ? c.foto : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 300"><rect fill="%23f1f5f9" width="400" height="300"/><text fill="%2394a3b8" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%" y="50%" text-anchor="middle">Tanpa Foto</text></svg>';

    detailContainer.innerHTML = `
        <div class="siap-card cenderamata-detail-card">
            <div class="cenderamata-detail-image-wrapper">
                <img src="${img}" alt="${c.nama}">
            </div>
            <div class="cenderamata-detail-info">
                <button class="btn btn-secondary cenderamata-btn-back" id="btn-back-grid">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    Kembali
                </button>
                
                <h2 class="cenderamata-detail-title">${c.nama}</h2>
                
                <div style="display:flex; flex-wrap:wrap; gap:20px; align-items:center; margin-bottom: 24px; padding-bottom:16px; border-bottom: 1px solid var(--color-border);">
                    <div>
                        <div style="font-size:11px; color:var(--color-text-tertiary); text-transform:uppercase; font-weight:600; margin-bottom:2px;">Diberikan Oleh</div>
                        <div style="font-size:14px; color:var(--color-text-primary); font-weight:500;">${c.asal}</div>
                    </div>
                    <div>
                        <div style="font-size:11px; color:var(--color-text-tertiary); text-transform:uppercase; font-weight:600; margin-bottom:2px;">Tanggal Diterima</div>
                        <div style="font-size:14px; color:var(--color-text-primary); font-weight:500;">${c.tanggal_diterima || '-'}</div>
                    </div>
                    <div>
                        <div style="font-size:11px; color:var(--color-text-tertiary); text-transform:uppercase; font-weight:600; margin-bottom:2px;">Ditambahkan Oleh</div>
                        <div style="font-size:14px; color:var(--color-text-primary); font-weight:500;">${c.created_by || 'Admin'}</div>
                    </div>
                </div>

                <div style="margin-bottom:32px; flex:1;">
                    <div style="font-size:14px; color:var(--color-text-secondary); line-height:1.7; white-space:pre-wrap;">${c.deskripsi}</div>
                </div>

                 <div style="display:flex; gap:12px; margin-top:auto; flex-wrap: wrap;">
                     <button class="btn btn-secondary" onclick="window.location.href='/api/cenderamatas/${c.id}/pdf'">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                         Export PDF
                     </button>
                     <button class="btn btn-primary" id="btn-export-infographic" data-id="${c.id}" style="background: var(--color-primary); border-color: var(--color-primary); color: white; display: inline-flex; align-items: center; gap: 8px;">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                         Ekspor Infografis
                     </button>
                     ${(isAdmin() || isPenghargaan()) ? `
                     <button class="btn btn-secondary" id="btn-edit-cenderamata" data-id="${c.id}">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                         Edit
                     </button>
                     <button class="btn btn-secondary" id="btn-delete-cenderamata" data-id="${c.id}" style="color:var(--color-accent-red); border-color:var(--color-accent-red)20;">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                         Hapus
                     </button>
                     ` : ''}
                 </div>
             </div>
         </div>
     `;

     document.getElementById('btn-back-grid')?.addEventListener('click', () => {
         gridContainer.style.display = 'block';
         detailContainer.style.display = 'none';
     });

     document.getElementById('btn-export-infographic')?.addEventListener('click', () => {
         exportInfographic(c, 'Penghargaan');
     });

     document.getElementById('btn-edit-cenderamata')?.addEventListener('click', () => {
         openModal(c.id);
     });

    document.getElementById('btn-delete-cenderamata')?.addEventListener('click', async () => {
        if (confirm('Apakah Anda yakin ingin menghapus penghargaan ini?')) {
            try {
                const res = await fetch(`/api/cenderamatas/${c.id}`, {
                    method: 'DELETE',
                    headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content') }
                });
                if (res.ok) {
                    window.SIAP?.toast('Penghargaan dihapus', 'success');
                    window.location.reload();
                } else {
                    window.SIAP?.toast('Gagal menghapus', 'error');
                }
            } catch (err) {
                console.error(err);
                window.SIAP?.toast('Terjadi kesalahan', 'error');
            }
        }
    });
}

function openModal(id = null) {
    const c = id ? cenderamatas.find(item => item.id === id) : null;
    const isEdit = !!c;

    const modalHtml = `
        <div class="siap-modal-overlay open" id="cenderamata-modal-overlay">
            <div class="siap-modal-content animate-fade-in" id="cenderamata-modal" style="max-width: 600px;">
                <div class="modal-header">
                    <h2>${isEdit ? 'Edit Penghargaan' : 'Tambah Penghargaan Baru'}</h2>
                    <button class="drawer-close" id="cenderamata-modal-close">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
                <div class="modal-body">
                <form id="cenderamata-form">
                    <div class="form-group">
                        <label class="form-label required">Nama Penghargaan</label>
                        <input type="text" class="form-input" id="c-nama" value="${isEdit ? c.nama : ''}" required>
                        <input type="hidden" id="c-kategori" value="Penghargaan">
                    </div>
                    <div class="form-group">
                        <label class="form-label required">Tanggal Diterima</label>
                        <input type="date" class="form-input" id="c-tanggal" value="${isEdit ? c.tanggal_diterima : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label required">Diberikan Oleh</label>
                        <input type="text" class="form-input" id="c-asal" value="${isEdit ? c.asal : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label required">Deskripsi</label>
                        <textarea class="form-input" id="c-deskripsi" rows="4" required>${isEdit ? c.deskripsi : ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label class="form-label ${isEdit ? '' : 'required'}">Foto (Maks 2MB)</label>
                        <input type="file" class="form-input" id="c-foto" accept="image/*" ${isEdit ? '' : 'required'}>
                        ${isEdit && c.foto ? `<div style="margin-top:8px; font-size:12px; color:var(--color-text-secondary);">Biarkan kosong jika tidak ingin mengubah foto.</div>` : ''}
                    </div>
                </form>
            </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" id="cenderamata-modal-cancel">Batal</button>
                    <button class="btn btn-primary" id="cenderamata-modal-save">${isEdit ? 'Simpan Perubahan' : 'Tambahkan'}</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const close = () => {
        document.getElementById('cenderamata-modal-overlay')?.classList.remove('open');
        setTimeout(() => {
            document.getElementById('cenderamata-modal-overlay')?.remove();
        }, 300);
    };

    document.getElementById('cenderamata-modal-close').addEventListener('click', close);
    document.getElementById('cenderamata-modal-cancel').addEventListener('click', close);

    document.getElementById('cenderamata-modal-save').addEventListener('click', async (e) => {
        e.preventDefault();
        
        const form = document.getElementById('cenderamata-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const btn = document.getElementById('cenderamata-modal-save');
        btn.disabled = true;
        btn.innerText = 'Menyimpan...';

        const formData = new FormData();
        formData.append('nama', document.getElementById('c-nama').value);
        formData.append('kategori', document.getElementById('c-kategori').value);
        formData.append('tanggal_diterima', document.getElementById('c-tanggal').value);
        formData.append('asal', document.getElementById('c-asal').value);
        formData.append('deskripsi', document.getElementById('c-deskripsi').value);
        
        const fileInput = document.getElementById('c-foto');
        if (fileInput.files[0]) {
            formData.append('foto_file', fileInput.files[0]);
        }

        try {
            const url = isEdit ? `/api/cenderamatas/${id}` : '/api/cenderamatas';
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                },
                body: formData
            });

            if (res.ok) {
                window.SIAP?.toast(isEdit ? 'Berhasil diubah' : 'Berhasil ditambahkan', 'success');
                setTimeout(() => window.location.reload(), 1000);
            } else {
                const data = await res.json();
                window.SIAP?.toast(data.message || 'Gagal menyimpan', 'error');
                btn.disabled = false;
                btn.innerText = 'Simpan';
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan sistem', 'error');
            btn.disabled = false;
            btn.innerText = 'Simpan';
        }
    });
}

