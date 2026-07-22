# AGENTS.md - KADPIM Project Rules & Guidelines

Dokumen ini berisi instruksi khusus, aturan pengembangan, serta peringatan dari pengguna yang **WAJIB** dibaca dan dipatuhi oleh AI Assistant setiap kali menjalankan tugas pada repositori **KADPIM** (Kalender Agenda Pimpinan).

---

## 📌 Peringatan & Aturan Utama dari Pengguna (User Instructions)

1. **Nama Aplikasi**: Gunakan selalu nama **KADPIM** (bukan SIAP / SIAP ADPIM).
2. **Database Integrity**: Jangan mengubah skema database / membuat migration baru tanpa persetujuan eksplisit dari pengguna.
3. **Format Waktu & Tanggal**:
   - Waktu wajib dalam format `HH:mm` (tanpa detik `:00`).
   - Tanggal menggunakan Bahasa Indonesia (contoh: `21 Juli 2026`).
4. **Keamanan & Ketersediaan**:
   - Pastikan kode aman dari error/breakage pada penambahan notifikasi.
   - Gunakan *try-catch error handling* pada pengiriman email & WhatsApp agar kegagalan notifikasi tidak membatalkan penyimpanan acara.
5. **Update Info Database**:
   - Saat terjadi penambahan fitur atau perubahan pada database (seperti penambahan user/pegawai baru), lakukan migrasi pada database menggunakan `php artisan migrate`. beri tahu juga pengguna agar bisa mengudpate website infinityfree dengan aman

---

## 📝 Catatan Tambahan Pengguna
*(Anda dapat menuliskan aturan baru atau peringatan khusus di bagian ini kapan saja).*

- 
