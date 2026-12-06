# COUV — Ruang untuk jeda

Companion awan di hutan malam magis. Bahasa Indonesia, layar penuh, sederhana: **Bersama · Cerita · Bermain · Catatan**. React 19, TypeScript, Vite, Three.js, dan React Three Fiber; tanpa akun, backend, API key, atau unduhan aset eksternal.

## Menjalankan

```sh
npm ci
npm run dev
```

Port **5173**, terikat ke `0.0.0.0`, menerima host preview Arena. Produksi: `npm run build`, sajikan `dist/` melalui HTTPS. Mikrofon dan `crypto.randomUUID()` memerlukan secure context.

## Versi 1.2.0 — companion lebih dekat

- Couv tampil besar seperti game peliharaan layar penuh. Sentuh untuk mengusap, tahan dan geser untuk memindahkan; mouse, sentuhan, dan keyboard panah didukung. **Home** atau **Ke tengah** mengembalikan posisi. **P** mengusap. Posisi adalah state sesi, bukan progres yang harus dikejar.
- Camilan dan istirahat memberi respons kecil, tanpa meter lapar, hukuman, streak, atau notifikasi yang menuntut kembali.
- **Cerita ke Couv** langsung membuka editor opsional. Pilihan **26 perasaan** ada di bagian lipat, bukan memenuhi layar. Bisa memilih banyak atau tidak memilih sama sekali. Marah memunculkan petir, sedih meneteskan hujan dari mata, muak menggelapkan awan; efek bisa bertumpuk.
- Teks atau voice note maksimal dua menit bersifat opsional. Draf tulisan tetap ada saat berpindah halaman dalam sesi. Rekaman yang belum disimpan tidak dipertahankan saat meninggalkan halaman; simpan sebelum berpindah.
- **Dengar afirmasi** memberi tanggapan singkat sesuai perasaan dan menyimpannya ke Catatan → Dari Couv. Tanggapan cerita menggunakan tema lokal (pekerjaan, belajar, hubungan), tanpa diagnosis atau janji berlebihan. Generator menghindari 40 respons terakhir dan memprioritaskan kalimat yang tidak baru saja digunakan.
- Kalender menyimpan entri/perasaan dan pemutaran rekaman. Respons bisa difavoritkan. Semua fitur memiliki petunjuk singkat; panduan lengkap ada di Pengaturan → Cara bermain. Tidak ada modal/pop-up aplikasi.

### Suara yang lebih lembut

Audio dibuat lokal dengan Web Audio: nada sine rendah berharmoni tetap, attack/fade pelan, noise tersaring, master gain dan limiter. Navigasi tidak membunyikan lonceng. Suara tidak dinyalakan otomatis sebelum gestur pengguna.

Pengaturan **Suasana suara**:

- **Ikuti perasaan:** sedih/terluka/rindu/kesepian/kecewa → hujan; marah/muak/cemas/kewalahan/takut → angin (diutamakan jika campuran); lainnya → malam.
- **Hujan lembut / Angin pelan / Malam hening:** pilihan manual, mengalahkan otomatis.
- **Tanpa suara latar:** musik dan cuaca diam, sentuhan/nada tetap bisa dimainkan.

Ini pilihan suasana, **bukan cuaca aktual dari lokasi**; tidak meminta lokasi atau API ramalan. Musik, suara cuaca, dan sentuhan/nada punya slider terpisah. Bisu mematikan semua suara sintetis.

**Prioritas audio:** rekaman/pemutaran cerita > Nada Hujan > latar. Saat Nada Hujan terbuka, musik/cuaca/SFX dijeda; hanya nadanya yang berbunyi. Saat merekam atau memutar cerita, seluruh bus suara Couv dijeda. Player cerita lain dipause jika satu player baru diputar. Audio latar pulih setelah fokus dilepas. Tab tersembunyi menangguhkan AudioContext. Kontrol volume pada player rekaman adalah kontrol browser, terpisah dari bisu suara sintetis.

### Hanya tiga permainan

- **Nada Hujan:** sentuh lima nada, rekam pola hingga 32 nada, putar kembali atau hentikan. Menyentuh nada saat playback menghentikan pola lama.
- **Riak Cahaya:** sentuh cahaya sewarna yang berdekatan untuk reaksi berantai.
- **Napas Bersama:** tarik empat detik, hembuskan enam detik, tiga siklus opsional; boleh berhenti jika tidak nyaman.

**Kebun Malam dihapus.** Puzzle, labirin, memori, penangkap bintang, toko, dan pilihan aksesori tidak lagi ditampilkan. Tidak ada poin/hadiah baru atau leaderboard. Field save lama tetap dikenali untuk kompatibilitas, tanpa menghapus catatan pengguna.

## Android

Capacitor 8, `com.couv.sanctuary`, **1.2.0 / kode 3**, minimum Android 7/API 24, target API 36. Layar penuh native aktif sejak awal. Ikon/splash malam, semua aset/font/audio dibundel. Tombol Back, ekspor share sheet, dan penghapusan cache ekspor didukung.

```sh
npm run android:apk
```

Memerlukan Node 22+, JDK 21, Android SDK 36. Workflow **Build COUV Android APK** menyediakan APK debug dan SHA-256. Lihat [ANDROID.md](ANDROID.md). Build/lint otomatis bukan pengujian HP fisik; performa, rasa audio, dan perilaku WebView perlu diperiksa di perangkat nyata.

## Struktur

```text
src/App.tsx                          Halaman dan state utama
src/game/emotions.ts                 Perasaan, komposisi efek, respons lokal
src/game/audioPolicy.ts              Pemetaan suasana dan prioritas bus audio
src/game/logic.ts                    Save tervalidasi dan migrasi
src/game/voice.ts                    Audio IndexedDB lokal
src/game/nativeExport.ts             Ekspor/cache Android
src/components/ForestWorld.tsx       Latar, companion besar, drag, fallback 2D
src/components/AudioManager.ts       Sintesis suara, fade, routing, prioritas
src/components/EmotionSystem.tsx     Editor opsional, perasaan, rekaman, kalender
src/components/AffirmationLetter.tsx Catatan dan respons favorit
src/components/MiniGames.tsx         Tiga aktivitas kecil
src/components/Profile.tsx           Suara, aksesibilitas, petunjuk, privasi
```

Model, ilustrasi, dan suara dibuat dengan kode. DM Sans/DM Serif Display dibundel lewat Fontsource (SIL OFL), ikon Lucide (ISC). Tidak ada CDN runtime, analitik, atau panggilan layanan AI. DPR dibatasi; mode ringan, pengurangan gerakan, dan ilustrasi 2D tersedia. Fallback mendukung kontrol sentuh yang sama. Frame rate bergantung pada perangkat.

## Penyimpanan dan batasan

- `couv-save` versi 1 menyimpan nama, array perasaan, entri, respons, dan preferensi termasuk suasana suara. Save lama dimigrasikan tanpa menghapus cerita/respons lama; bahasa catatan lama tetap apa adanya.
- Audio ada di IndexedDB `couv-voice`, object store `notes`. Cerita/rekaman tidak dikirim ke pihak ketiga. Rekaman **tidak ditranskripsikan**; tanggapan rekaman mengikuti perasaan yang dipilih, bukan isi audio.
- Respons berasal dari kalimat yang ditulis dan dirangkai secara lokal, **bukan AI daring, terapis, atau diagnosis**. Variasi terbatas pada pustaka lokal.
- Data lokal **belum dienkripsi**. Akses profil browser/perangkat memungkinkan akses catatan. Hapus data browser, mode privat, pencopotan aplikasi, atau kehilangan perangkat dapat menghilangkannya.
- Ekspor JSON memuat teks dan progres, **tidak termasuk audio**; belum ada impor. Hapus lokal membersihkan save, audio, dan cache ekspor native, bukan salinan yang sudah dibagikan ke aplikasi lain.
- Mikrofon memerlukan dukungan browser dan izin. Jika ditolak, teks/check-in tanpa cerita tetap bisa dipakai. Dialog izin/share sheet milik OS dapat tetap muncul; aplikasi sendiri tidak memakai modal.
- Akun, sinkronisasi, pembelian uang asli, iklan, dan monetisasi tidak diimplementasikan. Dukungan emosional tidak dikunci pembayaran.

## Verifikasi

```sh
npm test              # 33 unit test: emosi, save/migrasi, variasi respons, kebijakan audio
npm run build         # TypeScript strict dan build produksi
npm run android:sync  # Build dan salin aset native
```

Dengan dev server aktif:

```sh
npm run test:e2e       # Cerita, favorit, ekspor, persistensi, mobile/tablet,
                       # drag/keyboard, tiga game, gain audio aktual, voice, hapus
npm run screenshots   # Desktop/mobile ke .screenshots/ (diabaikan Git)
```

Playwright menggunakan Chromium dari npm lewat `scripts/browser.mjs`, tanpa CDN browser. Pengujian audio memeriksa routing/gain, bukan penilaian subjektif kualitas suara atau speaker HP. APK, signing material, biner, dan output build diabaikan Git.
