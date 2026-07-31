<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="SIPINTAR ADPIM - SIstem Penjadwalan KegIataN Pimpinan, NoTulen dan PenghARgaan Biro Administrasi Pimpinan Setdaprovsu">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>SIPINTAR ADPIM - SIstem Penjadwalan KegIataN Pimpinan, NoTulen dan PenghARgaan Biro Administrasi Pimpinan Setdaprovsu</title>
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}?v=2">
    <link rel="icon" type="image/png" href="{{ asset('images/favicon.png') }}?v=2">
    <link rel="shortcut icon" type="image/x-icon" href="{{ asset('favicon.ico') }}?v=2">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('apple-touch-icon.png') }}?v=2">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <script>
        window.SIAP_INITIAL_DATA = {
            executives: @json($executives ?? []),
            categories: @json($categories ?? []),
            agendas: @json($agendas ?? []),
            dispositions: @json($dispositions ?? []),
            activityLogs: @json($activityLogs ?? []),
            locations: @json($locations ?? []),
            institutions: @json($institutions ?? []),
            officers: @json($officers ?? []),
            cenderamatas: @json($cenderamatas ?? []),
            currentUser: @json($currentUser ?? null),
            users: @json($users ?? [])
        };
    </script>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <!-- html2pdf.js for PDF Generation -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
</head>
<body>
    <div class="siap-app">
        <!-- Mobile Sidebar Overlay -->
        <div class="sidebar-overlay" id="sidebar-overlay"></div>

        <!-- Left Sidebar -->
        <aside class="siap-sidebar" id="siap-sidebar">
            <!-- Logo -->
            <div class="sidebar-logo" style="padding: 16px; justify-content: center; height: auto; min-height: 80px;">
                <img src="/images/adpim-logo-light.png" alt="ADPIM Logo" class="logo-light" style="max-height: 44px; width: auto; object-fit: contain;">
                <img src="/images/adpim-logo-dark.png" alt="ADPIM Logo" class="logo-dark" style="max-height: 44px; width: auto; object-fit: contain; display: none;">
            </div>

            <!-- Navigation -->
            <nav class="sidebar-nav" style="display: flex; flex-direction: column;">

                <!-- Bagian Utama -->
                <div class="sidebar-section-label" style="padding-top: 4px;">Utama</div>

                <a href="#dashboard" class="sidebar-link active" data-page="dashboard">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect></svg>
                    Dashboard
                </a>

                <a href="#calendar" class="sidebar-link" data-page="calendar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    Kalender
                </a>

                <a href="#notulen" class="sidebar-link" data-page="notulen">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    Notulen
                </a>

                <a href="#cenderamata" class="sidebar-link" data-page="cenderamata">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    Cenderamata
                </a>

                <a href="#penghargaan" class="sidebar-link" data-page="penghargaan">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                    Penghargaan
                </a>

                <!-- Bagian Tambahan -->
                <div class="sidebar-section-label" style="padding-top: 14px;">Tambahan</div>

                <a href="#reports" class="sidebar-link" data-page="reports">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    Laporan
                </a>
                
                <a href="#executive" class="sidebar-link" data-page="executive">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                    Jadwal Pimpinan
                </a>

                <a href="#disposition" class="sidebar-link" data-page="disposition">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4"></path><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><path d="M7 23l-4-4 4-4"></path><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>
                    Disposisi
                    @php
                        $pendingCount = collect($dispositions ?? [])->filter(fn($d) => $d['status'] === 'pending')->count();
                    @endphp
                    @if($pendingCount > 0)
                        <span class="sidebar-badge">{{ $pendingCount }}</span>
                    @endif
                </a>



                <!-- Bagian Penting -->
                <div style="margin-top: 0.5rem; padding-top: 0.5rem; padding-bottom: 2.5rem;">
                    <div class="sidebar-section-label" style="padding: 0 12px 6px;">Penting</div>
                    @if(($currentUser['role'] ?? '') === 'admin')
                    <a href="#masterdata" class="sidebar-link" data-page="masterdata">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
                        Master Data
                    </a>
                    @endif

                    <form method="POST" action="/logout" style="margin-top: 0.5rem;">
                        <input type="hidden" name="_token" value="{{ csrf_token() }}">
                        <button type="submit" class="sidebar-link" style="width: 100%; border: none; background: transparent; cursor: pointer; color: var(--color-accent-red); justify-content: flex-start; text-align: left;">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                            Logout
                        </button>
                    </form>
                </div>
            </nav>


        </aside>

        <!-- Main Wrapper -->
        <div class="siap-main-wrapper">
            <!-- Top Navbar -->
            <header class="siap-navbar">
                <!-- Mobile Toggle -->
                <button class="navbar-mobile-toggle" id="mobile-sidebar-toggle">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                </button>

                <!-- Date -->
                <div class="navbar-date" id="navbar-date"></div>

                <!-- Search -->
                <div class="navbar-search" style="position: relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input type="text" placeholder="Cari acara, lokasi, pengundang..." id="navbar-search-input">

                    
                    <div class="search-dropdown" id="search-dropdown">
                        <div class="search-results" id="search-results">
                            <div style="padding:20px;text-align:center;font-size:12px;color:var(--color-text-tertiary)">Ketik untuk mencari...</div>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="navbar-actions">
                    <!-- Add Agenda (Admin only) -->
                    @if(($currentUser['role'] ?? '') === 'admin')
                    <button class="btn-ai-assistant" id="btn-scan-agenda-image" title="Impor otomatis acara dari gambar">
                        <img src="/images/input.jpg" alt="AI Assistant" class="ai-avatar-img">
                        <span class="ai-hover-text">Butuh Bantuan? 😁</span>
                    </button>
                    <button class="btn-add-agenda" id="btn-add-agenda">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span>Tambah Acara</span>
                    </button>
                    @endif

                    <!-- Notifications -->
                    <div style="position:relative">
                        <button class="navbar-btn" id="btn-notifications" title="Notifikasi">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                            <span class="navbar-btn-badge" id="notif-badge"></span>
                        </button>
                        <div id="notif-dropdown-container" style="position:relative"></div>
                    </div>

                    <!-- Theme Toggle -->
                    <button class="navbar-btn" id="btn-theme-toggle" title="Toggle tema">
                        <svg class="theme-icon-moon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                        <svg class="theme-icon-sun" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="display:none;"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                    </button>

                    <!-- Profile -->
                    <div class="navbar-profile" style="cursor:pointer">
                        <div class="navbar-profile-avatar">
                            @if(!empty($currentUser['avatar']))
                                <img src="{{ $currentUser['avatar'] }}" alt="{{ $currentUser['name'] ?? '' }}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">
                            @else
                                {{ $currentUser['initial'] ?? 'U' }}
                            @endif
                        </div>
                    </div>
                </div>
            </header>

            <!-- Content Area -->
            <div class="siap-content-wrapper">
                <main class="siap-content" id="siap-content">
                    <!-- Pages render here -->
                </main>
            </div>
        </div>
    </div>


</body>
</html>
