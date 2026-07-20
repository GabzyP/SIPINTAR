// ========================================
// SIAP — Settings Page
// ========================================

export function render() {
    const isDark = document.documentElement.classList.contains('dark');

    return `
    <div class="animate-fade-in">
        <div class="page-header">
            <div>
                <div class="page-title">Pengaturan</div>
                <div class="page-subtitle">Konfigurasi aplikasi SIAP</div>
            </div>
        </div>

        <div class="settings-grid">
            <!-- Settings Nav -->
            <div>
                <div class="siap-card" style="padding:8px">
                    <div class="sidebar-link active" data-settings="general" style="margin-bottom:0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path></svg>
                        Umum
                    </div>
                    <div class="sidebar-link" data-settings="appearance" style="margin-bottom:0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                        Tampilan
                    </div>
                    <div class="sidebar-link" data-settings="notifications" style="margin-bottom:0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                        Notifikasi
                    </div>
                    <div class="sidebar-link" data-settings="about" style="margin-bottom:0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                        Tentang
                    </div>
                </div>
            </div>

            <!-- Settings Content -->
            <div class="siap-card" id="settings-content">
                <h3 style="font-size:16px;font-weight:600;margin-bottom:20px;color:var(--color-text-primary)">Pengaturan Umum</h3>
                
                <div class="form-group">
                    <label class="form-label">Jam Kerja Mulai</label>
                    <input type="time" class="form-input" value="08:00" style="max-width:200px">
                </div>
                <div class="form-group">
                    <label class="form-label">Jam Kerja Selesai</label>
                    <input type="time" class="form-input" value="17:00" style="max-width:200px">
                </div>
                <div class="form-group">
                    <label class="form-label">Tampilan Kalender Default</label>
                    <select class="form-select" style="max-width:200px">
                        <option value="month" selected>Bulan</option>
                        <option value="week">Minggu</option>
                        <option value="day">Hari</option>
                        <option value="agenda">Agenda</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Zona Waktu</label>
                    <select class="form-select" style="max-width:300px">
                        <option selected>WIB (UTC+7) — Waktu Indonesia Barat</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Bahasa</label>
                    <select class="form-select" style="max-width:200px">
                        <option selected>Bahasa Indonesia</option>
                        <option>English</option>
                    </select>
                </div>

                <div style="margin-top:24px;padding-top:20px;border-top:1px solid var(--color-border)">
                    <h3 style="font-size:16px;font-weight:600;margin-bottom:16px;color:var(--color-text-primary)">Tema Aplikasi</h3>
                    <div style="display:flex;gap:12px">
                        <div class="selection-card ${!isDark ? 'selected' : ''}" id="theme-light" style="width:140px;padding:14px">
                            <div style="width:40px;height:28px;border-radius:6px;background:white;border:2px solid var(--color-border);margin:0 auto 8px"></div>
                            <div class="selection-card-title">Light</div>
                        </div>
                        <div class="selection-card ${isDark ? 'selected' : ''}" id="theme-dark" style="width:140px;padding:14px">
                            <div style="width:40px;height:28px;border-radius:6px;background:#1F2937;border:2px solid #374151;margin:0 auto 8px"></div>
                            <div class="selection-card-title">Dark</div>
                        </div>
                    </div>
                </div>

                <div style="margin-top:24px">
                    <button class="btn btn-primary" onclick="window.SIAP?.toast('Pengaturan disimpan','success')">Simpan Pengaturan</button>
                </div>
            </div>
        </div>
    </div>`;
}

export function init() {
    // Theme toggle
    document.getElementById('theme-light')?.addEventListener('click', () => {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('siap-theme', 'light');
        document.getElementById('theme-light')?.classList.add('selected');
        document.getElementById('theme-dark')?.classList.remove('selected');
        window.SIAP?.toast('Tema diubah ke Light', 'success');
    });

    document.getElementById('theme-dark')?.addEventListener('click', () => {
        document.documentElement.classList.add('dark');
        localStorage.setItem('siap-theme', 'dark');
        document.getElementById('theme-dark')?.classList.add('selected');
        document.getElementById('theme-light')?.classList.remove('selected');
        window.SIAP?.toast('Tema diubah ke Dark', 'success');
    });

    // Settings nav (simplified - just show toast for other sections)
    document.querySelectorAll('[data-settings]').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('[data-settings]').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            if (link.dataset.settings !== 'general') {
                window.SIAP?.toast(`Halaman ${link.textContent.trim()} akan segera tersedia`, 'info');
            }
        });
    });
}
