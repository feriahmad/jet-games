# Jet Games — Portal Game Interaktif TV + HP

Portal koleksi game interaktif berbasis web untuk **Layar TV + HP sebagai Controller & Gyroscope** (terhubung lewat QR Code + Cloudflare Durable Objects WebSocket Relay).

## File Utama

- **`index.html`** — **Portal Game TV** (menu pilih game dengan dukungan navigasi remote/keyboard `← → Enter`).
- **`gerak-kilat.html`** & **`gerak-ctrl.html`** — **GERAK KILAT!** (Party Game Minigame Cepat gaya *WarioWare*, 1–6 pemain):
  - 7 microgame gyroscope & akselerometer: **Kocok Soda**, **Patung Batu (Jangan Gerak)**, **Jaga Nampan**, **Balik HP**, **Roket ke Langit**, **Miring Kiri/Kanan**, dan **Tebas Semangka**.
  - Sistem **SPEED UP!** tiap 3 ronde, 3 nyawa per pemain, efek suara prosedural, getaran haptic di HP, serta **Pemain Keyboard (Demo)** untuk uji coba langsung di PC.
- **`jet-tempur-3d-playable.html`** & **`controller.html`** — **Jet Tempur 3D** (Mode Main 9:16 & Mode TV + Remote HP):
  - Kendali terbang dengan tombol panah (`↑↓←→`), `WASD`, geser layar, atau Remote HP (stik analog & gyroscope).
  - Sayap & permukaan kendali bergerak nyata (aileron, taileron, rudder) + kamera mengejar dengan jeda halus.
  - Musuh bergelombang yang makin sulit: pesawat musuh (rudal jarak jauh & senapan jarak dekat) + tank SAM di tepi sungai.
  - Kunci target otomatis di depan hidung jet, sistem flare (`F`, maks 5, isi ulang +1 tiap 5 detik), aturan armor (`100`, rudal `-30`, peluru `-4`, tebing `-34`, pulih `+15` tiap gelombang selesai), penanda jarak rudal datang, dan layar Game Over dengan rekor tersimpan.
  - Musik perang & efek suara 100% prosedural (suara mesin dinamis, ledakan spasial + music ducking, alarm rudal makin cepat saat dekat, tombol `M` untuk mute).
- **`jet-tempur-3d.html`** — Versi **Demo Otomatis** (autopilot sinematik menyusuri ngarai sungai).
- **`worker/src/index.js`** — Cloudflare Worker + Durable Objects WebSocket relay (`relay.kangdeploy.web.id`) yang mendukung koneksi 1 HP (legacy) maupun multi-HP (`pid`).

## Cara Menjalankan

Cukup buka `jet-tempur-3d-playable.html` (atau `jet-tempur-3d.html`) langsung di browser modern tanpa perlu server lokal maupun koneksi internet.

## Kontrol (Mode Main)

| Aksi | Kontrol |
| --- | --- |
| Terbang (Naik / Menukik / Belok) | `↑↓←→` / `W A S D` / Geser layar (mouse atau sentuh) |
| Lepas Flare | `F` atau klik/tap kotak **Flare** |
| Turbo | Tahan `Shift` |
| Matikan / Nyalakan Suara | `M` |
| Jeda / Lanjut | `Spasi` |
| Mulai Ulang | `R` |
