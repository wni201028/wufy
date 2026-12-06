# COUV untuk Android

COUV dibungkus sebagai aplikasi Android menggunakan **Capacitor 8**. Seluruh hasil build web, font, model prosedural, dan audio sintetis ikut di dalam APK. Tidak ada ketergantungan pada URL live preview untuk memainkan game.

## Identitas aplikasi

- Nama: **COUV**
- Application ID: `com.couv.sanctuary`
- Versi: `1.0.0` / version code `1`
- Minimum Android: **7.0 / API 24**
- Compile/target SDK: **36**
- Android System WebView / Chrome: **111 atau lebih baru**
- Jenis build otomatis: **debug APK**, ditandatangani dengan debug key untuk uji instalasi; bukan rilis Play Store.

## Cara memperoleh APK dari GitHub

1. Buka tab **Actions** di repository `wni201028/wufy`.
2. Pilih workflow **Build COUV Android APK** pada branch `arena/55875361-wufy`.
3. Buka run yang berhasil, lalu unduh artifact **COUV-Android-debug**.
4. Ekstrak ZIP-nya. File yang dipasang adalah **`COUV-debug.apk`**, bukan ZIP-nya.
5. Di Android, buka APK dan izinkan **Install unknown apps / Instal aplikasi tidak dikenal** hanya untuk aplikasi yang dipakai membuka APK tersebut jika diminta. Ikuti pemeriksaan keamanan Android; jangan menonaktifkan Play Protect secara global.

Artifact CI tersedia selama 30 hari. Build selanjutnya berjalan ketika kode aplikasi/Android pada branch ini di-push. `workflow_dispatch` juga disiapkan; GitHub biasanya baru menampilkan tombol manual setelah workflow ada di default branch.

Workflow membangun aset, menjalankan unit test, melakukan Capacitor sync, mengompilasi dan menjalankan Android lint, memverifikasi signature/package APK, lalu mengunggah APK beserta checksum SHA-256. Ini belum menggantikan pengujian di HP fisik.

## Build di komputer sendiri

Siapkan Node.js 22+, **JDK 21**, serta Android SDK dengan platform 36 dan Build Tools 36.0.0. Set `ANDROID_HOME` ke lokasi SDK, atau atur `sdk.dir` di `android/local.properties` (jangan commit file itu).

```sh
npm ci
npm run android:apk
```

Hasil:

```text
artifacts/COUV-debug.apk
artifacts/COUV-debug.apk.sha256
```

Atau buka proyek di Android Studio:

```sh
npm run android:sync
npm run android:open
```

Setiap kali mengubah React/CSS, jalankan `npm run android:sync` sebelum membangun dari Android Studio. Untuk memperbarui ikon/splash asli COUV: `npm run android:icons`.

## Perilaku Android

- Tombol/gestur **Back** menutup surat terlebih dahulu, lalu menu snack/panel. Di Home, Back meminimalkan aplikasi; tidak menghapus progres.
- Microphone permission baru diminta oleh WebView ketika pemain memilih voice note. Penolakan izin tidak menghalangi teks atau check-in tanpa cerita.
- Ekspor membuka Android share sheet. Tidak ada unggahan otomatis; pemain sendiri memilih tempat menyimpan/membagikan JSON. Ekspor JSON belum menyertakan rekaman suara dan belum ada fitur import.
- File JSON ekspor terakhir disimpan sementara di cache privat agar aplikasi penerima bisa membacanya. Ekspor berikutnya dan **Delete my local data** menghapus cache ekspor itu. Salinan yang sudah pemain bagikan ke aplikasi lain tidak dapat dihapus COUV.
- Izin kamera, lokasi, kontak, dan penyimpanan bersama tidak diminta. Tidak ada iklan/analitik. Cleartext HTTP dimatikan; aset lokal dilayani dari origin internal HTTPS.
- Backup cloud Android dan transfer otomatis data pribadi dinonaktifkan melalui manifest dan data extraction rules.
- Progres di browser dan progres di APK adalah dua penyimpanan terpisah. Progres browser **tidak otomatis pindah** ke APK. Uninstall atau Clear app data akan menghapus progres dan rekaman lokal APK.
- System bars / notch ditangani Capacitor native insets; keyboard menggunakan resize. Antarmuka web tetap dapat dijalankan tanpa perubahan di browser.

## Signing dan pembaruan

CI mencoba menggunakan ulang debug key melalui cache agar APK debug selanjutnya dapat dipasang sebagai pembaruan. Cache dapat kedaluwarsa, sehingga kestabilan signature debug **tidak dijamin**. Jika Android menolak pembaruan karena signature berbeda, jangan buru-buru uninstall: ekspor dulu data yang ingin disimpan (rekaman tidak termasuk ekspor).

Untuk distribusi publik / Play Store, buat identitas signing rilis yang dikelola pemilik aplikasi, gunakan secret di CI atau Android Studio, dan buat AAB/rilis yang ditandatangani. Jangan commit keystore/password. Workflow ini sengaja tidak membuat rilis publik atau meminta kredensial signing.

## Checklist uji perangkat sebelum distribusi publik

- Cold start dan permainan offline dalam airplane mode.
- Render 3D, mode ringan, dan fallback 2D pada GPU/WebView berbeda.
- Voice note: izin diterima/ditolak, rekam/stop, putar ulang, hapus data.
- Musik/ambient/SFX saat background, resume, dan layar terkunci.
- Back gesture, rotasi layar, notch, keyboard, dan ukuran font sistem.
- Ekspor JSON melalui share sheet dan penghapusan cache ekspor.
- Persistence setelah force-stop/restart dan pembaruan dengan signing key yang sama.
