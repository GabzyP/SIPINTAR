// ========================================
// SIAP — Calendar Grid Component
// ========================================

import { getAgendasForDate, getExecutiveAgendasForDate, getExecutive, executives, formatDate } from '../data.js';

export class CalendarGrid {
    constructor(container, options = {}) {
        this.container = container;
        this.currentDate = options.date || new Date();
        this.view = options.view || 'month';
        this.selectedDate = options.selectedDate || null;
        this.onDateClick = options.onDateClick || (() => {});
        this.onEventClick = options.onEventClick || (() => {});
    }

    setView(view) {
        this.view = view;
        this.render();
    }

    setDate(date) {
        this.currentDate = new Date(date);
        this.render();
    }

    navigateMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.render();
    }

    goToToday() {
        this.currentDate = new Date();
        this.render();
    }

    getTitle() {
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        if (this.view === 'month') {
            return `${months[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        } else if (this.view === 'week') {
            return `Minggu ${this._getWeekNumber()}, ${months[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        } else if (this.view === 'day') {
            return formatDate(this._dateStr(this.currentDate));
        }
        return `${months[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
    }

    _getWeekNumber() {
        const d = new Date(this.currentDate);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
        const week1 = new Date(d.getFullYear(), 0, 4);
        return 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
    }

    _dateStr(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    _isToday(d) {
        const today = new Date();
        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
    }

    render() {
        switch (this.view) {
            case 'month': this._renderMonth(); break;
            case 'week': this._renderWeek(); break;
            case 'day': this._renderDay(); break;
            case 'agenda': this._renderAgendaList(); break;
        }
    }

    _renderMonth() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = (firstDay.getDay() + 6) % 7; // Monday=0
        const daysInMonth = lastDay.getDate();

        const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
        let html = '<div class="cal-grid">';
        
        // Header
        dayNames.forEach((d, i) => {
            html += `<div class="cal-header-cell">${d}</div>`;
        });

        // Previous month days
        const prevMonth = new Date(year, month, 0);
        for (let i = startDay - 1; i >= 0; i--) {
            const day = prevMonth.getDate() - i;
            const d = new Date(year, month - 1, day);
            const dateStr = this._dateStr(d);
            html += `<div class="cal-cell other-month" data-date="${dateStr}"><div class="cal-day">${day}</div></div>`;
        }

        // Current month days
        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(year, month, day);
            const dateStr = this._dateStr(d);
            const isToday = this._isToday(d);
            const isWeekend = d.getDay() === 0 || d.getDay() === 6;
            const isSelected = this.selectedDate === dateStr;
            
            let classes = 'cal-cell';
            if (isToday) classes += ' today';
            if (isWeekend && !isToday) classes += ' weekend';
            if (isSelected) classes += ' selected';

            const execAgendas = getExecutiveAgendasForDate(dateStr);
            const totalCount = Object.values(execAgendas).flat().length;

            html += `<div class="${classes}" data-date="${dateStr}">`;
            html += `<div class="cal-day">${day}</div>`;
            
            if (totalCount > 0) {
                html += '<div class="cal-events-container" style="display:flex;flex-direction:column;gap:2px;margin-top:2px;">';
                let knownCount = 0;
                for (const exec of executives) {
                    const count = (execAgendas[exec.id] || []).length;
                    if (count > 0) {
                        knownCount += count;
                        const color = exec.color || '#6B7280';
                        html += `<div class="cal-week-event" style="background:${color}15;color:${color};border-left:2px solid ${color}" title="${exec.short} (${count})">
                            ${exec.short} (${count})
                        </div>`;
                    }
                }
                const unknownCount = totalCount - knownCount;
                if (unknownCount > 0) {
                    const color = '#6B7280';
                    html += `<div class="cal-week-event" style="background:${color}15;color:${color};border-left:2px solid ${color}" title="Lainnya (${unknownCount})">
                        Lainnya (${unknownCount})
                    </div>`;
                }
                html += '</div>';
            }
            html += '</div>';
        }

        // Next month days
        const totalCells = startDay + daysInMonth;
        const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let day = 1; day <= remaining; day++) {
            const d = new Date(year, month + 1, day);
            const dateStr = this._dateStr(d);
            html += `<div class="cal-cell other-month" data-date="${dateStr}"><div class="cal-day">${day}</div></div>`;
        }

        html += '</div>';
        this.container.innerHTML = html;

        // Bind events
        this.container.querySelectorAll('.cal-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                const date = cell.dataset.date;
                this.selectedDate = date;
                this.container.querySelectorAll('.cal-cell.selected').forEach(c => c.classList.remove('selected'));
                cell.classList.add('selected');
                this.onDateClick(date);
            });
        });
    }

    _renderWeek() {
        const d = new Date(this.currentDate);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d);
        monday.setDate(diff);

        const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const timeBlocks = [];
        for (let h = 0; h <= 23; h += 3) {
            const startStr = String(h).padStart(2, '0');
            const endStr = String(h+2).padStart(2, '0');
            timeBlocks.push({ label: `${startStr}:00`, startHour: h, endHour: h + 2 });
        }

        // Get week dates
        const weekDates = [];
        for (let i = 0; i < 7; i++) {
            const curr = new Date(monday);
            curr.setDate(monday.getDate() + i);
            weekDates.push(curr);
        }

        let html = '<div class="cal-week-grid">';
        
        // Header row
        html += '<div class="cal-header-cell" style="border-right:1px solid var(--color-border)"></div>';
        weekDates.forEach((wd, i) => {
            const isToday = this._isToday(wd);
            html += `<div class="cal-header-cell" style="${isToday ? 'color:var(--color-primary);font-weight:700' : ''}">
                ${dayNames[i]}<br><span style="font-size:14px;font-weight:${isToday ? '700' : '500'}">${wd.getDate()}</span>
                <span style="font-size:10px;opacity:0.7">${months[wd.getMonth()]}</span>
            </div>`;
        });

        // Time rows
        timeBlocks.forEach(block => {
            html += `<div class="cal-week-time">${block.label}</div>`;
            weekDates.forEach(wd => {
                const dateStr = this._dateStr(wd);
                const dayAgendas = getAgendasForDate(dateStr).filter(a => {
                    const h = parseInt(a.timeStart.split(':')[0], 10);
                    return h >= block.startHour && h <= block.endHour;
                });
                html += `<div class="cal-week-cell" data-date="${dateStr}">`;
                dayAgendas.forEach(a => {
                    const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
                    const firstExec = execs.length > 0 ? execs[0] : null;
                    const color = firstExec ? firstExec.color : '#6B7280';
                    html += `<div class="cal-week-event" style="background:${color}15;color:${color};border-left:2px solid ${color}" data-id="${a.id}">${a.timeStart} - ${a.title}</div>`;
                });
                html += '</div>';
            });
        });

        html += '</div>';
        this.container.innerHTML = html;

        // Bind events
        this.container.querySelectorAll('.cal-week-event').forEach(ev => {
            ev.addEventListener('click', (e) => {
                e.stopPropagation();
                this.onEventClick(parseInt(ev.dataset.id));
            });
        });
        this.container.querySelectorAll('.cal-week-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                const date = cell.dataset.date;
                this.selectedDate = date;
                this.onDateClick(date);
            });
        });
    }

    _renderDay() {
        const dateStr = this._dateStr(this.currentDate);
        const hours = [];
        for (let h = 0; h <= 23; h++) {
            hours.push(`${String(h).padStart(2, '0')}:00`);
        }

        let html = '<div class="cal-day-grid">';
        hours.forEach(hour => {
            const hourNum = hour.substring(0, 2);
            const dayAgendas = getAgendasForDate(dateStr).filter(a => a.timeStart.startsWith(hourNum));

            html += `<div class="cal-day-row">`;
            html += `<div class="cal-day-time">${hour}</div>`;
            html += `<div class="cal-day-events">`;
            
            if (dayAgendas.length > 0) {
                dayAgendas.forEach(a => {
                    const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
                    const firstExec = execs.length > 0 ? execs[0] : null;
                    const color = firstExec ? firstExec.color : '#6B7280';
                    const statusColors = { 'scheduled': '#3B82F6', 'in-progress': '#F59E0B', 'completed': '#10B981', 'cancelled': '#EF4444' };
                    html += `<div class="cal-day-event" style="background:${color}10;border-left:3px solid ${color}" data-id="${a.id}">
                        <span class="status-dot" style="background:${statusColors[a.status] || '#6B7280'}"></span>
                        <span style="font-weight:600">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</span>
                        ${execs.map(exec => `<span class="badge" style="background:${exec.color}15;color:${exec.color};padding:1px 6px;font-size:10px;margin-right:4px">${exec.short}</span>`).join('')}
                        <span>${a.title}</span>
                    </div>`;
                });
            }

            html += '</div></div>';
        });
        html += '</div>';
        this.container.innerHTML = html;

        this.container.querySelectorAll('.cal-day-event').forEach(ev => {
            ev.addEventListener('click', () => {
                this.onEventClick(parseInt(ev.dataset.id));
            });
        });
    }

    _renderAgendaList() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        let html = '<div class="animate-fade-in">';
        let hasAgendas = false;

        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(year, month, day);
            const dateStr = this._dateStr(d);
            const dayAgendas = getAgendasForDate(dateStr);
            
            if (dayAgendas.length === 0) continue;
            hasAgendas = true;
            const isToday = this._isToday(d);

            html += `<div class="mb-4">
                <div class="flex items-center gap-2 mb-2" style="padding:8px 0">
                    <div style="font-size:13px;font-weight:700;color:${isToday ? 'var(--color-primary)' : 'var(--color-text-primary)'}">
                        ${formatDate(dateStr)}
                    </div>
                    ${isToday ? '<span class="badge badge-primary">Hari Ini</span>' : ''}
                    <span class="badge badge-gray">${dayAgendas.length} agenda</span>
                </div>`;
            
            html += '<div class="siap-table-wrapper"><table class="siap-table"><thead><tr>';
            html += '<th>Waktu</th><th>Pimpinan</th><th>Pengundang</th><th>Agenda</th><th>Lokasi</th>';
            html += '</tr></thead><tbody>';

            dayAgendas.forEach(a => {
                const execs = (a.executiveIds || []).map(id => getExecutive(id)).filter(Boolean);
                const statusMap = { 'scheduled': ['Terjadwal', 'blue'], 'in-progress': ['Berlangsung', 'orange'], 'completed': ['Selesai', 'green'], 'cancelled': ['Dibatalkan', 'red'] };
                const [statusLabel, statusColor] = statusMap[a.status] || ['—', 'gray'];
                const cat = (a.categoryId || '').charAt(0).toUpperCase() + (a.categoryId || '').slice(1);

                html += `<tr class="clickable" data-id="${a.id}">
                    <td style="font-weight:600;white-space:nowrap">${a.timeStart}${a.timeEnd ? ' - ' + a.timeEnd : ''}</td>
                    <td>${execs.length > 0 ? '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">' + execs.map(exec => `<span class="badge" style="background:${exec.color}15;color:${exec.color};">${exec.short}</span>`).join('') + '</div>' : '-'}</td>
                    <td style="font-size:12px">${a.institution || '-'}</td>
                    <td style="font-weight:500">${a.title}</td>
                    <td style="font-size:12px;color:var(--color-text-secondary)">${a.location}</td>
                </tr>`;
            });

            html += '</tbody></table></div></div>';
        }

        if (!hasAgendas) {
            html += `<div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                <h3>Tidak ada agenda</h3>
                <p>Belum ada agenda yang terdaftar untuk bulan ini.</p>
            </div>`;
        }

        html += '</div>';
        this.container.innerHTML = html;

        this.container.querySelectorAll('tr.clickable').forEach(row => {
            row.addEventListener('click', () => {
                this.onEventClick(parseInt(row.dataset.id));
            });
        });
    }
}
