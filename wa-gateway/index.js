import express from 'express';
import cors from 'cors';
import qrcodeTerminal from 'qrcode-terminal';
import QRCode from 'qrcode';
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } from '@whiskeysockets/baileys';
import pino from 'pino';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let sock = null;
let isConnected = false;
let qrCodeDataUrl = null;
let rawQrCode = null;
let isConnecting = false;

function resetAuthFolder() {
    const authPath = path.join(__dirname, 'auth_info_baileys');
    try {
        if (fs.existsSync(authPath)) {
            fs.rmSync(authPath, { recursive: true, force: true });
            console.log('🗑️ Folder sesi lama (auth_info_baileys) berhasil dibersihkan.');
        }
    } catch (err) {
        console.error('Gagal menghapus folder auth_info_baileys:', err);
    }
}

async function connectToWhatsApp() {
    if (isConnecting) return;
    isConnecting = true;

    const authPath = path.join(__dirname, 'auth_info_baileys');
    const { state, saveCreds } = await useMultiFileAuthState(authPath);
    const { version, isLatest } = await fetchLatestBaileysVersion();

    console.log(`📱 Menggunakan versi WhatsApp Web v${version.join('.')}, isLatest: ${isLatest}`);

    sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: Browsers.ubuntu('Chrome'),
        syncFullHistory: false,
        generateHighQualityLinkPreview: false
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            rawQrCode = qr;
            try {
                qrCodeDataUrl = await QRCode.toDataURL(qr);
            } catch (err) {
                console.error('Failed to generate QR Data URL:', err);
            }
            console.log('\n========================================');
            console.log('  SCAN QR CODE UNTUK SIAP WA GATEWAY');
            console.log('========================================\n');
            qrcodeTerminal.generate(qr, { small: true });
        }

        if (connection === 'close') {
            isConnected = false;
            qrCodeDataUrl = null;
            rawQrCode = null;
            isConnecting = false;
            const statusCode = (lastDisconnect?.error)?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            console.log('📱 Connection closed. Reason code:', statusCode, 'Reconnecting:', shouldReconnect);
            
            if (statusCode === DisconnectReason.loggedOut || statusCode === 401) {
                console.log('⚠️ Sesi logged out / expired. Membersihkan kredensial...');
                resetAuthFolder();
                setTimeout(connectToWhatsApp, 2000);
            } else if (shouldReconnect) {
                setTimeout(connectToWhatsApp, 3000);
            }
        } else if (connection === 'open') {
            isConnected = true;
            qrCodeDataUrl = null;
            rawQrCode = null;
            isConnecting = false;
            console.log('✅ WhatsApp Connected & Ready!');
        }
    });
}

connectToWhatsApp();

// API JSON Status Endpoint
app.get('/api/status', (req, res) => {
    res.json({
        status: isConnected ? 'online' : (qrCodeDataUrl ? 'qr_ready' : 'connecting'),
        connected: isConnected,
        qrAvailable: Boolean(qrCodeDataUrl),
        qrDataUrl: qrCodeDataUrl
    });
});

// API Reset Session Endpoint
app.post('/api/reset', async (req, res) => {
    try {
        if (sock) {
            try { sock.end(); } catch (e) {}
            sock = null;
        }
        isConnected = false;
        qrCodeDataUrl = null;
        rawQrCode = null;
        isConnecting = false;
        
        resetAuthFolder();
        
        setTimeout(() => {
            connectToWhatsApp();
        }, 1000);

        return res.json({ success: true, message: 'Sesi di-reset. Menggenerasi QR Code baru...' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// Web Dashboard & QR Scanner
app.get('/', (req, res) => {
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
        return res.json({
            status: isConnected ? 'online' : (qrCodeDataUrl ? 'qr_ready' : 'connecting'),
            connected: isConnected,
            qrAvailable: Boolean(qrCodeDataUrl)
        });
    }

    const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SIAP WA Gateway - Scanner Dashboard</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Inter', sans-serif; background: #0f172a; color: #f8fafc; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
            .container { background: #1e293b; border: 1px solid #334155; border-radius: 16px; width: 100%; max-width: 480px; padding: 32px; text-align: center; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); }
            .badge { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
            .badge.connecting { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
            .badge.qr_ready { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); }
            .badge.online { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
            .pulse { width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: pulse 1.5s infinite; }
            @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(1.2); } }
            h1 { font-size: 20px; font-weight: 700; margin-bottom: 6px; }
            p { font-size: 13px; color: #94a3b8; margin-bottom: 24px; line-height: 1.5; }
            .qr-box { background: #ffffff; padding: 16px; border-radius: 12px; display: inline-block; margin: 0 auto 20px auto; min-width: 256px; min-height: 256px; display: flex; align-items: center; justify-content: center; }
            .qr-box img { width: 240px; height: 240px; display: block; }
            .spinner { width: 36px; height: 36px; border: 4px solid #e2e8f0; border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; }
            @keyframes spin { to { transform: rotate(360deg); } }
            .success-icon { font-size: 56px; margin-bottom: 12px; }
            .btn-reset { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); padding: 8px 16px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s; margin-top: 12px; }
            .btn-reset:hover { background: rgba(239, 68, 68, 0.25); color: #ef4444; }
            .footer-info { margin-top: 24px; padding-top: 16px; border-top: 1px solid #334155; font-size: 12px; color: #64748b; }
        </style>
    </head>
    <body>
        <div class="container">
            <div id="status-badge" class="badge connecting">
                <span class="pulse"></span>
                <span id="status-text">Menghubungkan ke WhatsApp...</span>
            </div>

            <h1>SIPINTAR ADPIM WA Gateway</h1>
            <p id="sub-text">Silakan scan QR code di bawah menggunakan aplikasi WhatsApp Anda.</p>

            <div id="content-area">
                <div class="qr-box">
                    <div class="spinner" id="loading-spinner"></div>
                </div>
            </div>

            <button class="btn-reset" onclick="resetSession()">🔄 Reset Sesi / Scan Ulang QR</button>

            <div class="footer-info">
                SIPINTAR ADPIM — WhatsApp Notification Service
            </div>
        </div>

        <script>
            async function checkStatus() {
                try {
                    const res = await fetch('/api/status');
                    const data = await res.json();
                    const badge = document.getElementById('status-badge');
                    const text = document.getElementById('status-text');
                    const subText = document.getElementById('sub-text');
                    const content = document.getElementById('content-area');

                    if (data.connected) {
                        badge.className = 'badge online';
                        text.innerText = 'Terhubung & Aktif';
                        subText.innerText = 'WhatsApp Gateway siap mengirimkan notifikasi mention.';
                        content.innerHTML = \`
                            <div style="padding: 20px 0;">
                                <div class="success-icon">✅</div>
                                <h2 style="font-size: 16px; color: #34d399; font-weight: 600;">WhatsApp Connected</h2>
                                <p style="font-size: 12px; color: #94a3b8; margin-top: 4px;">Sistem dapat menerima pengiriman pesan otomatis.</p>
                            </div>
                        \`;
                    } else if (data.qrAvailable && data.qrDataUrl) {
                        badge.className = 'badge qr_ready';
                        text.innerText = 'Scan QR Code';
                        subText.innerText = 'Buka WhatsApp -> Perangkat Tertaut -> Tautkan Perangkat.';
                        content.innerHTML = \`
                            <div class="qr-box">
                                <img src="\${data.qrDataUrl}" alt="QR Code WhatsApp">
                            </div>
                        \`;
                    } else {
                        badge.className = 'badge connecting';
                        text.innerText = 'Memuat QR Code...';
                        subText.innerText = 'Jika QR code belum muncul, silakan klik tombol "Reset Sesi" di bawah.';
                        content.innerHTML = \`
                            <div class="qr-box">
                                <div class="spinner"></div>
                            </div>
                        \`;
                    }
                } catch (e) {
                    console.error(e);
                }
            }

            async function resetSession() {
                if (confirm('Apakah Anda yakin ingin mereset sesi WhatsApp dan menggenerasi QR Code baru?')) {
                    const btn = document.querySelector('.btn-reset');
                    btn.innerText = 'Mereset Sesi...';
                    btn.disabled = true;
                    try {
                        await fetch('/api/reset', { method: 'POST' });
                        setTimeout(() => {
                            btn.innerText = '🔄 Reset Sesi / Scan Ulang QR';
                            btn.disabled = false;
                            checkStatus();
                        }, 2000);
                    } catch (err) {
                        alert('Gagal mereset sesi');
                        btn.innerText = '🔄 Reset Sesi / Scan Ulang QR';
                        btn.disabled = false;
                    }
                }
            }

            checkStatus();
            setInterval(checkStatus, 2500);
        </script>
    </body>
    </html>
    `;

    res.send(html);
});

app.post('/send-message', async (req, res) => {
    try {
        const { number, message } = req.body;

        if (!number || !message) {
            return res.status(400).json({ success: false, message: 'Parameter "number" dan "message" wajib diisi' });
        }

        if (!isConnected || !sock) {
            return res.status(503).json({ success: false, message: 'WhatsApp Gateway belum terhubung/belum scan QR' });
        }

        let cleanNumber = String(number).replace(/[^0-9]/g, '');
        if (cleanNumber.startsWith('0')) {
            cleanNumber = '62' + cleanNumber.substring(1);
        } else if (cleanNumber.startsWith('8')) {
            cleanNumber = '62' + cleanNumber;
        }

        const jid = `${cleanNumber}@s.whatsapp.net`;

        await sock.sendMessage(jid, { text: message });

        return res.json({
            success: true,
            message: `Pesan WhatsApp berhasil dikirim ke ${cleanNumber}`
        });
    } catch (err) {
        console.error('Error sending WA message:', err);
        return res.status(500).json({
            success: false,
            message: 'Gagal mengirim pesan WhatsApp',
            error: err.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`\n==============================================`);
    console.log(`🚀 SIAP WA Gateway Running on http://127.0.0.1:${PORT}`);
    console.log(`==============================================\n`);
});
