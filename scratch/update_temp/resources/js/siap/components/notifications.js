// ========================================
// SIAP — Notifications Component
// ========================================

import { notifications } from '../data.js';

// Toast system
let toastContainer = null;

export function showToast(message, type = 'info') {
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
        error: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
        warning: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
        info: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
    };

    toast.innerHTML = `${icons[type] || icons.info} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Notification dropdown
export function renderNotificationDropdown() {
    const unread = notifications.filter(n => !n.read).length;
    
    return `
    <div class="notification-dropdown" id="notification-dropdown">
        <div class="notification-dropdown-header">
            <h4>Notifikasi</h4>
            ${unread > 0 ? `<span class="badge badge-primary">${unread} baru</span>` : ''}
        </div>
        <div style="max-height:320px;overflow-y:auto">
            ${notifications.map(n => `
                <div class="notification-item ${!n.read ? 'unread' : ''}" data-agenda-id="${n.agendaId || ''}" style="cursor:${n.agendaId ? 'pointer' : 'default'}">
                    ${!n.read ? '<div class="notification-dot"></div>' : '<div style="width:8px"></div>'}
                    <div class="notification-body">
                        <div class="notification-text" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                            <strong>${n.title}</strong>
                            ${n.type === 'mention' ? '<span class="badge" style="background:var(--color-primary-light,#E8F5F0);color:var(--color-primary-dark,#4A7A67);font-size:10px;padding:1px 6px;border-radius:4px;flex-shrink:0;">@ Mention</span>' : ''}
                        </div>
                        <div class="notification-text" style="color:var(--color-text-secondary);font-size:12px;margin-top:2px;">${n.body}</div>
                        <div class="notification-time">${n.time} — ${n.date}</div>
                    </div>
                </div>
            `).join('')}
        </div>
        <div style="padding:10px 16px;border-top:1px solid var(--color-border);text-align:center">
            <a href="#" style="font-size:12px;color:var(--color-primary);font-weight:500;text-decoration:none">Lihat Semua Notifikasi</a>
        </div>
    </div>`;
}

export function getUnreadCount() {
    return notifications.filter(n => !n.read).length;
}
