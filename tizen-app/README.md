# Portal Games — Aplikasi Samsung Smart TV (Tizen OS)

Folder ini adalah paket **Tizen Web App** (`.wgt`) yang membungkus **https://portal-games.kangdeploy.web.id** menjadi aplikasi asli layar penuh (*fullscreen*) di Samsung Smart TV (Tizen 4.0 ke atas).

Karena menggunakan mode *Hosted Launcher* (`index.html` langsung membuka `https://portal-games.kangdeploy.web.id`), **setiap kali ada game baru atau pembaruan di web, aplikasi di TV otomatis ikut terbaru tanpa perlu install ulang `.wgt`!**

---

## Isi Folder

- `config.xml` — Manifest resmi Samsung Tizen TV (`PgTv000001.PortalGames`, izin internet & remote TV).
- `icon.png` — Ikon aplikasi 512×512 untuk Home Screen Samsung TV.
- `index.html` — Splash screen & launcher otomatis ke `portal-games.kangdeploy.web.id` (dengan tombol Coba Lagi jika Wi-Fi TV belum siap).
- `.project` & `.tproject` — File project agar bisa langsung dibuka di **Tizen Studio**.

---

## Cara Install ke Samsung Smart TV (Sideload Gratis)

### Langkah 1: Aktifkan Developer Mode di TV Samsung
1. Pastikan **TV Samsung dan Laptop/PC berada di Wi-Fi yang sama**.
2. Di TV, buka menu **Apps**.
3. Tekan angka **`1` `2` `3` `4` `5`** pada remote TV (untuk remote minimalis, tekan tombol **`123`** dulu lalu pilih angkanya).
4. Akan muncul pop-up **Developer Mode** → ubah ke **ON**.
5. Masukkan **IP Address Laptop/PC** kamu → tekan **OK**.
6. **Restart TV** (tahan tombol Power di remote sampai logo Samsung muncul, atau cabut listrik 10 detik lalu pasang lagi).

### Langkah 2: Siapkan Tizen Studio di Laptop/PC
1. Unduh & install **Tizen Studio** dari [developer.tizen.org](https://developer.tizen.org/development/tizen-studio/download) (cukup install **Package Manager**).
2. Di **Tizen Package Manager**, install:
   - Tab *Main SDK*: **Tizen SDK tools** (CLI & Certificate Manager).
   - Tab *Extension SDK*: **TV Extensions** dan **Samsung Certificate Extension**.

### Langkah 3: Hubungkan TV & Buat Sertifikat Samsung
1. Buka **Device Manager** di Tizen Studio → klik **Remote Device Manager** → **+** → masukkan **IP Address TV Samsung** → aktifkan toggle **ON**.
2. Salin **DUID** TV yang muncul di Device Manager.
3. Buka **Certificate Manager** → buat profil baru (**+**) → pilih **Samsung** → **TV** → login akun Samsung gratis → masukkan **DUID** TV tadi hingga sertifikat *Author* & *Distributor* selesai dibuat.

### Langkah 4: Install Aplikasi ke TV

#### Opsi A — Lewat Tizen Studio (GUI)
1. Buka **Tizen Studio** → **File → Open Projects from File System...** → pilih folder `tizen-app/` ini.
2. Klik kanan project **PortalGames** → **Run As → Tizen Web Application**.
3. Aplikasi **Portal Games** otomatis ter-build, ditandatangani sertifikat, ter-install, dan langsung terbuka fullscreen di TV Samsung!

#### Opsi B — Lewat Terminal (CLI)
Ganti `<IP_TV>` dengan IP TV Samsung dan `<NAMA_PROFIL>` dengan nama profil sertifikat yang dibuat di Langkah 3:

```bash
# 1. Sambungkan ke TV Samsung
sdb connect <IP_TV>:26101
sdb devices

# 2. Build & kemas menjadi .wgt bertanda tangan
cd tizen-app
tizen build-web -- .
tizen package -t wgt -s <NAMA_PROFIL> -- .buildResult

# 3. Install ke TV Samsung
tizen install -n PortalGames.wgt -t <NAMA_DEVICE_DARI_SDB>
```

---

## Kontrol Remote TV Samsung
- **Panah Kiri / Kanan + Enter:** Pilih dan buka game di **Portal Games**.
- **Back / Return (`keyCode 10009`):**
  - Saat sedang bermain → kembali ke lobi game.
  - Saat di lobi game → kembali ke **Portal Games**.
  - Saat di **Portal Games** → keluar aplikasi dengan bersih.
