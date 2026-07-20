// ========================================
// SIAP — Dashboard Page
// ========================================

import { currentUser, agendas, executives, activityLog, dispositions, getAgendasForDate, getExecutive, getCategory, getTodayStr, formatDate, formatDateShort, renderAvatar } from '../data.js';

export function render() {
    const today = getTodayStr();
    const todayAgendas = getAgendasForDate(today);

    // This week count
    const d = new Date();
    const startOfWeek = new Date(d);
    startOfWeek.setDate(d.getDate() - d.getDay() + 1);
    let weekCount = 0;
    for (let i = 0; i < 7; i++) {
        const wd = new Date(startOfWeek);
        wd.setDate(startOfWeek.getDate() + i);
        const ds = `${wd.getFullYear()}-${String(wd.getMonth() + 1).padStart(2, '0')}-${String(wd.getDate()).padStart(2, '0')}`;
        weekCount += getAgendasForDate(ds).length;
    }

    // Pending dispositions
    const pendingDisp = dispositions.filter(d => d.status === 'pending').length;

    // Conflicts
    let conflictCount = 0;
    const checked = new Set();
    agendas.forEach(a1 => {
        if (a1.status === 'cancelled') return;
        agendas.forEach(a2 => {
            const intersection = a1.executiveIds && a2.executiveIds ? a1.executiveIds.filter(id => a2.executiveIds.includes(id)) : [];
            if (a1.id !== a2.id && intersection.length > 0 && a1.date === a2.date && a2.status !== 'cancelled') {
                if (!checked.has(a1.id + '-' + a2.id) && a1.timeStart < a2.timeEnd && a1.timeEnd > a2.timeStart) {
                    conflictCount++;
                    checked.add(a1.id + '-' + a2.id);
                    checked.add(a2.id + '-' + a1.id);
                }
            }
        });
    });

    const hour = new Date().getHours();
    let greeting = 'Pagi';
    if (hour >= 11 && hour < 15) greeting = 'Siang';
    else if (hour >= 15 && hour < 18) greeting = 'Sore';
    else if (hour >= 18 || hour < 4) greeting = 'Malam';

    const userName = currentUser && currentUser.name ? currentUser.name : 'Admin';

    return `
    <div class="animate-fade-in">
        <!-- Welcome Card -->
        <div class="welcome-card" style="padding: 48px 40px; display: flex; flex-direction: column; justify-content: center;">
            <h2 style="font-size: 32px; font-weight: 700; margin-bottom: 12px; line-height: 1.2;">Selamat ${greeting}, ${userName} 👋</h2>
            <p style="font-size: 16px; opacity: 0.9; margin: 0;">${formatDate(today)}</p>
        </div>

        <!-- Main Content Grid -->
        <div class="dashboard-grid">
            <!-- Left: Chart + Activity -->
            <div style="display:flex; flex-direction:column; height:100%;">
                <!-- Image Slider -->
                <div class="siap-card" style="flex:1; padding: 0; overflow: hidden; position: relative; min-height: 400px; border-radius: var(--radius-xl);">
                    <div id="dashboard-slider" style="width: 100%; height: 100%; position: absolute; top: 0; left: 0;">
                        <img src="/images/1.jpg" class="slider-img" style="width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0; opacity: 1; transition: opacity 0.8s ease-in-out;">
                        <img src="/images/2.jpg" class="slider-img" style="width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0; opacity: 0; transition: opacity 0.8s ease-in-out;">
                        <img src="/images/3.jpg" class="slider-img" style="width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0; opacity: 0; transition: opacity 0.8s ease-in-out;">
                        <img src="/images/4.jpg" class="slider-img" style="width: 100%; height: 100%; object-fit: cover; position: absolute; top: 0; left: 0; opacity: 0; transition: opacity 0.8s ease-in-out;">
                    </div>
                </div>
            </div>

            <!-- Right: Today's Timeline + Upcoming -->
            <div style="display:flex; flex-direction:column; height:100%;">
                <!-- Today's Timeline -->
                <div class="siap-card mb-4">
                    <div class="siap-card-header">
                        <div class="siap-card-title">Timeline Hari Ini</div>
                        <span class="badge badge-primary">${todayAgendas.length} acara</span>
                    </div>
                    <div class="timeline" style="max-height: 400px; overflow-y: auto; padding-right: 8px;">
                        ${todayAgendas.length > 0 ? todayAgendas.map(a => {
        const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
        const firstExec = execs.length > 0 ? execs[0] : null;
        const statusColors = { 'scheduled': 'var(--color-accent-blue)', 'in-progress': 'var(--color-accent-orange)', 'completed': 'var(--color-accent-green)', 'cancelled': 'var(--color-accent-red)' };
        return `
                            <div class="timeline-item" style="cursor:pointer" data-agenda-id="${a.id}">
                                <div class="timeline-dot" style="background:${firstExec ? firstExec.color : '#cbd5e1'}"></div>
                                <div class="timeline-time">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</div>
                                <div class="timeline-content" style="white-space:normal;word-break:break-word;line-height:1.4">${a.title}</div>
                                <div class="timeline-desc">
                                    ${execs.map(e => `<span class="badge" style="background:${e.color}15;color:${e.color};padding:1px 6px;font-size:10px;margin-right:4px">${e.short}</span>`).join('')}
                                    <span style="margin-left:4px;font-size:11px">${a.location}</span>
                                </div>
                            </div>`;
    }).join('') : '<div style="text-align:center;color:var(--color-text-tertiary);padding:20px;font-size:13px">Tidak ada acara hari ini</div>'}
                    </div>
                </div>



            </div>
        </div>
    </div>`;
}

let sliderInterval = null;

export function init() {
    // Bind timeline clicks
    document.querySelectorAll('[data-agenda-id]').forEach(el => {
        el.addEventListener('click', () => {
            const id = parseInt(el.dataset.agendaId);
            if (window.SIAP?.openDrawer) window.SIAP.openDrawer(id);
        });
    });

    // Bind summary card navigation
    document.querySelectorAll('[data-navigate]').forEach(el => {
        el.addEventListener('click', () => {
            const page = el.dataset.navigate;
            if (window.SIAP?.navigate) window.SIAP.navigate(page);
        });
    });

    // Slider Logic
    if (sliderInterval) clearInterval(sliderInterval);
    const sliderImages = document.querySelectorAll('#dashboard-slider .slider-img');
    if (sliderImages.length > 0) {
        let currentSlide = 0;
        sliderInterval = setInterval(() => {
            sliderImages[currentSlide].style.opacity = '0';
            currentSlide = (currentSlide + 1) % sliderImages.length;
            sliderImages[currentSlide].style.opacity = '1';
        }, 2000);
    }
}
