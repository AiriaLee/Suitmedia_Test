# Suitmedia Ideas

Halaman Ideas dibangun dengan React dan Vite. Daftar ide mengambil data dari API Suitmedia.

## Menjalankan

```sh
npm install
npm run dev
```

Buka URL lokal yang dicetak oleh Vite. Untuk memeriksa hasil produksi, jalankan `npm run build`.

## Proxy API

Saat development, konfigurasi di `vite.config.js` meneruskan prefix `/api` ke `https://suitmedia-backend.suitdev.com` tanpa mengubah path. Proxy juga mengirim header `Accept: application/json` yang diwajibkan API. Build production memakai URL API HTTPS secara langsung; API mengizinkan cross-origin request.

UI meminta data dari `/api/ideas` dengan parameter `page[number]`, `page[size]`, `append[]` untuk `small_image` dan `medium_image`, serta `sort`. Filter, jumlah item, dan halaman dicatat pada query URL agar pilihan tetap terjaga saat halaman di-refresh.

Jika target backend berubah, sesuaikan nilai `server.proxy['/api'].target` dan URL API production.

## Deployment

GitHub Pages menyajikan production build dari branch `gh-pages`. URL deployment: `https://airialee.github.io/Suitmedia_Test/`. Setelah mengubah source, build ulang dengan `GITHUB_ACTIONS=true npm run build`, lalu perbarui isi branch `gh-pages` dari folder `dist`.
