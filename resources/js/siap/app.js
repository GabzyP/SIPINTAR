// ========================================
// SIAP — Main Application Controller
// ========================================

import { showToast } from './components/notifications.js';
import { openAddAgendaModal } from './components/modal.js';
import { openEventScannerModal } from './components/event-scanner-modal.js';
import { openDrawer } from './components/drawer.js';
import { renderNotificationDropdown, getUnreadCount } from './components/notifications.js';
import { openProfileModal } from './components/profile-modal.js';
import { agendas, getTodayStr, formatDate, isAdmin } from './data.js';

// Page imports
import * as dashboardPage from './pages/dashboard.js';
import * as calendarPage from './pages/calendar.js';
import * as notulenPage from './pages/notulen.js';
import * as executivePage from './pages/executive.js';
import * as dispositionPage from './pages/disposition.js';
import * as reportsPage from './pages/reports.js';
import * as masterdataPage from './pages/masterdata.js';
import * as settingsPage from './pages/settings.js';
import * as profilePage from './pages/profile.js';
import * as cenderamataPage from './pages/cenderamata.js';
import * as penghargaanPage from './pages/penghargaan.js';

const pages = {
    dashboard: dashboardPage,
    calendar: calendarPage,
    notulen: notulenPage,
    executive: executivePage,
    disposition: dispositionPage,
    reports: reportsPage,
    masterdata: masterdataPage,
    settings: settingsPage,
    profile: profilePage,
    cenderamata: cenderamataPage,
    penghargaan: penghargaanPage,
};

let currentPage = 'dashboard';

// ========================================
// Initialization
// ========================================

export function init() {
    // Restore theme
    const savedTheme = localStorage.getItem('siap-theme');
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    }

    // Set current date in navbar
    const dateEl = document.getElementById('navbar-date');
    if (dateEl) {
        const today = getTodayStr();
        dateEl.innerHTML = `<strong>${formatDate(today)}</strong>`;
    }

    // Set notification badge
    const unread = getUnreadCount();
    const badge = document.getElementById('notif-badge');
    if (badge) {
        badge.style.display = unread > 0 ? 'block' : 'none';
    }

    // Navigate based on hash
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    navigate(hash, false);

    // Bind sidebar navigation
    document.querySelectorAll('.sidebar-link[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigate(link.dataset.page);
            // Close mobile sidebar
            closeMobileSidebar();
        });
    });

    // Bind "Scan Agenda Image" button
    document.getElementById('btn-scan-agenda-image')?.addEventListener('click', () => {
        openEventScannerModal();
    });

    // Bind "Add Agenda" button
    document.getElementById('btn-add-agenda')?.addEventListener('click', () => {
        openAddAgendaModal((newAgenda) => {
            showToast('Agenda berhasil ditambahkan!', 'success');
            if (currentPage === 'calendar' || currentPage === 'dashboard') {
                navigate(currentPage); // Refresh
            }
        });
    });

    // Bind notification button
    const notifBtn = document.getElementById('btn-notifications');
    const notifDropdown = document.getElementById('notif-dropdown-container');
    if (notifBtn && notifDropdown) {
        // Render notification dropdown and update badge
        const refreshNotifUI = () => {
            notifDropdown.innerHTML = renderNotificationDropdown();
            const badge = document.getElementById('notif-badge');
            const unread = getUnreadCount();
            if (badge) {
                badge.style.display = unread > 0 ? 'block' : 'none';
            }
        };
        refreshNotifUI();
        // Expose globally so other parts can trigger a refresh
        window.SIAP = window.SIAP || {};
        window.SIAP.refreshNotifUI = refreshNotifUI;

        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const dropdown = notifDropdown.querySelector('.notification-dropdown');
            if (dropdown) dropdown.classList.toggle('open');
        });

        notifDropdown.addEventListener('click', (e) => {
            const item = e.target.closest('.notification-item[data-agenda-id]');
            if (item) {
                const agendaId = parseInt(item.dataset.agendaId);
                if (agendaId) {
                    openDrawer(agendaId);
                    notifDropdown.querySelector('.notification-dropdown')?.classList.remove('open');
                }
            }
        });
    }

    // Bind theme toggle
    document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        localStorage.setItem('siap-theme', isDark ? 'dark' : 'light');
        showToast(`Tema diubah ke ${isDark ? 'Dark' : 'Light'}`, 'info');
    });

    // Bind Profile Page navigation
    document.querySelector('.navbar-profile')?.addEventListener('click', () => {
        navigate('profile');
    });


    // Bind search
    const searchInput = document.getElementById('navbar-search-input');
    if (searchInput) {
        searchInput.addEventListener('focus', () => {
            document.getElementById('search-dropdown')?.classList.add('open');
        });
        bindSearchInput();
    }

    // Bind mobile sidebar toggle
    document.getElementById('mobile-sidebar-toggle')?.addEventListener('click', () => {
        document.getElementById('siap-sidebar')?.classList.toggle('open');
        document.getElementById('sidebar-overlay')?.classList.toggle('open');
    });

    document.getElementById('sidebar-overlay')?.addEventListener('click', closeMobileSidebar);

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.notification-dropdown') && !e.target.closest('#btn-notifications')) {
            document.querySelector('.notification-dropdown.open')?.classList.remove('open');
        }
        if (!e.target.closest('#search-dropdown') && !e.target.closest('#navbar-search-input')) {
            closeSearchDropdown();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl+K or Cmd+K — Search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('navbar-search-input')?.focus();
        }
        // Escape — Close modals
        if (e.key === 'Escape') {
            closeSearchDropdown();
            document.querySelector('.notification-dropdown.open')?.classList.remove('open');
        }
        // N — New agenda (when not in input)
        if (e.key === 'n' && !isInputFocused() && isAdmin()) {
            e.preventDefault();
            openAddAgendaModal((newAgenda) => {
                showToast('Agenda berhasil ditambahkan!', 'success');
                navigate(currentPage);
            });
        }
    });

    // Hash change
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        navigate(hash, false);
    });

    // Expose global API
    window.SIAP = {
        toast: showToast,
        confirm: showConfirm,
        navigate: navigate,
        openDrawer: (id) => openDrawer(id),
    };
}

function showConfirm(message) {
    return new Promise((resolve) => {
        const modalHtml = `
        <div class="siap-modal-overlay open" id="confirm-modal" style="z-index:9999;">
            <div class="siap-modal-content" style="max-width:400px; padding: 24px; text-align: center;">
                <div style="margin-bottom: 20px; color: var(--color-text-primary); font-weight: 500; font-size: 15px;">
                    ${message}
                </div>
                <div style="display:flex; justify-content:center; gap:12px;">
                    <button class="btn btn-secondary" id="confirm-btn-cancel">Batal</button>
                    <button class="btn btn-primary" id="confirm-btn-ok" style="background:var(--color-accent-red);border-color:var(--color-accent-red)">Ya, Lanjutkan</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const modal = document.getElementById('confirm-modal');
        const btnCancel = document.getElementById('confirm-btn-cancel');
        const btnOk = document.getElementById('confirm-btn-ok');

        const cleanup = () => {
            modal.remove();
        };

        btnCancel.addEventListener('click', () => {
            cleanup();
            resolve(false);
        });

        btnOk.addEventListener('click', () => {
            cleanup();
            resolve(true);
        });
    });
}

// ========================================
// Navigation
// ========================================

function navigate(page, updateHash = true) {
    if (!pages[page]) page = 'dashboard';
    
    if ((page === 'masterdata' || page === 'settings') && !isAdmin()) {
        page = 'dashboard';
    }
    
    currentPage = page;

    if (updateHash) {
        window.location.hash = page;
    }

    // Update sidebar active state
    document.querySelectorAll('.sidebar-link[data-page]').forEach(link => {
        link.classList.toggle('active', link.dataset.page === page);
    });

    // Render page
    const content = document.getElementById('siap-content');
    if (content && pages[page]) {
        content.innerHTML = pages[page].render();
        // Init page after render
        requestAnimationFrame(() => {
            if (pages[page].init) pages[page].init();
        });
    }
}

// ========================================
// Search Dropdown
// ========================================

function closeSearchDropdown() {
    document.getElementById('search-dropdown')?.classList.remove('open');
}

function bindSearchInput() {
    const input = document.getElementById('navbar-search-input');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    input.addEventListener('input', () => {
        const query = input.value.toLowerCase().trim();
        if (query.length < 2) {
            results.innerHTML = '<div style="padding:20px;text-align:center;font-size:12px;color:var(--color-text-tertiary)">Ketik minimal 2 karakter untuk mencari...</div>';
            return;
        }

        const matches = agendas.filter(a =>
            a.title.toLowerCase().includes(query) ||
            a.location.toLowerCase().includes(query) ||
            (a.institution || '').toLowerCase().includes(query)
        ).sort((a, b) => {
            if (a.date !== b.date) {
                return b.date.localeCompare(a.date);
            }
            return b.timeStart.localeCompare(a.timeStart);
        }).slice(0, 8);

        if (matches.length === 0) {
            results.innerHTML = '<div style="padding:20px;text-align:center;font-size:12px;color:var(--color-text-tertiary)">Tidak ada hasil untuk "' + query + '"</div>';
            return;
        }

        results.innerHTML = matches.map(a => `
            <div class="search-result-item" data-agenda-id="${a.id}">
                <div style="flex:1;min-width:0">
                    <div class="sr-title">${a.title}</div>
                    <div class="sr-meta">${a.date} · ${a.timeStart} · ${a.location}</div>
                </div>
            </div>
        `).join('');

        results.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                closeSearchDropdown();
                input.value = ''; // Reset input after selecting
                results.innerHTML = '<div style="padding:20px;text-align:center;font-size:12px;color:var(--color-text-tertiary)">Ketik minimal 2 karakter untuk mencari...</div>'; // Reset results
                openDrawer(parseInt(item.dataset.agendaId));
            });
        });
    });
}

// ========================================
// Helpers
// ========================================

function closeMobileSidebar() {
    document.getElementById('siap-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('open');
}

function isInputFocused() {
    const el = document.activeElement;
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
}
