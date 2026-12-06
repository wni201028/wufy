# COUV — Ruang untuk jeda

Teman awan dalam hutan malam magis, dibuat dengan React 19, TypeScript, Vite, Three.js, dan React Three Fiber. Bisa dimainkan tanpa akun, API key, backend, atau unduhan aset eksternal.

## Menjalankan

```sh
npm ci
npm run dev
```

Server port **5173** terikat ke `0.0.0.0` dan mendukung host preview Arena. Untuk produksi, jalankan `npm run build` lalu sajikan `dist/` melalui HTTPS. Mikrofon dan `crypto.randomUUID()` membutuhkan secure context.

## Versi 1.1.0

- Antarmuka Bahasa Indonesia, layar penuh bernuansa teal gelap/emas; companion menjadi pusat, bukan dashboard. Navigasi Bersama, Perasaan, Bermain, dan Jejak. Tidak ada dialog/modal otomatis.
- Usap Couv (atau tekan **P**), beri camilan, atau istirahat. Respons interaksi bervariasi.
- **26 perasaan**, bisa dipilih sekaligus atau tidak sama sekali. Efek tidak saling menggantikan: marah memunculkan petir di atas kepala, sedih meneteskan hujan dari mata, muak menggelapkan awan. Ada reaksi untuk lelah, cemas, senang, kesepian, dan lainnya.
- Cerita teks dan rekaman suara maksimal dua menit sepenuhnya opsional. Memilih perasaan saja cukup. Draf tulisan tetap ada saat berpindah halaman dalam sesi.
- Respons lokal dari pustaka kalimat berbahasa Indonesia, mengikuti pilihan perasaan dan tema cerita (pekerjaan, belajar, hubungan, kelelahan), menghindari 40 respons terakhir. Bukan layanan AI daring atau diagnosis; tidak ada transkripsi suara.
- Jejak berisi kalender multi-perasaan, cerita, pemutaran rekaman, dan respons favorit. Respons ditampilkan langsung di halaman, bukan pop-up.
- Delapan permainan tanpa leaderboard, hukuman, atau batas waktu kompetitif:
  - **Penjaga Bintang**: gerakkan Couv/sentuh bintang, kumpulkan rasi; tombol langsung tersedia dengan pengurangan gerakan.
  - **Potongan Langit**: sliding puzzle bergambar, pengacakan legal, pola referensi, petunjuk solver IDA*.
  - **Kebun Malam**: tiga jenis benih, tanam dan siram; bunga mekar menetap di hutan.
  - **Rasi Kenangan**: kartu acak dengan pilihan 4, 6, atau 8 pasang.
  - **Riak Cahaya**: rantai cahaya sewarna yang berdekatan.
  - **Nada Hujan**: lima nada, rekam pola hingga 32 nada dan putar ulang.
  - **Jejak Kunang-kunang**: labirin prosedural dua ukuran, panah/usap/sentuh.
  - **Napas Bersama**: tiga siklus opsional, tarik empat detik/hembuskan enam detik; boleh berhenti kapan saja.
- Penyelesaian memberi 15 embun sekali per ronde. Tidak ada pembelian uang asli; aksesori bebas dipilih.
- Pengaturan nama, musik/ambien/efek terpisah, bisu, kualitas, gerakan minimal, fallback ilustrasi 2D, ekspor JSON, dan hapus lokal dengan konfirmasi inline.

## Android

Capacitor 8, `com.couv.sanctuary`, versi **1.1.0 / kode 2**, minimum Android 7/API 24, target API 36. Ikon dan splash mengikuti palet malam. Aset/font/audio disertakan dalam APK. Penanganan tombol Back, layar penuh native, ekspor melalui share sheet, dan penghapusan cache ekspor disediakan.

```sh
npm run android:apk
```

Membutuhkan Node 22+, JDK 21 dan Android SDK 36. Alternatif: workflow **Build COUV Android APK** di GitHub Actions. Lihat [ANDROID.md](ANDROID.md) untuk cara instalasi, checksum, dan batasan debug signing. Build otomatis tidak menggantikan pengujian HP fisik.

## Struktur

```text
src/App.tsx                         Halaman dan state utama
src/game/emotions.ts                26 perasaan, komposisi efek, respons lokal
src/game/logic.ts                   Save tervalidasi dan migrasi save lama
src/game/activities.ts              Labirin, puzzle, solver, pengacakan
src/game/voice.ts                   Audio IndexedDB lokal
src/game/nativeExport.ts            Ekspor/cache Android
src/components/ForestWorld.tsx      Dunia 3D lazy-loaded dan fallback 2D
src/components/EmotionSystem.tsx    Multi-pilihan, cerita, rekaman, kalender
src/components/AffirmationLetter.tsx Jejak dan respons favorit
src/components/MiniGames.tsx        Delapan permainan
src/components/Profile.tsx          Pengaturan dan privasi
src/components/AudioManager.ts      Web Audio sintetis, dimulai lewat gestur
src/styles.css                      Tata letak responsif dan gerakan minimal
```

Model, ilustrasi, dan suara dibuat lewat kode. Font DM Sans/DM Serif Display dibundel lewat Fontsource (SIL OFL), ikon Lucide (ISC). Tidak ada CDN runtime, analitik, atau panggilan layanan AI. DPR dibatasi, mode ringan mengurangi biaya render, gerakan minimal menghentikan animasi dunia, dan error boundary menyediakan fallback tanpa WebGL. Frame rate tetap bergantung pada perangkat.

## Penyimpanan dan privasi

- Save `couv-save` versi 1 berisi nama, array perasaan, embun, entri, respons, bunga, aksesori, dan preferensi. Save lama dengan satu mood dimigrasikan menjadi array; cerita/respons lama tetap disimpan apa adanya.
- Rekaman disimpan di IndexedDB `couv-voice`, object store `notes`. Cerita dan audio tidak dikirim ke pihak ketiga.
- Data lokal **tidak dienkripsi**. Orang yang punya akses ke profil browser/perangkat dapat mengaksesnya. Hapus data browser, kehilangan perangkat, atau mode privat dapat menghilangkan data.
- Ekspor JSON berisi teks dan progres, **tidak termasuk audio**. Belum ada UI impor/restore.
- Mikrofon memerlukan dukungan browser dan izin. Jika ditolak, teks dan check-in tanpa cerita tetap tersedia. Browser/Android tetap dapat menampilkan dialog izin atau share sheet milik sistem operasi; aplikasi sendiri tidak menampilkan modal.
- Data invalid disaring saat memuat. Kegagalan simpan ditandai di antarmuka. Hapus data membersihkan save, audio lokal, dan cache ekspor native.
- Akun, cloud sync, langganan, checkout, dan diagnosis tidak diimplementasikan. Integrasi mendatang harus meminta persetujuan upload, melindungi data per pengguna di server, serta memverifikasi pembayaran lewat server/webhook tanpa secret frontend. Dukungan emosional tidak boleh dikunci pembayaran.

## Verifikasi

```sh
npm test             # 26 unit test: emosi, migrasi, respons, labirin, puzzle
npm run build        # TypeScript strict dan build produksi
npm run android:sync # Build dan salin aset ke proyek Android
```

Dengan dev server aktif:

```sh
npm run test:e2e      # Browser: multi-perasaan, cerita, favorit, ekspor, persistensi,
                      # mobile/tablet, delapan game, mikrofon, penghapusan audio
npm run screenshots  # Screenshot desktop dan ponsel di .screenshots/ (diabaikan Git)
```

Playwright menggunakan Chromium dari npm melalui `scripts/browser.mjs`, tanpa mengunduh browser dari CDN. Biner, hasil build, APK, dan signing material diabaikan Git. Pengujian browser tidak menjamin perilaku seluruh HP/WebView; uji perangkat fisik dan tinjauan keamanan deployment tetap diperlukan.
