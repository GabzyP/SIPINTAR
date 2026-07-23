// ========================================
// SIAP — Data Store
// ========================================

const initialData = window.SIAP_INITIAL_DATA || {};

export const executives = initialData.executives || [];
export const categories = initialData.categories || [];
export const agendas = (initialData.agendas || []).map(a => {
    if (a.status !== 'cancelled' && a.status !== 'postponed') {
        const now = new Date();
        const start = new Date(`${a.date}T${a.timeStart}:00`);
        const end = new Date(`${a.date}T${a.timeEnd}:00`);
        if (now > end) {
            a.status = 'completed';
        } else if (now >= start && now <= end) {
            a.status = 'in-progress';
        } else {
            a.status = 'scheduled';
        }
    }
    return a;
});
export const dispositions = initialData.dispositions || [];
export const activityLog = initialData.activityLogs || [];

export function renderAvatar(exec, size = 32, fontSize = 12) {
    if (!exec) return '';
    if (exec.avatar) {
        return `<img src="${exec.avatar}" alt="${exec.initial}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;flex-shrink:0;">`;
    }
    return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${exec.color}15;display:flex;align-items:center;justify-content:center;font-size:${fontSize}px;font-weight:700;color:${exec.color};flex-shrink:0;">${exec.initial}</div>`;
}

export const locations = initialData.locations || [];
export const institutions = initialData.institutions || [];
export const officers = initialData.officers || [];
export const currentUser = initialData.currentUser || null;
export const users = initialData.users || [];

export function isAdmin() {
    return currentUser && currentUser.role === 'admin';
}

export function isNotulen() {
    return currentUser && currentUser.role === 'notulen';
}

export function isCenderamata() {
    return currentUser && currentUser.role === 'cenderamata';
}

export function isPenghargaan() {
    return currentUser && currentUser.role === 'penghargaan';
}

export function isViewer() {
    return currentUser && currentUser.role === 'viewer';
}

export const statuses = [
    { id: 'scheduled', name: 'Terjadwal', color: '#3B82F6' },
    { id: 'in-progress', name: 'Berlangsung', color: '#F59E0B' },
    { id: 'completed', name: 'Selesai', color: '#10B981' },
    { id: 'cancelled', name: 'Dibatalkan', color: '#EF4444' },
    { id: 'postponed', name: 'Ditunda', color: '#6B7280' },
];

export const notifications = [];

export function updateNotifications() {
    notifications.length = 0;
    let id = 1;

    const cleanTime = (t) => {
        if (!t) return '09:00';
        if (t.length >= 5) return t.substring(0, 5);
        return t;
    };

    // Build list of current user's identifiers for matching
    const myIdentifiers = [];
    if (currentUser) {
        const addId = (val) => {
            if (val) {
                const clean = val.replace(/^@/, '').toLowerCase().trim();
                if (clean) myIdentifiers.push(clean);
            }
        };
        addId(currentUser.officerName || currentUser.officer_name);
        addId(currentUser.username);
        // Also add name without spaces (e.g. "Febiola Ruan" -> "fobiolaruan")
        if (currentUser.name) addId(currentUser.name.replace(/\s+/g, ''));
        // Add email prefix
        if (currentUser.email) addId(currentUser.email.split('@')[0]);
    }

    // 1. Mention Notifications (Riwayat Mention / Penugasan Acara)
    agendas.forEach(a => {
        if (a.status === 'cancelled' || a.status === 'postponed') return;
        const officerStr = (a.officer || '').trim();
        if (!officerStr) return;

        // Extract @mentions first
        const atMatches = officerStr.match(/@([a-zA-Z0-9_.\-]+)/gi) || [];
        let mentions = atMatches.map(m => m.replace(/^@/, '').toLowerCase());

        // If no @ mentions, try splitting by comma/semicolon and treat as plain usernames
        if (mentions.length === 0) {
            const tokens = officerStr.split(/[,;\n]+/);
            mentions = tokens.map(t => t.replace(/^@/, '').trim().toLowerCase()).filter(t => t && /^[a-z0-9_.\-]+$/i.test(t));
        }

        if (mentions.length === 0) return;

        const isMyMention = myIdentifiers.length > 0 && mentions.some(m => myIdentifiers.includes(m));

        const formattedTime = cleanTime(a.timeStart);
        const formattedDate = formatDateShort(a.date);

        // Only show mention notification if this user is actually mentioned
        if (isMyMention) {
            notifications.push({
                id: id++,
                title: 'Anda Dimention dalam Acara',
                body: `Agenda: "${a.title}" (${a.location || 'Lokasi -'})`,
                time: formattedTime,
                date: formattedDate,
                rawDate: a.date,
                rawTime: a.timeStart || '09:00',
                read: false,
                type: 'mention',
                agendaId: a.id,
                _priority: 1
            });
        }
    });

    // 2. Check conflicts
    const checked = new Set();
    agendas.forEach(a1 => {
        if(a1.status === 'cancelled' || a1.status === 'postponed') return;
        agendas.forEach(a2 => {
            const intersection = a1.executiveIds && a2.executiveIds ? a1.executiveIds.filter(idx => a2.executiveIds.includes(idx)) : [];
            if(a1.id !== a2.id && intersection.length > 0 && a1.date === a2.date && a2.status !== 'cancelled' && a2.status !== 'postponed') {
                if (!checked.has(a1.id+'-'+a2.id) && a1.timeStart < a2.timeEnd && a1.timeEnd > a2.timeStart) {
                    const execNames = intersection.map(idx => {
                        const ex = executives.find(e => e.id === idx);
                        return ex ? ex.short : '';
                    }).filter(Boolean).join(', ');
                    
                    notifications.push({
                        id: id++,
                        title: 'Konflik Jadwal Terdeteksi',
                        body: `Jadwal ${execNames} bentrok pada ${cleanTime(a1.timeStart)} - ${cleanTime(a1.timeEnd)} (${formatDateShort(a1.date)})`,
                        time: cleanTime(a1.timeStart),
                        date: formatDateShort(a1.date),
                        rawDate: a1.date,
                        rawTime: a1.timeStart || '09:00',
                        read: false,
                        type: 'conflict',
                        _priority: 3
                    });
                    checked.add(a1.id+'-'+a2.id);
                    checked.add(a2.id+'-'+a1.id);
                }
            }
        });
    });

    // 3. Check pending dispositions
    dispositions.forEach(disp => {
        if (disp.status === 'pending') {
            const agenda = agendas.find(a => a.id === disp.agendaId);
            const dispTime = disp.createdAt ? disp.createdAt.split(' ')[1] || '09:00' : '09:00';
            const dispDate = disp.createdAt ? disp.createdAt.split(' ')[0] || getTodayStr() : getTodayStr();
            notifications.push({
                id: id++,
                title: 'Disposisi Baru Menunggu Persetujuan',
                body: agenda ? agenda.title : 'Agenda tidak diketahui',
                time: cleanTime(dispTime),
                date: formatDateShort(dispDate),
                rawDate: dispDate,
                rawTime: dispTime,
                read: false,
                type: 'disposition',
                _priority: 3
            });
        }
    });

    // 4. Agenda starting soon (e.g. today's upcoming agendas)
    const today = getTodayStr();
    const todayAgendas = agendas.filter(a => a.date === today && a.status === 'scheduled');
    const now = new Date();
    todayAgendas.forEach(a => {
        const start = new Date(`${a.date}T${a.timeStart}:00`);
        const diffMs = start - now;
        const diffMins = Math.round(diffMs / 60000);
        if (diffMins > 0 && diffMins <= 1440) {
            notifications.push({
                id: id++,
                title: 'Agenda Segera Dimulai',
                body: `${a.title} akan dimulai pukul ${cleanTime(a.timeStart)} WIB`,
                time: cleanTime(a.timeStart),
                date: formatDateShort(a.date),
                rawDate: a.date,
                rawTime: a.timeStart || '09:00',
                read: false,
                type: 'reminder',
                _priority: 4
            });
        }
    });

    // 5. Sort: own mentions first (_priority 1), then by date descending
    notifications.sort((a, b) => {
        // Priority first (lower = more important)
        if ((a._priority || 99) !== (b._priority || 99)) {
            return (a._priority || 99) - (b._priority || 99);
        }
        const dateTimeA = `${a.rawDate || '1970-01-01'}T${a.rawTime || '00:00'}:00`;
        const dateTimeB = `${b.rawDate || '1970-01-01'}T${b.rawTime || '00:00'}:00`;
        return dateTimeB.localeCompare(dateTimeA) || (b.id - a.id);
    });

    // 6. Limit to maximum 5 items (oldest removed)
    if (notifications.length > 5) {
        notifications.splice(5);
    }

    // 7. If no notifications, add a placeholder
    if (notifications.length === 0) {
        notifications.push({
            id: id++,
            title: 'Semua Agenda Aman',
            body: 'Tidak ada konflik jadwal atau disposisi tertunda saat ini.',
            time: '09:00',
            date: formatDateShort(today),
            read: true,
            type: 'info'
        });
    }
}

updateNotifications();


// Helper functions
export function getExecutive(id) {
    return executives.find(e => e.id === id);
}

export function getCategory(val) {
    const found = categories.find(c => c.id === val || c.name === val);
    if (found) return found;
    return { id: val, name: val || 'Kategori Baru', color: '#6b7280' };
}

export function getStatus(id) {
    return statuses.find(s => s.id === id);
}

export function getAgendasForDate(dateStr) {
    return agendas.filter(a => a.date === dateStr).sort((a, b) => a.timeStart.localeCompare(b.timeStart));
}

export function getAgendasForExecutive(execId) {
    return agendas.filter(a => a.executiveIds && a.executiveIds.includes(execId)).sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.timeStart.localeCompare(b.timeStart);
    });
}

export function getAgendasForMonth(year, month) {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return agendas.filter(a => a.date.startsWith(prefix));
}

export function getAgendaCountForDate(dateStr) {
    return agendas.filter(a => a.date === dateStr).length;
}

export function getExecutiveAgendasForDate(dateStr) {
    const result = {};
    agendas.forEach(a => {
        if (a.date !== dateStr) return;
        if (!a.executiveIds) return;
        a.executiveIds.forEach(execId => {
            if (!result[execId]) result[execId] = [];
            result[execId].push(a);
        });
    });
    return result;
}

export function checkConflicts(executiveId, date, timeStart, timeEnd, excludeId = null) {
    return agendas.filter(a => {
        if (a.status === 'cancelled' || a.status === 'postponed') return false;
        if (excludeId && a.id === excludeId) return false;
        if (!a.executiveIds || !a.executiveIds.includes(executiveId) || a.date !== date) return false;
        return a.timeStart < timeEnd && a.timeEnd > timeStart;
    });
}

export function formatDate(dateStr) {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const d = new Date(dateStr + 'T00:00:00');
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateShort(dateStr) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const d = new Date(dateStr + 'T00:00:00');
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getWeekDates(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    const monday = new Date(d);
    monday.setDate(diff);
    const dates = [];
    for (let i = 0; i < 7; i++) {
        const curr = new Date(monday);
        curr.setDate(monday.getDate() + i);
        dates.push(`${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}-${String(curr.getDate()).padStart(2, '0')}`);
    }
    return dates;
}
