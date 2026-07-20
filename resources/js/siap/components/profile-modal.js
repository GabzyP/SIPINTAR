export function openProfileModal(onSuccess) {
    const user = window.SIAP_INITIAL_DATA.currentUser;
    if (!user) return;

    const modalId = 'profile-modal';
    
    // Remove if exists
    const existing = document.getElementById(modalId);
    if (existing) existing.remove();

    const avatarHtml = user.avatar 
        ? `<img src="${user.avatar}" alt="${user.name}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid var(--color-primary)">` 
        : `<div style="width:80px;height:80px;border-radius:50%;background:var(--color-primary)20;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:700;color:var(--color-primary)">${user.initial}</div>`;

    const html = `
    <div class="siap-modal-overlay" id="${modalId}" style="display:flex;align-items:center;justify-content:center;z-index:9999">
        <div class="siap-modal-content" style="max-width:500px;width:100%">
            <div class="modal-header">
                <h3>Edit Profil</h3>
                <button type="button" class="modal-close" id="${modalId}-close">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            
            <form id="${modalId}-form" enctype="multipart/form-data">
                <div class="modal-body">
                    <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:24px">
                        <div id="profile-avatar-preview" style="margin-bottom:12px;position:relative;cursor:pointer">
                            ${avatarHtml}
                            <div style="position:absolute;bottom:0;right:0;background:var(--color-primary);color:white;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(0,0,0,0.2)">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                            </div>
                        </div>
                        <input type="file" id="profile-avatar-input" name="avatar" accept="image/*" style="display:none">
                        <div style="font-size:12px;color:var(--color-text-tertiary)">Klik foto untuk mengubah (Maks 2MB)</div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Nama Lengkap</label>
                        <input type="text" class="form-input" name="name" value="${user.name}" required>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Kontak (No. HP/WA)</label>
                        <input type="text" class="form-input" name="phone" value="${user.phone || ''}" placeholder="08...">
                    </div>

                    <div class="form-group">
                        <label class="form-label">Nama Petugas</label>
                        <input type="text" class="form-input" name="officer_name" value="${user.officer_name || ''}" placeholder="@">
                    </div>
                </div>
                
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" id="${modalId}-cancel">Batal</button>
                    <button type="submit" class="btn btn-primary" id="${modalId}-submit">Simpan Profil</button>
                </div>
            </form>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', html);

    const overlay = document.getElementById(modalId);
    const form = document.getElementById(`${modalId}-form`);
    const avatarPreview = document.getElementById('profile-avatar-preview');
    const avatarInput = document.getElementById('profile-avatar-input');
    const submitBtn = document.getElementById(`${modalId}-submit`);

    // Show modal
    setTimeout(() => overlay.classList.add('open'), 10);

    const close = () => {
        overlay.classList.remove('open');
        setTimeout(() => overlay.remove(), 300);
    };

    document.getElementById(`${modalId}-close`).addEventListener('click', close);
    document.getElementById(`${modalId}-cancel`).addEventListener('click', close);

    avatarPreview.addEventListener('click', () => {
        avatarInput.click();
    });

    avatarInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                avatarPreview.innerHTML = `<img src="${e.target.result}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid var(--color-primary)">`;
            };
            reader.readAsDataURL(file);
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Menyimpan...';

        try {
            const formData = new FormData(form);
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            
            const res = await fetch('/api/profile/update', {
                method: 'POST', // Using POST for file upload
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                },
                body: formData
            });

            const data = await res.json();
            
            if (data.success) {
                // Update local data
                window.SIAP_INITIAL_DATA.currentUser.name = formData.get('name');
                window.SIAP_INITIAL_DATA.currentUser.phone = formData.get('phone');
                window.SIAP_INITIAL_DATA.currentUser.officer_name = formData.get('officer_name');
                if (data.avatarUrl) {
                    window.SIAP_INITIAL_DATA.currentUser.avatar = data.avatarUrl;
                }
                
                if (onSuccess) onSuccess(window.SIAP_INITIAL_DATA.currentUser);
                close();
            } else {
                window.SIAP?.toast(data.message || 'Gagal menyimpan profil', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Simpan Profil';
            }
        } catch (err) {
            console.error(err);
            window.SIAP?.toast('Terjadi kesalahan jaringan', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Simpan Profil';
        }
    });
}
