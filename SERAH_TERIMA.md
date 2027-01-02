# Catatan serah-terima – pembaruan besar "Pantau Rimbak"

Cabang kerja: `pantau-rimbak` (JANGAN langsung ke `main`; `main` = situs live, diperbarui data otomatis tiap jam).
Gabungkan ke `main` hanya setelah tahap teruji. Tanpa force push. Penghapusan file perlu konfirmasi pengguna.

## Permintaan pengguna (Erik Munandar, admin, Yayasan PRCF Indonesia) – 6 Nov 2026
Presentasi ke Gubernur Kalbar (> 1 minggu lagi); rencana rilis publik Play Store (urusan Play Store & kunci APK = pengguna sendiri).
1. Ganti nama **Fire Hotspot → Pantau Rimbak** (MRV: Monitoring · Reporting · Verification), logo lensa + foto hutan (sudah dibuat).
2. **Login**: daftar hanya 1 kali; sistem mengenali email yang sudah terdaftar → cukup login (email + kata sandi) dari perangkat mana pun.
   Disetujui: akun & hash kata sandi dicek di server (Google Sheet PRCF via Apps Script **v12** – pengguna memasang sendiri).
   Halaman masuk tepat saat membuka aplikasi: **email, kata sandi, kode ID (opsional)**.
3. **Kode ID** (opsional): kode 6 HD → HD Lauk Bersatu/Nanga Lauk `HDNL`, HD Nyuai Peningun `Jemah`, HD Batang Tau `Wangi`,
   HD Pundjung Batara `Betung`, HD Bumi Lestari `Raya`, HD Bukit Belang `Tanjung`.
   Tanpa kode → tampilan umum (tanpa data HD), kecuali pengguna mengunggah SHP wilayahnya → semua alat menghitung untuk SHP itu.
   Setelah unggah SHP ada halaman untuk **mendaftarkan kode ID bebas** untuk wilayah itu; disimpan di Drive PRCF (disetujui),
   hanya terbuka dengan email + kata sandi + kode ID pemilik. Masuk lagi → diminta email, kata sandi, kode ID.
   Catatan jujur: kode HD mudah ditebak; data 6 HD sudah publik di repo (disetujui "boleh publik") – kode HD = pembeda tampilan.
4. **Semua filter/lapisan peta harus berfungsi untuk Kalbar & seluruh Indonesia**, data resmi (burned area, asap, angin, PM2.5,
   kehilangan tutupan pohon, dll.). Temuan audit awal:
   - Kehilangan tutupan pohon memakai ubin lokal `data/ubin/kehilangan` (hanya Kapuas Hulu) → ganti/ tambah ubin resmi Hansen
     `https://storage.googleapis.com/earthenginepartners-hansen/tiles/gfc_v1.13/loss_alpha/{z}/{x}/{y}.png` (v1.13 tersedia, global).
   - Bekas terbakar & peringatan perubahan hutan = poligon lokal ≤5 km HD saja → perlu sumber nasional (cek GIBS / data resmi) atau
     label jelas "hanya HD dampingan".
   - Lapisan NASA GIBS/CAMS (assets/nasa_layers.js) global; AOD kosong di bawah awan (wajar) – uji tiap lapisan di Kalbar.
   - GIBS punya juga: IMERG_Precipitation_Rate, VIIRS_*_NDVI_8Day, *_Land_Surface_Temp_*, SMAP soil moisture, *_Flood_* (kandidat).
5. **Data seluruh Indonesia untuk SHP unggahan**: tutupan lahan KLHK/Kemenhut resmi (disetujui; cadangan ESA WorldCover),
   Hansen/UMD, FIRMS, karbon. 6 HD tetap baseline sekarang (PRCF untuk Nanga Lauk, KLHK 2025 untuk 5 HD) – jangan diubah.
   Catatan: geoportal.menlhk.go.id tidak terjangkau dari kontainer kerja (curl 000) – coba dari GitHub Actions / cari layanan resmi lain.
6. **Desain ulang**: website gaya NASA (peta interaktif, data kompleks) dan HP dengan desain berbeda, fitur/alat/data SAMA.
7. Laporan & ekspor profesional (kop Pantau Rimbak). Uji semua alat, lapisan, navigasi tanpa error.
8. APK: identitas baru `org.prcfindonesia.pantaurimbak` (diusulkan; pengguna mengurus kunci & Play Store).

## Status
- [x] Logo baru: `assets/logo_pr.svg` (lensa + foto hutan), `assets/favicon.svg`, ikon PWA di `assets/icons/` (diganti).
- [x] Teks "Fire Hotspot" → "Pantau Rimbak" di seluruh kode (sed); rujukan logo_fh.svg → logo_pr.svg. BELUM diuji di browser.
- [ ] Android: nama aplikasi, appId, ikon adaptif (mipmap) – belum.
- [ ] Login + kode ID + Apps Script v12 – belum.
- [ ] Audit & perbaikan lapisan peta – baru audit awal (di atas).
- [ ] Data nasional, desain ulang, laporan, uji akhir – belum.

## Rencana sesi terjadwal (disetujui pengguna; batas ±40% kuota mingguan minggu ini)
Kerjakan bagian PERTAMA yang belum dicentang, satu bagian per sesi:
- [x] Sesi A – Login sekali daftar + kode ID (SELESAI 6 Nov, diuji Playwright dgn server tiruan: umum, HDNL, JEMAH, kode salah, sandi salah, belum daftar, kode wilayah SHP, admin, muat ulang dalam sesi – 0 error): ubah `assets/akun.js` (cek email di server: sudah terdaftar → layar masuk; belum → daftar),
      layar masuk email/kata sandi/kode ID (opsional), gating tampilan HD per kode, halaman daftar kode ID setelah unggah SHP,
      tulis `apps_script/Kode_Database_Pengguna_v12.gs.txt` (turunan v11; aksi: cek_email, masuk, daftar dgn hash, kode_simpan/kode_ambil
      untuk wilayah SHP di Drive). Pengguna memasang v12 sendiri. Uji di Playwright dengan server tiruan.
- [x] Sesi B (SELESAI 6 Nov) – Audit & perbaiki semua lapisan peta (lihat butir 4): uji tiap lapisan menghasilkan ubin di Kalbar & lokasi lain Indonesia
      (mis. Riau, Papua, Aceh); ganti sumber lokal-saja dengan sumber resmi nasional/global atau beri label jelas.
- [x] Sesi C (SELESAI 6 Nov) – Penyegaran tampilan untuk presentasi: beranda & peta lebih profesional (web dan HP berbeda tata letak), nama/ikon Android
      (strings.xml app_name, mipmap adaptif dari assets/logo_pr.svg), kop laporan Pantau Rimbak.
- [x] Sesi D (SELESAI 6 Nov) – Uji menyeluruh semua alat/navigasi (Playwright), perbaiki error, rangkuman siap-gabung untuk pengguna.
- [x] Sesi E (SELESAI 6 Nov, percakapan utama) – Data nasional untuk wilayah SHP pengguna: perluas pipeline analisis (scripts/analisis_antrean.py) agar wilayah di luar Kalbar
      dihitung dari sumber resmi global/nasional (Hansen GFC v1.13 via ubin/COG resmi, NASA FIRMS area API dgn kunci di secret Actions,
      tutupan lahan KLHK resmi bila layanan terjangkau dari Actions, cadangan ESA WorldCover); uji dengan poligon Bengkulu, Papua, Aceh.
- [x] Sesi F (SELESAI 6 Nov, percakapan utama) – Website gaya NASA: halaman peta web layar penuh dgn panel lapisan interaktif, linimasa tanggal, grafik ringkas; tampilan HP tetap terpisah.

## Catatan Sesi A (6 Nov)
- `assets/akun.js`: layar masuk saat aplikasi dibuka (email, kata sandi, kode ID opsional); daftar → cek_email (sudah terdaftar → layar masuk);
  kata sandi diperiksa server (aksi masuk/sandi_set/sandi_reset) – fallback ke pemeriksaan lokal bila server masih v11/tanpa internet.
  Kode HD dicocokkan via sidik SHA-256 ('pantau-rimbak|'+KODE) – kode asli tidak ada di kode sumber. Kode wilayah pengguna: wilayah_simpan/wilayah_ambil.
  `FHAkun.akses()` → {mode:'hd'|'shp'|'umum'}; admin (FHTim.admin) melihat semua HD. Sesi berlaku sampai aplikasi ditutup (sessionStorage).
- `app.html`: aksesApply() (ALLOW = HD yang boleh dilihat; batas HD di peta hanya yang boleh), mode umum (body.pr-umum, hubUmum: hero umum,
  alat HD terkunci 🔒 → umumInfo), mode SHP (batas wilayah biru di peta + Analisis). Hook uji: window.FHAkses().
- `assets/analisis.js`: setelah SHP terkirim → kartu "Daftarkan kode ID untuk wilayah ini".
- Apps Script v12 sudah dikirim ke pengguna (tidak di repo: berisi ID Sheet/folder). Pengguna perlu memasangnya.
- BELUM: data semua alat untuk wilayah SHP (tahap data nasional); titik panas di peta mode umum masih data wilayah Kapuas Hulu & sekitar.
- Risiko Play Store: persetujuan berbagi lokasi GPS ke PRCF masih WAJIB saat masuk/daftar – untuk rilis publik sebaiknya opsional.

## Catatan Sesi B (6 Nov) – hasil uji ubin per lapisan di Kalbar, Riau, Papua, Aceh (Playwright, 0 error halaman)
- Semua lapisan NASA/CAMS berfungsi di 4 lokasi: fire (WMS FIRMS), true color, CO, AOD (sebagian 404 = tidak ada data/awan, wajar), smoke & PM2.5 (CAMS), indeks aerosol OMPS.
- Perbaikan: OMPS & OPERA tertunda beberapa hari di GIBS → `terbaru()` di nasa_layers.js mencari tanggal terbaru yang benar-benar ada (≤20 hari).
- BARU (seluruh Indonesia): 'dist' NASA OPERA DIST-ALERT (gangguan vegetasi 30 m, gabungan 8 hari) & 'distann' OPERA DIST-ANN (tahunan, produk 2025-01-01);
  piksel "tidak ada gangguan" (18,18,18) dibuat transparan (HideTile). Colormap resmi: gibs.earthdata.nasa.gov/colormaps/v1.3/OPERA_Vegetation_Disturbance_Status.xml
- Kehilangan tutupan pohon: ubin resmi Hansen GFC v1.13 global (storage.googleapis.com/earthenginepartners-hansen/tiles/gfc_v1.13/loss_alpha) + ubin per-tahun lokal Kapuas Hulu di atasnya.
- Bekas terbakar & peringatan perubahan hutan = analisis PRCF untuk HD dampingan → diberi label jelas & disembunyikan di mode umum; nasional diarahkan ke OPERA.
- Mode umum otomatis menyalakan lapisan titik api NASA FIRMS (seluruh dunia). Angin (Open-Meteo ECMWF) memang global.
- Apps Script v12 SUDAH dipasang pengguna (diverifikasi: layanan "Pantau Rimbak – database pengguna v12", cek_email berfungsi).
- Daftar titik panas & statistik masih dari data FIRMS wilayah Kapuas Hulu (pipeline) → nasional = tahap data nasional.

## Catatan Sesi C (6 Nov)
- Android: applicationId & appId `org.prcfindonesia.pantaurimbak` (namespace Java tetap org.prcfindonesia.firehotspot), ikon peluncur & adaptif
  dari logo lensa (latar #DDF1E4), splash baru. APK BELUM dibangun ulang (pengguna mengurus kunci tanda tangan & Play Store).
- Laporan PDF/Word: logo Pantau Rimbak di sampul & kop halaman, subjudul "Monitoring, Reporting & Verification Hutan Desa" (diuji: PDF & DOCX terunduh, 0 error).
- Website (html.web): semua kelompok alat terbuka sebagai kisi 4 kolom (HP tetap akordeon). Layar masuk diperiksa di HP.

## Catatan Sesi D (6 Nov) – siap digabung ke main (MENUNGGU PERSETUJUAN PENGGUNA)
- 31 alat dibuka satu per satu di tampilan HP (400 px) & web (1440 px): 0 error JavaScript. Pesan UI yang muncul hanya yang wajar di uji lokal
  (Analisis: perlu akun terverifikasi; Admin: mode uji lokal tidak menghubungi basis data).
- Login: 9 skenario lulus (server tiruan) + server v12 asli menjawab cek_email. Lapisan peta: lulus di 4 provinsi. Laporan PDF/DOCX: lulus.
- Setelah digabung: APK lama (Fire Hotspot) otomatis menampilkan Pantau Rimbak (memuat app.html live); APK baru dgn identitas pantaurimbak dibangun pengguna.

## Cara kerja hemat kuota (paket Pro pengguna)
Satu bagian per sesi/percakapan; uji, commit ke `pantau-rimbak`, perbarui file ini, laporkan singkat dalam bahasa Indonesia.

## Catatan Sesi E & F (6 Nov, percakapan utama)
- Analisis SHP nasional diuji di GitHub Actions (uji/uji_nasional.py → uji/hasil_nasional.json) untuk Bengkulu (Seluma), Papua (Merauke), Aceh Barat:
  Hansen, GLAD, karbon GFW, arsip FIRMS 2016–2025 dan nama desa/kab berjalan tanpa galat (±45–90 dtk/area).
- Titik panas tahun berjalan: NASA FIRMS Area API (SP dulu, NRT untuk hari terakhir), kunci dari secret FIRMS_MAP_KEY atau Apps Script (rahasia=1, sama dgn pipeline).
  Tahun tanpa berkas data tidak ditampilkan sebagai nol. Cache Actions harian `firms-indonesia-v2-<tanggal>`.
- Layanan KLHK (geoportal/sigap.menlhk.go.id) TIDAK terjangkau dari GitHub Actions (uji 6 Nov: daftar layanan kosong). Di luar Kalbar tutupan lahan memakai
  GLAD (dilabeli "proksi – peta KLHK tidak mencakup area ini"). Lahan kritis hanya Kapuas Hulu – ditulis apa adanya.
- Titik panas nasional (data/titik_id) kini disaring ke daratan Indonesia (data/wilayah/indonesia_darat.geojson dari scripts/batas_indonesia.py, OCHA COD-AB);
  indeks memuat per_hari_wib per petak 1° untuk grafik.
- assets/nasional.js: di mode umum/SHP alat Sebaran titik panas (7 hari, radius 5–100 km atau poligon SHP), Riwayat hujan ERA5 sejak 2001, Kualitas udara CAMS
  30 hari + prakiraan berjalan untuk lokasi mana pun di Indonesia (GPS/tengah peta/wilayah SHP). Hutan, tutupan, karbon, riwayat titik panas, laporan & unduh
  diarahkan ke Analisis area (server). Alat program HD (patroli, tindak, indikator, peringatan, cek, tim, admin, unduh peta HD) tetap perlu kode ID.
- assets/web_peta.js (hanya website): panel lapisan kiri (titik panas Indonesia 7 hari, NASA GIBS/OPERA, CAMS, transparansi, legenda), linimasa bawah
  (14 hari / CAMS per 3 jam, putar animasi) dengan grafik titik panas per hari di area peta yang terlihat. HP tidak berubah.

## Catatan 6 Nov malam – kepatuhan Play Store & data terbuka nasional
- Berbagi lokasi OPSIONAL (akun.js), penjelasan sebelum menyalakan dari Profil, izin REQUEST_IGNORE_BATTERY_OPTIMIZATIONS dihapus, hapus-akun.html,
  kebijakan privasi diperbarui. Apps Script v13 (di luar repo, dikirim ke pengguna): hapus akun ikut menghapus sidik kata sandi, wilayah SHP + kode ID, unggahan & hasil analisis.
- scripts/terbuka_nasional.py: tutupan lahan 2021 ESA WorldCover 10 m (semua SHP) + indikasi lahan kritis (WorldCover tajuk + Copernicus DEM lereng, skoring
  P.4/V-SET/2013 dgn 2 dari 4 kriteria, air & terbangun tidak dinilai) bila peta resmi tidak menjangkau. Uji Kapuas Hulu vs peta resmi: tidak kritis 80/70 %, kritis 1,4/4,7 %.
- nasional.js: + Lintasan satelit untuk lokasi mana pun. app.html: perbaikan closeAll (history.go(-n) hanya memicu satu popstate).
- Panduan rilis Play Store (Word) dikirim ke pengguna.

## Catatan 7 Nov dini hari (sesi terjadwal 02.10)
- Website wajib masuk sama dengan HP: assets/web.js tidak dimuat lagi; layar masuk/daftar akun.js dipakai di website (tampil terpusat ≤520 px di desktop).
  Diuji: 9 skenario masuk (umum, HDNL, Jemah, kode salah, sandi salah, belum daftar, SHP, admin) di app.html?web=1 tanpa error.
- Bahasa Inggris: nasional.js, web_peta.js, kartu WorldCover/indikasi lahan kritis + PDF di analisis.js.
- Tutupan lahan di luar Kalbar hanya data terbuka (GLAD UMD + ESA WorldCover); probe layanan KLHK dihapus dari muat_klhk.

## Catatan 7 Nov pagi – mode umum tanpa data HD (temuan Erik)
- Mode umum/SHP: Laporan diganti kartu (umum → unggah SHP / kode ID; SHP → buka analisis & unduh PDF), Prakiraan langsung "Lokasi saya",
  peta tanpa kartu/titik/petak Nanga Lauk dan dibuka di seluruh Indonesia (SHP: batas wilayah pengguna), 3D & kompas tanpa data HD,
  Profil tanpa Unduh/Peringatan HD, Bara Api tanpa konteks HD, subjudul kartu beranda netral. Diuji Playwright: tidak ada teks Nanga Lauk/Kapuas Hulu
  di Beranda/Laporan/Prakiraan/Peta/Profil/Bara Api mode umum; mode HD tetap lengkap.
- Angin: grid nasional ECMWF open data (scripts/angin_nasional.py → data/angin/indonesia.json, langkah update.yml).
- Deploy Pages: dicoba ulang sekali bila >10 menit.
- Ekspor diuji: titik panas CSV/SHP/GeoJSON/KML (jumlah sama, SHP terbaca pyshp, prj WGS84), unduh data spasial tutupan/perubahan/lahan kritis/batas SHP & GeoJSON (Nanga Lauk & Batang Tau), laporan PDF/Word HD, PDF analisis.

## Catatan 7 Nov pagi – fitur publik baru
- "Indonesia hari ini" (alat 'ringkas'): scripts/ringkas_nasional.py → data/titik_id/ringkasan.json (deteksi 24 jam/7 hari per provinsi & kabupaten,
  batas data/wilayah/kabupaten.geojson dari scripts/batas_kabupaten.py). Dijalankan update.yml setiap run.
- Panduan (alat 'panduan'): arti titik panas/keyakinan/FRP, PM2.5, pencegahan, tautan resmi (tanpa nomor telepon yang tidak terverifikasi).
- Tombol Bagikan (navigator.share → WhatsApp/salin) di Indonesia hari ini, Sebaran titik panas, Panduan.
- update.yml: pipeline FIRMS kini juga jalan saat push (run push menggantikan run terjadwal yang tertunda, sehingga data sempat beku 16:47Z–).

## Catatan 13 Nov 2026 – pemeliharaan rutin
- Suomi NPP berhenti beroperasi 2 Nov 2026 (NASA/NOAA). Lapisan indeks aerosol OMPS kini memakai NOAA-20 (`OMPS_NOAA20_NadirMapper_AerosolIndex_380`,
  palet sama dengan OMPS_Aerosol_Index sehingga legenda lama tetap berlaku); tanggal < 2 Nov 2026 tetap Suomi NPP. AOD VIIRS kini NOAA-20 + NOAA-21
  (< Mar 2023: S-NPP + NOAA-20). Suomi NPP dihapus dari daftar lintasan satelit (scripts/tle.py). Arsip FIRMS S-NPP lama tetap dipakai apa adanya.
  Catatan: indikator Plan Vivo "titik panas di dalam HD per tahun" memakai VIIRS S-NPP → tahun 2026 dan seterusnya perlu diputuskan pindah ke NOAA-20.
- Jadwal GitHub sangat tertunda (FIRMS "tiap 3 jam" nyatanya 5–9 jam; analisis "tiap 5 menit" nyatanya 4–8 jam):
  update.yml + jadwal tambahan "47 1-23/3"; analisis.yml menunggu antrean ±25 menit lalu menjalankan ulang dirinya (workflow_dispatch, actions: write).

## Catatan 14 Nov 2026 – pemeliharaan total & persiapan Play Store
- analisis.yml: langkah "Jaga kesegaran data FIRMS" memicu update.yml bila pembaruan terakhir > 150 menit (jadwal GitHub tetap tertunda hingga 7–8 jam).
- app.html: kolom S-NPP di panel peta hanya tampil bila periode masih berisi data S-NPP.
- aplikasi-android/play-store/: ikon 512, grafis fitur 1024×500, 6 tangkapan layar 1080×1920, teks listing.
- APK di unduh/ masih identitas lama org.prcfindonesia.firehotspot (berisi izin REQUEST_IGNORE_BATTERY_OPTIMIZATIONS & SCHEDULE_EXACT_ALARM).
  Untuk Play Store: bangun AAB baru (org.prcfindonesia.pantaurimbak, versionCode ≥ 3) dengan kunci unggah pengguna.

## RENCANA 14 Nov malam (cabang fitur-tamu-notif) – disetujui pengguna
1 Mode tamu: semua fitur umum tanpa akun KECUALI Bara Api, unggah SHP, kode ID HD, patroli (tetap wajib akun).
2 Notifikasi titik panas lokasi tersimpan (tahap 1, tanpa Firebase): lokal saat aplikasi dibuka/berjalan.
3 Log error → Apps Script v14 (aksi log_error ke Sheet); antre di HP sampai server siap.
8 Panduan singkat pertama buka (3–4 layar). 9 Mode hemat data (otomatis saat sinyal lemah + saklar di Profil).
Live ke main bila semua uji lulus.
- SELESAI & LIVE (pa-v82, 15 Nov dini hari): assets/pelengkap.js (FHGalat, FHHemat, FHPanduanAwal), assets/lokasi_saya.js (FHLokasiSaya),
  akun.js mode tamu (localStorage pr_tamu; FHAkun.tamu(), FHAkun.layarMasuk()), app.html: tamuUI/appUI di Profil, peringatan dibuka di mode umum
  (lsBox; prBox HD disembunyikan di umum), meteogram tidak dimuat otomatis saat hemat. Kebijakan privasi diperbarui (lokasi tersimpan di HP, log galat anonim, mode tamu).
  Apps Script v14 (aksi log_galat, lembar "Log Galat") dikirim ke pengguna – BELUM dipasang; sebelum dipasang galat menunggu di antrean HP.
  Uji: 9 skenario login lulus; 31 alat HP+web lulus; mode tamu lokal & live lulus. Pengujian otomatis perlu localStorage fh_panduan_v1=1 agar panduan tidak menutupi layar.
- 15 Nov 05.05 WIB: Apps Script v14 sudah dipasang pengguna (GET = v14, aksi log_galat menjawab ok).

## RENCANA 15 Nov siang (cabang fitur-lapor-luring) – disetujui pengguna
2 Laporan masyarakat: akun terverifikasi melapor (asap/api/pembukaan lahan + foto + GPS); tampil publik setelah admin verifikasi;
  nama/email pelapor hanya untuk admin. Butuh Apps Script v15 (pengguna bersedia memasang).
3 Peta luring untuk umum (unduh ubin peta + titik panas wilayah sekitar). 5 Statistik verifikasi lapangan (cek lapangan/tindak).
6 Laporan bulanan PDF dibuat di aplikasi saat diminta (pilih bulan; HD/SHP). 7 Ekspor KML/GeoJSON/CSV (tanpa data pribadi).
Live ke main bila semua uji lulus.

### Hasil 15 Nov (gelombang 2) – SELESAI
- `assets/lapor.js` (FHLapor): laporan warga (akun terverifikasi; foto ≤3; GPS/tengah peta; antrean luring IndexedDB 'fh-lapor'), "Laporan saya", antrean verifikasi admin (pelapor+email+tautan foto hanya admin), daftar & lapisan peta publik (belah ketupat oranye, hanya Terverifikasi, ±100 m).
- `assets/fitur_umum.js`: FHEkspor (unduh umum CSV/GeoJSON/KML, titik panas radius + laporan warga terverifikasi, tanpa data pribadi; menggantikan 'unduh' mode umum), FHVerifStat (statistik_verifikasi), FHLuringUmum (peta luring mode umum di lokasi pilihan + ubin data/titik_id), FHLaporPage.
- Hub: 'lapor' & 'statistik' baru (UMUM_OK juga 'luring'); laporan.js: pemilih bulan #rpBulan + Tabel 4 tindak lanjut & verifikasi (bila pengguna masuk; tanpa nama petugas); tindak.js: pilihan "Hasil pemeriksaan lapangan" (#tlHasil).
- Server: Apps Script v15 (berkas TIDAK di repo, berisi rahasia) – dikirim ke pengguna; sebelum dipasang, fitur menampilkan pesan "perlu v15" dan laporan tetap antre di HP.
- Uji: scratchpad/uji_gel2.js (21/21), uji_bulan*.js, uji_hasil.js, uji_alat.js.

### 18 Nov – Tetap masuk & kecepatan buka
- akun.js: sesi tersimpan 30 hari (diperpanjang saat tersambung server); masuk tanpa sinyal ±8 dtk; lembar "Kode ID kawasan" di Profil.
- sw.js (situs): kode dari HP lalu diperbarui di belakang; halaman 2,5 dtk / data 3 dtk lalu salinan terakhir; data statis dari HP.

### 21 Nov – APLIKASI ANDROID ASLI (tanpa Chrome / tanpa situs dibungkus)
- `aplikasi-android/capacitor.config.json`: TIDAK lagi memakai `server.url`; seluruh kode dibundel di APK (`www` dibuat oleh `aplikasi-android/siapkan-www.mjs`, di-gitignore).
- `siapkan-www.mjs`: salin app.html→index.html + aset + halaman hukum; pustaka CDN (Leaflet, MapLibre, jsPDF, ExcelJS, JSZip, proj4, docx) & huruf (Plus Jakarta Sans, IBM Plex Mono) dari node_modules ke `www/vendor` dan rujukan ditulis ulang; salinan data bawaan (±8 MB); `versi.json` = waktu commit kode (YYYYMMDDHHmm); `--zip` = paket pembaruan (tanpa data).
- `assets/asli.js` (dimuat pertama di app.html; di web hanya FH_BASIS=''): fetch data/ → server (batas 3 dtk; 15 menit salinan segar; data statis dari HP; `segar=1` 20 dtk) → salinan HP (Cache 'pa-data-asli') → salinan bawaan APK → jawaban 504 "luring" (tanpa galat tak tertangani); ubin peta luring dari Cache 'pa-tiles' (tambal L.TileLayer.createTile); tanpa service worker; tombol Kembali Android; pembaruan kode via @capgo/capacitor-updater mode manual (aplikasi/paket/terbaru.json → download → next; notifyAppReady; appReadyTimeout 15 dtk = rollback otomatis; statsUrl kosong = tanpa telemetri).
- `.github/workflows/aplikasi.yml`: setiap perubahan kode → terbitkan `aplikasi/paket/pantau-rimbak-<versi>.zip` + `terbaru.json` (min_kode 3).
- `.github/workflows/aplikasi-apk.yml` (manual): APK uji + AAB rilis; bertanda tangan bila secrets ANDROID_KEYSTORE_BASE64/…PASSWORD/KEY_ALIAS/KEY_PASSWORD diisi.
- Android: versionCode 3 / versionName 2.0.0; layar pembuka Android 12+ hijau hutan + ikon; SystemBars insets 'css'; PerangkatPlugin.status() kini mengembalikan `kode` (versionCode).
- Perbaikan analisis SHP: arah cincin poligon (signedArea) terbalik → SHP multi-poligon/berlubang (tutupan lahan, kawasan hutan) ditolak "terlalu kecil" – DIPERBAIKI; bbox tanpa spread (SHP besar); cek konsistensi FREL kini membandingkan metode yang sama; titik_panas.tahun_tidak_tersedia (celah arsip ditampilkan jujur).
- `scripts/analisis_antrean.py`: perhitungan dipisah ke `hitung(geojson, nama)`; `scripts/uji_analisis.py` menguji mesin analisis tanpa antrean produksi (cabang `uji-analisis`).
- Server analisis (21 Nov, sore): `gabung_poligon()` – poligon bersentuhan/bertumpuk di-union per bagian (sebelumnya grid 1.437 ha terhitung 747 ha; kawasan/tutupan lahan kehilangan 12–17% luas). `titik_panas.tahun_tidak_tersedia` mencakup semua tahun tanpa data.
- Uji: cabang `uji-analisis` (workflow uji-analisis.yml; hasil di uji/hasil & uji/hasil-awal) – 11 SHP lengkap semua bagian; 4 SHP multi-poligon diuji ulang setelah perbaikan (luas & titik panas 2016–2026 benar).
- Emulator Android tanpa KVM tidak dapat dipakai menguji (boot gagal/terlalu lambat); uji APK = isi www di Chromium dengan Capacitor tiruan (uji_asli.js 15/15) + pemeriksaan isi APK (config tanpa server.url, plugin, versi).

### 22 Nov – Perbaikan dari uji HP pengguna + halaman unduhan
- GALAT KRITIS (aplikasi asli): Capacitor berjalan di https://localhost → akun.js menganggap "mode uji" (UJI) → login tak pernah dikirim ke server ("Tidak ada sinyal" padahal WiFi) & mode tamu/akun tanpa kode menampilkan data Hutan Desa PRCF. Diperbaiki: UJI/LOKAL hanya bila !FH_ASLI (akun.js, pelengkap.js). Paket pembaruan otomatis membawa perbaikan ke APK yang sudah terpasang.
- Area aman: semua env(safe-area-inset-*) → var(--safe-area-inset-*, env(...)) (nilai disuntik SystemBars Capacitor) – teks tak lagi tertimpa bilah status.
- unduh/ = halaman unduhan resmi (https://erikprcfi.github.io/hotspot-fire-prcf/unduh/), APK rilis 2.0.0 ditandatangani KUNCI DISTRIBUSI (pantau-rimbak-distribusi.jks, alias pantaurimbak – disimpan pengguna, TIDAK di repo). pasang.html → dialihkan ke unduh/. APK lama FireHotspot-PRCF.apk dihapus.
- Uji lengkap (scratchpad/uji/uji_lengkap.js): website (HTTPS tiruan via route, host bukan localhost) & aplikasi asli (Capacitor tiruan) × tamu/akun tanpa kode/akun+SHP (11 SHP) × setiap alat hub; pemeriksaan: galat JS, teks NaN/undefined, tidak ada data HD PRCF di mode umum/SHP, nama wilayah SHP tampil.
- Catatan uji: http non-localhost bukan "secure context" → crypto.subtle tidak ada → login gagal (artefak uji, bukan galat produksi). Gunakan HTTPS.
- Uji analisis final (cabang uji-analisis, uji/hasil): 11/11 SHP lengkap, luas konsisten, titik panas 2016–2026 tanpa celah; tampilan hasil 11/11 konsistensi 8/8, PDF & CSV.

## Pembaruan 22 November 2026 (sore) – siap unggah Play Store
- AAB Play Store `PantauRimbak-2.0.0-playstore.aab` (kode 3, versi isi 202611221449) ditandatangani kunci distribusi (sidik jari SHA-256 81:F9:3F:…:7C:EF) – kunci ini menjadi kunci unggah Play Console.
- `assets/asli.js` v3: bila sudah ada salinan data (HP/bawaan APK), aplikasi menunggu server paling lama 1,5 dtk → data tampil ≤ 2 dtk walau sinyal lemah/tidak ada.
- `update.yml`: pipeline FIRMS dicoba ulang setelah 2 menit bila server NASA tidak menjawab; publikasi GitHub Pages dicoba ulang dengan jeda 60 dtk dan 180 dtk.
- `pantau.py`: memeriksa `unduh/PantauRimbak.apk` dan paket pembaruan otomatis.
- Uji: uji_lengkap run 3–5 (web + aplikasi asli, 11 SHP) total 1.332 pembukaan alat, 0 masalah; uji_asli 15/15; validasi 679 berkas data, 0 masalah.

## Pembaruan 23 November 2026 (malam) – versi 2.1.0
- **Uji harian otomatis** (`.github/workflows/uji-harian.yml`, tiap hari ±02.20 WIB): `tes/uji_harian.js` (web + isi APK; tamu, akun tanpa kode, admin ganti Hutan Desa, 4 wilayah SHP sintetis; semua alat dibuka; KML; laporan bulanan; widget), `tes/uji_asli.js` (tanpa sinyal, sinyal lemah, pembaruan otomatis), `tes/validasi_data.py`. Gagal → issue "Uji harian" (email GitHub ke pemilik repo), tertutup otomatis bila lulus lagi.
- **Laporan bulanan PDF** per Hutan Desa (`scripts/laporan_bulanan.py`, langkah di update.yml; hanya bulan yang sudah lewat, tidak menimpa): `data/laporan_bulanan/<id>/<YYYY-MM>.pdf` + `indeks.json`. Menu "Laporan bulanan" (assets/bulanan.js) khusus akun Hutan Desa.
- **Peringatan perubahan hutan sepekan sekali** (sebelumnya sebulan): petak baru ditandai `baru` + `pertama_terdeteksi`; `scripts/peringatan.py` mengirim notifikasi jenis `hutan` bila bukaan baru ≥ 1 ha (push, email, umpan notifikasi lokal APK). Peta: petak baru merah.
- **Paket luring** kini juga menyimpan cuaca & FDRS per Hutan Desa, peringatan hutan, laporan bulanan terbaru.
- **Ekspor KML** temuan & jalur patroli (patroli.js) dan SMART (smart.js).
- **Widget layar utama Android** (`StatusWidget.java`, `res/layout/widget_status.xml`, `res/xml/widget_status_info.xml`; data `data/widget.json` dari `scripts/ringkas_widget.py`, aturan status sama dengan aplikasi). Plugin `Perangkat.widget({situs, bahasa})` dipanggil saat Hutan Desa/akses berubah; mode umum/SHP → ringkasan Indonesia.
- APK/AAB 2.1.0 (kode 5).

## Pembaruan 23 November 2026 (malam) – versi 2.2.0: 5 pilihan widget
- Widget (latar transparan, teks berbayangan agar terbaca di wallpaper apa pun): `StatusWidget` (ubin status 6 kotak; nama kelas lama dipertahankan), `WidgetJam` (jam digital pil + status), `WidgetCuaca` (cuaca hari ini + prakiraan 5 hari), `WidgetGrafik` (angka besar + grafik batang 7 hari, digambar Bitmap), `WidgetBahaya` (7 pil bahaya api). Data & logika bersama: `WidgetData.java`, `WidgetDasar.java`; tata letak `res/layout/widget_*.xml`, gaya `values/widget_gaya.xml`.
- `data/widget.json` kini juga berisi cuaca hari ini, prakiraan 7 hari, titik panas harian 7 hari per Hutan Desa, dan nasional (harian + 3 provinsi teratas).
- Pratinjau tampilan dibuat dengan Paparazzi (layoutlib Android) di proyek terpisah – tidak disimpan di repositori.
- APK/AAB 2.2.0 (kode 6).

## Pembaruan 25 November 2026 – versi isi 2.3 (10 fitur, tanpa APK baru)
1. **Kalender musim api** (`scripts/musim_rawan.py` → `data/musim/indeks.json`; menu `musimapi`): rata-rata/median/maks deteksi ≤25 km per bulan 2016–2025, peluang ≤25/≤5 km, normal hujan, kategori (puncak ≥15% porsi tahunan, tinggi ≥8%, sedang ≥3%), bulan musim, mulai bersiap.
2. **Peringatan hujan lebat** (`scripts/peringatan.py` jenis `hujan`): prakiraan ≥50 mm/hari (BMKG: lebat 50–100, sangat lebat 100–150, ekstrem >150) 1–3 hari ke depan; sekali per lokasi per tanggal.
3. **Kartu status WhatsApp** (`assets/kartu_pengingat.js` FHKartu; menu `kartu`): PNG 1080×1350 dari `data/widget.json`; tamu/umum → ringkasan Indonesia.
4. **Laporan tahunan PDF** (`scripts/laporan_tahunan.py` → `data/laporan_tahunan/`; tampil di menu Laporan bulanan & tahunan). Laporan bulanan/tahunan kini dibuat tanggal 2 (data hari terakhir lengkap).
5. **Ringkasan mingguan email** (`scripts/ringkasan_mingguan.py`, Senin 06–12 WIB, sekali per pekan via Apps Script `pekerja_peringatan`; state `data/peringatan/mingguan.json`; `--coba` untuk pratinjau).
6. **Pemantau kecepatan**: `tes/kecepatan.js` di uji harian (situs langsung, sinyal baik ≤10 dtk, 3G lambat ≤45 dtk / kunjungan ulang ≤15 dtk) + cek waktu respons di `scripts/pantau.py`.
7. **Titik rawan berulang** (`data/rawan/<id>.geojson`, sel 0,01°, ≥3 tahun berbeda 2016–2025; menu `rawan`, lapisan peta).
8. **Rencana patroli otomatis** (FHMusimRawan.rencana; menu `rencana`): titik panas 7 hari ≤5 km + petak perubahan hutan + titik rawan ≤5 km, urutan tetangga terdekat dari GPS/pusat desa, GPX/KML, kompas ke tujuan.
9. **Pengingat patroli** (FHPengingat; menu `pengingat`, khusus APK): LocalNotifications 8 pekan ke depan, dijadwal ulang tiap aplikasi dibuka, saran patroli ekstra bila prakiraan bahaya Tinggi/Ekstrem. ID notifikasi 880000–880999.
10. **Perbandingan Hutan Desa** (FHBanding; menu admin `banding`): 7 hari, 2 bulan laporan terakhir dengan tren, perubahan hutan, laporan warga (`FHUmumPost` statistik_verifikasi).
- Perbaikan: riwayat lapisan (`pushLayer`/`closeAll` di app.html) tidak lagi meleset bila halaman baru dibuka sesaat setelah `closeAll()` (sebelumnya bisa keluar dari aplikasi/muat ulang).
- Uji harian kini juga memeriksa fitur-fitur di atas.

## Pembaruan 25 November 2026 – APK/AAB 2.3.0 (kode 7): perbaikan pembaruan otomatis
- Penyebab: komponen pembaruan (@capgo/capacitor-updater 8.54) MEWAJIBKAN `checksum` (SHA-256 heksadesimal paket) pada `download()`; kode lama tidak mengirimnya sehingga semua unduhan paket ditolak di HP ("Failed to download from …" / "Checksum required"). Uji lama tidak menangkap karena tiruan Capacitor tidak meniru syarat ini.
- Perbaikan: `assets/asli.js` mengirim `checksum: terbaru.json.sha256`, mencoba ulang 3× bila sinyal putus, dan menampilkan alasan galat lengkap di Profil → Versi aplikasi.
- Uji: tiruan di `tes/uji_asli.js` kini menolak unduhan tanpa checksum SHA-256 / tanpa https (kode lama terbukti GAGAL, kode baru LULUS); `scripts/pantau.py` memeriksa SHA-256 paket di situs = `terbaru.json`.
- HP dengan APK 2.2.0 harus memasang APK 2.3.0 sekali (kode pembaruan lama ada di dalam APK); setelah itu pembaruan otomatis berjalan.

## Pembaruan 25 November 2026 (malam) – versi isi 2.4: 8 fitur iklim & kesiagaan (tanpa APK baru)
- **Indeks Siaga Desa** (Pemantauan; juga tampil di Beranda): poin dari FWI, hari tanpa hujan, kelembapan tanah ERA5-Land, titik panas 72 jam, vegetasi MODIS, prakiraan musim api → Aman/Waspada/Siaga/Awas; notifikasi saat naik ke Siaga/Awas. `scripts/iklim.py` → `data/iklim/indeks.json`.
- **Prakiraan musim api 6 bulan** (Cuaca & iklim): pola 2016–2025 + ECMWF SEAS5 + ENSO NOAA (ONI & Niño 3.4 mingguan) + pengaruh El Niño lokal (MODIS 2001–2025).
- **Kekeringan**: hari tanpa hujan (kelas BMKG, ERA5 + prakiraan) & kelembapan tanah 7–28 cm ERA5-Land vs 2011–2025 (`data/iklim/tanah_<lokasi>.json`, inkremental).
- **Debit sungai & banjir 30 hari** (GloFAS, Copernicus): ambang periode ulang 2/5/20 tahun (Gumbel); notifikasi. `scripts/banjir.py`.
- **Arah asap**: lintasan 24 jam dari titik panas ≤ 100 km (angin ECMWF), perkiraan tiba di desa; notifikasi. `scripts/asap.py`.
- **Arsip area terbakar MODIS MCD64A1 2001–sekarang** & **Kesehatan vegetasi MOD13Q1/MYD13Q1 (NDVI, NBR)** via Microsoft Planetary Computer. `scripts/modis_arsip.py` (sekali sehari, inkremental). Catatan: beberapa bulan MCD64A1 tidak tersedia di salinan arsip (ditandai `bulan_hilang`).
- **Rekap musim api** + PDF 3 musim terakhir. `scripts/rekap_musim.py` → `data/rekap_musim/`.
- Uji: `tes/uji_harian.js` memeriksa 8 halaman baru (admin) & penguncian mode umum/SHP; `tes/validasi_data.py` memeriksa konsistensi data baru.

## 2.5 – Wilayah SHP pengguna umum: semua fitur otomatis (26 Nov 2026)
- `scripts/wilayah_umum.py` (langkah di `update.yml`, tiap ± 3 jam, bukan saat push): untuk setiap wilayah SHP yang analisisnya selesai, menjalankan skrip yang sama dengan Hutan Desa (prakiraan & FDRS, kalender musim api & titik rawan, arsip MODIS & vegetasi, iklim/Indeks Siaga, banjir GloFAS, arah asap, rekap musim) di folder sementara, lalu menyimpan paket ke server (`pekerja_dinamis`). Data pengguna tidak masuk repo; log Actions hanya angka.
- Peringatan dini wilayah SHP (aturan sama dengan Hutan Desa) dikirim ke pelanggan `shp-<aid>`; status terkirim disimpan di paket (privat).
- `assets/wilayah_umum.js` (`FHWilSaya`): memilih wilayah / ruang kerja (`ruang_daftar`), mengambil paket (`wilayah_dinamis`), menyimpannya untuk luring, membuka 11 alat (Indeks Siaga, prakiraan musim api, kekeringan, banjir, asap, arsip area terbakar, vegetasi, rekap, kalender, titik rawan, rencana patroli), status 7 hari di Beranda, lembar "Wilayah & tim" (tambah/keluarkan anggota, undangan email).
- Uji: `tes/paket_wilayah_uji.json.gz` = paket wilayah sintetis (Kalteng_berlubang); skenario SHP di uji harian memeriksa seluruh alat.

## 2.6 – Alat tambahan wilayah SHP & Studio (26 Nov 2026 malam)
- `assets/wilayah_alat.js` (`FHWilAlat`, tombol "Laporan & data" di Beranda wilayah SHP): laporan PDF dibuat di HP (jsPDF), riwayat titik panas per tahun + pola bulanan, ekspor KML/GeoJSON/GPX/CSV (batas, titik panas tahun ini, titik rawan, piksel MODIS), peta luring wilayah (FHLuring, EOX S2 cloudless), bandingkan wilayah ruang kerja.
- Pekerja: `riwayat` per tahun di paket; ringkasan mingguan email wilayah SHP tiap Senin pagi WIB (pelanggan `shp-<aid>` dengan email aktif), status pekan di `_cache.mingguan`.
- Studio: status galat (aktif / sudah diperbaiki / muncul lagi; daftar PERBAIKAN di `HAL.galat`), grafik galat per pekan, sebaran versi aplikasi pengguna (akun.js kini mengirim `2026.11b/<versi isi>` dari `versi.json`).
- Cuaca di lokasi saya dipulihkan (`assets/cuaca_lokasi.js`, modul FHLokasi yang hilang sejak 15 Nov); pengaman peta NaN di `initMap`.
- Uji harian: memeriksa cuaca lokasi (GPS), alat wilayah, unduhan PDF/KML/GPX/GeoJSON/CSV (web & aplikasi); HTTP 429 Open-Meteo dari mesin uji dicatat, bukan galat.

## 2.7 – Analisis nasional baru (27 Nov 2026 dini hari)
- **Gambut nasional**: `scripts/gambut_build.py` → `data/gambut/` (PEATMAP Xu dkk. 2018, CC BY 4.0; ubin PNG 1°, kisi 0,0025°). `assets/lapisan_nasional.js` (`FHLapNas`): lapisan peta, nilai titik (detail titik panas), dipakai pekerja untuk profil gambut wilayah SHP.
- **Keanekaragaman hayati**: `assets/hayati.js` (`FHHayati`, ubin "Keanekaragaman hayati", semua pengguna): GBIF langsung dari HP; status IUCN (GBIF), CITES (`data/bara/cites`), dilindungi P.106/2018 (`data/hayati/dilindungi.json` dari `scripts/hayati_build.py`). Tanpa koordinat.
- **Pekerja wilayah SHP** (`scripts/wilayah_umum.py`): perubahan hutan Sentinel-2 mingguan (`peringatan_hutan.run_site`, kini zona UTM & ubin Hansen otomatis seluruh Indonesia), radar Sentinel-1 RTC (MPC) mingguan, bekas terbakar Sentinel-2 per musim (`bekas_terbakar.analyse`), peta tahunan Hansen (GeoTIFF base64 + GeoJSON tahun terbaru ≤ 0,5 MB), genangan JRC GSW, karbon biomassa HGB 2010 (nilai × 0,1 = Mg C/ha), tinggi tajuk Meta/WRI (≤ 100.000 ha), analisis lahan & karbon dihitung ulang saat sidik data (`versi_data_analisis`) berubah, laporan bulanan email (tanggal 1–3). Anggaran waktu satelit `S2_MENIT` (18 mnt/putaran); wilayah > 300.000 ha tidak dianalisis 20 m.
- Peringatan dini: kejadian hutan (Sentinel-2) & radar (`sensor: radar`) untuk wilayah SHP.
- Klien `assets/wilayah_alat.js`: menu Laporan & data → Profil lahan, Perubahan hutan (+radar), Bekas terbakar 20 m, ekspor tambahan (GeoTIFF Hansen, petak hutan/radar, bekas S2). Paket hanya diunduh ulang bila > 2,5 jam (hemat kuota).
- Studio → Sistem: tombol "Uji akses layanan peta KLHK" (geoportal tidak dapat dihubungi dari GitHub/kontainer; perlu uji dari jaringan Indonesia sebelum fitur status kawasan/PIPPIB).
- Belum: emisi api CAMS GFAS (perlu kunci gratis Copernicus ADS), status kawasan/PIPPIB (menunggu hasil uji akses KLHK).

## Pemeliharaan 17 Desember 2026
- Kesehatan: pemantauan sistem (situs, FIRMS ≤ 2 jam, prakiraan, ERA5, server v16, APK, paket pembaruan, Bara Api, kecepatan) semua OK; tidak ada issue terbuka.
- Uji berulang: uji harian lokal 2× + GitHub 1× (masing-masing 536 pembukaan alat web & aplikasi asli × tamu/akun/admin/4 SHP, 0 masalah); uji_asli 15/15; validasi 692 berkas 0 masalah; kecepatan dalam batas; cuaca cadangan 4/4 (galat 429 Open-Meteo dari mesin uji = artefak).
- BARU `tes/uji_unggah.js` (+ `tes/shp_unggah/`): 18 zip sah (11 SHP Kalbar, 4 luar Kalbar, UTM 49N/54S, tanpa .prj) luas klien selisih 0,42–0,47 % dari luas geodesik server (perkiraan; server menghitung pasti) + 6 zip salah ditolak dengan pesan jelas + alur kirim (pernyataan wajib, isi kiriman, tawaran kode ID). Masuk uji harian.
- BARU `tes/uji_hasil_analisis.js <folder>`: hasil analisis dibuka di penampil, konsistensi, PDF – 15/15.
- PERBAIKAN: `analisis.yml` (pekerja antrean produksi) tidak memasang Pillow → lahan kritis nasional Satu Peta (5 Des) gagal untuk SHP di luar peta lokal Kapuas Hulu ("No module named 'PIL'"); kini dipasang. `wilayah_umum.versi_data_analisis` + REVISI "lk-nasional-1" → setiap wilayah SHP dihitung ulang sekali (satu per putaran).
- PERBAIKAN: `uji-harian.yml` – langkah `… | tee` kini `set -o pipefail` (sebelumnya kegagalan validasi data/aplikasi asli tidak membuka issue).
- PERBAIKAN: `arsip-nasional.yml` – unggah rilis satu per satu dengan jeda & coba ulang (6 Des gagal "secondary rate limit"; arsip 26 Nov tetap dipakai).
- Uji mesin analisis (cabang uji-analisis): 15 SHP (11 Kalbar + Riau, Kalteng, Aceh, Papua) – luas = harapan, titik panas & wilayah benar.
- PERBAIKAN (temuan uji ulang): titik panas tahun berjalan pada analisis SHP bisa KURANG HITUNG diam-diam bila NASA FIRMS API menolak sebagian permintaan (batas 5.000 transaksi/10 menit per MAP_KEY; 1 hari = 1 transaksi). Uji 1: Merauke 2026 = 115 titik (NOAA-20 kosong), uji 2 = 226. Kini `analisis_inti.hitung_titik_panas`: coba ulang 4× (jeda 10/60/180 dtk), SP hanya untuk tanggal yang sudah terbit & NRT sesudahnya (`/api/data_availability`, permintaan ±½: Merauke 2026 = 217 permintaan, 226 titik lengkap), rentang maks. 5 hari (10 hari ditolak HTTP 400 walau dokumentasi menyebut 1–10), jeda coba ulang total ≤ 12 menit per area, baris di luar rentang diabaikan, periode yang tetap gagal dicatat `titik_panas.tidak_lengkap` dan ditampilkan di aplikasi + PDF (id/en). sw pa-v106.
- LIVE 17 Des 10.20–11.40 WIB (main, sw pa-v107, paket aplikasi otomatis terbit). Arsip titik panas nasional terbit ulang (sukses). Uji harian GitHub setelah live: data 0 masalah, 536 pembukaan alat 0 masalah, unggah SHP 27/27, aplikasi asli 15/15, kecepatan dalam batas; issue #8 tertutup otomatis.
- Status kawasan (assets/kawasan.js): tombol "Coba lagi" bila semua lapisan Satu Peta BIG gagal; uji harian mencoba ulang sekali dan tidak menganggap gangguan server BIG sebagai galat aplikasi (penyebab issue #8).

## Pemeliharaan 28 Desember 2026
- Kesehatan: pemantauan sistem semua OK (situs pa-v107, FIRMS 1,3 jam, prakiraan, ERA5, server v16, APK, paket pembaruan, Bara Api, kecepatan); tidak ada issue terbuka; validasi data 621 berkas 0 masalah.
- PERBAIKAN (penting): langkah FIRMS API di `pipeline.py` GAGAL diam-diam sejak 21 Nov 13:45Z ("TopologyException: side location conflict") – poligon tutupan 2026 di `data/context.geojson` (5 dari 7) berpotongan sendiri; shapely 2.0.6 di Actions melempar galat saat `contains()` untuk titik dekat batas (141 titik arsip terdampak; shapely 2.2 lokal tidak). Akibatnya pengisian celah FIRMS API & penggantian NRT → arsip final SP tahun berjalan berhenti (titik dari umpan NRT 7 hari tetap masuk, jadi data terkini tidak hilang). Kini `layer()` memakai `buffer(0)` untuk geometri tidak sah (luas tiap kelas tidak berubah); diuji ulang dengan shapely 2.0.6: 79.993 titik arsip, 0 galat (sebelumnya 141).
- Pergantian tahun: `pipeline.py` Jan–Mar ikut melanjutkan FIRMS API tahun lalu (NRT 10 hari terakhir Desember & arsip SP yang terbit). Simulasi 2 Jan 2027: laporan tahunan 2026 (6 HD) & laporan bulanan Des 2026 terbentuk tanpa galat (kehilangan Hansen 2026 = belum terbit, ditulis apa adanya); aplikasi web dengan jam 2 Jan 2027 (`JAM_UJI` baru di `tes/uji_harian.js`): tamu 53 + admin 57 alat, 0 galat.
- `tes/uji_harian.js`: pemeriksa Satu Peta BIG kini melakukan kueri sungguhan (bukan metadata) – issue #9 (24–25 Des) terjadi saat metadata BIG menjawab tetapi kueri gagal, sehingga gangguan server BIG tercatat sebagai galat aplikasi.

## 2.8 – Fitur umum gelombang 3 (28 Des 2026) – sama untuk semua pengguna (tamu, akun umum, wilayah SHP, Hutan Desa)
- `assets/fitur_baru.js` (`FHBaru`, dipanggil paling awal di `hubGo`, masuk `UMUM_OK`): lokasi acuan bersama = wilayah SHP aktif → Hutan Desa yang dibuka → lokasi pilihan (GPS/tengah peta).
  - **Rekap tahunan** (`rekaptahun`): `scripts/rekap_tahunan.py` → `data/rekap_tahunan/<tahun>.json`, `bulanan/<kode_prov>.json`, `indeks.json`, `status_sumber.json`. VIIRS NOAA-20 (peringkat; pembanding rata-rata 2019–tahun lalu) + MODIS (pembanding 10 tahun); S-NPP sengaja tidak dipakai (berhenti 2 Nov 2026). Arsip SP per negara; tahun tanpa arsip lewat FIRMS Area API (kunci secret). Tahun berjalan = "sementara" (periode yang sama, bulan terakhir prorata). Per provinsi, 25 kab/kota teratas, kenaikan terbesar, cari kab/kota, infografis PNG 1080×1350, CSV, bagikan. Workflow `rekap-tahunan.yml`: Senin 03.23 WIB (sementara) + 2–7 Jan (final).
  - **Status & sumber data** (`statusdata`): kesegaran berkas data (batas jam), sumber yang terbaca (status.json), latensi, hasil uji harian & pemantauan dari API publik GitHub Actions.
  - **Hujan vs titik panas** (`hujantitik`): kabupaten dari `FHWilayah.lookup` (kode Kepmendagri 5 digit) → seri bulanan VIIRS NOAA-20/MODIS dari `data/rekap_tahunan/bulanan`; hujan ERA5 harian Open-Meteo sejak 2016 (disimpan lokal); pola musim + CSV.
  - **Ekspor SMART & GPS** (`smartgps`): ZIP berisi titik_panas.shp (FHShp), .gpx (waypoint TP01…), .kml, .csv, .geojson, batas_wilayah.shp (SHP/HD) + BACA_SAYA.txt (cara pakai di SMART: Conservation Area → Basemap → lapisan Shapefile → paket SMART Mobile).
  - **Time-lapse** (`timelapse`): mosaik Sentinel-2 cloudless EOX 2016 (`s2cloudless_3857`) & 2017–2025 (`s2cloudless-<th>_3857`, CORS terbuka), z 9–14 sesuai luas, batas wilayah kuning; putar, video (MediaRecorder MP4/WebM), ZIP JPG. Lisensi: 2016 CC BY 4.0, 2017–2025 CC BY-NC-SA 4.0 (non-komersial).
  - **Kartu Beranda** (`kartuDekat`, dipanggil di akhir `hubRender`): titik panas ≤ 25 km / di dalam wilayah dalam 48 jam (NRT nasional), terdekat (jarak ke tepi poligon), arah 8 mata angin, tombol Arah (`FHApp.kompas` baru) & peta.
- Wilayah SHP (`scripts/wilayah_umum.py`): `lulc_wilayah` – tutupan lahan TAHUNAN Impact Observatory/Microsoft/Esri io-lulc-annual-v02 2017–terbaru (±28 m) per kelas + GeoTIFF kelas 1 pita/tahun (≤ 1,2 MB; dilepas dulu bila paket > 4,4 MB); dicek ulang tiap tahun. Uji Nanga Lauk: selisih ≤ 0,7 % dari perhitungan 10 m (`pembanding_lulc.json`). Klien `wilayah_alat.js` bagian "Tutupan lahan per tahun" + ekspor GeoTIFF/CSV. `versi_data_analisis` memuat tahun berjalan mulai 2027 → tiap Januari semua wilayah SHP dianalisis ulang sekali.
- PERBAIKAN: `peta3d.js` – peta 3D yang ditutup sebelum pustaka MapLibre selesai dimuat tidak lagi melempar "Container 'p3map' not found" (muncul di uji aplikasi asli).
- Uji: `tes/uji_fitur_baru.js` (54 pemeriksaan: tamu, Hutan Desa, SHP Riau – isi, unduhan PNG/CSV/ZIP, kanvas time-lapse, kartu Beranda) masuk `uji-harian.yml`. sw pa-v108.


## Pemeliharaan 2 Januari 2027 (pergantian tahun)
- **Analisis ulang tahunan wilayah SHP gagal sejak 1 Jan 2027 (RasterioIOError 404)**: folder stok karbon total GFW `20230222` dihapus penyedia. `scripts/analisis_inti.py` kini memakai `total_carbon/.../20231108/` dengan versi lama sebagai cadangan (daftar URL, berkas pertama yang tersedia). Diuji lokal & di Actions: analisis ulang "diperbarui".
- **Rekap musim api wilayah SHP ke-2 dst. selalu gagal (FileNotFoundError, sejak ±25 Des 2026)**: `rekap_musim` dimuat ulang tetapi `laporan_bulanan` (dibaca saat impor, memegang `PR_DATA`) tidak → memakai folder sementara wilayah sebelumnya. `wilayah_umum.jalankan()` kini juga memuat ulang modul pendukung (`DEP_PR_DATA`).
- **Rekap tahunan**: status "final" hanya bila semua sensor berasal dari arsip tahunan resmi NASA (SP). Tahun penuh dari API SP/NRT (2026) = "sementara", dihitung ulang tiap pekan sampai arsip terbit; catatan periode & teks aplikasi (ID/EN) menyesuaikan.
- `scripts/tle.py`: batas waktu 3 menit + elemen lama untuk satelit yang gagal (langkah Actions sempat habis waktu 5 menit).
- Uji baru: `tes/uji_luring_web.js` (website PWA online → tanpa sinyal → online, masuk uji harian), `tes/om_tiruan.js` + `OM_TIRUAN=1` untuk `uji_harian.js` / `uji_cuaca_luring.js` bila mesin uji kena batas Open-Meteo (HTTP 429).
- Hasil uji lokal: uji harian penuh 2 putaran (586 + 586 pembukaan alat), 3 putaran jam-geser (31 Mar 2027, malam tahun baru 2027→2028; 531), website tanpa sinyal 3 + 5 putaran, fitur gelombang 3 ×4, Ganti kode ID ×4, aplikasi asli ×2, unggah SHP, cuaca cadangan – semua 0 masalah. Versi situs pa-v110.
