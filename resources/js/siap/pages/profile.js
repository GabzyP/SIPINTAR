// ========================================
// SIAP — Profile Page
// ========================================

import { showToast } from '../components/notifications.js';

export function render() {
    const user = window.SIAP_INITIAL_DATA.currentUser;
    if (!user) return '<div style="padding:20px;text-align:center;">User data not found.</div>';

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    const roleText = user.role === 'admin' ? 'Administrator' : 
                     (user.role === 'notulen' ? 'Notulen' : 
                     (user.role === 'cenderamata' ? 'Pengelola Cenderamata' : 
                     (user.role === 'penghargaan' ? 'Pengelola Penghargaan' : 
                     (user.role === 'viewer' ? 'Viewer' : (user.role || 'User')))));
    const emailText = user.email || '';

    const avatarHtml = user.avatar
        ? `<img src="${user.avatar}" alt="${user.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`
        : `<div style="width:100%;height:100%;border-radius:50%;background:var(--color-primary)20;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:700;color:var(--color-primary)">${user.initial || 'U'}</div>`;

    const bannerBackground = user.banner 
        ? `url('${user.banner}') center/cover`
        : `linear-gradient(135deg, #0072ff 0%, #00c6ff 100%)`;

    return `
    <div class="animate-fade-in profile-full-page" style="margin: -24px; min-height: calc(100vh - 64px); background: var(--color-background); display: flex; flex-direction: column;">
        
        <!-- Top Banner -->
        <div id="profile-page-banner-preview" style="position: relative; height: 280px; background: ${bannerBackground}; display: flex; justify-content: center;">
            
            <!-- Edit Profile / Ubah Banner Button -->
            <button class="btn btn-outline" style="position: absolute; top: 24px; right: 24px; border-color: rgba(255,255,255,0.4); color: white; background: rgba(255,255,255,0.1); border-radius: 8px; z-index: 10;" onclick="document.getElementById('profile-page-banner-input').click()">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 8px;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                Edit Profile
            </button>
            
            <div style="width: 100%; max-width: 900px; position: relative; height: 100%;">
            </div>
        </div>

        <!-- Content Area -->
        <div style="flex: 1; display: flex; justify-content: center; padding: 0 24px;">
            <div style="width: 100%; max-width: 900px; position: relative;">
                
                <!-- Avatar overlapping banner -->
                <div style="position: absolute; top: -60px; left: 0; z-index: 10;">
                    <div id="profile-page-avatar-preview" style="position: relative; width: 120px; height: 120px; border-radius: 50%; border: 4px solid var(--color-background); background: var(--color-background); cursor: pointer;" title="Klik untuk mengubah foto profil">
                        ${avatarHtml}
                        <div style="position:absolute;bottom:0;right:0;background:var(--color-primary);color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(0,0,0,0.2); border: 2px solid var(--color-background);">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        </div>
                    </div>
                </div>

                <!-- Form -->
                <div style="padding-top: 80px; padding-bottom: 60px;">
                <form id="profile-page-form" enctype="multipart/form-data">
                    <input type="file" id="profile-page-avatar-input" name="avatar" accept="image/*" style="display:none">
                    <input type="file" id="profile-page-banner-input" name="banner" accept="image/*" style="display:none">
                    
                    <div class="form-group">
                        <label class="form-label">Nama Lengkap</label>
                        <input type="text" class="form-input" id="profile-page-name" name="name" value="${user.name}" required>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-input" name="email" value="${emailText}" required>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Jabatan</label>
                        <input type="text" class="form-input" name="role_display" value="${roleText}" readonly style="background: var(--color-background-alt); color: var(--color-text-secondary); cursor: not-allowed;">
                    </div>

                    <div class="form-group">
                        <label class="form-label">No. Telepon</label>
                        <input type="text" class="form-input" name="phone" value="${user.phone || ''}">
                    </div>

                    <div class="form-group">
                        <label class="form-label">Nama Petugas</label>
                        <input type="text" class="form-input" name="officer_name" value="${user.officer_name || ''}">
                    </div>

                    <div style="display:flex; gap: 12px; margin-top: 32px;">
                        <button type="submit" class="btn btn-primary" id="profile-page-submit" style="width: fit-content; padding-left: 24px; padding-right: 24px;">Simpan Perubahan</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    </div>
    `;
}

export function init() {
    const form = document.getElementById('profile-page-form');
    if (!form) return;

    const avatarPreview = document.getElementById('profile-page-avatar-preview');
    const avatarInput = document.getElementById('profile-page-avatar-input');
    
    const bannerPreview = document.getElementById('profile-page-banner-preview');
    const bannerInput = document.getElementById('profile-page-banner-input');
    
    const submitBtn = document.getElementById('profile-page-submit');

    // Avatar preview
    avatarPreview.addEventListener('click', () => {
        avatarInput.click();
    });

    avatarInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                avatarPreview.innerHTML = `<img src="${e.target.result}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">
                <div style="position:absolute;bottom:0;right:0;background:var(--color-primary);color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(0,0,0,0.2); border: 2px solid var(--color-background);">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                </div>`;
            };
            reader.readAsDataURL(file);
        }
    });

    // Banner preview logic (click is handled by the Edit Profile button)
    bannerInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                bannerPreview.style.background = `url('${e.target.result}') center/cover`;
            };
            reader.readAsDataURL(file);
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = 'Menyimpan...';

        try {
            const formData = new FormData(form);
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

            const res = await fetch('/api/profile/update', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                },
                body: formData
            });

            const data = await res.json();

            if (data.success) {
                // Update local data
                window.SIAP_INITIAL_DATA.currentUser.name = formData.get('name');
                window.SIAP_INITIAL_DATA.currentUser.email = formData.get('email');
                window.SIAP_INITIAL_DATA.currentUser.phone = formData.get('phone');
                window.SIAP_INITIAL_DATA.currentUser.officer_name = formData.get('officer_name');
                if (data.avatarUrl) {
                    window.SIAP_INITIAL_DATA.currentUser.avatar = data.avatarUrl;
                }
                if (data.bannerUrl) {
                    window.SIAP_INITIAL_DATA.currentUser.banner = data.bannerUrl;
                }

                // Update navbar and sidebar avatars if present
                const navbarAvatar = document.querySelector('.navbar-profile-avatar');
                if (navbarAvatar && window.SIAP_INITIAL_DATA.currentUser.avatar) {
                    navbarAvatar.innerHTML = `<img src="${window.SIAP_INITIAL_DATA.currentUser.avatar}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
                }
                const sidebarAvatar = document.querySelector('.sidebar-user-avatar');
                if (sidebarAvatar && window.SIAP_INITIAL_DATA.currentUser.avatar) {
                    sidebarAvatar.innerHTML = `<img src="${window.SIAP_INITIAL_DATA.currentUser.avatar}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
                }
                const sidebarName = document.querySelector('.sidebar-user-name');
                if (sidebarName) {
                    sidebarName.textContent = window.SIAP_INITIAL_DATA.currentUser.name;
                }

                showToast('Profil berhasil diperbarui!', 'success');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            } else {
                showToast(data.message || 'Gagal menyimpan profil', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan jaringan', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}
