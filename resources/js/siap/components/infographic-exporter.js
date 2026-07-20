// =========================================================================
// SIAP — Infographic Canvas Exporter for Cenderamata & Penghargaan
// =========================================================================

import { showToast } from './notifications.js';

/**
 * Loads a font into the document so Canvas can use it.
 * Returns a Promise that resolves when the font is ready.
 */
async function ensureFontLoaded(name, url) {
    if (!document.fonts) return; // Older browsers
    const already = [...document.fonts].find(f => f.family === name);
    if (already && already.status === 'loaded') return;
    try {
        const font = new FontFace(name, `url(${url})`);
        await font.load();
        document.fonts.add(font);
    } catch (e) {
        console.warn(`Could not load font "${name}":`, e);
    }
}

/**
 * Loads an Image from src and returns a Promise<HTMLImageElement>.
 */
function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Image load failed: ' + src));
        img.src = src;
    });
}

/**
 * Generates and downloads a high-resolution infographic PNG
 * for a cenderamata or penghargaan item.
 *
 * @param {Object} item     The item object (cenderamata/penghargaan)
 * @param {string} category 'Cenderamata' or 'Penghargaan'
 */
export async function exportInfographic(item, category) {
    showToast('Sedang membuat gambar infografis...', 'info');

    // ── Preload resources in parallel ──────────────────────────────────────
    // Load Montserrat from Google Fonts for the italic info text
    await ensureFontLoaded(
        'Montserrat',
        'https://fonts.gstatic.com/s/montserrat/v26/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2'
    );

    let headerLogo, footerLogo, mainImg;
    try {
        [headerLogo, footerLogo] = await Promise.all([
            loadImage('/images/logo-header-infografis.png'),
            loadImage('/images/logo-footer-infografis.png'),
        ]);
    } catch (e) {
        console.warn('Logo load issue:', e);
        // Continue even if logos fail; they just won't render
    }

    const placeholderSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="640" viewBox="0 0 800 640"><rect fill="%23f1f5f9" width="800" height="640"/><text fill="%2394a3b8" font-family="sans-serif" font-size="28" font-weight="bold" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">Foto ${category}</text></svg>`;
    try {
        mainImg = await loadImage(item.foto || placeholderSvg);
    } catch {
        try { mainImg = await loadImage(placeholderSvg); } catch { /* ignore */ }
    }

    // ── Canvas setup ───────────────────────────────────────────────────────
    const W = 1080, H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // ── 1. Background ──────────────────────────────────────────────────────
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0,   '#f8fafc');
    bgGrad.addColorStop(0.5, '#ffffff');
    bgGrad.addColorStop(1,   '#eef2f8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle silk wave overlays
    ctx.save();
    ctx.fillStyle = 'rgba(203, 213, 225, 0.09)';
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.bezierCurveTo(360, 80, 720, 480, W, 330);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.bezierCurveTo(400, 230, 680, 600, W, 460);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(226, 232, 240, 0.13)';
    ctx.beginPath();
    ctx.moveTo(0, 580);
    ctx.bezierCurveTo(300, 430, 780, 760, W, 630);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.restore();

    // ── 2. Header logo image ───────────────────────────────────────────────
    const headerAreaH = 170; // reserved height for header
    if (headerLogo) {
        // Fit logo proportionally into header area with some padding
        const logoMaxW = W - 120; // left+right margin
        const logoMaxH = headerAreaH - 24;
        const logoRatio = headerLogo.width / headerLogo.height;
        let logoW = Math.min(logoMaxW, headerLogo.width);
        let logoH = logoW / logoRatio;
        if (logoH > logoMaxH) { logoH = logoMaxH; logoW = logoH * logoRatio; }
        const logoX = (W - logoW) / 2;
        const logoY = 20;
        ctx.drawImage(headerLogo, logoX, logoY, logoW, logoH);
    } else {
        // Fallback pill if logo missing
        const pillW = 760, pillH = 68, pillR = 34;
        const pillX = (W - pillW) / 2, pillY = 50;
        ctx.save();
        ctx.fillStyle = '#204374';
        ctx.beginPath(); ctx.roundRect(pillX, pillY, pillW, pillH, pillR); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 13px Arial, sans-serif';
        ctx.fillText('KOLABORASI SUMUT BERKAH   |   ADPIM SUMUT   |   BerAKHLAK', W / 2, pillY + pillH / 2);
        ctx.restore();
    }

    // ── 3. Title — Times New Roman Bold ────────────────────────────────────
    const titleText = (item.nama || '').toUpperCase();
    const titleFont  = '\'Times New Roman\', Georgia, serif';
    ctx.save();
    ctx.fillStyle    = '#1b3c66';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'top';
    ctx.font         = `bold 40px ${titleFont}`;

    // Word-wrap
    const wrapWidth = 920;
    const words     = titleText.split(' ');
    const lines     = [];
    let currentLine = '';
    for (let n = 0; n < words.length; n++) {
        const testLine = currentLine + words[n] + ' ';
        if (ctx.measureText(testLine).width > wrapWidth && n > 0) {
            lines.push(currentLine.trim());
            currentLine = words[n] + ' ';
        } else {
            currentLine = testLine;
        }
    }
    lines.push(currentLine.trim());

    const titleStartY    = headerAreaH + 24;
    const titleLineH     = 52;
    lines.forEach((line, i) => {
        ctx.fillText(line, W / 2, titleStartY + i * titleLineH);
    });
    ctx.restore();

    // ── 4. Main photo frame ────────────────────────────────────────────────
    const titleBlockH = lines.length * titleLineH;
    const frameY = titleStartY + titleBlockH + 24;
    const frameW = 860, frameH = 650, frameR = 22;
    const frameX = (W - frameW) / 2;

    ctx.save();
    // Drop shadow
    ctx.shadowColor = 'rgba(15,23,42,0.18)';
    ctx.shadowBlur  = 28;
    ctx.shadowOffsetY = 14;
    // Blue frame stroke
    ctx.lineWidth    = 12;
    ctx.strokeStyle  = '#5a95d7';
    ctx.beginPath(); ctx.roundRect(frameX, frameY, frameW, frameH, frameR); ctx.stroke();

    // Clip image inside frame
    ctx.beginPath(); ctx.roundRect(frameX + 6, frameY + 6, frameW - 12, frameH - 12, frameR - 6); ctx.clip();
    ctx.shadowColor = 'transparent';

    if (mainImg) {
        const ir = mainImg.width / mainImg.height;
        const fr = (frameW - 12) / (frameH - 12);
        let dw, dh, dx, dy;
        if (ir > fr) {
            dh = frameH - 12; dw = dh * ir;
            dx = (frameX + 6) - (dw - (frameW - 12)) / 2; dy = frameY + 6;
        } else {
            dw = frameW - 12; dh = dw / ir;
            dx = frameX + 6; dy = (frameY + 6) - (dh - (frameH - 12)) / 2;
        }
        ctx.drawImage(mainImg, dx, dy, dw, dh);
    }
    ctx.restore();

    // ── 5. Info text — Montserrat Medium Italic ────────────────────────────
    const infoY = frameY + frameH + 36;
    ctx.save();
    ctx.fillStyle    = '#4f7396';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'top';

    // Asal / lokasi
    ctx.font = `500 italic 26px Montserrat, 'Trebuchet MS', sans-serif`;
    const locText = (item.asal || 'Biro Adpim Setdaprovsu').toUpperCase();
    ctx.fillText(locText, W / 2, infoY);

    // Tanggal
    ctx.font = `500 italic 22px Montserrat, 'Trebuchet MS', sans-serif`;
    const dateText = item.tanggal_diterima ? formatIndoDate(item.tanggal_diterima) : 'Juli 2026';
    ctx.fillText(dateText, W / 2, infoY + 36);
    ctx.restore();

    // ── 6. Footer logo image ───────────────────────────────────────────────
    const footAreaTop = H - 180;
    if (footerLogo) {
        const fMaxW = W - 120;
        const fMaxH = 150;
        const fRatio = footerLogo.width / footerLogo.height;
        let fW = Math.min(fMaxW, footerLogo.width);
        let fH = fW / fRatio;
        if (fH > fMaxH) { fH = fMaxH; fW = fH * fRatio; }
        const fX = (W - fW) / 2;
        const fY = footAreaTop + (fMaxH - fH) / 2;
        ctx.drawImage(footerLogo, fX, fY, fW, fH);
    } else {
        // Fallback footer bar
        const bW = 880, bH = 50, bR = 10;
        const bX = (W - bW) / 2, bY = H - 90;
        ctx.save();
        ctx.fillStyle = '#365885';
        ctx.beginPath(); ctx.roundRect(bX, bY, bW, bH, bR); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 italic 14px Montserrat, Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('biroadpim.sumutprov.go.id   |   @adpimsumut   |   Adpim Sumut', W / 2, bY + bH / 2);
        ctx.restore();
    }

    // ── 7. Download ────────────────────────────────────────────────────────
    try {
        const dataUrl = canvas.toDataURL('image/png');
        const link    = document.createElement('a');
        link.download = `infografis_${category.toLowerCase()}_${(item.nama || 'item').toLowerCase().replace(/\s+/g, '_')}.png`;
        link.href     = dataUrl;
        link.click();
        showToast('Infografis berhasil diunduh!', 'success');
    } catch (e) {
        console.error('Canvas toDataURL error:', e);
        showToast('Gagal mengunduh infografis (periksa CORS foto).', 'error');
    }
}

// ── Date formatter ─────────────────────────────────────────────────────────
function formatIndoDate(dateStr) {
    const days   = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    const d      = new Date(dateStr + 'T00:00:00');
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
