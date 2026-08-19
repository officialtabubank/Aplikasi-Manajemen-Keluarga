# tabubank · Manajemen Keluarga — Paket PWA

Aplikasi rumah tangga yang bisa dipasang di **HP, tablet, dan laptop**, lalu dibuka tanpa internet. Semua data tersimpan di perangkat pengguna sendiri, tanpa server.

---

## Isi paket

```
index.html               aplikasinya (satu berkas, 327 KB)
manifest.webmanifest     identitas aplikasi: nama, ikon, warna, pintasan
sw.js                    service worker — membuatnya jalan tanpa internet
favicon.ico              ikon tab browser
ikon/
  ikon-192.png           ikon layar utama
  ikon-512.png           ikon splash screen
  ikon-1024.png          cadangan resolusi tinggi
  ikon-maskable-192.png  versi aman saat dipotong bulat oleh Android
  ikon-maskable-512.png
  apple-touch-icon.png   ikon layar utama iPhone & iPad
  favicon-16.png
  favicon-32.png
```

---

## Cara menaruhnya online

Service worker **hanya bekerja lewat `https://`**, bukan saat berkas dibuka langsung dengan klik ganda. Kalau dibuka langsung, aplikasinya tetap jalan normal, hanya saja tidak bisa dipasang dan tidak punya salinan luring.

### GitHub Pages (gratis)

1. Buat repository baru, unggah **seluruh isi folder ini** ke akarnya.
2. Buka **Settings → Pages**.
3. **Source:** Deploy from a branch · **Branch:** `main` · **Folder:** `/ (root)`.
4. Tunggu sekitar satu menit. Alamatnya jadi `https://namamu.github.io/namarepo/`.

### Alternatif lain

Netlify, Vercel, atau Cloudflare Pages — semuanya cukup dengan menyeret folder ini ke halaman deploy mereka. Hosting cPanel biasa juga bisa: unggah ke `public_html`.

---

## Cara memasang di perangkat

Aplikasi punya kartu **"Aplikasi di Perangkat"** di halaman Pengaturan, lengkap dengan tombol pasang dan panduannya. Ringkasnya:

| Perangkat | Caranya |
|---|---|
| Android · Chrome | Menu tiga titik → **Tambahkan ke layar utama** |
| iPhone / iPad · Safari | Tombol Bagikan → **Tambahkan ke Layar Utama** |
| Laptop · Chrome / Edge | Ikon pasang di ujung kanan bilah alamat |

Di Android dan desktop, browser biasanya menawarkan sendiri lewat tombol **📲 Pasang di perangkat**. iOS tidak pernah menawarkan otomatis — harus lewat menu Bagikan.

---

## Saat memperbarui aplikasi

Setiap kali `index.html` diubah, **naikkan `VERSI` di `sw.js`**:

```js
const VERSI = "keluarga-v17";   →   const VERSI = "keluarga-v18";
```

Tanpa itu, perangkat yang sudah memasang aplikasi akan terus memakai salinan lamanya. Setelah versinya naik, pengguna melihat pemberitahuan **"Versi baru sudah siap"** dengan tombol muat ulang.

---

## Beberapa hal yang perlu diketahui

**Font butuh internet sekali.** Plus Jakarta Sans dan Inter diambil dari Google Fonts, lalu disimpan service worker. Sebelum sempat tersimpan, tampilannya memakai font sistem — tetap terbaca, hanya berbeda bentuk.

**Data tidak ikut berpindah antar perangkat.** Tersimpan di localStorage perangkat masing-masing. Untuk pindah HP, pakai **Unduh Cadangan (.json)** di Pengaturan, lalu muat di perangkat baru.

**Membersihkan data browser akan menghapus isinya.** Ingatkan pengguna mengunduh cadangan sebelum membersihkan browser atau berganti perangkat.

**Foto anggota ikut memakan ruang.** Tiap foto dikecilkan ke 256px sebelum disimpan, jadi aman untuk belasan anggota. localStorage biasanya berbatas sekitar 5 MB per situs.

---

## Kalau ada masalah

**Tombol pasang tidak muncul** — pastikan alamatnya `https://`, dan aplikasinya belum terpasang. iOS memang tidak pernah menampilkannya.

**Perubahan tidak terlihat setelah deploy** — `VERSI` di `sw.js` belum dinaikkan. Untuk memaksa: buka DevTools → Application → Service Workers → Unregister, lalu muat ulang.

**Ikon tidak berganti di Android** — sistem menyimpan ikon cukup lama. Copot pemasangan, lalu pasang kembali.
