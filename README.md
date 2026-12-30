# Suitmedia Ideas

Halaman Ideas dibangun dengan React dan Vite. Daftar ide mengambil data dari API Suitmedia melalui development proxy agar request browser tetap same-origin.

## Menjalankan

```sh
npm install
npm run dev
```

Buka URL lokal yang dicetak oleh Vite. Untuk memeriksa hasil produksi, jalankan `npm run build`.

## Proxy API

Konfigurasi berada di `vite.config.js`. Prefix `/api` diteruskan ke `https://suitmedia-backend.suitdev.com` tanpa mengubah path, sehingga `/api/ideas` dipetakan ke endpoint backend yang sama. Proxy juga mengirim header `Accept: application/json` yang diwajibkan API.

UI meminta data dari `/api/ideas` dengan parameter `page[number]`, `page[size]`, `append[]` untuk `small_image` dan `medium_image`, serta `sort`. Filter, jumlah item, dan halaman dicatat pada query URL agar pilihan tetap terjaga saat halaman di-refresh.

Jika target backend berubah, ubah nilai `server.proxy['/api'].target` di `vite.config.js`, lalu mulai ulang server Vite. Proxy konfigurasi ini berlaku untuk development; deployment produksi perlu mengatur reverse proxy setara pada hosting/server.
