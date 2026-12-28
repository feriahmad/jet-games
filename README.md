# Jet Games — Jet Tempur 3D (Three.js)

Game & demo jet tempur 3D vertikal 9:16 yang dibangun menggunakan Three.js (tertanam penuh di dalam satu file HTML sehingga bisa dibuka langsung lewat browser tanpa server) serta Web Audio API prosedural.

## File Utama

- **`jet-tempur-3d-playable.html`** — Versi **Mode Main** (interaktif):
  - Kendali terbang dengan tombol panah (`↑↓←→`), `WASD`, atau geser langsung di layar (mouse/sentuh).
  - Sayap & permukaan kendali bergerak nyata (aileron, taileron, rudder) + kamera mengejar dengan jeda halus.
  - Musuh bergelombang yang makin sulit: pesawat musuh (rudal jarak jauh & senapan jarak dekat) + tank SAM di tepi sungai.
  - Kunci target otomatis di depan hidung jet, sistem flare (`F`, maks 5, isi ulang +1 tiap 5 detik), aturan armor (`100`, rudal `-30`, peluru `-4`, tebing `-34`, pulih `+15` tiap gelombang selesai), penanda jarak rudal datang, dan layar Game Over dengan rekor tersimpan.
  - Musik perang & efek suara 100% prosedural (suara mesin dinamis, ledakan spasial + music ducking, alarm rudal makin cepat saat dekat, tombol `M` untuk mute).
- **`jet-tempur-3d.html`** — Versi **Demo Otomatis** (autopilot sinematik menyusuri ngarai sungai).
- **`index.html`** — Pengalihan cepat ke `jet-tempur-3d-playable.html` (siap untuk GitHub Pages).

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
